export type RoyalSpot =
  | '1'
  | '2'
  | '5'
  | '10'
  | 'COIN_FLIP'
  | 'PACHINKO'
  | 'CASH_HUNT'
  | 'CRAZY_TIME';

export type BonusSpot = 'COIN_FLIP' | 'CASH_HUNT' | 'PACHINKO' | 'CRAZY_TIME';
export type CoinSide = 'heads' | 'tails';
export type FlapperColor = 'blue' | 'green' | 'yellow';
export type RoundPhase = 'betting' | 'spinning' | 'bonus_pending' | 'resolved';

export const BETTING_DURATION_SEC = 10;
export const BETTING_DURATION_MS = BETTING_DURATION_SEC * 1000;
export const STARTING_DEMO_CREDITS = 10000;
export const MIN_BET = 10;
export const MAX_BET = 500000;

export const CHIP_DENOMINATIONS: readonly number[] = [10, 20, 50, 100, 500, 1000, 2500];

export const NUMBER_SPOTS: readonly RoyalSpot[] = ['1', '2', '5', '10'];
export const BONUS_SPOTS: readonly BonusSpot[] = [
  'COIN_FLIP',
  'PACHINKO',
  'CASH_HUNT',
  'CRAZY_TIME',
];
export const ALL_SPOTS: readonly RoyalSpot[] = [
  '1',
  '2',
  '5',
  '10',
  'COIN_FLIP',
  'PACHINKO',
  'CASH_HUNT',
  'CRAZY_TIME',
];

export const SPOT_SET: ReadonlySet<string> = new Set<string>(ALL_SPOTS);
export const BONUS_SET: ReadonlySet<string> = new Set<string>(BONUS_SPOTS);

/**
 * Configurable game multipliers for numbers (base payout) and bonus fallbacks.
 * All authoritative payouts are computed strictly server-side from this table.
 */
export const SPOT_BASE_MULTIPLIERS: Record<RoyalSpot, number> = {
  '1': 1,
  '2': 2,
  '5': 5,
  '10': 10,
  COIN_FLIP: 8,
  CASH_HUNT: 12,
  PACHINKO: 15,
  CRAZY_TIME: 25,
};

export interface RoyalSpinDynamicConfig {
  minBet: number;
  maxBet: number;
  bettingDurationSec: number;
  spotMultipliers: Record<RoyalSpot, number>;
  bonusEnabled: Record<BonusSpot, boolean>;
}

export const DEFAULT_DYNAMIC_CONFIG: RoyalSpinDynamicConfig = {
  minBet: MIN_BET,
  maxBet: MAX_BET,
  bettingDurationSec: BETTING_DURATION_SEC,
  spotMultipliers: { ...SPOT_BASE_MULTIPLIERS },
  bonusEnabled: {
    COIN_FLIP: true,
    CASH_HUNT: true,
    PACHINKO: true,
    CRAZY_TIME: true,
  },
};

export const TOP_SLOT_MULTIPLIERS: readonly number[] = [2, 3, 4, 5, 7, 10, 15, 20];

export const COIN_FLIP_MULTIPLIER_POOL: readonly number[] = [
  2, 3, 4, 5, 7, 8, 10, 12, 15, 20, 25, 40, 50, 100,
];

export const CASH_HUNT_COLS = 5;
export const CASH_HUNT_ROWS = 4;
export const CASH_HUNT_GRID_SIZE = CASH_HUNT_COLS * CASH_HUNT_ROWS;
export const CASH_HUNT_MULTIPLIER_POOL: readonly number[] = [
  4, 5, 6, 7, 8, 10, 12, 15, 20, 25, 35, 50, 75, 100,
];
export const CASH_HUNT_ICONS: readonly string[] = [
  'star',
  'apple',
  'duck',
  'gift',
  'target',
  'bell',
  'cupcake',
  'cactus',
];

export const PACHINKO_LANES = 6;
export const PACHINKO_ROWS = 8;
export const PACHINKO_POCKETS: readonly (number | 'DOUBLE')[] = [
  5,
  10,
  20,
  7,
  50,
  'DOUBLE',
  100,
  15,
  'DOUBLE',
  25,
  10,
  5,
];
export const PACHINKO_MULTIPLIER_POOL: readonly number[] = [
  5, 7, 10, 15, 20, 25, 40, 50, 100,
];

export interface CrazyBonusWheelSegment {
  index: number;
  label: string;
  value: number | 'DOUBLE' | 'TRIPLE';
  color: string;
  textColor: string;
}

export const CRAZY_BONUS_WHEEL_SEGMENTS: readonly CrazyBonusWheelSegment[] = [
  { index: 0, label: '15×', value: 15, color: '#2563EB', textColor: '#FFFFFF' },
  { index: 1, label: '25×', value: 25, color: '#D97706', textColor: '#231403' },
  { index: 2, label: '10×', value: 10, color: '#16A34A', textColor: '#FFFFFF' },
  { index: 3, label: 'DOUBLE', value: 'DOUBLE', color: '#E11D48', textColor: '#FEF08A' },
  { index: 4, label: '50×', value: 50, color: '#7C3AED', textColor: '#FFFFFF' },
  { index: 5, label: '20×', value: 20, color: '#0284C7', textColor: '#FFFFFF' },
  { index: 6, label: '100×', value: 100, color: '#FACC15', textColor: '#231403' },
  { index: 7, label: '15×', value: 15, color: '#059669', textColor: '#FFFFFF' },
  { index: 8, label: '40×', value: 40, color: '#9333EA', textColor: '#FFFFFF' },
  { index: 9, label: 'TRIPLE', value: 'TRIPLE', color: '#DC2626', textColor: '#FEF08A' },
  { index: 10, label: '25×', value: 25, color: '#1D4ED8', textColor: '#FFFFFF' },
  { index: 11, label: '10×', value: 10, color: '#65A30D', textColor: '#FFFFFF' },
  { index: 12, label: '75×', value: 75, color: '#C026D3', textColor: '#FFFFFF' },
  { index: 13, label: '20×', value: 20, color: '#0891B2', textColor: '#FFFFFF' },
  { index: 14, label: 'DOUBLE', value: 'DOUBLE', color: '#E11D48', textColor: '#FEF08A' },
  { index: 15, label: '150×', value: 150, color: '#EAB308', textColor: '#231403' },
  { index: 16, label: '15×', value: 15, color: '#15803D', textColor: '#FFFFFF' },
  { index: 17, label: '35×', value: 35, color: '#6D28D9', textColor: '#FFFFFF' },
  { index: 18, label: '200×', value: 200, color: '#B91C1C', textColor: '#FEF08A' },
  { index: 19, label: '10×', value: 10, color: '#0369A1', textColor: '#FFFFFF' },
  { index: 20, label: '50×', value: 50, color: '#CA8A04', textColor: '#231403' },
  { index: 21, label: '25×', value: 25, color: '#16A34A', textColor: '#FFFFFF' },
  { index: 22, label: '75×', value: 75, color: '#A21CAF', textColor: '#FFFFFF' },
  { index: 23, label: '20×', value: 20, color: '#2563EB', textColor: '#FFFFFF' },
];

export const FLAPPER_OFFSET_SEGMENTS: Record<FlapperColor, number> = {
  blue: 22,
  green: 0,
  yellow: 2,
};

export const MAIN_WHEEL_ORDER: readonly RoyalSpot[] = [
  '1', '2', '1', 'COIN_FLIP', '1', '2', '1', '10', '2', 'CASH_HUNT',
  '1', '2', '1', '5', '1', 'COIN_FLIP', '1', '5', '2', '10',
  '1', 'PACHINKO', '1', '2', '5', '1', '2', 'COIN_FLIP', '1', '10',
  '1', '5', '1', 'CASH_HUNT', '1', '2', '5', '2', '1', 'COIN_FLIP',
  '2', '1', '10', '2', '1', 'CRAZY_TIME', '1', '2', '5', '1',
  '2', 'PACHINKO', '1', '5',
];

export const INITIAL_SERVER_HISTORY: readonly RoyalSpot[] = [
  '1', '2', '1', '1', '1', '1', 'CRAZY_TIME', '1',
  '2', '1', '5', '1', 'COIN_FLIP', '1', '2', '1', 'PACHINKO', '1',
];

export interface BettingHistoryEntry {
  id: string;
  roundNumber: number;
  roundId: string;
  timestamp: string;
  bets: Partial<Record<RoyalSpot, number>>;
  totalStaked: number;
  landedSpot: RoyalSpot;
  topSlotSpot: RoyalSpot;
  topSlotMultiplier: number;
  topSlotMatched: boolean;
  baseMultiplier: number;
  appliedMultiplier: number;
  bonusPlayed: BonusSpot | null;
  bonusDetail: string | null;
  totalReturn: number;
  netProfit: number;
  status: 'WIN' | 'LOSS' | 'BONUS' | 'NO_BET';
}

export interface PendingBonusPayload {
  bonusId: string;
  bonusType: BonusSpot;
  roundId: string;
  roundNumber: number;
  stake: number;
  topSlotMatched: boolean;
  topSlotMultiplier: number;
  coinFlipPreview?: {
    headsMultiplier: number;
    tailsMultiplier: number;
  };
  cashHuntIcons?: string[];
  pachinkoPockets?: (number | 'DOUBLE')[];
}

export interface PachinkoDropTrace {
  lane: number;
  waypoints: Array<{ x: number; y: number }>;
  pocketIndex: number;
  pocketValue: number | 'DOUBLE';
  multiplier: number;
}

export interface BonusResolutionPayload {
  bonusId: string;
  bonusType: BonusSpot;
  choice: string;
  stake: number;
  topSlotMatched: boolean;
  topSlotMultiplier: number;
  baseMultiplier: number;
  appliedMultiplier: number;
  totalReturn: number;
  netProfit: number;
  won: boolean;
  detailLabel: string;
  coinFlip?: {
    selectedSide: CoinSide;
    landedSide: CoinSide;
    headsMultiplier: number;
    tailsMultiplier: number;
    matchedSide: boolean;
  };
  cashHunt?: {
    targetIndex: number;
    revealedGrid: number[];
    pickedMultiplier: number;
  };
  pachinko?: {
    selectedLane: number;
    drops: PachinkoDropTrace[];
    doubledCount: number;
    finalMultiplier: number;
  };
  crazyTime?: {
    selectedFlapper: FlapperColor;
    wheelStopIndex: number;
    pointerSegmentIndex: number;
    spinSteps: Array<{
      wheelStopIndex: number;
      segmentIndex: number;
      value: number | 'DOUBLE' | 'TRIPLE';
      label: string;
    }>;
    boostFactor: number;
    finalMultiplier: number;
  };
}
