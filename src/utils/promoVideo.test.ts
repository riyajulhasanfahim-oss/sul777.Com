import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getActiveVideoSceneIndex,
  getSceneProgress,
  PROMO_VIDEO_SCENES,
} from './promoVideo';

test('getActiveVideoSceneIndex resolves scenes accurately across timeline and wraparound', () => {
  assert.equal(getActiveVideoSceneIndex(0), 0);
  assert.equal(getActiveVideoSceneIndex(2.95), 0);
  assert.equal(getActiveVideoSceneIndex(3.0), 1);
  assert.equal(getActiveVideoSceneIndex(6.5), 2);
  assert.equal(getActiveVideoSceneIndex(9.1), 3);
  assert.equal(getActiveVideoSceneIndex(14.9), 4);
  assert.equal(getActiveVideoSceneIndex(15.2), 0);
  assert.equal(getActiveVideoSceneIndex(-3), 0);
});

test('getSceneProgress returns bounded percentages per segment', () => {
  assert.equal(getSceneProgress(0, 0), 0);
  assert.equal(getSceneProgress(1.5, 0), 50);
  assert.equal(getSceneProgress(4, 0), 100);
  assert.equal(getSceneProgress(1, 1), 0);
  assert.equal(getSceneProgress(4.5, 1), 50);
  assert.equal(PROMO_VIDEO_SCENES.length, 5);
});
