import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTIVE_DEPOSIT_METHOD_ID,
  BKASH_SEND_MONEY_NUMBER,
  buildDepositRequestId,
  isDepositMethodEnabled,
  isWithdrawChannelEnabled,
  normalizeTrxId,
  validateBkashDepositInput,
} from './depositValidation';

test('only bKash Send Money is enabled for deposits and withdrawals', () => {
  assert.equal(BKASH_SEND_MONEY_NUMBER, '01884267928');
  assert.equal(isDepositMethodEnabled(ACTIVE_DEPOSIT_METHOD_ID), true);
  assert.equal(isDepositMethodEnabled('send_nagad'), false);
  assert.equal(isDepositMethodEnabled('nagad'), false);
  assert.equal(isDepositMethodEnabled('bkash'), false);
  assert.equal(isDepositMethodEnabled('rocket'), false);
  assert.equal(isDepositMethodEnabled('upay'), false);
  assert.equal(isDepositMethodEnabled('usdt'), false);

  assert.equal(isWithdrawChannelEnabled('bKash'), true);
  assert.equal(isWithdrawChannelEnabled('Nagad'), false);
  assert.equal(isWithdrawChannelEnabled('Rocket'), false);
  assert.equal(isWithdrawChannelEnabled('Upay'), false);
});

test('normalizeTrxId and buildDepositRequestId produce deterministic uppercase IDs', () => {
  assert.equal(normalizeTrxId(' c8k9 m2p7x1 '), 'C8K9M2P7X1');
  assert.equal(buildDepositRequestId('c8k9m2p7x1'), 'DEP-C8K9M2P7X1');
  assert.equal(buildDepositRequestId('  C8K9M2P7X1  '), buildDepositRequestId('c8k9m2p7x1'));
});

test('validateBkashDepositInput rejects blank, short, or invalid TrxIDs', () => {
  assert.equal(validateBkashDepositInput({ amount: 500, bonus: 0, trxId: '' }).ok, false);
  assert.equal(validateBkashDepositInput({ amount: 500, bonus: 0, trxId: '12345' }).ok, false);
  assert.equal(validateBkashDepositInput({ amount: 500, bonus: 0, trxId: 'ABC-1234' }).ok, false);
  assert.equal(validateBkashDepositInput({ amount: 50, bonus: 0, trxId: 'C8K9M2P7X1' }).ok, false);
  assert.equal(validateBkashDepositInput({ amount: 60000, bonus: 0, trxId: 'C8K9M2P7X1' }).ok, false);
});

test('validateBkashDepositInput accepts valid deposits and clamps bonus within policy ceiling', () => {
  const valid = validateBkashDepositInput({ amount: 1000, bonus: 515, trxId: 'c8k9m2p7x1' });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.trxId, 'C8K9M2P7X1');
    assert.equal(valid.requestId, 'DEP-C8K9M2P7X1');
    assert.equal(valid.bonus, 515);
  }

  const clamped = validateBkashDepositInput({ amount: 100, bonus: 99999, trxId: 'ABC12345' });
  assert.equal(clamped.ok, true);
  if (clamped.ok) {
    assert.equal(clamped.bonus, 56);
  }
});
