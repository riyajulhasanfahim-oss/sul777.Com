let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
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

/** Plays the studio wheel launch whoosh when the host pushes the rim. */
export function playWheelLaunchWhoosh(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Filtered noise swoosh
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

/** Plays the golden Top Slot lock chime when the two reels lock on a multiplier. */
export function playTopSlotLockChime(muted: boolean): void {
  if (muted) return;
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

/** Plays a soft celebratory chord when the wheel stops and reveals the winner. */
export function playWheelStopFanfare(muted: boolean, isBonus: boolean): void {
  if (muted) return;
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
 * Triggers a realistic brief host voice callout via Web Speech API when available
 * and unmuted. Silently no-ops in headless/unsupported browsers.
 */
export function speakHostCallout(text: string, muted: boolean): void {
  if (muted || typeof window === 'undefined') return;
  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = 1.06;
    utter.pitch = 1.02;
    utter.volume = 0.72;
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
