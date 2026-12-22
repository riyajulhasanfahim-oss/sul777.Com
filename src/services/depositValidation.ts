export const BKASH_SEND_MONEY_NUMBER = '01884267928';
export const BKASH_METHOD_LABEL = 'Send Money bKash';
export const ACTIVE_DEPOSIT_METHOD_ID = 'send_bkash' as const;

export const DEPOSIT_MIN_AMOUNT = 100;
export const DEPOSIT_MAX_AMOUNT = 50000;
export const TRX_ID_REGEX = /^[A-Z0-9]{6,24}$/;

export function normalizeTrxId(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

export function buildDepositRequestId(rawTrxId: string): string {
  const clean = normalizeTrxId(rawTrxId);
  return `DEP-${clean}`;
}

export function isDepositMethodEnabled(methodId: string): boolean {
  return methodId === ACTIVE_DEPOSIT_METHOD_ID;
}

export function isWithdrawChannelEnabled(channel: string): boolean {
  return channel === 'bKash';
}

export function computeMaxAllowedBonus(amount: number): number {
  return Math.min(10000, Math.floor(amount * 0.55 + 1));
}

export function validateBkashDepositInput(params: {
  amount: number;
  bonus: number;
  trxId: string;
  minDeposit?: number;
}): { ok: true; trxId: string; requestId: string; bonus: number } | { ok: false; errorBn: string; errorEn: string } {
  const minAmt = Math.max(DEPOSIT_MIN_AMOUNT, Math.round(params.minDeposit ?? DEPOSIT_MIN_AMOUNT));
  const amount = Number(params.amount);

  if (!Number.isFinite(amount) || amount < minAmt || amount > DEPOSIT_MAX_AMOUNT) {
    return {
      ok: false,
      errorBn: `অনুগ্রহ করে ৳${minAmt} থেকে ৳${DEPOSIT_MAX_AMOUNT.toLocaleString()} এর মধ্যে সঠিক পরিমাণ লিখুন।`,
      errorEn: `Please enter an amount between ৳${minAmt} and ৳${DEPOSIT_MAX_AMOUNT.toLocaleString()}.`,
    };
  }

  const cleanTrx = normalizeTrxId(params.trxId || '');
  if (!TRX_ID_REGEX.test(cleanTrx)) {
    return {
      ok: false,
      errorBn: 'সঠিক bKash ট্রানজেকশন আইডি (TrxID) লিখুন (কমপক্ষে ৬টি ইংরেজি অক্ষর বা সংখ্যা)।',
      errorEn: 'Please enter a valid bKash Transaction ID (TrxID, 6-24 letters/numbers).',
    };
  }

  const maxBonus = computeMaxAllowedBonus(amount);
  const safeBonus = Math.max(0, Math.min(maxBonus, Math.round(Number(params.bonus) || 0)));

  return {
    ok: true,
    trxId: cleanTrx,
    requestId: buildDepositRequestId(cleanTrx),
    bonus: safeBonus,
  };
}
