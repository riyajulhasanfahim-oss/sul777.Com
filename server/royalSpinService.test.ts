import test from 'node:test';
import assert from 'node:assert/strict';
import { RoyalSpinError, RoyalSpinService } from './royalSpinService.ts';
import { BETTING_DURATION_SEC, MAIN_WHEEL_ORDER, STARTING_DEMO_CREDITS } from '../src/components/games/royalSpinConfig.ts';

test('session starts with 10s betting countdown and 10,000 demo credits', () => {
  let now = 1_700_000_000_000;
  const svc = new RoyalSpinService({ nowFn: () => now });
  const { token, state } = svc.createSession();
  assert.equal(state.demoBalance, STARTING_DEMO_CREDITS);
  assert.equal(state.countdownSec, BETTING_DURATION_SEC);
  assert.equal(state.phase, 'betting');
  assert.equal(state.limits.bettingDurationSec, 10);
  now += 4_000;
  assert.equal(svc.getState(token).countdownSec, 6);
});

test('prevents duplicate bets with identical idempotencyKey and blocks closed rounds', () => {
  let now = 1_700_000_000_000;
  const svc = new RoyalSpinService({ nowFn: () => now });
  const { token, state } = svc.createSession();
  const updated = svc.placeBet(token, { roundId: state.roundId, spot: '1', amount: 200, idempotencyKey: 'bet-key-001' });
  assert.equal(updated.demoBalance, STARTING_DEMO_CREDITS - 200);
  assert.equal(updated.totalBet, 200);
  assert.throws(
    () => svc.placeBet(token, { roundId: state.roundId, spot: '1', amount: 200, idempotencyKey: 'bet-key-001' }),
    (err: unknown) => err instanceof RoyalSpinError && err.status === 409 && err.code === 'DUPLICATE_BET'
  );
  now += 10_500;
  assert.throws(
    () => svc.placeBet(token, { roundId: state.roundId, spot: '2', amount: 100, idempotencyKey: 'bet-key-late' }),
    (err: unknown) => err instanceof RoyalSpinError && err.status === 409 && err.code === 'BETTING_CLOSED'
  );
});

test('undo, double, repeat, and insufficient balance behave atomically', () => {
  const svc = new RoyalSpinService({ nowFn: () => 1_700_000_000_000 });
  const { token, state } = svc.createSession();
  svc.placeBet(token, { roundId: state.roundId, spot: '5', amount: 500, idempotencyKey: 'k-bet-1' });
  const doubled = svc.doubleBets(token, { roundId: state.roundId, idempotencyKey: 'k-dbl-1' });
  assert.equal(doubled.totalBet, 1000);
  assert.equal(doubled.demoBalance, STARTING_DEMO_CREDITS - 1000);
  const undone = svc.undoLastBet(token, state.roundId);
  assert.equal(undone.totalBet, 500);
  assert.equal(undone.demoBalance, STARTING_DEMO_CREDITS - 500);
  assert.throws(
    () => svc.placeBet(token, { roundId: state.roundId, spot: '10', amount: 15000, idempotencyKey: 'k-too-big' }),
    (err: unknown) => err instanceof RoyalSpinError && err.status === 409 && err.code === 'INSUFFICIENT_BALANCE'
  );
  svc.spinRound(token, state.roundId, { randomIntFn: () => 0 });
  const next = svc.nextRound(token);
  const repeated = svc.repeatPreviousBets(token, { roundId: next.roundId, idempotencyKey: 'k-rep-1' });
  assert.equal(repeated.bets['5'], 500);
});

test('number win calculates exact Top Slot boosted payout and records betting history', () => {
  const svc = new RoyalSpinService({ nowFn: () => 1_700_000_000_000 });
  const { token, state } = svc.createSession();
  svc.placeBet(token, { roundId: state.roundId, spot: '2', amount: 100, idempotencyKey: 'k-num-win' });
  const seq = [1, 2, 1];
  let i = 0;
  const spun = svc.spinRound(token, state.roundId, { randomIntFn: () => seq[i++ % seq.length] });
  assert.equal(spun.lastRoundResult?.landedSpot, '2');
  assert.equal(spun.lastRoundResult?.topSlotMatched, true);
  assert.equal(spun.lastRoundResult?.appliedMultiplier, 8);
  assert.equal(spun.lastRoundResult?.totalReturn, 900);
  assert.equal(spun.demoBalance, STARTING_DEMO_CREDITS - 100 + 900);
  assert.equal(spun.bettingHistory.length, 1);
  assert.equal(spun.bettingHistory[0].status, 'WIN');
});

test('all 4 interactive bonus rounds resolve strictly single-use and prevent replay', () => {
  const bonusChecks: Array<{ spotIndex: number; bonusSpot: string; choice: string | number }> = [
    { spotIndex: MAIN_WHEEL_ORDER.indexOf('COIN_FLIP'), bonusSpot: 'COIN_FLIP', choice: 'heads' },
    { spotIndex: MAIN_WHEEL_ORDER.indexOf('CASH_HUNT'), bonusSpot: 'CASH_HUNT', choice: 3 },
    { spotIndex: MAIN_WHEEL_ORDER.indexOf('PACHINKO'), bonusSpot: 'PACHINKO', choice: 2 },
    { spotIndex: MAIN_WHEEL_ORDER.indexOf('CRAZY_TIME'), bonusSpot: 'CRAZY_TIME', choice: 'green' },
  ];
  for (const check of bonusChecks) {
    const svc = new RoyalSpinService({ nowFn: () => 1_700_000_000_000 });
    const { token, state } = svc.createSession();
    svc.placeBet(token, { roundId: state.roundId, spot: check.bonusSpot, amount: 100, idempotencyKey: `k-bn-${check.bonusSpot}` });
    const vals = [0, 0, check.spotIndex];
    let idx = 0;
    const spun = svc.spinRound(token, state.roundId, { randomIntFn: () => (idx < vals.length ? vals[idx++] : 0) });
    assert.equal(spun.phase, 'bonus_pending');
    assert.ok(spun.pendingBonus);
    const bonusId = spun.pendingBonus.bonusId;
    const played = svc.playBonus(token, { bonusId, choice: check.choice }, { randomIntFn: () => 0 });
    assert.equal(played.state.phase, 'resolved');
    assert.equal(played.state.pendingBonus, null);
    assert.equal(played.resolution.bonusType, check.bonusSpot);
    assert.ok(played.resolution.appliedMultiplier > 0);
    assert.throws(
      () => svc.playBonus(token, { bonusId, choice: check.choice }),
      (err: unknown) => err instanceof RoyalSpinError && err.status === 409
    );
  }
});

test('spin and bonus results include HMAC resultSignature and enforce dynamic admin config', () => {
  const svc = new RoyalSpinService({ nowFn: () => 1_700_000_000_000 });
  const updatedConfig = svc.updateConfig({
    minBet: 50,
    maxBet: 2000,
    bettingDurationSec: 45,
    spotMultipliers: { '1': 1, '2': 3, '5': 5, '10': 10, COIN_FLIP: 15, CASH_HUNT: 20, PACHINKO: 25, CRAZY_TIME: 40 },
    bonusEnabled: { COIN_FLIP: false, CASH_HUNT: true, PACHINKO: true, CRAZY_TIME: true },
  });
  assert.equal(updatedConfig.minBet, 50);
  assert.equal(updatedConfig.maxBet, 2000);
  assert.equal(updatedConfig.bettingDurationSec, 45);
  assert.equal(updatedConfig.spotMultipliers['2'], 3);
  assert.equal(updatedConfig.bonusEnabled.COIN_FLIP, false);

  const { token, state } = svc.createSession('uid-test-123');
  assert.equal(state.countdownSec, 45);
  assert.equal(state.limits.minBet, 50);
  assert.equal(state.limits.maxBet, 2000);

  assert.throws(
    () => svc.placeBet(token, { roundId: state.roundId, spot: '1', amount: 10, idempotencyKey: 'k-too-low' }),
    (err: unknown) => err instanceof RoyalSpinError && err.status === 400 && err.code === 'INVALID_AMOUNT'
  );
  assert.throws(
    () => svc.placeBet(token, { roundId: state.roundId, spot: 'COIN_FLIP', amount: 100, idempotencyKey: 'k-disabled-cf' }),
    (err: unknown) => err instanceof RoyalSpinError && err.status === 403 && err.code === 'BONUS_DISABLED'
  );

  svc.placeBet(token, { roundId: state.roundId, spot: '2', amount: 100, idempotencyKey: 'k-dyn-mult' });
  const seq = [1, 2, 1];
  let i = 0;
  const spun = svc.spinRound(token, state.roundId, { randomIntFn: () => seq[i++ % seq.length] });
  assert.ok(spun.lastRoundResult?.resultSignature);
  assert.match(spun.lastRoundResult.resultSignature, /^[0-9a-f]{48}$/);
  assert.equal(spun.lastRoundResult.baseMultiplier, 3);
  assert.equal(spun.lastRoundResult.appliedMultiplier, 12);
  assert.equal(spun.lastRoundResult.totalReturn, 1300);
});

