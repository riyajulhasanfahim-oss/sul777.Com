// JILI Super Ace Audio Engine:
// Single gapless Super Ace BGM loop + real extracted Spin Hit & Card Land WAV SFX + female voice callouts

const SUPER_ACE_BGM_WAV = '/assets/audio/super_ace_bgm.wav';
const SUPER_ACE_SPIN_HIT_WAV = '/assets/audio/super_ace_spin_hit.wav';
const SUPER_ACE_CARD_LAND_WAV = '/assets/audio/super_ace_card_land.wav';

let saAudioCtx: AudioContext | null = null;
let musicMasterGain: GainNode | null = null;
let musicAnalyser: AnalyserNode | null = null;
let musicFreqBins: Uint8Array<ArrayBuffer> | null = null;
let sfxMasterGain: GainNode | null = null;
let sfxEchoInput: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;

let bgmBuffer: AudioBuffer | null = null;
let spinHitBuffer: AudioBuffer | null = null;
let cardLandBuffer: AudioBuffer | null = null;

let bgmLoadPromise: Promise<AudioBuffer | null> | null = null;
let sfxPreloadPromise: Promise<void> | null = null;
let activeBgmSource: AudioBufferSourceNode | null = null;

let isMusicDesired = false;
let isMusicMuted = false;
let isSfxMuted = false;
let isVoiceMuted = false;

const BGM_BASE_GAIN = 0.42;

function ensureAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;

    if (!saAudioCtx) {
      saAudioCtx = new Ctx();

      musicMasterGain = saAudioCtx.createGain();
      musicMasterGain.gain.value = isMusicMuted ? 0 : BGM_BASE_GAIN;
      musicAnalyser = saAudioCtx.createAnalyser();
      musicAnalyser.fftSize = 64;
      musicAnalyser.smoothingTimeConstant = 0.72;
      musicFreqBins = new Uint8Array(new ArrayBuffer(musicAnalyser.frequencyBinCount));
      musicMasterGain.connect(musicAnalyser);
      musicAnalyser.connect(saAudioCtx.destination);

      sfxMasterGain = saAudioCtx.createGain();
      sfxMasterGain.gain.value = isSfxMuted ? 0 : 0.72;
      sfxMasterGain.connect(saAudioCtx.destination);

      // Stereo-style casino hall delay/echo loop for win chimes & fanfare
      const delay = saAudioCtx.createDelay(0.5);
      delay.delayTime.value = 0.145;
      const feedback = saAudioCtx.createGain();
      feedback.gain.value = 0.24;
      const wetFilter = saAudioCtx.createBiquadFilter();
      wetFilter.type = 'highpass';
      wetFilter.frequency.value = 720;
      const wetGain = saAudioCtx.createGain();
      wetGain.gain.value = 0.26;

      sfxEchoInput = saAudioCtx.createGain();
      sfxEchoInput.gain.value = 1;
      sfxEchoInput.connect(sfxMasterGain);
      sfxEchoInput.connect(delay);
      delay.connect(wetFilter);
      wetFilter.connect(feedback);
      feedback.connect(delay);
      wetFilter.connect(wetGain);
      wetGain.connect(sfxMasterGain);

      // Pre-build short white noise buffer for lightning crackle
      const bufferSize = Math.floor(saAudioCtx.sampleRate * 0.35);
      noiseBuffer = saAudioCtx.createBuffer(1, bufferSize, saAudioCtx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }

    if (saAudioCtx.state === 'suspended') {
      saAudioCtx.resume().catch(() => {});
    }

    return saAudioCtx;
  } catch {
    return null;
  }
}

async function fetchDecodeAudio(ctx: AudioContext, url: string): Promise<AudioBuffer | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const arr = await res.arrayBuffer();
    return await ctx.decodeAudioData(arr);
  } catch {
    return null;
  }
}

function loadBgmBuffer(ctx: AudioContext): Promise<AudioBuffer | null> {
  if (bgmBuffer) return Promise.resolve(bgmBuffer);
  if (!bgmLoadPromise) {
    bgmLoadPromise = fetchDecodeAudio(ctx, SUPER_ACE_BGM_WAV).then((buf) => {
      if (buf) bgmBuffer = buf;
      bgmLoadPromise = null;
      return buf;
    });
  }
  return bgmLoadPromise;
}

export function preloadSuperAceAudio(): void {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  void loadBgmBuffer(ctx);
  if (!sfxPreloadPromise) {
    sfxPreloadPromise = Promise.all([
      fetchDecodeAudio(ctx, SUPER_ACE_SPIN_HIT_WAV).then((buf) => {
        if (buf) spinHitBuffer = buf;
      }),
      fetchDecodeAudio(ctx, SUPER_ACE_CARD_LAND_WAV).then((buf) => {
        if (buf) cardLandBuffer = buf;
      }),
    ]).then(() => undefined);
  }
}

function stopCurrentBgmSource(): void {
  if (!activeBgmSource) return;
  try {
    activeBgmSource.onended = null;
    activeBgmSource.stop();
    activeBgmSource.disconnect();
  } catch {
    // ignore already-stopped node
  }
  activeBgmSource = null;
}

function duckBgmTemporarily(ms = 900): void {
  if (!saAudioCtx || !musicMasterGain || isMusicMuted) return;
  const now = saAudioCtx.currentTime;
  musicMasterGain.gain.cancelScheduledValues(now);
  musicMasterGain.gain.setTargetAtTime(BGM_BASE_GAIN * 0.45, now, 0.04);
  musicMasterGain.gain.setTargetAtTime(BGM_BASE_GAIN, now + ms / 1000, 0.18);
}

export function startSuperAceMusic(): void {
  const ctx = ensureAudioContext();
  if (!ctx || !musicMasterGain) return;

  isMusicDesired = true;
  preloadSuperAceAudio();

  musicMasterGain.gain.setTargetAtTime(
    isMusicMuted ? 0 : BGM_BASE_GAIN,
    ctx.currentTime,
    0.05
  );

  if (isMusicMuted) {
    stopCurrentBgmSource();
    return;
  }

  // Strictly enforce ONE single BGM loop instance
  if (activeBgmSource) return;

  void loadBgmBuffer(ctx).then((buf) => {
    if (!buf || !saAudioCtx || !musicMasterGain) return;
    if (!isMusicDesired || isMusicMuted) return;
    if (activeBgmSource) return;

    const src = saAudioCtx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(musicMasterGain);
    src.onended = () => {
      if (activeBgmSource === src) {
        activeBgmSource = null;
      }
    };
    src.start(0);
    activeBgmSource = src;
  });
}

export function stopSuperAceMusic(_resetTime = true): void {
  isMusicDesired = false;
  stopCurrentBgmSource();
}

/** Real-time 0..1 bass/mid beat energy from the live Super Ace BGM loop */
export function getSuperAceMusicEnergy(): number {
  if (!musicAnalyser || !musicFreqBins || !activeBgmSource || isMusicMuted) return 0;
  try {
    musicAnalyser.getByteFrequencyData(musicFreqBins);
    let sum = 0;
    const count = Math.min(10, musicFreqBins.length);
    for (let i = 0; i < count; i++) {
      sum += musicFreqBins[i];
    }
    return Math.min(1, sum / (count * 185));
  } catch {
    return 0;
  }
}

export function setSuperAceAudioState(
  musicMuted: boolean,
  sfxMuted: boolean,
  voiceMuted = isVoiceMuted
): void {
  isMusicMuted = musicMuted;
  isSfxMuted = sfxMuted;
  isVoiceMuted = voiceMuted;
  if (musicMuted) {
    stopCurrentBgmSource();
  }
  if (isVoiceMuted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  if (saAudioCtx) {
    if (musicMasterGain) {
      musicMasterGain.gain.setTargetAtTime(
        musicMuted ? 0 : BGM_BASE_GAIN,
        saAudioCtx.currentTime,
        0.05
      );
    }
    if (sfxMasterGain) {
      sfxMasterGain.gain.setTargetAtTime(sfxMuted ? 0 : 0.72, saAudioCtx.currentTime, 0.04);
    }
  }
}

export function stopSuperAceVoice(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

export function speakSuperAceFemaleCallout(text: string): void {
  if (isVoiceMuted || isSfxMuted) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  duckBgmTemporarily(1100);

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices();
    const preferredFemale =
      voices.find((v) =>
        /samantha|victoria|karen|tessa|zira|jenny|aria|google uk english female|google us english|female|woman/i.test(
          v.name
        )
      ) || voices.find((v) => /^en/i.test(v.lang));

    if (preferredFemale) {
      utterance.voice = preferredFemale;
    }
    utterance.lang = 'en-US';
    utterance.pitch = 1.28; // Lively, excited female JILI casino announcer voice
    utterance.rate = 1.07;
    utterance.volume = 0.96;

    synth.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on restricted browsers
  }
}

export type SuperAceSfxType =
  | 'button'
  | 'introEntrance'
  | 'introDealCard'
  | 'introFinish'
  | 'spin'
  | 'reelStop'
  | 'cardDrop'
  | 'lightningStrike'
  | 'cascadeWin'
  | 'coinTick'
  | 'coinShower'
  | 'goldenFlip'
  | 'scatterLand'
  | 'freeSpinTrigger'
  | 'bigWin';

function playSampleBuffer(
  ctx: AudioContext,
  buf: AudioBuffer,
  gainAmount = 1.0,
  playbackRate = 1.0
) {
  if (!sfxMasterGain) return;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.playbackRate.value = playbackRate;
  const g = ctx.createGain();
  g.gain.value = gainAmount;
  src.connect(g);
  g.connect(sfxMasterGain);
  src.start(0);
}

export function playSuperAceSfx(type: SuperAceSfxType, comboStep = 0): void {
  if (isSfxMuted) return;
  const ctx = ensureAudioContext();
  if (!ctx || !sfxMasterGain) return;

  const now = ctx.currentTime;
  const outNode = sfxEchoInput || sfxMasterGain;

  const tone = (
    freq: number,
    endFreq: number,
    dur: number,
    delay = 0,
    wave: OscillatorType = 'triangle',
    vol = 0.22,
    useEcho = false
  ) => {
    const target = useEcho ? outNode : sfxMasterGain;
    if (!target) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now + delay);
    osc.frequency.exponentialRampToValueAtTime(Math.max(35, endFreq), now + delay + dur);

    gain.gain.setValueAtTime(0.001, now + delay);
    gain.gain.linearRampToValueAtTime(vol, now + delay + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);

    osc.connect(gain);
    gain.connect(target);
    osc.start(now + delay);
    osc.stop(now + delay + dur + 0.02);
  };

  const crackle = (dur: number, freq: number, vol = 0.16, delay = 0) => {
    if (!noiseBuffer || !sfxMasterGain) return;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = 1.4;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, now + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(outNode);
    src.start(now + delay);
    src.stop(now + delay + dur + 0.02);
  };

  switch (type) {
    case 'button':
      tone(960, 1340, 0.055, 0, 'sine', 0.16);
      break;

    case 'introEntrance':
      // Luminous casino stage spotlight reveal: silky air swoosh + rising golden bell shimmer
      crackle(0.26, 2600, 0.15, 0);
      tone(165, 62, 0.28, 0, 'sine', 0.34);
      [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, idx) => {
        tone(f, f * 1.03, 0.24, 0.03 + idx * 0.048, 'sine', 0.19, true);
      });
      break;

    case 'introDealCard':
      // Crisp card sliding out of the top shoe + subtle rising sparkle
      if (cardLandBuffer) {
        playSampleBuffer(ctx, cardLandBuffer, 0.84, 0.94 + Math.min(comboStep, 5) * 0.045);
      } else {
        tone(280 + comboStep * 40, 150, 0.06, 0, 'triangle', 0.24);
      }
      tone(1680 + comboStep * 220, 2350 + comboStep * 200, 0.05, 0, 'sine', 0.075, true);
      break;

    case 'introFinish':
      // Final royal golden shimmer chord once all 20 cards lock onto the table
      [1046.5, 1318.51, 1567.98, 2093].forEach((f, idx) => {
        tone(f, f * 1.015, 0.32, idx * 0.03, 'triangle', 0.16, true);
      });
      break;

    case 'spin':
      // Instant Spin Hit ("মারার আওয়াজ") using real extracted Super Ace spin click
      if (spinHitBuffer) {
        playSampleBuffer(ctx, spinHitBuffer, 0.95, 1.0);
      } else {
        tone(520, 170, 0.085, 0, 'triangle', 0.3);
        tone(1120, 740, 0.05, 0.045, 'sine', 0.22);
      }
      break;

    case 'reelStop':
      // Instant Column/Card Landing ("ঢুকার আওয়াজ") synced 1:1 with each stopping reel
      if (cardLandBuffer) {
        playSampleBuffer(ctx, cardLandBuffer, 0.92, 0.95 + comboStep * 0.025);
      } else {
        tone(250 + comboStep * 32, 130, 0.075, 0, 'triangle', 0.25);
      }
      break;

    case 'cardDrop':
      // Cascade replacement cards dropping in ("ঢুকার আওয়াজ")
      if (cardLandBuffer) {
        playSampleBuffer(ctx, cardLandBuffer, 0.78, 1.04);
      } else {
        tone(310, 140, 0.07, 0, 'triangle', 0.22);
      }
      break;

    case 'lightningStrike':
      // Crisp electric lightning snap + downward plasma zap
      crackle(0.16, 4200, 0.24, 0);
      tone(1900, 260, 0.14, 0, 'sawtooth', 0.13, true);
      tone(110, 46, 0.2, 0.02, 'sine', 0.32);
      break;

    case 'coinTick':
      tone(2750 + (comboStep % 3) * 180, 3600, 0.045, 0, 'sine', 0.09);
      break;

    case 'cascadeWin': {
      // Dramatic Super Ace impact + lightning sizzle + echo bell cascade + coin shimmer
      const pitchShift = Math.pow(1.12246, Math.min(comboStep, 4) * 2);
      tone(125, 45, 0.22, 0, 'sine', 0.38);
      crackle(0.1, 3600, 0.12, 0);
      tone(523.25 * pitchShift, 659.25 * pitchShift, 0.14, 0, 'triangle', 0.24, true);
      tone(659.25 * pitchShift, 783.99 * pitchShift, 0.16, 0.06, 'sine', 0.24, true);
      tone(783.99 * pitchShift, 1046.5 * pitchShift, 0.26, 0.12, 'sine', 0.27, true);
      [0.04, 0.1, 0.16, 0.22, 0.28].forEach((d, idx) => {
        tone(2400 + idx * 240, 3300 + idx * 200, 0.065, d, 'sine', 0.095, true);
      });
      break;
    }

    case 'coinShower':
      for (let i = 0; i < 14; i++) {
        const f = 2150 + (i % 6) * 290;
        tone(f, f * 1.16, 0.075, i * 0.05, 'sine', 0.11, true);
      }
      break;

    case 'goldenFlip':
      crackle(0.08, 4800, 0.11, 0);
      [880, 1108.73, 1318.51, 1760, 2093].forEach((f, idx) => {
        tone(f, f * 1.02, 0.16, idx * 0.038, 'sine', 0.2, true);
      });
      break;

    case 'scatterLand':
      tone(160, 58, 0.24, 0, 'sine', 0.38);
      tone(783.99, 1567.98, 0.28, 0.02, 'triangle', 0.24, true);
      break;

    case 'freeSpinTrigger':
      tone(140, 48, 0.3, 0, 'sine', 0.42);
      crackle(0.18, 3800, 0.18, 0);
      [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, idx) => {
        tone(f, f * 1.03, 0.26, idx * 0.065, 'sawtooth', 0.16, true);
      });
      break;

    case 'bigWin':
      // Full JILI Super Ace Jackpot Celebration: sub drop + lightning + brass fanfare + 18-coin rain
      tone(115, 40, 0.38, 0, 'sine', 0.45);
      crackle(0.22, 4200, 0.2, 0);
      [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093].forEach((f, idx) => {
        tone(f, f * 1.02, 0.28, idx * 0.055, 'triangle', 0.25, true);
        tone(f * 0.5, f * 0.5, 0.24, idx * 0.055, 'sawtooth', 0.1, false);
      });
      for (let i = 0; i < 18; i++) {
        const cf = 2200 + (i % 6) * 280;
        tone(cf, cf * 1.15, 0.08, 0.1 + i * 0.045, 'sine', 0.11, true);
      }
      break;
  }
}
