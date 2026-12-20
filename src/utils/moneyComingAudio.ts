// Dedicated Money Coming Audio Engine:
// Plays ONLY the user's Money Coming MP3 with automatic silence-trimming for instant start,
// guarantees Super Ace audio is completely stopped, exposes real-time AnalyserNode beat energy,
// and synthesizes clean Money Coming SFX & celebratory chimes.

import {
  setSuperAceAudioState,
  stopSuperAceMusic,
  stopSuperAceVoice,
} from './superAceAudio';

const MONEY_COMING_BGM_URL =
  '/assets/aistudio/screen-20261213-075537__converted_by_happyscribe.com___1__9477f1c4.mp3';

let mcCtx: AudioContext | null = null;
let bgmGain: GainNode | null = null;
let bgmAnalyser: AnalyserNode | null = null;
let freqData: Uint8Array<ArrayBuffer> | null = null;
let sfxGain: GainNode | null = null;

let bgmBuffer: AudioBuffer | null = null;
let bgmTrimStartSec = 0;
let bgmLoadPromise: Promise<AudioBuffer | null> | null = null;
let activeSource: AudioBufferSourceNode | null = null;
let startTicket = 0;

let isDesired = false;
let isMuted = false;

const BGM_VOLUME = 0.56;

function silenceSuperAceEngine(): void {
  stopSuperAceMusic(true);
  stopSuperAceVoice();
  setSuperAceAudioState(true, true, true);
}

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;

    if (!mcCtx) {
      mcCtx = new Ctx();
      bgmGain = mcCtx.createGain();
      bgmGain.gain.value = isMuted ? 0 : BGM_VOLUME;

      bgmAnalyser = mcCtx.createAnalyser();
      bgmAnalyser.fftSize = 64;
      bgmAnalyser.smoothingTimeConstant = 0.72;
      freqData = new Uint8Array(new ArrayBuffer(bgmAnalyser.frequencyBinCount));

      bgmGain.connect(bgmAnalyser);
      bgmAnalyser.connect(mcCtx.destination);

      sfxGain = mcCtx.createGain();
      sfxGain.gain.value = isMuted ? 0 : 0.78;
      sfxGain.connect(mcCtx.destination);
    }

    if (mcCtx.state === 'suspended') {
      mcCtx.resume().catch(() => {});
    }
    return mcCtx;
  } catch {
    return null;
  }
}

/** Detect leading silence so the MP3 starts right on the first musical beat */
function detectAudioStartOffset(buffer: AudioBuffer): number {
  try {
    const data = buffer.getChannelData(0);
    const sampleRate = buffer.sampleRate;
    const step = 64;
    for (let i = 0; i < data.length; i += step) {
      if (Math.abs(data[i]) > 0.015) {
        return Math.max(0, i / sampleRate - 0.04);
      }
    }
  } catch {
    // fallback to 0
  }
  return 0;
}

function loadBgm(ctx: AudioContext): Promise<AudioBuffer | null> {
  if (bgmBuffer) return Promise.resolve(bgmBuffer);
  if (!bgmLoadPromise) {
    bgmLoadPromise = fetch(MONEY_COMING_BGM_URL)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((arr) => (arr ? ctx.decodeAudioData(arr) : null))
      .then((decoded) => {
        if (decoded) {
          bgmBuffer = decoded;
          bgmTrimStartSec = detectAudioStartOffset(decoded);
        }
        bgmLoadPromise = null;
        return decoded;
      })
      .catch(() => {
        bgmLoadPromise = null;
        return null;
      });
  }
  return bgmLoadPromise;
}

function stopSource(): void {
  if (!activeSource) return;
  try {
    activeSource.onended = null;
    activeSource.stop();
    activeSource.disconnect();
  } catch {
    // ignore
  }
  activeSource = null;
}

export function preloadMoneyComingMusic(): void {
  silenceSuperAceEngine();
  const ctx = ensureContext();
  if (!ctx) return;
  void loadBgm(ctx);
}

export function startMoneyComingMusic(): void {
  // Always ensure Super Ace music & SFX are completely off inside Money Coming
  silenceSuperAceEngine();

  const ctx = ensureContext();
  if (!ctx || !bgmGain) return;

  isDesired = true;
  bgmGain.gain.setTargetAtTime(isMuted ? 0 : BGM_VOLUME, ctx.currentTime, 0.05);

  if (isMuted) {
    startTicket++;
    stopSource();
    return;
  }

  // Strictly ONE single Money Coming MP3 track playing at any time
  if (activeSource) return;

  const myTicket = ++startTicket;

  void loadBgm(ctx).then((buf) => {
    if (!buf || !mcCtx || !bgmGain) return;
    if (myTicket !== startTicket || !isDesired || isMuted || activeSource) return;

    try {
      stopSource();
      const src = mcCtx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.loopStart = bgmTrimStartSec;
      src.loopEnd = buf.duration;
      src.connect(bgmGain);
      src.onended = () => {
        if (activeSource === src) activeSource = null;
      };
      src.start(0, bgmTrimStartSec);
      activeSource = src;
    } catch {
      // ignore playback failure
    }
  });
}

export function stopMoneyComingMusic(): void {
  isDesired = false;
  startTicket++;
  stopSource();
}

export function setMoneyComingMuted(muted: boolean): void {
  isMuted = muted;
  if (muted) {
    stopSource();
  }
  if (mcCtx) {
    if (bgmGain) {
      bgmGain.gain.setTargetAtTime(muted ? 0 : BGM_VOLUME, mcCtx.currentTime, 0.04);
    }
    if (sfxGain) {
      sfxGain.gain.setTargetAtTime(muted ? 0 : 0.78, mcCtx.currentTime, 0.04);
    }
  }
  if (!muted && isDesired) {
    startMoneyComingMusic();
  }
}

/** Real-time 0..1 beat energy from the user's Money Coming MP3 */
export function getMoneyComingMusicEnergy(): number {
  if (!bgmAnalyser || !freqData || !activeSource || isMuted) return 0;
  try {
    bgmAnalyser.getByteFrequencyData(freqData);
    let weighted = 0;
    const count = Math.min(12, freqData.length);
    for (let i = 0; i < count; i++) {
      // Emphasize bass & rhythmic percussive transients
      const weight = i < 4 ? 1.35 : 0.85;
      weighted += freqData[i] * weight;
    }
    return Math.min(1, weighted / (count * 175));
  } catch {
    return 0;
  }
}

/**
 * Rich, sparkling royal fanfare + metallic crown lock-in chime when upgrading Bet Tier!
 * Higher tiers (0..4) play progressively grander, brighter royal chords & sparkle arpeggios.
 */
export function playMoneyComingTierUpgrade(tierIndex: number, isUpgrade = true): void {
  if (isMuted) return;
  const ctx = ensureContext();
  if (!ctx || !sfxGain) return;

  try {
    const now = ctx.currentTime;
    const clampedTier = Math.max(0, Math.min(4, tierIndex));

    // Duck BGM briefly so the royal crown chime pops crisply
    if (bgmGain) {
      bgmGain.gain.cancelScheduledValues(now);
      bgmGain.gain.setTargetAtTime(BGM_VOLUME * 0.48, now, 0.03);
      bgmGain.gain.setTargetAtTime(BGM_VOLUME, now + 0.65, 0.18);
    }

    // 1. Metallic Golden Lock-In Impact Thump
    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.type = 'triangle';
    thump.frequency.setValueAtTime(isUpgrade ? 185 + clampedTier * 22 : 160, now);
    thump.frequency.exponentialRampToValueAtTime(58, now + 0.16);
    thumpGain.gain.setValueAtTime(0.32, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    thump.connect(thumpGain);
    thumpGain.connect(sfxGain);
    thump.start(now);
    thump.stop(now + 0.19);

    // 2. Royal Brass-Bell Rising Arpeggio scaled by Bet Tier
    const tierScales: number[][] = [
      [523.25, 659.25, 783.99], // Bet 1 (C5-E5-G5)
      [587.33, 739.99, 880.0, 1174.66], // Bet 5 (D Major Emerald Coronet)
      [659.25, 830.61, 987.77, 1318.51, 1661.22], // Bet 10 (E Major Royal King)
      [698.46, 880.0, 1046.5, 1396.91, 1760.0, 2093.0], // Bet 50 (F Major Sovereign Wings)
      [783.99, 987.77, 1174.66, 1567.98, 1975.53, 2349.32, 3135.96], // Bet 100 (G Major Supreme Emperor)
    ];

    const notes = isUpgrade ? tierScales[clampedTier] : [...tierScales[clampedTier]].reverse().slice(0, 3);
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const g = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      harm.type = 'triangle';
      harm.frequency.setValueAtTime(freq * 2, t);

      const peak = 0.2 + clampedTier * 0.025;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.42 + clampedTier * 0.06);

      const harmGain = ctx.createGain();
      harmGain.gain.value = 0.28;

      osc.connect(g);
      harm.connect(harmGain);
      harmGain.connect(g);
      g.connect(sfxGain!);

      osc.start(t);
      harm.start(t);
      osc.stop(t + 0.52 + clampedTier * 0.06);
      harm.stop(t + 0.52 + clampedTier * 0.06);
    });

    // 3. Crystalline Diamond Shimmer Tail for Tier 2+ (Bet 10, 50, 100)
    if (isUpgrade && clampedTier >= 2) {
      const sparkles = [2637, 3136, 3520, 4186];
      sparkles.forEach((sf, i) => {
        const t = now + 0.22 + i * 0.045;
        const sOsc = ctx.createOscillator();
        const sGain = ctx.createGain();
        sOsc.type = 'sine';
        sOsc.frequency.setValueAtTime(sf, t);
        sGain.gain.setValueAtTime(0.0001, t);
        sGain.gain.linearRampToValueAtTime(0.09 + clampedTier * 0.015, t + 0.01);
        sGain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
        sOsc.connect(sGain);
        sGain.connect(sfxGain!);
        sOsc.start(t);
        sOsc.stop(t + 0.26);
      });
    }
  } catch {
    // ignore audio errors
  }
}

/**
 * Explosive BIG WIN / MEGA WIN / SUPER WIN celebration fanfare:
 * Sub-bass boom + triumphant brass chord progression + shimmering cascade of golden coins.
 */
export function playMoneyComingWinCelebration(level: 'big' | 'mega' | 'super'): void {
  if (isMuted) return;
  const ctx = ensureContext();
  if (!ctx || !sfxGain) return;

  try {
    const now = ctx.currentTime;

    // Duck background MP3 cleanly so the jackpot fanfare shines
    if (bgmGain) {
      bgmGain.gain.cancelScheduledValues(now);
      bgmGain.gain.setTargetAtTime(BGM_VOLUME * 0.34, now, 0.04);
      bgmGain.gain.setTargetAtTime(BGM_VOLUME, now + 2.1, 0.35);
    }

    // 1. Deep Cinema Impact Boom
    const boom = ctx.createOscillator();
    const boomGain = ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(level === 'super' ? 165 : level === 'mega' ? 145 : 125, now);
    boom.frequency.exponentialRampToValueAtTime(38, now + 0.34);
    boomGain.gain.setValueAtTime(0.45, now);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    boom.connect(boomGain);
    boomGain.connect(sfxGain);
    boom.start(now);
    boom.stop(now + 0.4);

    // 2. Triumphant Casino Brass Fanfare Chords
    const chords: Record<'big' | 'mega' | 'super', number[]> = {
      big: [523.25, 659.25, 783.99, 1046.5, 1318.51],
      mega: [587.33, 739.99, 880.0, 1174.66, 1479.98, 1760.0],
      super: [659.25, 830.61, 987.77, 1318.51, 1661.22, 1975.53, 2637.02],
    };

    const notes = chords[level];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.07;
      const osc = ctx.createOscillator();
      const saw = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      saw.type = 'sawtooth';
      saw.frequency.setValueAtTime(freq * 0.5, t);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2800, t);
      filter.frequency.exponentialRampToValueAtTime(1100, t + 0.65);

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.22, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.72);

      const sawGain = ctx.createGain();
      sawGain.gain.value = 0.25;

      osc.connect(filter);
      saw.connect(sawGain);
      sawGain.connect(filter);
      filter.connect(g);
      g.connect(sfxGain!);

      osc.start(t);
      saw.start(t);
      osc.stop(t + 0.75);
      saw.stop(t + 0.75);
    });

    // 3. Cascading Golden Coin Fountain Clinks
    const coinCount = level === 'super' ? 14 : level === 'mega' ? 11 : 8;
    for (let i = 0; i < coinCount; i++) {
      const t = now + 0.12 + i * 0.085;
      const cOsc = ctx.createOscillator();
      const cGain = ctx.createGain();
      const basePitch = 2100 + ((i * 290) % 1500);
      cOsc.type = 'sine';
      cOsc.frequency.setValueAtTime(basePitch, t);
      cOsc.frequency.exponentialRampToValueAtTime(basePitch * 1.18, t + 0.05);
      cGain.gain.setValueAtTime(0.0001, t);
      cGain.gain.linearRampToValueAtTime(0.11, t + 0.008);
      cGain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      cOsc.connect(cGain);
      cGain.connect(sfxGain);
      cOsc.start(t);
      cOsc.stop(t + 0.15);
    }
  } catch {
    // ignore audio errors
  }
}

/** Crisp metallic gold coin tick synced with the rolling BIG/MEGA WIN counter */
export function playMoneyComingCoinTick(progress = 0.5): void {
  if (isMuted) return;
  const ctx = ensureContext();
  if (!ctx || !sfxGain) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const freq = 1480 + Math.min(1, Math.max(0, progress)) * 1150;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.24, now + 0.035);
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.06);
  } catch {
    // ignore
  }
}

/** Electric fiery comet / RESPIN lightning zap when bonus triggers or numbers fly up */
export function playMoneyComingCometZap(): void {
  if (isMuted) return;
  const ctx = ensureContext();
  if (!ctx || !sfxGain) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(1680, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.34);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.Q.value = 1.8;

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    osc.connect(filter);
    filter.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.38);
  } catch {
    // ignore
  }
}

export type MoneyComingSfxType = 'button' | 'spin' | 'reelStop' | 'win' | 'entrance';

/** Clean, dedicated Money Coming cabinet SFX (100% independent from Super Ace audio) */
export function playMoneyComingSfx(type: MoneyComingSfxType): void {
  if (isMuted) return;
  const ctx = ensureContext();
  if (!ctx || !sfxGain) return;

  try {
    const now = ctx.currentTime;
    const tone = (
      startHz: number,
      endHz: number,
      dur: number,
      delay = 0,
      wave: OscillatorType = 'sine',
      vol = 0.16
    ) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(startHz, now + delay);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endHz), now + delay + dur);
      g.gain.setValueAtTime(0.001, now + delay);
      g.gain.linearRampToValueAtTime(vol, now + delay + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      osc.connect(g);
      g.connect(sfxGain!);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
    };

    switch (type) {
      case 'button':
        tone(880, 1280, 0.055, 0, 'sine', 0.14);
        break;
      case 'spin':
        tone(420, 180, 0.075, 0, 'triangle', 0.22);
        tone(960, 640, 0.045, 0.035, 'sine', 0.14);
        break;
      case 'reelStop':
        tone(220, 95, 0.08, 0, 'triangle', 0.24);
        tone(540, 320, 0.04, 0, 'sine', 0.11);
        break;
      case 'win':
        [587.33, 739.99, 880, 1174.66].forEach((f, idx) => {
          tone(f, f * 1.03, 0.2, idx * 0.055, 'triangle', 0.18);
        });
        break;
      case 'entrance':
        [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, idx) => {
          tone(f, f * 1.02, 0.22, idx * 0.045, 'sine', 0.16);
        });
        break;
    }
  } catch {
    // ignore
  }
}
