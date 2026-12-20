// Precision Web Audio + Speech Synthesis engine for Aviator Studio
// Fully guarded with try/catch so browser audio restrictions can NEVER interrupt gameplay.

let aviatorCtx: AudioContext | null = null;

interface EngineNodes {
  osc1: OscillatorNode;
  osc2: OscillatorNode;
  noise: AudioBufferSourceNode;
  filter: BiquadFilterNode;
  masterGain: GainNode;
}
let activeEngine: EngineNodes | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;

const getAudioCtx = (): AudioContext | null => {
  try {
    if (typeof window === 'undefined') return null;
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    if (!aviatorCtx) {
      aviatorCtx = new Ctx();
    }
    if (aviatorCtx.state === 'suspended') {
      aviatorCtx.resume().catch(() => {});
    }
    return aviatorCtx;
  } catch {
    return null;
  }
};

export const unlockAviatorAudio = () => {
  try {
    const ctx = getAudioCtx();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  } catch {
    // Ignore
  }
};

const getWhiteNoiseBuffer = (ctx: AudioContext): AudioBuffer | null => {
  try {
    if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
      return cachedNoiseBuffer;
    }
    const length = Math.max(1024, Math.floor(ctx.sampleRate * 2));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    cachedNoiseBuffer = buffer;
    return buffer;
  } catch {
    return null;
  }
};

export const stopAviatorSpeech = () => {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
};

export const playSplashIntro = (muted: boolean) => {
  if (muted) return;
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    [261.63, 329.63, 392.0, 523.25].forEach((freq, i) => {
      const t = now + i * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.06, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  } catch {
    // Never block splash
  }
};

export const playCountdownBeat = (
  num: 1 | 2 | 3,
  muted: boolean,
  voiceEnabled: boolean
) => {
  if (muted) return;

  try {
    const ctx = getAudioCtx();
    if (ctx) {
      const now = ctx.currentTime;
      const freqMap: Record<1 | 2 | 3, number> = {
        1: 523.25,
        2: 659.25,
        3: 783.99,
      };
      const freq = freqMap[num];

      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.06, now + 0.14);

      sub.type = 'sine';
      sub.frequency.setValueAtTime(freq * 0.5, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

      osc.connect(gain);
      sub.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      sub.start(now);
      osc.stop(now + 0.26);
      sub.stop(now + 0.26);
    }
  } catch {
    // Ignore audio error
  }

  if (voiceEnabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      const words: Record<1 | 2 | 3, string> = { 1: 'One', 2: 'Two', 3: 'Three' };
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(words[num]);
      utter.lang = 'en-US';
      utter.rate = 1.25;
      utter.pitch = 1.06;
      utter.volume = 0.85;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore speech block
    }
  }
};

export const playAviatorTakeoff = (muted: boolean) => {
  if (muted) return;
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const noiseBuf = getWhiteNoiseBuffer(ctx);
    if (noiseBuf) {
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 1.8;
      filter.frequency.setValueAtTime(220, now);
      filter.frequency.exponentialRampToValueAtTime(1400, now + 0.45);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.exponentialRampToValueAtTime(0.11, now + 0.12);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.58);
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.exponentialRampToValueAtTime(1046.5, now + 0.34);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  } catch {
    // Never interrupt takeoff
  }
};

export const startFlightEngineSound = (muted: boolean) => {
  stopFlightEngineSound();
  if (muted) return;

  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const noiseBuf = getWhiteNoiseBuffer(ctx);
    if (!noiseBuf) return;

    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const noise = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const masterGain = ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(92, now);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(184, now);

    noise.buffer = noiseBuf;
    noise.loop = true;

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, now);
    filter.Q.value = 1.4;

    const osc1Gain = ctx.createGain();
    osc1Gain.gain.value = 0.25;
    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.2;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.14;

    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.042, now + 0.35);

    osc1.connect(osc1Gain);
    osc2.connect(osc2Gain);
    noise.connect(noiseGain);

    osc1Gain.connect(filter);
    osc2Gain.connect(filter);
    noiseGain.connect(filter);

    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    noise.start(now);

    activeEngine = { osc1, osc2, noise, filter, masterGain };
  } catch {
    activeEngine = null;
  }
};

export const updateFlightEnginePitch = (multiplier: number, muted: boolean) => {
  try {
    if (muted) {
      if (activeEngine) stopFlightEngineSound();
      return;
    }
    if (!activeEngine || !aviatorCtx) return;

    const now = aviatorCtx.currentTime;
    const safeMult = Number.isFinite(multiplier) ? Math.max(1, multiplier) : 1;
    const climbFactor = Math.min(1.9, Math.log2(safeMult) * 0.35);
    const baseFreq = 92 * (1 + climbFactor * 0.65);

    activeEngine.osc1.frequency.setTargetAtTime(baseFreq, now, 0.08);
    activeEngine.osc2.frequency.setTargetAtTime(baseFreq * 2, now, 0.08);
    activeEngine.filter.frequency.setTargetAtTime(340 + climbFactor * 520, now, 0.08);
  } catch {
    // Ignore audio pitch error
  }
};

export const stopFlightEngineSound = () => {
  if (!activeEngine) return;
  const nodes = activeEngine;
  activeEngine = null;

  try {
    const ctx = aviatorCtx;
    if (ctx) {
      const now = ctx.currentTime;
      nodes.masterGain.gain.cancelScheduledValues(now);
      nodes.masterGain.gain.setTargetAtTime(0.0001, now, 0.04);
      window.setTimeout(() => {
        try {
          nodes.osc1.stop();
          nodes.osc2.stop();
          nodes.noise.stop();
          nodes.masterGain.disconnect();
        } catch {
          // Already stopped
        }
      }, 140);
    } else {
      nodes.osc1.stop();
      nodes.osc2.stop();
      nodes.noise.stop();
    }
  } catch {
    // Ignore cleanup errors
  }
};

export const playAviatorFlyAway = (muted: boolean) => {
  stopFlightEngineSound();
  if (muted) return;
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const noiseBuf = getWhiteNoiseBuffer(ctx);
    if (noiseBuf) {
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 1.6;
      filter.frequency.setValueAtTime(1600, now);
      filter.frequency.exponentialRampToValueAtTime(160, now + 0.52);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.exponentialRampToValueAtTime(0.14, now + 0.04);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.54);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.56);
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.45);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.5);
  } catch {
    // Ignore
  }
};

export const playAviatorCashout = (muted: boolean) => {
  if (muted) return;
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    [659.25, 880, 1174.66, 1567.98].forEach((freq, i) => {
      const t = now + i * 0.05;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.12, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  } catch {
    // Ignore
  }
};

export const playAviatorBetClick = (muted: boolean) => {
  if (muted) return;
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(720, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.06);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
  } catch {
    // Ignore
  }
};

export const stopAllAviatorAudio = () => {
  stopFlightEngineSound();
  stopAviatorSpeech();
};
