import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ROYAL_SPIN_AUDIO_DURATION_SEC,
  ROYAL_SPIN_AUDIO_URL,
  STUDIO_AUDIO_CUES,
  computeBeatAlignedOffset,
  getCueDurationSec,
  isCueSpecValid,
} from './royalSpinAudioCues.ts';

test('audio URL points to the uploaded MP3 asset directly', () => {
  assert.equal(ROYAL_SPIN_AUDIO_URL, '/assets/aistudio/video_music_6b758562.mp3');
});

test('all studio audio cues stay within MP3 bounds with clean fade envelopes', () => {
  for (const [name, cue] of Object.entries(STUDIO_AUDIO_CUES)) {
    assert.equal(
      isCueSpecValid(cue, ROYAL_SPIN_AUDIO_DURATION_SEC),
      true,
      `Cue "${name}" has invalid bounds or fade envelope`
    );
  }
});

test('betting and spin loops match exact 4.000s (4-beat) musical phrase length', () => {
  assert.equal(Number(getCueDurationSec(STUDIO_AUDIO_CUES.bettingLoop).toFixed(3)), 4.0);
  assert.equal(Number(getCueDurationSec(STUDIO_AUDIO_CUES.spinLoop).toFixed(3)), 4.0);
  assert.equal(Number(getCueDurationSec(STUDIO_AUDIO_CUES.bonusLoop).toFixed(3)), 8.0);
});

test('beat-aligned offset wraps safely inside loop duration', () => {
  assert.equal(computeBeatAlignedOffset(0, 4), 0);
  assert.equal(computeBeatAlignedOffset(1, 4), 1);
  assert.equal(computeBeatAlignedOffset(5, 4), 1);
  assert.equal(computeBeatAlignedOffset(30, 4), 2);
  assert.equal(computeBeatAlignedOffset(-1, 4), 3);
  assert.equal(computeBeatAlignedOffset(Number.NaN, 4), 0);
});
