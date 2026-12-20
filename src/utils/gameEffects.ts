// Lightweight synthesized arcade audio (Web Audio API) & sparkle celebration helpers

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export type ArcadeSoundType = 'chip' | 'spin' | 'win' | 'bigwin' | 'laser' | 'card' | 'cashout' | 'crash';

export function playArcadeSound(type: ArcadeSoundType, muted = false): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playTone = (
    freq: number,
    endFreq: number,
    duration: number,
    delay = 0,
    oscType: OscillatorType = 'triangle',
    gainPeak = 0.08
  ) => {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = oscType;
      osc.frequency.setValueAtTime(freq, now + delay);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + delay + duration);

      gain.gain.setValueAtTime(0.001, now + delay);
      gain.gain.linearRampToValueAtTime(gainPeak, now + delay + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + duration + 0.02);
    } catch {
      // Ignore audio errors when browser blocks autoplay
    }
  };

  switch (type) {
    case 'chip':
      playTone(880, 1240, 0.06, 0, 'sine', 0.06);
      break;
    case 'spin':
      playTone(320, 640, 0.14, 0, 'triangle', 0.07);
      playTone(480, 760, 0.12, 0.07, 'sine', 0.05);
      break;
    case 'card':
      playTone(540, 320, 0.07, 0, 'sine', 0.06);
      break;
    case 'laser':
      playTone(980, 220, 0.12, 0, 'sawtooth', 0.05);
      break;
    case 'cashout':
      playTone(587, 880, 0.12, 0, 'triangle', 0.09);
      playTone(880, 1174, 0.18, 0.09, 'sine', 0.09);
      break;
    case 'win':
      playTone(523.25, 659.25, 0.12, 0, 'triangle', 0.08);
      playTone(659.25, 783.99, 0.14, 0.09, 'triangle', 0.08);
      playTone(783.99, 1046.5, 0.22, 0.18, 'sine', 0.09);
      break;
    case 'bigwin':
      playTone(523.25, 659.25, 0.12, 0, 'triangle', 0.09);
      playTone(659.25, 783.99, 0.12, 0.08, 'triangle', 0.09);
      playTone(783.99, 1046.5, 0.15, 0.16, 'triangle', 0.09);
      playTone(1046.5, 1318.5, 0.28, 0.25, 'sine', 0.1);
      break;
    case 'crash':
      playTone(260, 75, 0.24, 0, 'sawtooth', 0.09);
      playTone(180, 55, 0.28, 0.05, 'triangle', 0.08);
      break;
  }
}
