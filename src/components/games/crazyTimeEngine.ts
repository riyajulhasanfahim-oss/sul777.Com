export type CrazySpot =
  | '1'
  | '2'
  | '5'
  | '10'
  | 'COIN_FLIP'
  | 'PACHINKO'
  | 'CASH_HUNT'
  | 'CRAZY_TIME';

export type CrazyBets = Partial<Record<CrazySpot, number>>;

export interface BetActionRecord {
  spot: CrazySpot;
  amount: number;
}

export interface WheelSegment {
  index: number;
  spot: CrazySpot;
  label: string;
  wedgeColor: string;
  badgeColor: string;
  baseMultiplier: number;
}

export interface TopSlotResult {
  spot: CrazySpot;
  multiplier: number;
}

export interface RoundOutcome {
  landedSpot: CrazySpot;
  baseMultiplier: number;
  topSlotMatched: boolean;
  appliedMultiplier: number;
  winningBet: number;
  totalBet: number;
  totalReturn: number;
  netProfit: number;
}

export interface LiveWinnerEntry {
  id: string;
  amount: number;
  user: string;
}

export const NUMBER_SPOTS: readonly CrazySpot[] = ['1', '2', '5', '10'];
export const BONUS_SPOTS: readonly CrazySpot[] = [
  'COIN_FLIP',
  'PACHINKO',
  'CASH_HUNT',
  'CRAZY_TIME',
];
export const CHIP_DENOMINATIONS: readonly number[] = [10, 20, 50, 100, 500, 1000, 2500];

export const MIN_BET = 10;
export const MAX_BET = 500000;

export const SPOT_META: Record<
  CrazySpot,
  {
    label: string;
    shortLabel: string;
    wedgeColor: string;
    badgeColor: string;
    baseMultiplier: number;
    isBonus: boolean;
  }
> = {
  '1': {
    label: '1',
    shortLabel: '1',
    wedgeColor: '#76C7EC',
    badgeColor: '#2E6278',
    baseMultiplier: 1,
    isBonus: false,
  },
  '2': {
    label: '2',
    shortLabel: '2',
    wedgeColor: '#F3D24B',
    badgeColor: '#8B651D',
    baseMultiplier: 2,
    isBonus: false,
  },
  '5': {
    label: '5',
    shortLabel: '5',
    wedgeColor: '#F5A5BC',
    badgeColor: '#8D4258',
    baseMultiplier: 5,
    isBonus: false,
  },
  '10': {
    label: '10',
    shortLabel: '10',
    wedgeColor: '#B393EA',
    badgeColor: '#563C85',
    baseMultiplier: 10,
    isBonus: false,
  },
  COIN_FLIP: {
    label: 'COIN FLIP',
    shortLabel: 'CF',
    wedgeColor: '#1E57BE',
    badgeColor: '#1E4C9A',
    baseMultiplier: 8,
    isBonus: true,
  },
  PACHINKO: {
    label: 'Pachinko',
    shortLabel: 'PA',
    wedgeColor: '#B62D9B',
    badgeColor: '#8C2177',
    baseMultiplier: 15,
    isBonus: true,
  },
  CASH_HUNT: {
    label: 'CASH HUNT',
    shortLabel: 'CH',
    wedgeColor: '#2FA148',
    badgeColor: '#247A36',
    baseMultiplier: 12,
    isBonus: true,
  },
  CRAZY_TIME: {
    label: 'CRAZY TIME',
    shortLabel: 'CT',
    wedgeColor: '#C8222B',
    badgeColor: '#9E1720',
    baseMultiplier: 25,
    isBonus: true,
  },
};

/**
 * Exact 54-segment Evolution Crazy Time wheel sequence:
 * 1: 21, 2: 13, 5: 7, 10: 4, COIN_FLIP: 4, CASH_HUNT: 2, PACHINKO: 2, CRAZY_TIME: 1
 */
const WHEEL_ORDER: readonly CrazySpot[] = [
  '1',
  '2',
  '1',
  'COIN_FLIP',
  '1',
  '2',
  '1',
  '10',
  '2',
  'CASH_HUNT',
  '1',
  '2',
  '1',
  '5',
  '1',
  'COIN_FLIP',
  '1',
  '5',
  '2',
  '10',
  '1',
  'PACHINKO',
  '1',
  '2',
  '5',
  '1',
  '2',
  'COIN_FLIP',
  '1',
  '10',
  '1',
  '5',
  '1',
  'CASH_HUNT',
  '1',
  '2',
  '5',
  '2',
  '1',
  'COIN_FLIP',
  '2',
  '1',
  '10',
  '2',
  '1',
  'CRAZY_TIME',
  '1',
  '2',
  '5',
  '1',
  '2',
  'PACHINKO',
  '1',
  '5',
];

export const WHEEL_SEGMENTS: readonly WheelSegment[] = WHEEL_ORDER.map((spot, index) => {
  const meta = SPOT_META[spot];
  return {
    index,
    spot,
    label: meta.label,
    wedgeColor: meta.wedgeColor,
    badgeColor: meta.badgeColor,
    baseMultiplier: meta.baseMultiplier,
  };
});

export const INITIAL_HISTORY: readonly CrazySpot[] = [
  '1',
  '2',
  '1',
  '1',
  '1',
  '1',
  'CRAZY_TIME',
  '1',
];

export const INITIAL_LIVE_WINNERS: readonly LiveWinnerEntry[] = [
  { id: 'w1', amount: 34450, user: '28592m' },
  { id: 'w2', amount: 29329, user: 'Caica59' },
  { id: 'w3', amount: 19997, user: 'angelonero76' },
  { id: 'w4', amount: 15367, user: 'tataprime' },
  { id: 'w5', amount: 10742, user: 'Krish1234' },
  { id: 'w6', amount: 5749, user: 'golinoswago' },
  { id: 'w7', amount: 5465, user: 'kiop' },
  { id: 'w8', amount: 5407, user: 'yyh' },
  { id: 'w9', amount: 5332, user: 'SaneStint763' },
  { id: 'w10', amount: 4934, user: 'Kakoo' },
  { id: 'w11', amount: 4799, user: 'Bbbbb' },
];

export const LIVE_CHAT_MESSAGES: readonly { user: string; text: string }[] = [
  { user: '2h3741e1', text: 'repeat pachinko plss' },
  { user: 'SaneStint763', text: 'crazy time coming soon!' },
  { user: 'Krish1234', text: 'nice hit on 10x' },
  { user: 'angelonero76', text: 'cash hunt pls host' },
  { user: 'tataprime', text: 'all bonus 100 gooo' },
  { user: 'golinoswago', text: 'gg coin flip 25x' },
];

export function calculateTotalBet(bets: CrazyBets): number {
  let sum = 0;
  for (const key of Object.keys(bets) as CrazySpot[]) {
    const val = bets[key];
    if (typeof val === 'number' && val > 0) sum += val;
  }
  return sum;
}

export function canPlaceBetAmount(
  currentBets: CrazyBets,
  addition: number,
  balance: number
): boolean {
  if (addition <= 0) return false;
  const total = calculateTotalBet(currentBets);
  return total + addition <= balance && total + addition <= MAX_BET;
}

export function placeSpotBet(
  bets: CrazyBets,
  undoStack: BetActionRecord[][],
  spot: CrazySpot,
  amount: number,
  balance: number
): { bets: CrazyBets; undoStack: BetActionRecord[][]; placed: boolean } {
  if (!canPlaceBetAmount(bets, amount, balance)) {
    return { bets, undoStack, placed: false };
  }
  const nextBets: CrazyBets = {
    ...bets,
    [spot]: (bets[spot] || 0) + amount,
  };
  return {
    bets: nextBets,
    undoStack: [...undoStack, [{ spot, amount }]],
    placed: true,
  };
}

export function placeGroupBet(
  bets: CrazyBets,
  undoStack: BetActionRecord[][],
  spots: readonly CrazySpot[],
  amountEach: number,
  balance: number
): { bets: CrazyBets; undoStack: BetActionRecord[][]; placed: boolean } {
  const totalAdd = spots.length * amountEach;
  if (!canPlaceBetAmount(bets, totalAdd, balance)) {
    return { bets, undoStack, placed: false };
  }
  const nextBets: CrazyBets = { ...bets };
  const batch: BetActionRecord[] = [];
  for (const spot of spots) {
    nextBets[spot] = (nextBets[spot] || 0) + amountEach;
    batch.push({ spot, amount: amountEach });
  }
  return {
    bets: nextBets,
    undoStack: [...undoStack, batch],
    placed: true,
  };
}

export function undoLastBet(
  bets: CrazyBets,
  undoStack: BetActionRecord[][]
): { bets: CrazyBets; undoStack: BetActionRecord[][]; undone: boolean } {
  if (undoStack.length === 0) {
    return { bets, undoStack, undone: false };
  }
  const lastBatch = undoStack[undoStack.length - 1];
  const nextBets: CrazyBets = { ...bets };
  for (const action of lastBatch) {
    const nextVal = (nextBets[action.spot] || 0) - action.amount;
    if (nextVal <= 0) {
      delete nextBets[action.spot];
    } else {
      nextBets[action.spot] = nextVal;
    }
  }
  return {
    bets: nextBets,
    undoStack: undoStack.slice(0, -1),
    undone: true,
  };
}

export function doubleAllBets(
  bets: CrazyBets,
  undoStack: BetActionRecord[][],
  balance: number
): { bets: CrazyBets; undoStack: BetActionRecord[][]; doubled: boolean } {
  const total = calculateTotalBet(bets);
  if (total === 0 || !canPlaceBetAmount(bets, total, balance)) {
    return { bets, undoStack, doubled: false };
  }
  const nextBets: CrazyBets = {};
  const batch: BetActionRecord[] = [];
  for (const spot of Object.keys(bets) as CrazySpot[]) {
    const current = bets[spot] || 0;
    if (current > 0) {
      nextBets[spot] = current * 2;
      batch.push({ spot, amount: current });
    }
  }
  return {
    bets: nextBets,
    undoStack: [...undoStack, batch],
    doubled: true,
  };
}

export function repeatPreviousBets(
  previousBets: CrazyBets,
  balance: number
): { bets: CrazyBets; undoStack: BetActionRecord[][]; repeated: boolean } {
  const prevTotal = calculateTotalBet(previousBets);
  if (prevTotal === 0 || prevTotal > balance || prevTotal > MAX_BET) {
    return { bets: {}, undoStack: [], repeated: false };
  }
  const nextBets: CrazyBets = {};
  const batch: BetActionRecord[] = [];
  for (const spot of Object.keys(previousBets) as CrazySpot[]) {
    const val = previousBets[spot] || 0;
    if (val > 0) {
      nextBets[spot] = val;
      batch.push({ spot, amount: val });
    }
  }
  return {
    bets: nextBets,
    undoStack: [batch],
    repeated: true,
  };
}

/**
 * Calculates the next clockwise CSS rotation angle (degrees) so the center of
 * `segmentIndex` stops dead-center beneath the 12 o'clock pointer (0deg).
 */
export function computeTargetRotation(
  currentRotation: number,
  segmentIndex: number,
  totalSegments = WHEEL_SEGMENTS.length,
  extraSpins = 5
): number {
  const sliceDeg = 360 / totalSegments;
  const centerAngle = segmentIndex * sliceDeg + sliceDeg / 2;
  const desiredMod = (360 - (centerAngle % 360)) % 360;
  const currentMod = ((currentRotation % 360) + 360) % 360;
  let delta = desiredMod - currentMod;
  if (delta <= 0) delta += 360;
  return currentRotation + extraSpins * 360 + delta;
}

export function pickTopSlot(rng: () => number = Math.random): TopSlotResult {
  const spots: CrazySpot[] = [
    '1',
    '2',
    '5',
    '10',
    'COIN_FLIP',
    'PACHINKO',
    'CASH_HUNT',
    'CRAZY_TIME',
  ];
  const multipliers = [2, 3, 4, 5, 7, 10, 15, 20];
  const spot = spots[Math.floor(rng() * spots.length) % spots.length];
  const multiplier =
    multipliers[Math.floor(rng() * multipliers.length) % multipliers.length];
  return { spot, multiplier };
}

export function rollBonusMultiplier(
  spot: CrazySpot,
  rng: () => number = Math.random
): number {
  switch (spot) {
    case 'COIN_FLIP': {
      const pool = [4, 5, 7, 10, 12, 15, 20, 25, 50];
      return pool[Math.floor(rng() * pool.length) % pool.length];
    }
    case 'CASH_HUNT': {
      const pool = [5, 7, 10, 15, 20, 25, 35, 50, 75];
      return pool[Math.floor(rng() * pool.length) % pool.length];
    }
    case 'PACHINKO': {
      const pool = [5, 10, 15, 20, 25, 40, 50, 100];
      return pool[Math.floor(rng() * pool.length) % pool.length];
    }
    case 'CRAZY_TIME': {
      const pool = [15, 20, 25, 35, 50, 75, 100, 150, 200];
      return pool[Math.floor(rng() * pool.length) % pool.length];
    }
    default:
      return SPOT_META[spot].baseMultiplier;
  }
}

export function evaluateRoundOutcome(
  bets: CrazyBets,
  landedSpot: CrazySpot,
  topSlot: TopSlotResult,
  bonusMultiplier?: number
): RoundOutcome {
  const totalBet = calculateTotalBet(bets);
  const winningBet = bets[landedSpot] || 0;
  const meta = SPOT_META[landedSpot];
  const baseMultiplier = meta.isBonus
    ? (bonusMultiplier ?? meta.baseMultiplier)
    : meta.baseMultiplier;
  const topSlotMatched = topSlot.spot === landedSpot;
  const appliedMultiplier = topSlotMatched
    ? baseMultiplier * topSlot.multiplier
    : baseMultiplier;

  if (winningBet <= 0) {
    return {
      landedSpot,
      baseMultiplier,
      topSlotMatched,
      appliedMultiplier,
      winningBet: 0,
      totalBet,
      totalReturn: 0,
      netProfit: -totalBet,
    };
  }

  // Number bets return stake + stake * multiplier; bonus rounds return stake * appliedMultiplier (min stake + win)
  const totalReturn = meta.isBonus
    ? winningBet * appliedMultiplier
    : winningBet * (appliedMultiplier + 1);

  return {
    landedSpot,
    baseMultiplier,
    topSlotMatched,
    appliedMultiplier,
    winningBet,
    totalBet,
    totalReturn,
    netProfit: totalReturn - totalBet,
  };
}

const WINNER_NAMES = [
  '28592m',
  'Caica59',
  'angelonero76',
  'tataprime',
  'Krish1234',
  'golinoswago',
  'kiop',
  'yyh',
  'SaneStint763',
  'Kakoo',
  'Bbbbb',
  'Rafi99x',
  'SiamBD',
  'joyaPro7',
  'Nabil77',
  'TarekVIP',
];

export function generateLiveWinners(
  seed: number,
  multiplierHint = 2
): { count: number; totalWon: number; entries: LiveWinnerEntry[] } {
  const safeMult = Math.max(1, multiplierHint);
  let total = 0;
  const entries: LiveWinnerEntry[] = [];
  for (let i = 0; i < 11; i++) {
    const hash = Math.abs(Math.sin(seed * 13.7 + i * 4.13) * 10000);
    const amount = Math.round((4200 + (hash % 32000)) * (1 + (safeMult - 1) * 0.12));
    const user = WINNER_NAMES[(seed + i) % WINNER_NAMES.length];
    total += amount;
    entries.push({ id: `w-${seed}-${i}`, amount, user });
  }
  entries.sort((a, b) => b.amount - a.amount);
  const count = 1120 + Math.floor(Math.abs(Math.sin(seed * 7.3)) * 680);
  const totalWon = total + Math.round(count * 135);
  return { count, totalWon, entries };
}

export function formatRoundClock(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}
