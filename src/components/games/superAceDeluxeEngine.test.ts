import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyStarCardBlessing,
  calculateBuyBonusCost,
  createDeluxeShowcaseGrid,
  evaluateDeluxeWays,
  getDeluxeMultiplier,
  runDeluxeCascade,
} from './superAceDeluxeEngine.ts';

test('multiplier ladder climbs up to x10 in base game and x20 in free game', () => {
  assert.deepEqual(
    [0, 1, 2, 3, 4, 8].map((s) => getDeluxeMultiplier(s, false)),
    [1, 2, 3, 5, 10, 10]
  );
  assert.deepEqual(
    [0, 1, 2, 3, 4, 9].map((s) => getDeluxeMultiplier(s, true)),
    [2, 4, 6, 10, 20, 20]
  );
});

test('Buy Bonus costs exactly 42x bet amount', () => {
  assert.equal(calculateBuyBonusCost(1), 42);
  assert.equal(calculateBuyBonusCost(10), 420);
  assert.equal(calculateBuyBonusCost(50), 2100);
});

test('Star Card blessing only transforms non-golden regular cards on reels 2, 3, and 4', () => {
  const grid = createDeluxeShowcaseGrid();
  const { nextGrid, blessedCoords } = applyStarCardBlessing(grid, 3, () => 0.1);
  assert.equal(blessedCoords.length, 3);
  for (const { r, c } of blessedCoords) {
    assert.ok(c >= 1 && c <= 3, `expected middle reel column, got ${c}`);
    assert.equal(nextGrid[r][c].isGolden, true);
    assert.equal(nextGrid[r][c].starBlessed, true);
  }
});

test('evaluateDeluxeWays counts 3+ matching ways including Star/Joker substitutes', () => {
  const grid = createDeluxeShowcaseGrid();
  grid[0][0] = { uid: 1, symbolId: 'ace', isGolden: false };
  grid[0][1] = { uid: 2, symbolId: 'star', isGolden: true };
  grid[0][2] = { uid: 3, symbolId: 'joker_small', isGolden: false };
  grid[0][3] = { uid: 4, symbolId: 'ace', isGolden: false };

  const res = evaluateDeluxeWays(grid, 10, 10);
  assert.ok(res.matchedSymbols.includes('ace'));
  assert.equal(res.starCoords.length, 1);
  assert.ok(res.totalWin > 0);
});

test('runDeluxeCascade turns winning Golden Cards into Wild Jokers and Star into Big Joker', () => {
  const grid = createDeluxeShowcaseGrid();
  grid[2][1] = { uid: 101, symbolId: 'king', isGolden: true };
  grid[2][2] = { uid: 102, symbolId: 'star', isGolden: true };

  const res = runDeluxeCascade(
    grid,
    [
      { r: 2, c: 1 },
      { r: 2, c: 2 },
    ],
    () => 0.2
  );
  assert.ok(res.spawnedJokers >= 2);
  assert.equal(res.starTriggered, true);
  const allIds = res.nextGrid.flat().map((c) => c.symbolId);
  assert.ok(allIds.includes('joker_big'));
});
