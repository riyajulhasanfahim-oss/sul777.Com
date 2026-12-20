export type CohSymbolId =
  | 'WILD'
  | 'SCATTER'
  | 'COMMANDER'
  | 'TROOPER'
  | 'SPECIALIST'
  | 'CARBINE'
  | 'CRATE'
  | 'A'
  | 'K'
  | 'Q'
  | 'J';

export interface CohCell {
  uid: string;
  symbol: CohSymbolId;
  isGoldFramed: boolean;
  isNewDrop?: boolean;
  justTransformedWild?: boolean;
}

// 5-column stepped citadel layout: [3, 4, 5, 4, 3] = 19 active slots (720 Ways)
export const COH_COL_HEIGHTS = [3, 4, 5, 4, 3] as const;
export const COH_TOTAL_WAYS = 3 * 4 * 5 * 4 * 3; // 720 ways

export const COH_BET_OPTIONS = [0.4, 1, 2, 5, 10, 20, 50] as const;
export const COH_BUY_FEATURE_MULTIPLIER = 50; // 50x current bet in virtual coins
export const COH_INITIAL_COINS = 10000;
export const COH_BASE_MULTIPLIERS = [1, 2, 3, 5] as const;
export const COH_FREESPIN_MULTIPLIERS = [2, 4, 6, 10] as const;

export interface CohSymbolMeta {
  id: CohSymbolId;
  nameEn: string;
  nameBn: string;
  tier: 'special' | 'high' | 'mid' | 'low';
  // Payout multipliers per bet unit for 3, 4, and 5 adjacent columns left-to-right
  payouts: { 3: number; 4: number; 5: number };
}

export const COH_SYMBOL_META: Record<CohSymbolId, CohSymbolMeta> = {
  WILD: {
    id: 'WILD',
    nameEn: 'Commander Wild',
    nameBn: 'কমান্ডার ওয়াইল্ড',
    tier: 'special',
    payouts: { 3: 0, 4: 0, 5: 0 },
  },
  SCATTER: {
    id: 'SCATTER',
    nameEn: 'Airstrike Scatter',
    nameBn: 'এয়ারস্ট্রাইক স্ক্যাটার',
    tier: 'special',
    payouts: { 3: 0, 4: 0, 5: 0 },
  },
  COMMANDER: {
    id: 'COMMANDER',
    nameEn: 'Strike Commander',
    nameBn: 'স্ট্রাইক কমান্ডার',
    tier: 'high',
    payouts: { 3: 1.5, 4: 3.5, 5: 8.0 },
  },
  TROOPER: {
    id: 'TROOPER',
    nameEn: 'Armored Trooper',
    nameBn: 'আর্মার্ড ট্রুপার',
    tier: 'high',
    payouts: { 3: 1.2, 4: 2.8, 5: 6.0 },
  },
  SPECIALIST: {
    id: 'SPECIALIST',
    nameEn: 'Recon Specialist',
    nameBn: 'রিকন স্পেশালিস্ট',
    tier: 'high',
    payouts: { 3: 1.0, 4: 2.2, 5: 5.0 },
  },
  CARBINE: {
    id: 'CARBINE',
    nameEn: 'Tactical Carbine',
    nameBn: 'ট্যাকটিক্যাল কার্বাইন',
    tier: 'mid',
    payouts: { 3: 0.75, 4: 1.6, 5: 3.5 },
  },
  CRATE: {
    id: 'CRATE',
    nameEn: 'Supply Crate',
    nameBn: 'সাপ্লাই ক্রেট',
    tier: 'mid',
    payouts: { 3: 0.6, 4: 1.4, 5: 3.0 },
  },
  A: {
    id: 'A',
    nameEn: 'Ace Rank',
    nameBn: 'এ র‍্যাংক',
    tier: 'low',
    payouts: { 3: 0.35, 4: 0.9, 5: 2.0 },
  },
  K: {
    id: 'K',
    nameEn: 'King Rank',
    nameBn: 'কে র‍্যাংক',
    tier: 'low',
    payouts: { 3: 0.3, 4: 0.75, 5: 1.6 },
  },
  Q: {
    id: 'Q',
    nameEn: 'Queen Rank',
    nameBn: 'কিউ র‍্যাংক',
    tier: 'low',
    payouts: { 3: 0.25, 4: 0.6, 5: 1.3 },
  },
  J: {
    id: 'J',
    nameEn: 'Jack Rank',
    nameBn: 'জে র‍্যাংক',
    tier: 'low',
    payouts: { 3: 0.2, 4: 0.5, 5: 1.1 },
  },
};

export const COH_PAYABLE_SYMBOLS: CohSymbolId[] = [
  'COMMANDER',
  'TROOPER',
  'SPECIALIST',
  'CARBINE',
  'CRATE',
  'A',
  'K',
  'Q',
  'J',
];

const REEL_WEIGHTS: Record<number, Array<{ sym: CohSymbolId; weight: number }>> = {
  0: [
    { sym: 'SCATTER', weight: 5 },
    { sym: 'COMMANDER', weight: 6 },
    { sym: 'TROOPER', weight: 8 },
    { sym: 'SPECIALIST', weight: 9 },
    { sym: 'CARBINE', weight: 11 },
    { sym: 'CRATE', weight: 12 },
    { sym: 'A', weight: 14 },
    { sym: 'K', weight: 15 },
    { sym: 'Q', weight: 16 },
    { sym: 'J', weight: 17 },
  ],
  1: [
    { sym: 'WILD', weight: 4 },
    { sym: 'SCATTER', weight: 5 },
    { sym: 'COMMANDER', weight: 7 },
    { sym: 'TROOPER', weight: 8 },
    { sym: 'SPECIALIST', weight: 9 },
    { sym: 'CARBINE', weight: 11 },
    { sym: 'CRATE', weight: 12 },
    { sym: 'A', weight: 14 },
    { sym: 'K', weight: 15 },
    { sym: 'Q', weight: 15 },
    { sym: 'J', weight: 16 },
  ],
  2: [
    { sym: 'WILD', weight: 5 },
    { sym: 'SCATTER', weight: 5 },
    { sym: 'COMMANDER', weight: 7 },
    { sym: 'TROOPER', weight: 8 },
    { sym: 'SPECIALIST', weight: 9 },
    { sym: 'CARBINE', weight: 11 },
    { sym: 'CRATE', weight: 12 },
    { sym: 'A', weight: 14 },
    { sym: 'K', weight: 15 },
    { sym: 'Q', weight: 15 },
    { sym: 'J', weight: 15 },
  ],
  3: [
    { sym: 'WILD', weight: 4 },
    { sym: 'SCATTER', weight: 5 },
    { sym: 'COMMANDER', weight: 7 },
    { sym: 'TROOPER', weight: 8 },
    { sym: 'SPECIALIST', weight: 9 },
    { sym: 'CARBINE', weight: 11 },
    { sym: 'CRATE', weight: 12 },
    { sym: 'A', weight: 14 },
    { sym: 'K', weight: 15 },
    { sym: 'Q', weight: 15 },
    { sym: 'J', weight: 16 },
  ],
  4: [
    { sym: 'SCATTER', weight: 5 },
    { sym: 'COMMANDER', weight: 7 },
    { sym: 'TROOPER', weight: 8 },
    { sym: 'SPECIALIST', weight: 9 },
    { sym: 'CARBINE', weight: 11 },
    { sym: 'CRATE', weight: 12 },
    { sym: 'A', weight: 14 },
    { sym: 'K', weight: 15 },
    { sym: 'Q', weight: 15 },
    { sym: 'J', weight: 16 },
  ],
};

let uidCounter = 1;
function nextCellUid(): string {
  uidCounter += 1;
  return `coh-${Date.now().toString(36)}-${uidCounter}`;
}

export function pickWeightedSymbol(
  colIdx: number,
  options?: { allowScatter?: boolean; forceBoostedGold?: boolean }
): CohSymbolId {
  const pool = REEL_WEIGHTS[colIdx] ?? REEL_WEIGHTS[1];
  const filtered =
    options?.allowScatter === false ? pool.filter((p) => p.sym !== 'SCATTER') : pool;

  const total = filtered.reduce((acc, item) => acc + item.weight, 0);
  let r = Math.random() * total;
  for (const item of filtered) {
    r -= item.weight;
    if (r <= 0) return item.sym;
  }
  return filtered[filtered.length - 1].sym;
}

export function createCohCell(
  colIdx: number,
  options?: { allowScatter?: boolean; isNewDrop?: boolean; goldChance?: number }
): CohCell {
  const symbol = pickWeightedSymbol(colIdx, { allowScatter: options?.allowScatter });
  // Columns 1, 2, 3 can hold Gold-Plated symbols (excluding WILD and SCATTER)
  const canGoldFrame =
    colIdx >= 1 && colIdx <= 3 && symbol !== 'WILD' && symbol !== 'SCATTER';
  const goldProbability = options?.goldChance ?? 0.2;
  return {
    uid: nextCellUid(),
    symbol,
    isGoldFramed: canGoldFrame && Math.random() < goldProbability,
    isNewDrop: options?.isNewDrop,
  };
}

export function generateCohGrid(options?: {
  guaranteeScatters?: number;
  goldChance?: number;
}): CohCell[][] {
  const grid: CohCell[][] = COH_COL_HEIGHTS.map((height, colIdx) =>
    Array.from({ length: height }, () =>
      createCohCell(colIdx, { allowScatter: true, goldChance: options?.goldChance })
    )
  );

  // Guarantee scatter count when Feature Buy or special trigger activates
  const targetScatters = options?.guaranteeScatters ?? 0;
  if (targetScatters > 0) {
    const candidateCols = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5);
    let placed = 0;
    for (const c of candidateCols) {
      if (placed >= targetScatters) break;
      const r = Math.floor(Math.random() * COH_COL_HEIGHTS[c]);
      grid[c][r] = {
        uid: nextCellUid(),
        symbol: 'SCATTER',
        isGoldFramed: false,
      };
      placed += 1;
    }
  }

  return grid;
}

export function createInitialShowcaseGrid(): CohCell[][] {
  const preset: CohSymbolId[][] = [
    ['J', 'CRATE', 'Q'],
    ['CARBINE', 'TROOPER', 'SCATTER', 'A'],
    ['K', 'WILD', 'TROOPER', 'CARBINE', 'SPECIALIST'],
    ['A', 'K', 'CRATE', 'J'],
    ['J', 'CRATE', 'Q'],
  ];

  return preset.map((col, colIdx) =>
    col.map((sym, rowIdx) => ({
      uid: `init-${colIdx}-${rowIdx}`,
      symbol: sym,
      isGoldFramed: (colIdx === 1 && rowIdx === 1) || (colIdx === 2 && rowIdx === 3),
    }))
  );
}

export interface WinningLineDetail {
  symbol: CohSymbolId;
  colsMatched: number;
  ways: number;
  basePayout: number;
  multipliedPayout: number;
}

export interface CohGridEvaluation {
  winningCellKeys: Set<string>;
  winningCoords: Array<{ col: number; row: number }>;
  scatterCoords: Array<{ col: number; row: number }>;
  scatterCount: number;
  lineDetails: WinningLineDetail[];
  totalWin: number;
}

export function evaluateCohGrid(
  grid: CohCell[][],
  bet: number,
  multiplier: number
): CohGridEvaluation {
  const winningCellKeys = new Set<string>();
  const lineDetails: WinningLineDetail[] = [];

  // Count scatters across entire grid
  const scatterCoords: Array<{ col: number; row: number }> = [];
  grid.forEach((colCells, c) => {
    colCells.forEach((cell, r) => {
      if (cell.symbol === 'SCATTER') {
        scatterCoords.push({ col: c, row: r });
      }
    });
  });

  // Evaluate 5-column left-to-right Ways for each payable symbol
  for (const targetSym of COH_PAYABLE_SYMBOLS) {
    // Must appear in column 0 (WILD only appears in columns 1..3, so col 0 sets the base symbol)
    const col0Matches: number[] = [];
    grid[0].forEach((cell, rowIdx) => {
      if (cell.symbol === targetSym || cell.symbol === 'WILD') {
        col0Matches.push(rowIdx);
      }
    });

    if (col0Matches.length === 0) continue;

    const matchedCols: number[][] = [col0Matches];
    for (let colIdx = 1; colIdx < grid.length; colIdx++) {
      const colMatches: number[] = [];
      grid[colIdx].forEach((cell, rowIdx) => {
        if (cell.symbol === targetSym || cell.symbol === 'WILD') {
          colMatches.push(rowIdx);
        }
      });
      if (colMatches.length === 0) break;
      matchedCols.push(colMatches);
    }

    const colsMatched = matchedCols.length;
    if (colsMatched >= 3) {
      const ways = matchedCols.reduce((acc, rows) => acc * rows.length, 1);
      const payoutFactor =
        COH_SYMBOL_META[targetSym].payouts[colsMatched as 3 | 4 | 5] ?? 0;
      const basePayout = Number((bet * payoutFactor * ways).toFixed(2));
      const multipliedPayout = Number((basePayout * multiplier).toFixed(2));

      if (multipliedPayout > 0) {
        lineDetails.push({
          symbol: targetSym,
          colsMatched,
          ways,
          basePayout,
          multipliedPayout,
        });
        matchedCols.forEach((rows, c) => {
          rows.forEach((r) => {
            winningCellKeys.add(`${c}-${r}`);
          });
        });
      }
    }
  }

  const winningCoords = Array.from(winningCellKeys).map((key) => {
    const [col, row] = key.split('-').map(Number);
    return { col, row };
  });

  const totalWin = Number(
    lineDetails.reduce((sum, item) => sum + item.multipliedPayout, 0).toFixed(2)
  );

  return {
    winningCellKeys,
    winningCoords,
    scatterCoords,
    scatterCount: scatterCoords.length,
    lineDetails,
    totalWin,
  };
}

/**
 * Resolves a cascade tumble:
 * - Winning Gold-Framed tiles transform in-place into WILD (staying on board).
 * - Other winning tiles are cleared, remaining tiles fall down to bottom,
 *   and fresh tiles drop into the top of each column.
 */
export function resolveCohCascade(
  grid: CohCell[][],
  winningCellKeys: Set<string>,
  goldChance = 0.22
): { nextGrid: CohCell[][]; wildTransformCount: number } {
  let wildTransformCount = 0;

  const nextGrid = grid.map((colCells, colIdx) => {
    const targetHeight = COH_COL_HEIGHTS[colIdx];
    const survivors: CohCell[] = [];

    for (let rowIdx = 0; rowIdx < colCells.length; rowIdx++) {
      const cell = colCells[rowIdx];
      const isWinner = winningCellKeys.has(`${colIdx}-${rowIdx}`);

      if (!isWinner) {
        survivors.push({
          ...cell,
          isNewDrop: false,
          justTransformedWild: false,
        });
      } else if (cell.isGoldFramed && cell.symbol !== 'WILD') {
        wildTransformCount += 1;
        survivors.push({
          uid: nextCellUid(),
          symbol: 'WILD',
          isGoldFramed: false,
          isNewDrop: false,
          justTransformedWild: true,
        });
      }
      // Else: standard winning cell disappears & triggers gravity drop
    }

    const missing = Math.max(0, targetHeight - survivors.length);
    const newDrops: CohCell[] = Array.from({ length: missing }, () =>
      createCohCell(colIdx, { allowScatter: true, isNewDrop: true, goldChance })
    );

    return [...newDrops, ...survivors];
  });

  return { nextGrid, wildTransformCount };
}

export interface CohSpinHistoryEntry {
  id: string;
  timestamp: number;
  bet: number;
  win: number;
  net: number;
  maxMultiplier: number;
  cascades: number;
  isFreeSpin: boolean;
  triggeredFreeSpins: number;
  highlightSymbol?: CohSymbolId;
}

export interface CohSavedProgress {
  coins: number;
  betIndex: number;
  freeSpinsRemaining: number;
  freeSpinTotalWin: number;
  muted: boolean;
  turbo: boolean;
  totalSpins: number;
  totalWins: number;
  biggestWin: number;
  history: CohSpinHistoryEntry[];
}

export const COH_STORAGE_KEY = 'call_of_honor_demo_progress_v1';

export function getDefaultCohProgress(): CohSavedProgress {
  return {
    coins: COH_INITIAL_COINS,
    betIndex: 0,
    freeSpinsRemaining: 0,
    freeSpinTotalWin: 0,
    muted: false,
    turbo: false,
    totalSpins: 0,
    totalWins: 0,
    biggestWin: 0,
    history: [],
  };
}

export function loadCohProgress(): CohSavedProgress {
  if (typeof window === 'undefined') return getDefaultCohProgress();
  try {
    const raw = window.localStorage.getItem(COH_STORAGE_KEY);
    if (!raw) return getDefaultCohProgress();
    const parsed = JSON.parse(raw) as Partial<CohSavedProgress>;
    const defaults = getDefaultCohProgress();
    return {
      coins:
        typeof parsed.coins === 'number' && Number.isFinite(parsed.coins) && parsed.coins >= 0
          ? Number(parsed.coins.toFixed(2))
          : defaults.coins,
      betIndex:
        typeof parsed.betIndex === 'number' &&
        parsed.betIndex >= 0 &&
        parsed.betIndex < COH_BET_OPTIONS.length
          ? parsed.betIndex
          : defaults.betIndex,
      freeSpinsRemaining:
        typeof parsed.freeSpinsRemaining === 'number' && parsed.freeSpinsRemaining >= 0
          ? Math.floor(parsed.freeSpinsRemaining)
          : 0,
      freeSpinTotalWin:
        typeof parsed.freeSpinTotalWin === 'number' && parsed.freeSpinTotalWin >= 0
          ? Number(parsed.freeSpinTotalWin.toFixed(2))
          : 0,
      muted: Boolean(parsed.muted),
      turbo: Boolean(parsed.turbo),
      totalSpins: typeof parsed.totalSpins === 'number' ? parsed.totalSpins : 0,
      totalWins: typeof parsed.totalWins === 'number' ? parsed.totalWins : 0,
      biggestWin: typeof parsed.biggestWin === 'number' ? parsed.biggestWin : 0,
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 40) : [],
    };
  } catch {
    return getDefaultCohProgress();
  }
}

export function saveCohProgress(progress: CohSavedProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COH_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}
