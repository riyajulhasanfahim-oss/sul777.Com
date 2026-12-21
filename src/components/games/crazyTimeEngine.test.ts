import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WHEEL_SEGMENTS,
  NUMBER_SPOTS,
  BONUS_SPOTS,
  calculateTotalBet,
  computeTargetRotation,
  doubleAllBets,
  evaluateRoundOutcome,
  placeGroupBet,
  placeSpotBet,
  repeatPreviousBets,
  undoLastBet,
} from './crazyTimeEngine';

test('Crazy Time wheel contains exact 54 Evolution slice counts', () => {
  assert.equal(WHEEL_SEGMENTS.length, 54);
  const counts: Record<string, number> = {};
  for (const seg of WHEEL_SEGMENTS) {
    counts[seg.spot] = (counts[seg.spot] || 0) + 1;
  }
  assert.equal(counts['1'], 21);
  assert.equal(counts['2'], 13);
  assert.equal(counts['5'], 7);
  assert.equal(counts['10'], 4);
  assert.equal(counts['COIN_FLIP'], 4);
  assert.equal(counts['CASH_HUNT'], 2);
  assert.equal(counts['PACHINKO'], 2);
  assert.equal(counts['CRAZY_TIME'], 1);
});

test('computeTargetRotation always aligns winning slice center to 12 oclock pointer', () => {
  const sliceDeg = 360 / WHEEL_SEGMENTS.length;
  for (const idx of [0, 1, 9, 21, 33, 45, 53]) {
    const startRot = idx * 37.5;
    const endRot = computeTargetRotation(startRot, idx, WHEEL_SEGMENTS.length, 5);
    assert.ok(endRot >= startRot + 5 * 360);
    const sliceCenter = idx * sliceDeg + sliceDeg / 2;
    const landedPos = ((sliceCenter + endRot) % 360 + 360) % 360;
    const distFromTop = Math.min(landedPos, 360 - landedPos);
    assert.ok(
      distFromTop < 0.001,
      `slice ${idx} landed ${distFromTop.toFixed(4)}deg off pointer`
    );
  }
});

test('bet placement, group bets, undo, double, and repeat preserve balance limits', () => {
  const s1 = placeSpotBet({}, [], '1', 50, 200);
  assert.equal(s1.placed, true);
  assert.equal(calculateTotalBet(s1.bets), 50);

  const s2 = placeGroupBet(s1.bets, s1.undoStack, NUMBER_SPOTS, 10, 200);
  assert.equal(s2.placed, true);
  assert.equal(calculateTotalBet(s2.bets), 90);
  assert.equal(s2.bets['1'], 60);

  const blockedBonus = placeGroupBet(s2.bets, s2.undoStack, BONUS_SPOTS, 50, 200);
  assert.equal(blockedBonus.placed, false);
  assert.equal(calculateTotalBet(blockedBonus.bets), 90);

  const doubled = doubleAllBets(s2.bets, s2.undoStack, 200);
  assert.equal(doubled.doubled, true);
  assert.equal(calculateTotalBet(doubled.bets), 180);

  const undoneDouble = undoLastBet(doubled.bets, doubled.undoStack);
  assert.equal(undoneDouble.undone, true);
  assert.equal(calculateTotalBet(undoneDouble.bets), 90);

  const repeated = repeatPreviousBets(undoneDouble.bets, 100);
  assert.equal(repeated.repeated, true);
  assert.equal(calculateTotalBet(repeated.bets), 90);

  const cantRepeat = repeatPreviousBets(undoneDouble.bets, 50);
  assert.equal(cantRepeat.repeated, false);
});

test('evaluateRoundOutcome calculates number payouts, top slot boosts, bonus rounds, and losses', () => {
  const numWin = evaluateRoundOutcome(
    { '2': 100, '5': 50 },
    '2',
    { spot: '1', multiplier: 5 }
  );
  assert.equal(numWin.topSlotMatched, false);
  assert.equal(numWin.totalReturn, 300); // 100 * (2 + 1)
  assert.equal(numWin.netProfit, 150);

  const boostedWin = evaluateRoundOutcome(
    { '5': 20 },
    '5',
    { spot: '5', multiplier: 3 }
  );
  assert.equal(boostedWin.topSlotMatched, true);
  assert.equal(boostedWin.appliedMultiplier, 15);
  assert.equal(boostedWin.totalReturn, 320); // 20 * (15 + 1)

  const bonusWin = evaluateRoundOutcome(
    { PACHINKO: 50 },
    'PACHINKO',
    { spot: 'PACHINKO', multiplier: 2 },
    20
  );
  assert.equal(bonusWin.topSlotMatched, true);
  assert.equal(bonusWin.appliedMultiplier, 40);
  assert.equal(bonusWin.totalReturn, 2000);

  const loss = evaluateRoundOutcome({ '1': 100 }, '10', { spot: '1', multiplier: 2 });
  assert.equal(loss.totalReturn, 0);
  assert.equal(loss.netProfit, -100);
});
