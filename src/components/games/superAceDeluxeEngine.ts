export type DeluxeSymbolId =
  | 'ace'
  | 'king'
  | 'queen'
  | 'jack'
  | 'spade'
  | 'heart'
  | 'diamond'
  | 'club'
  | 'joker_small'
  | 'joker_big'
  | 'star'
  | 'scatter';

export interface DeluxeGridCell {
  uid: number;
  symbolId: DeluxeSymbolId;
  isGolden: boolean;
  isWinning?: boolean;
  justTransformed?: boolean;
  starBlessed?: boolean;
}

export const DELUXE_BASE_MULTS = [1, 2, 3, 5, 10] as const;
export const DELUXE_FREE_MULTS = [2, 4, 6, 10, 20] as const;
export const DELUXE_BET_LEVELS = [1, 2, 5, 10, 20, 50, 100, 500, 1000] as const;
export const DELUXE_BUY_BONUS_MULT = 42;
export const DELUXE_FREE_SPINS_AWARDED = 10;
export const DELUXE_RETRIGGER_SPINS = 5;
export const DELUXE_VOLATILITY = 3; // 3/5 chilies in Super Ace Deluxe

export const DELUXE_PAYOUT_TABLE: Record<string, Record<number, number>> = {
  ace: { 3: 0.9, 4: 2.2, 5: 4.5 },
  king: { 3: 0.7, 4: 1.7, 5: 3.4 },
  queen: { 3: 0.55, 4: 1.35, 5: 2.8 },
  jack: { 3: 0.45, 4: 1.1, 5: 2.2 },
  spade: { 3: 0.3, 4: 0.7, 5: 1.4 },
  heart: { 3: 0.3, 4: 0.7, 5: 1.4 },
  diamond: { 3: 0.25, 4: 0.6, 5: 1.2 },
  club: { 3: 0.25, 4: 0.6, 5: 1.2 },
};

const REGULAR_POOL: Array<{ id: DeluxeSymbolId; weight: number }> = [
  { id: 'ace', weight: 10 },
  { id: 'king', weight: 11 },
  { id: 'queen', weight: 12 },
  { id: 'jack', weight: 13 },
  { id: 'spade', weight: 15 },
  { id: 'heart', weight: 15 },
  { id: 'diamond', weight: 16 },
  { id: 'club', weight: 16 },
];

export const DELUXE_ROYAL_IDS = new Set<DeluxeSymbolId>(['ace', 'king', 'queen', 'jack']);

const NON_PAYING_OR_SPECIAL = new Set<DeluxeSymbolId>([
  'scatter',
  'joker_small',
  'joker_big',
  'star',
]);

let deluxeUidCounter = 10000;
export const nextDeluxeUid = () => deluxeUidCounter++;

export function getDeluxeMultiplier(comboStep: number, isFreeGame: boolean): number {
  const ladder = isFreeGame ? DELUXE_FREE_MULTS : DELUXE_BASE_MULTS;
  const idx = Math.max(0, Math.min(ladder.length - 1, Math.floor(comboStep)));
  return ladder[idx];
}

export function calculateBuyBonusCost(bet: number): number {
  const safeBet = Math.max(1, Number.isFinite(bet) ? bet : 1);
  return Math.round(safeBet * DELUXE_BUY_BONUS_MULT * 100) / 100;
}

export function pickDeluxeWeightedSymbol(
  col: number,
  allowScatter: boolean,
  allowStar = true,
  rng: () => number = Math.random
): DeluxeGridCell {
  if (allowScatter && rng() < (col >= 1 && col <= 3 ? 0.028 : 0.018)) {
    return { uid: nextDeluxeUid(), symbolId: 'scatter', isGolden: false };
  }

  // Exclusive Super Ace Deluxe Star Card appears naturally on reels 2, 3, and 4 (~8-10% of spins)
  if (allowStar && col >= 1 && col <= 3 && rng() < 0.022) {
    return { uid: nextDeluxeUid(), symbolId: 'star', isGolden: true };
  }

  const totalWeight = REGULAR_POOL.reduce((acc, item) => acc + item.weight, 0);
  let r = rng() * totalWeight;
  let picked: DeluxeSymbolId = 'spade';
  for (const item of REGULAR_POOL) {
    r -= item.weight;
    if (r <= 0) {
      picked = item.id;
      break;
    }
  }

  const canGolden = col >= 1 && col <= 3 && DELUXE_ROYAL_IDS.has(picked);
  const isGolden = canGolden && rng() < 0.18;
  return { uid: nextDeluxeUid(), symbolId: picked, isGolden };
}

export function createDeluxeShowcaseGrid(): DeluxeGridCell[][] {
  const colSymbols: DeluxeSymbolId[] = ['ace', 'king', 'queen', 'jack', 'spade'];
  return Array.from({ length: 4 }, (_, r) =>
    colSymbols.map((sym, c) => ({
      uid: nextDeluxeUid(),
      symbolId: sym,
      isGolden:
        (r === 0 && (c === 1 || c === 3)) ||
        (r === 1 && c === 2) ||
        (r === 2 && (c === 1 || c === 3)) ||
        (r === 3 && c === 2),
    }))
  );
}

export function createDeluxeRandomGrid(
  forceScatters = false,
  forceStarDemo = false,
  rng: () => number = Math.random,
  winHitRate = 0.56
): DeluxeGridCell[][] {
  const grid: DeluxeGridCell[][] = Array.from({ length: 4 }, () => []);
  const shouldAllowWin = forceScatters || forceStarDemo || rng() < winHitRate;

  // On losing spins (roughly ~68% in base game), split regular symbols so reel 1 never overlaps reel 0
  // (authentic 5x4 1024-ways casino feel — not every spin wins!)
  const col0Pool = shouldAllowWin
    ? REGULAR_POOL
    : REGULAR_POOL.filter((i) => i.id === 'spade' || i.id === 'heart' || i.id === 'diamond' || i.id === 'club');
  const col1BlockPool = shouldAllowWin
    ? REGULAR_POOL
    : REGULAR_POOL.filter((i) => i.id === 'ace' || i.id === 'king' || i.id === 'queen' || i.id === 'jack');

  const pickFromPool = (pool: typeof REGULAR_POOL): DeluxeSymbolId => {
    const total = pool.reduce((acc, item) => acc + item.weight, 0);
    let r = rng() * total;
    for (const item of pool) {
      r -= item.weight;
      if (r <= 0) return item.id;
    }
    return pool[0].id;
  };

  for (let c = 0; c < 5; c++) {
    let hasScatter = false;
    let hasStar = false;
    for (let r = 0; r < 4; r++) {
      let cell: DeluxeGridCell;
      if (!shouldAllowWin && (c === 0 || c === 1)) {
        const picked = pickFromPool(c === 0 ? col0Pool : col1BlockPool);
        const isGolden = c === 1 && DELUXE_ROYAL_IDS.has(picked) && rng() < 0.16;
        cell = { uid: nextDeluxeUid(), symbolId: picked, isGolden };
      } else {
        cell = pickDeluxeWeightedSymbol(c, !hasScatter, !hasStar && shouldAllowWin, rng);
      }
      if (cell.symbolId === 'scatter') hasScatter = true;
      if (cell.symbolId === 'star') hasStar = true;
      grid[r][c] = cell;
    }
  }

  if (forceScatters) {
    grid[1][0] = { uid: nextDeluxeUid(), symbolId: 'scatter', isGolden: false };
    grid[2][2] = { uid: nextDeluxeUid(), symbolId: 'scatter', isGolden: false };
    grid[1][4] = { uid: nextDeluxeUid(), symbolId: 'scatter', isGolden: false };
  }

  if (forceStarDemo) {
    grid[1][2] = { uid: nextDeluxeUid(), symbolId: 'star', isGolden: true };
  }

  return grid;
}

export interface DeluxeWinEvaluation {
  winningCoords: Array<{ r: number; c: number }>;
  starCoords: Array<{ r: number; c: number }>;
  scatterCount: number;
  baseWin: number;
  totalWin: number;
  matchedSymbols: string[];
}

export function evaluateDeluxeWays(
  grid: DeluxeGridCell[][],
  bet: number,
  multiplier: number
): DeluxeWinEvaluation {
  let scatterCount = 0;
  const starCoords: Array<{ r: number; c: number }> = [];

  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 5; c++) {
      const cell = grid[r]?.[c];
      if (!cell) continue;
      if (cell.symbolId === 'scatter') scatterCount++;
      if (cell.symbolId === 'star') starCoords.push({ r, c });
    }
  }

  const winningKeySet = new Set<string>();
  const matchedSymbols: string[] = [];
  let baseWin = 0;

  for (const payEntry of REGULAR_POOL) {
    const target = payEntry.id;
    const perColMatches: number[][] = [];

    for (let c = 0; c < 5; c++) {
      const rows: number[] = [];
      for (let r = 0; r < 4; r++) {
        const sym = grid[r][c].symbolId;
        if (
          sym === target ||
          sym === 'joker_small' ||
          sym === 'joker_big' ||
          (c >= 1 && c <= 3 && sym === 'star')
        ) {
          rows.push(r);
        }
      }
      if (rows.length === 0) break;
      perColMatches.push(rows);
    }

    if (perColMatches.length >= 3) {
      const ways = perColMatches.reduce((acc, rows) => acc * rows.length, 1);
      const count = perColMatches.length;
      const mult = DELUXE_PAYOUT_TABLE[target]?.[count] ?? 0;
      // Ensure at least one non-wild symbol exists in reel 0..count-1
      const hasNative = perColMatches.some((rows, colIdx) =>
        rows.some((rIdx) => !NON_PAYING_OR_SPECIAL.has(grid[rIdx][colIdx].symbolId))
      );
      if (hasNative && mult > 0) {
        baseWin += bet * mult * ways;
        matchedSymbols.push(target);
        perColMatches.forEach((rows, colIdx) => {
          rows.forEach((rIdx) => winningKeySet.add(`${rIdx}-${colIdx}`));
        });
      }
    }
  }

  const winningCoords = Array.from(winningKeySet).map((key) => {
    const [r, c] = key.split('-').map(Number);
    return { r, c };
  });

  const roundedBase = Math.round(baseWin * 100) / 100;
  const totalWin = Math.round(roundedBase * multiplier * 100) / 100;

  return {
    winningCoords,
    starCoords,
    scatterCount,
    baseWin: roundedBase,
    totalWin,
    matchedSymbols,
  };
}

/**
 * Super Ace Deluxe exclusive Star Card feature:
 * Transforms 1-3 regular non-golden cards strictly on reels 2, 3, and 4 (cols 1..3)
 * into Golden Cards so that when they win they turn into Wild Jokers!
 */
export function applyStarCardBlessing(
  grid: DeluxeGridCell[][],
  maxTransforms = 3,
  rng: () => number = Math.random
): { nextGrid: DeluxeGridCell[][]; blessedCoords: Array<{ r: number; c: number }> } {
  const candidates: Array<{ r: number; c: number }> = [];
  for (let c = 1; c <= 3; c++) {
    for (let r = 0; r < 4; r++) {
      const cell = grid[r][c];
      if (!cell.isGolden && !NON_PAYING_OR_SPECIAL.has(cell.symbolId)) {
        candidates.push({ r, c });
      }
    }
  }

  const nextGrid = grid.map((row) => row.map((cell) => ({ ...cell })));
  const blessedCoords: Array<{ r: number; c: number }> = [];

  const targetCount = Math.min(candidates.length, maxTransforms);
  for (let i = 0; i < targetCount; i++) {
    const pickIdx = Math.floor(rng() * candidates.length);
    const chosen = candidates.splice(pickIdx, 1)[0];
    nextGrid[chosen.r][chosen.c] = {
      ...nextGrid[chosen.r][chosen.c],
      isGolden: true,
      starBlessed: true,
      justTransformed: true,
    };
    blessedCoords.push(chosen);
  }

  return { nextGrid, blessedCoords };
}

export function runDeluxeCascade(
  grid: DeluxeGridCell[][],
  winningCoords: Array<{ r: number; c: number }>,
  rng: () => number = Math.random
): { nextGrid: DeluxeGridCell[][]; spawnedJokers: number; starTriggered: boolean } {
  const winSet = new Set(winningCoords.map(({ r, c }) => `${r}-${c}`));
  const nextGrid: DeluxeGridCell[][] = Array.from({ length: 4 }, () => []);
  let spawnedJokers = 0;
  let starTriggered = false;
  const bigJokerBonusPositions: Array<{ r: number; c: number }> = [];

  for (let c = 0; c < 5; c++) {
    const survivors: DeluxeGridCell[] = [];
    for (let r = 3; r >= 0; r--) {
      const cell = grid[r][c];
      if (winSet.has(`${r}-${c}`)) {
        if (cell.symbolId === 'star') {
          starTriggered = true;
          // Star Card turns into a Big Joker Wild after blessing!
          survivors.push({
            uid: nextDeluxeUid(),
            symbolId: 'joker_big',
            isGolden: true,
            justTransformed: true,
          });
          spawnedJokers++;
          bigJokerBonusPositions.push({ r, c });
        } else if (cell.isGolden && !NON_PAYING_OR_SPECIAL.has(cell.symbolId)) {
          const isBig = rng() < 0.38;
          survivors.push({
            uid: nextDeluxeUid(),
            symbolId: isBig ? 'joker_big' : 'joker_small',
            isGolden: false,
            justTransformed: true,
          });
          spawnedJokers++;
          if (isBig) bigJokerBonusPositions.push({ r, c });
        }
        continue;
      }
      survivors.push({ ...cell, isWinning: false, justTransformed: false, starBlessed: false });
    }

    let hasScatter = survivors.some((s) => s.symbolId === 'scatter');
    let hasStar = survivors.some((s) => s.symbolId === 'star');
    while (survivors.length < 4) {
      const fresh = pickDeluxeWeightedSymbol(c, !hasScatter, !hasStar, rng);
      if (fresh.symbolId === 'scatter') hasScatter = true;
      if (fresh.symbolId === 'star') hasStar = true;
      survivors.push(fresh);
    }

    for (let r = 0; r < 4; r++) {
      nextGrid[r][c] = survivors[3 - r];
    }
  }

  // Big Joker can randomly replicate 1 extra Little Joker on reels 2-5
  if (bigJokerBonusPositions.length > 0 && rng() < 0.55) {
    const col = 1 + Math.floor(rng() * 4);
    const row = Math.floor(rng() * 4);
    if (nextGrid[row][col].symbolId !== 'scatter' && nextGrid[row][col].symbolId !== 'joker_big') {
      nextGrid[row][col] = {
        uid: nextDeluxeUid(),
        symbolId: 'joker_small',
        isGolden: false,
        justTransformed: true,
      };
      spawnedJokers++;
    }
  }

  return { nextGrid, spawnedJokers, starTriggered };
}
