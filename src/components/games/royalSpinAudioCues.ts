export const ROYAL_SPIN_AUDIO_URL = '/assets/aistudio/video_music_6b758562.mp3';
export const ROYAL_SPIN_AUDIO_DURATION_SEC = 99.657;

export interface StudioAudioCueSpec {
  id: string;
  startSec: number;
  endSec: number;
  fadeInSec: number;
  fadeOutSec: number;
  gain: number;
  playbackRate: number;
  crossfadeSec?: number;
  loop?: boolean;
}

/**
 * Sample-accurate slice map derived from the RMS & peak envelope of
 * /assets/aistudio/video_music_6b758562.mp3 (99.657s, 44.1kHz mono).
 *
 * Beat verification in 19.90s–23.90s:
 *   19.95s (-21.3 dB), 20.95s (-19.8 dB), 21.95s (-21.0 dB), 22.95s (-21.2 dB)
 *   -> Exact 1.000s downbeat grid matching the 1-second betting countdown ring.
 */
export const STUDIO_AUDIO_CUES = {
  bettingLoop: {
    id: 'bettingLoop',
    startSec: 19.9,
    endSec: 23.9,
    fadeInSec: 0.25,
    fadeOutSec: 0.22,
    gain: 0.34,
    playbackRate: 1.0,
    crossfadeSec: 0.14,
    loop: true,
  },
  spinLoop: {
    id: 'spinLoop',
    startSec: 19.9,
    endSec: 23.9,
    fadeInSec: 0.12,
    fadeOutSec: 0.18,
    gain: 0.44,
    playbackRate: 1.06,
    crossfadeSec: 0.12,
    loop: true,
  },
  bonusLoop: {
    id: 'bonusLoop',
    startSec: 19.9,
    endSec: 27.9,
    fadeInSec: 0.2,
    fadeOutSec: 0.25,
    gain: 0.32,
    playbackRate: 1.03,
    crossfadeSec: 0.16,
    loop: true,
  },
  launchSting: {
    id: 'launchSting',
    startSec: 72.05,
    endSec: 73.15,
    fadeInSec: 0.02,
    fadeOutSec: 0.22,
    gain: 0.56,
    playbackRate: 1.0,
  },
  topSlotChime: {
    id: 'topSlotChime',
    startSec: 64.55,
    endSec: 65.25,
    fadeInSec: 0.015,
    fadeOutSec: 0.16,
    gain: 0.52,
    playbackRate: 1.0,
  },
  boostChime: {
    id: 'boostChime',
    startSec: 65.9,
    endSec: 66.65,
    fadeInSec: 0.015,
    fadeOutSec: 0.18,
    gain: 0.56,
    playbackRate: 1.0,
  },
  winSting: {
    id: 'winSting',
    startSec: 38.5,
    endSec: 39.45,
    fadeInSec: 0.02,
    fadeOutSec: 0.26,
    gain: 0.62,
    playbackRate: 1.0,
  },
  bonusFanfare: {
    id: 'bonusFanfare',
    startSec: 78.0,
    endSec: 79.45,
    fadeInSec: 0.02,
    fadeOutSec: 0.3,
    gain: 0.68,
    playbackRate: 1.0,
  },
} as const satisfies Record<string, StudioAudioCueSpec>;

export type StudioAudioCueName = keyof typeof STUDIO_AUDIO_CUES;
export type StudioMusicMode = 'off' | 'betting' | 'spinning' | 'bonus';

export function getCueDurationSec(cue: StudioAudioCueSpec): number {
  return Math.max(0, cue.endSec - cue.startSec);
}

/**
 * Computes an offset within the 4-second 1.000s-beat loop so that starting
 * or resuming during a countdown locks downbeats to whole seconds.
 */
export function computeBeatAlignedOffset(
  elapsedSec: number,
  loopDurationSec: number
): number {
  if (!Number.isFinite(elapsedSec) || !Number.isFinite(loopDurationSec) || loopDurationSec <= 0) {
    return 0;
  }
  const mod = ((elapsedSec % loopDurationSec) + loopDurationSec) % loopDurationSec;
  return Number(mod.toFixed(4));
}

/**
 * Validates that every cue stays strictly inside the MP3 duration and has safe
 * non-overlapping fade envelopes.
 */
export function isCueSpecValid(
  cue: StudioAudioCueSpec,
  mediaDurationSec: number = ROYAL_SPIN_AUDIO_DURATION_SEC
): boolean {
  const dur = cue.endSec - cue.startSec;
  if (dur <= 0.1) return false;
  if (cue.startSec < 0 || cue.endSec > mediaDurationSec) return false;
  if (cue.fadeInSec < 0 || cue.fadeOutSec < 0) return false;
  if (cue.fadeInSec + cue.fadeOutSec >= dur) return false;
  if (cue.gain <= 0 || cue.gain > 1) return false;
  if (cue.playbackRate < 0.5 || cue.playbackRate > 2) return false;
  if (cue.crossfadeSec !== undefined && (cue.crossfadeSec < 0 || cue.crossfadeSec >= dur / 2)) {
    return false;
  }
  return true;
}
