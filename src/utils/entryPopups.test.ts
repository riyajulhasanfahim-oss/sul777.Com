import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getInitialEntryPopupStep,
  nextEntryPopupStep,
  shouldShowEntryPopupsOnLoad,
} from './entryPopups';

test('shouldShowEntryPopupsOnLoad shows popups on home routes and skips deep links', () => {
  assert.equal(shouldShowEntryPopupsOnLoad(''), true);
  assert.equal(shouldShowEntryPopupsOnLoad('#'), true);
  assert.equal(shouldShowEntryPopupsOnLoad('#top'), true);
  assert.equal(shouldShowEntryPopupsOnLoad('#lobby'), true);
  assert.equal(shouldShowEntryPopupsOnLoad('#admin'), false);
  assert.equal(shouldShowEntryPopupsOnLoad('#agent-dashboard'), false);
  assert.equal(shouldShowEntryPopupsOnLoad('#company-share'), false);
  assert.equal(shouldShowEntryPopupsOnLoad('#game/super-ace'), false);
});

test('entry popup state machine advances splash -> announcement -> app_download -> done', () => {
  assert.equal(getInitialEntryPopupStep(''), 'splash');
  assert.equal(getInitialEntryPopupStep('#admin'), 'done');

  const s1 = nextEntryPopupStep('splash', 'splash_complete');
  assert.equal(s1, 'announcement');

  const s2 = nextEntryPopupStep(s1, 'close_announcement');
  assert.equal(s2, 'app_download');

  const s3 = nextEntryPopupStep(s2, 'close_app_download');
  assert.equal(s3, 'done');

  assert.equal(nextEntryPopupStep('announcement', 'dismiss_all'), 'done');
  assert.equal(nextEntryPopupStep('done', 'close_announcement'), 'done');
});
