// Tactical Web Audio Synthesizer for Call of Honor Military Slot Game
// 100% self-contained, zero external dependencies, low-latency mobile unlock.

let cohCtx: AudioContext | null = null;
let cohSfxGain: GainNode | null = null;
let cohMuted = false;

function getCohCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;

    if (!cohCtx) {
      cohCtx = new Ctx();
      cohSfxGain = cohCtx.createGain();
      cohSfxGain.gain.value = cohMuted ? 0 : 0.72;
      cohSfxGain.connect(cohCtx.destination);
    }

    if (cohCtx.state === 'suspended') {
      cohCtx.resume().catch(() => {});
    }
    return cohCtx;
  } catch {
    return null;
  }
}

export function setCallOfHonorMuted(muted: boolean): void {
  cohMuted = muted;
  if (cohCtx && cohSfxGain) {
    cohSfxGain.gain.setTargetAtTime(muted ? 0 : 0.72, cohCtx.currentTime, 0.03);
  }
}

export type CohSfxType =
  | 'button'
  | 'spin'
  | 'reelStop'
  | 'cascade'
  | 'wildTransform'
  | 'scatter'
  | 'win'
  | 'bigWin'
  | 'loss'
  | 'coinTick'
  | 'gunshot'
  | 'crateHit'
  | 'reload';

export function playCallOfHonorSfx(type: CohSfxType, step = 0): void {
  if (cohMuted) return;
  const ctx = getCohCtx();
  if (!ctx || !cohSfxGain) return;

  try {
    const now = ctx.currentTime;

    const tone = (
      startHz: number,
      endHz: number,
      dur: number,
      delay = 0,
      wave: OscillatorType = 'triangle',
      vol = 0.2
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(startHz, now + delay);
      osc.frequency.exponentialRampToValueAtTime(Math.max(35, endHz), now + delay + dur);

      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.linearRampToValueAtTime(vol, now + delay + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);

      osc.connect(gain);
      gain.connect(cohSfxGain!);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
    };

    const burstNoise = (dur: number, filterHz: number, vol = 0.14, delay = 0) => {
      const sampleCount = Math.max(128, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        ch[i] = Math.random() * 2 - 1;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = filterHz;
      filter.Q.value = 1.3;

      const g = ctx.createGain();
      g.gain.setValueAtTime(vol, now + delay);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);

      src.connect(filter);
      filter.connect(g);
      g.connect(cohSfxGain!);
      src.start(now + delay);
      src.stop(now + delay + dur + 0.02);
    };

    switch (type) {
      case 'button':
        // Crisp steel trigger click
        tone(760, 1120, 0.045, 0, 'triangle', 0.14);
        break;

      case 'spin':
        // Tactical bolt rack + mechanical drum spin start
        burstNoise(0.08, 1800, 0.12, 0);
        tone(340, 145, 0.09, 0, 'sawtooth', 0.16);
        tone(620, 410, 0.05, 0.04, 'triangle', 0.13);
        break;

      case 'reelStop':
        // Heavy armored column lock-in thud
        tone(165 + step * 18, 62, 0.09, 0, 'triangle', 0.25);
        burstNoise(0.035, 1100 + step * 180, 0.08, 0);
        break;

      case 'cascade':
        // Supply crate drop & slam
        tone(240, 88, 0.1, 0, 'triangle', 0.2);
        break;

      case 'wildTransform':
        // Metallic gold shield charge
        tone(520, 1240, 0.16, 0, 'sine', 0.2);
        tone(780, 1560, 0.18, 0.05, 'triangle', 0.15);
        break;

      case 'scatter':
        // Radar lock & tactical airstrike flyby
        tone(440, 1480, 0.26, 0, 'sawtooth', 0.16);
        burstNoise(0.28, 2200, 0.15, 0.04);
        [783.99, 987.77, 1318.51].forEach((f, idx) => {
          tone(f, f * 1.03, 0.22, 0.08 + idx * 0.06, 'triangle', 0.18);
        });
        break;

      case 'win': {
        // Victorious brass horn & coin chime scaled by cascade multiplier step
        const multBoost = Math.pow(1.06, Math.min(step, 5));
        tone(130, 52, 0.18, 0, 'sine', 0.28);
        [440, 554.37, 659.25, 880].forEach((f, idx) => {
          tone(f * multBoost, f * multBoost * 1.02, 0.22, idx * 0.05, 'triangle', 0.18);
        });
        [0.06, 0.12, 0.18].forEach((d, idx) => {
          tone(2100 + idx * 280, 2900 + idx * 240, 0.07, d, 'sine', 0.09);
        });
        break;
      }

      case 'bigWin':
        // Full tactical victory brass fanfare + shell-casing coin shower
        tone(110, 40, 0.35, 0, 'sine', 0.38);
        burstNoise(0.2, 3200, 0.16, 0);
        [440, 554.37, 659.25, 880, 1108.73, 1318.51].forEach((f, idx) => {
          tone(f, f * 1.02, 0.3, idx * 0.06, 'triangle', 0.22);
          tone(f * 0.5, f * 0.5, 0.26, idx * 0.06, 'sawtooth', 0.1);
        });
        for (let i = 0; i < 12; i++) {
          const cf = 1950 + (i % 5) * 320;
          tone(cf, cf * 1.15, 0.08, 0.12 + i * 0.05, 'sine', 0.1);
        }
        break;

      case 'coinTick':
        tone(1620 + Math.min(1, step) * 950, 2400, 0.045, 0, 'sine', 0.08);
        break;

      case 'loss':
        // Subtle low muted tactical thump for 0-win spin
        tone(145, 72, 0.12, 0, 'sine', 0.12);
        break;

      case 'gunshot':
        // Punchy tactical rifle shot + crack + metallic shell ping
        burstNoise(0.09, 2600, 0.34, 0);
        burstNoise(0.15, 950, 0.22, 0.01);
        tone(220, 48, 0.11, 0, 'sawtooth', 0.32);
        tone(3400, 2100, 0.055, 0.09, 'sine', 0.07);
        break;

      case 'crateHit':
        // Supply target crack + tactical coin reward ping
        burstNoise(0.06, 1900, 0.2, 0);
        tone(980, 1480, 0.12, 0.02, 'triangle', 0.18);
        tone(1567.98, 2093, 0.14, 0.08, 'sine', 0.14);
        break;

      case 'reload':
        // Crisp magazine snap & bolt slide
        tone(420, 680, 0.05, 0, 'triangle', 0.15);
        tone(680, 960, 0.06, 0.08, 'triangle', 0.16);
        break;
    }
  } catch {
    // ignore Web Audio errors on restricted devices
  }
}
