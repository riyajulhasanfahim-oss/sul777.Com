import {
  ROYAL_SPIN_AUDIO_URL,
  STUDIO_AUDIO_CUES,
  computeBeatAlignedOffset,
  type StudioAudioCueSpec,
  type StudioMusicMode,
} from './royalSpinAudioCues';

let sharedCtx: AudioContext | null = null;
let decodedBuffer: AudioBuffer | null = null;
let decodePromise: Promise<AudioBuffer | null> | null = null;
let preloadAttempted = false;

let activeMode: StudioMusicMode = 'off';
let currentMuted = true;
let activeLoopSource: AudioBufferSourceNode | null = null;
let activeLoopGain: GainNode | null = null;
let loopDuckTimeout: number | null = null;
let activeOneShots = new Set<AudioBufferSourceNode>();
let lastLoopOffsetSec = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

/** Preloads and decodes the uploaded studio MP3 once into a Web Audio buffer. */
export function preloadStudioAudio(): Promise<AudioBuffer | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (decodedBuffer) return Promise.resolve(decodedBuffer);
  if (decodePromise) return decodePromise;

  const ctx = getAudioContext();
  if (!ctx) return Promise.resolve(null);

  preloadAttempted = true;
  decodePromise = fetch(ROYAL_SPIN_AUDIO_URL)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.arrayBuffer();
    })
    .then((arr) => ctx.decodeAudioData(arr))
    .then((buf) => {
      decodedBuffer = buf;
      // If user unmuted and a music mode is already active, kick it in cleanly on beat.
      if (!currentMuted && activeMode !== 'off') {
        startLoopForMode(activeMode, lastLoopOffsetSec);
      }
      return buf;
    })
    .catch(() => {
      decodePromise = null;
      return null;
    });

  return decodePromise;
}

function getCueForMode(mode: StudioMusicMode): StudioAudioCueSpec | null {
  if (mode === 'betting') return STUDIO_AUDIO_CUES.bettingLoop;
  if (mode === 'spinning') return STUDIO_AUDIO_CUES.spinLoop;
  if (mode === 'bonus') return STUDIO_AUDIO_CUES.bonusLoop;
  return null;
}

function clearDuckTimer(): void {
  if (loopDuckTimeout !== null && typeof window !== 'undefined') {
    window.clearTimeout(loopDuckTimeout);
    loopDuckTimeout = null;
  }
}

function stopActiveLoop(fadeSec = 0.14): void {
  clearDuckTimer();
  const src = activeLoopSource;
  const gain = activeLoopGain;
  activeLoopSource = null;
  activeLoopGain = null;
  if (!src || !gain || !sharedCtx) {
    try {
      src?.stop();
    } catch {
      // Ignore already stopped source
    }
    return;
  }
  const now = sharedCtx.currentTime;
  try {
    gain.gain.cancelScheduledValues(now);
    const cur = Math.max(0.0001, gain.gain.value);
    gain.gain.setValueAtTime(cur, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + fadeSec);
    src.stop(now + fadeSec + 0.03);
  } catch {
    try {
      src.stop();
    } catch {
      // Ignore
    }
  }
}

function startLoopForMode(mode: StudioMusicMode, alignElapsedSec = 0): void {
  const cue = getCueForMode(mode);
  if (!cue || currentMuted) {
    stopActiveLoop(0.12);
    return;
  }

  const ctx = getAudioContext();
  if (!ctx) return;

  if (!decodedBuffer) {
    void preloadStudioAudio();
    return;
  }

  stopActiveLoop(0.12);

  const safeEnd = Math.min(cue.endSec, decodedBuffer.duration);
  const loopDur = Math.max(0.5, safeEnd - cue.startSec);
  const phaseOffset = computeBeatAlignedOffset(alignElapsedSec, loopDur);

  const src = ctx.createBufferSource();
  src.buffer = decodedBuffer;
  src.loop = true;
  src.loopStart = cue.startSec;
  src.loopEnd = safeEnd;
  src.playbackRate.setValueAtTime(cue.playbackRate, ctx.currentTime);

  const gain = ctx.createGain();
  const now = ctx.currentTime;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(cue.gain, now + cue.fadeInSec);

  src.connect(gain);
  gain.connect(ctx.destination);
  src.start(now, cue.startSec + phaseOffset);

  activeLoopSource = src;
  activeLoopGain = gain;
}

/** Briefly ducks the background groove so chimes/fanfares cut through cleanly. */
function duckBackgroundLoop(durationMs = 850, duckFactor = 0.28): void {
  if (!activeLoopGain || !sharedCtx || currentMuted) return;
  const cue = getCueForMode(activeMode);
  if (!cue) return;
  const now = sharedCtx.currentTime;
  const targetLow = Math.max(0.02, cue.gain * duckFactor);
  try {
    activeLoopGain.gain.cancelScheduledValues(now);
    activeLoopGain.gain.setValueAtTime(Math.max(0.0001, activeLoopGain.gain.value), now);
    activeLoopGain.gain.linearRampToValueAtTime(targetLow, now + 0.04);
    clearDuckTimer();
    loopDuckTimeout = window.setTimeout(() => {
      loopDuckTimeout = null;
      if (!activeLoopGain || !sharedCtx || currentMuted) return;
      const restoreCue = getCueForMode(activeMode);
      if (!restoreCue) return;
      const t = sharedCtx.currentTime;
      activeLoopGain.gain.cancelScheduledValues(t);
      activeLoopGain.gain.setValueAtTime(Math.max(0.0001, activeLoopGain.gain.value), t);
      activeLoopGain.gain.linearRampToValueAtTime(restoreCue.gain, t + 0.26);
    }, durationMs);
  } catch {
    // Ignore audio automation glitches
  }
}

function playSpriteCue(
  cue: StudioAudioCueSpec,
  muted: boolean,
  options?: { gainScale?: number; duckLoopMs?: number; duckFactor?: number }
): boolean {
  if (muted) return false;
  currentMuted = false;
  const ctx = getAudioContext();
  if (!ctx) return false;
  if (!decodedBuffer) {
    if (!preloadAttempted) void preloadStudioAudio();
    return false;
  }

  const safeStart = Math.max(0, Math.min(cue.startSec, decodedBuffer.duration - 0.1));
  const safeEnd = Math.min(cue.endSec, decodedBuffer.duration);
  const rawDur = safeEnd - safeStart;
  if (rawDur <= 0.05) return false;

  const playDur = rawDur / cue.playbackRate;
  const targetGain = Math.max(0.01, Math.min(1, cue.gain * (options?.gainScale ?? 1)));

  const src = ctx.createBufferSource();
  src.buffer = decodedBuffer;
  src.playbackRate.setValueAtTime(cue.playbackRate, ctx.currentTime);

  const gain = ctx.createGain();
  const now = ctx.currentTime;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(targetGain, now + Math.min(cue.fadeInSec, playDur * 0.25));
  gain.gain.setValueAtTime(targetGain, Math.max(now + 0.02, now + playDur - cue.fadeOutSec));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + playDur);

  src.connect(gain);
  gain.connect(ctx.destination);
  activeOneShots.add(src);
  src.onended = () => {
    activeOneShots.delete(src);
  };
  src.start(now, safeStart, rawDur);

  if (options?.duckLoopMs && options.duckLoopMs > 0) {
    duckBackgroundLoop(options.duckLoopMs, options.duckFactor ?? 0.28);
  }
  return true;
}

/**
 * Unlocks AudioContext on user gesture and syncs the background studio groove
 * to the active game phase and countdown rhythm.
 */
export function syncStudioMusicMode(
  mode: StudioMusicMode,
  muted: boolean,
  alignElapsedSec = 0
): void {
  const modeChanged = mode !== activeMode;
  const muteChanged = muted !== currentMuted;
  activeMode = mode;
  currentMuted = muted;
  lastLoopOffsetSec = alignElapsedSec;

  if (muted || mode === 'off') {
    stopActiveLoop(0.12);
    if (muted) stopAllOneShots();
    return;
  }

  if (!decodedBuffer) {
    void preloadStudioAudio();
    return;
  }

  if (modeChanged || muteChanged || !activeLoopSource) {
    startLoopForMode(mode, alignElapsedSec);
  }
}

export function stopAllOneShots(): void {
  for (const src of activeOneShots) {
    try {
      src.stop();
    } catch {
      // Ignore already finished sources
    }
  }
  activeOneShots.clear();
}

export function stopAllStudioAudio(): void {
  activeMode = 'off';
  stopActiveLoop(0.08);
  stopAllOneShots();
  stopHostSpeech();
}

/** Plays a crisp wooden/brass peg flapper tick scaled to wheel speed. */
export function playPegTick(muted: boolean, intensity = 0.7): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(760 + Math.random() * 140, now);
  osc.frequency.exponentialRampToValueAtTime(220, now + 0.032);

  const vol = Math.max(0.03, Math.min(0.18, 0.14 * intensity));
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.045);
}

/** Plays the subtle studio beat pulse on the last 5 seconds of betting countdown. */
export function playCountdownBeatTick(muted: boolean, secondsLeft: number): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const urgent = secondsLeft <= 3;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = urgent ? 'triangle' : 'sine';
  osc.frequency.setValueAtTime(urgent ? 880 : 660, now);
  osc.frequency.exponentialRampToValueAtTime(urgent ? 440 : 330, now + 0.06);

  gain.gain.setValueAtTime(urgent ? 0.14 : 0.09, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.09);
}

/** Plays the studio wheel launch hit from the uploaded MP3 (with swoosh fallback). */
export function playWheelLaunchWhoosh(muted: boolean): void {
  if (muted) return;
  if (
    playSpriteCue(STUDIO_AUDIO_CUES.launchSting, muted, {
      duckLoopMs: 700,
      duckFactor: 0.36,
    })
  ) {
    return;
  }

  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const bufferSize = Math.floor(ctx.sampleRate * 0.55);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(280, now);
  filter.frequency.exponentialRampToValueAtTime(1400, now + 0.25);
  filter.frequency.exponentialRampToValueAtTime(420, now + 0.55);
  filter.Q.value = 1.6;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.01, now);
  gain.gain.linearRampToValueAtTime(0.18, now + 0.14);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
}

/** Plays the golden Top Slot lock chime directly from the uploaded MP3. */
export function playTopSlotLockChime(muted: boolean): void {
  if (muted) return;
  if (
    playSpriteCue(STUDIO_AUDIO_CUES.topSlotChime, muted, {
      duckLoopMs: 550,
      duckFactor: 0.35,
    })
  ) {
    return;
  }

  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const t = now + idx * 0.055;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.25);
  });
}

/** Plays the second multiplier boost chime (used on DOUBLE/TRIPLE respins). */
export function playBoostLockChime(muted: boolean): void {
  if (muted) return;
  if (
    playSpriteCue(STUDIO_AUDIO_CUES.boostChime, muted, {
      duckLoopMs: 650,
      duckFactor: 0.3,
    })
  ) {
    return;
  }
  playTopSlotLockChime(muted);
}

/**
 * Plays the wheel stop fanfare / bonus reveal sting sliced directly from the
 * uploaded MP3, ducking the background loop cleanly on impact.
 */
export function playWheelStopFanfare(muted: boolean, isBonus: boolean): void {
  if (muted) return;
  const cue = isBonus ? STUDIO_AUDIO_CUES.bonusFanfare : STUDIO_AUDIO_CUES.winSting;
  if (
    playSpriteCue(cue, muted, {
      duckLoopMs: isBonus ? 1400 : 900,
      duckFactor: 0.18,
    })
  ) {
    return;
  }

  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = isBonus ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : [440, 554.37, 659.25];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isBonus ? 'triangle' : 'sine';
    const t = now + idx * 0.07;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(isBonus ? 0.12 : 0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + (isBonus ? 0.55 : 0.34));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + (isBonus ? 0.58 : 0.36));
  });
}

/**
 * Optional speech callout — skipped when the uploaded studio MP3 is loaded so
 * synthetic browser TTS never clashes with the real studio music & stings.
 */
export function speakHostCallout(text: string, muted: boolean): void {
  if (muted || decodedBuffer || typeof window === 'undefined') return;
  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = 1.06;
    utter.pitch = 1.02;
    utter.volume = 0.6;
    synth.speak(utter);
  } catch {
    // Gracefully ignore speech API restrictions
  }
}

export function stopHostSpeech(): void {
  if (typeof window === 'undefined') return;
  try {
    window.speechSynthesis?.cancel();
  } catch {
    // Ignore
  }
}
