import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatWinnerAmount,
  getGameDisplayTitle,
  getProviderShortLabel,
  LIVE_WINNERS_FEED,
  nextWinnerSlice,
  splitJackpotDigits,
  toggleFavoriteGameId,
  toBengaliDigits,
} from './soulLobby';

test('splitJackpotDigits pads and splits into fixed width array', () => {
  assert.deepEqual(splitJackpotDigits(410163314, 9), ['4', '1', '0', '1', '6', '3', '3', '1', '4']);
  assert.deepEqual(splitJackpotDigits(123, 6), ['0', '0', '0', '1', '2', '3']);
  assert.deepEqual(splitJackpotDigits(-50, 4), ['0', '0', '0', '0']);
});

test('toBengaliDigits converts numeric strings accurately', () => {
  assert.equal(toBengaliDigits('+1888'), '+১৮৮৮');
  assert.equal(toBengaliDigits(2026), '২০২৬');
});

test('toggleFavoriteGameId adds and removes game IDs immutably', () => {
  const first = toggleFavoriteGameId([], 'super-ace');
  assert.deepEqual(first, ['super-ace']);
  const second = toggleFavoriteGameId(first, 'aviator-studio');
  assert.deepEqual(second, ['super-ace', 'aviator-studio']);
  const third = toggleFavoriteGameId(second, 'super-ace');
  assert.deepEqual(third, ['aviator-studio']);
});

test('getGameDisplayTitle returns Bengali title in bn mode and original in en mode', () => {
  assert.equal(getGameDisplayTitle({ id: 'super-ace', title: 'Super Ace' }, 'bn'), 'সুপার এইস');
  assert.equal(getGameDisplayTitle({ id: 'super-ace', title: 'Super Ace' }, 'en'), 'Super Ace');
  assert.equal(getGameDisplayTitle({ id: 'unknown-game', title: 'Custom' }, 'bn'), 'Custom');
});

test('getProviderShortLabel compacts provider badge names cleanly', () => {
  assert.equal(getProviderShortLabel('Pragmatic Play'), 'PP');
  assert.equal(getProviderShortLabel('PG Soft'), 'PG');
  assert.equal(getProviderShortLabel('Spribe Studio'), 'SPRIBE');
  assert.equal(getProviderShortLabel('FA CHAI'), 'FC');
  assert.equal(getProviderShortLabel('JAYA9 Tactical'), 'SUL');
  assert.equal(getProviderShortLabel('Joya9 Sports'), 'SUL');
});

test('formatWinnerAmount and nextWinnerSlice handle wrapping safely', () => {
  assert.equal(formatWinnerAmount(74258), '74,258');
  const slice = nextWinnerSlice(LIVE_WINNERS_FEED, LIVE_WINNERS_FEED.length - 1, 2);
  assert.equal(slice.length, 2);
  assert.equal(slice[0].id, LIVE_WINNERS_FEED[LIVE_WINNERS_FEED.length - 1].id);
  assert.equal(slice[1].id, LIVE_WINNERS_FEED[0].id);
});
