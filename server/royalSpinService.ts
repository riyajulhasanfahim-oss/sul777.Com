import { createHmac, randomBytes, randomInt, randomUUID } from 'node:crypto';
import {
  ALL_SPOTS,
  BETTING_DURATION_SEC,
  BONUS_SET,
  BONUS_SPOTS,
  CASH_HUNT_GRID_SIZE,
  CASH_HUNT_ICONS,
  CASH_HUNT_MULTIPLIER_POOL,
  COIN_FLIP_MULTIPLIER_POOL,
  CRAZY_BONUS_WHEEL_SEGMENTS,
  DEFAULT_DYNAMIC_CONFIG,
  FLAPPER_OFFSET_SEGMENTS,
  INITIAL_SERVER_HISTORY,
  MAIN_WHEEL_ORDER,
  PACHINKO_LANES,
  PACHINKO_MULTIPLIER_POOL,
  PACHINKO_POCKETS,
  PACHINKO_ROWS,
  SPOT_BASE_MULTIPLIERS,
  SPOT_SET,
  STARTING_DEMO_CREDITS,
  TOP_SLOT_MULTIPLIERS,
} from '../src/components/games/royalSpinConfig.ts';
import type {
  BettingHistoryEntry,
  BonusResolutionPayload,
  BonusSpot,
  CoinSide,
  FlapperColor,
  PachinkoDropTrace,
  PendingBonusPayload,
  RoundPhase,
  RoyalSpinDynamicConfig,
  RoyalSpot,
} from '../src/components/games/royalSpinConfig.ts';

export class RoyalSpinError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

interface InternalTopSlot {
  spot: RoyalSpot;
  multiplier: number;
}

interface InternalBetBatch {
  idempotencyKey: string;
  entries: Array<{ spot: RoyalSpot; amount: number }>;
  totalAmount: number;
}

interface InternalPendingBonus {
  bonusId: string;
  bonusType: BonusSpot;
  roundId: string;
  roundNumber: number;
  stake: number;
  totalRoundStaked: number;
  topSlot: InternalTopSlot;
  topSlotMatched: boolean;
  consumed: boolean;
  coinFlipHeadsMult?: number;
  coinFlipTailsMult?: number;
  cashHuntIcons?: string[];
  cashHuntGrid?: number[];
  pachinkoPockets?: (number | 'DOUBLE')[];
  historyEntryId: string;
}

interface PlayerSession {
  token: string;
  createdAt: number;
  demoBalance: number;
  roundNumber: number;
  roundId: string;
  phase: RoundPhase;
  roundStartedAt: number;
  bettingClosesAt: number;
  bets: Partial<Record<RoyalSpot, number>>;
  betBatches: InternalBetBatch[];
  previousBets: Partial<Record<RoyalSpot, number>>;
  usedIdempotencyKeys: Set<string>;
  history: RoyalSpot[];
  bettingHistory: BettingHistoryEntry[];
  lastTopSlot: InternalTopSlot | null;
  lastLandedSegmentIndex: number | null;
  pendingBonus: InternalPendingBonus | null;
  firebaseUid?: string;
  lastRoundResult: {
    roundId: string;
    roundNumber: number;
    landedSegmentIndex: number;
    landedSpot: RoyalSpot;
    topSlot: InternalTopSlot;
    topSlotMatched: boolean;
    baseMultiplier: number;
    appliedMultiplier: number;
    winningBet: number;
    totalStaked: number;
    totalReturn: number;
    netProfit: number;
    won: boolean;
    resultSignature: string;
    pendingBonus: PendingBonusPayload | null;
  } | null;
}

export interface SerializedGameState {
  demoBalance: number;
  roundNumber: number;
  roundId: string;
  phase: RoundPhase;
  countdownSec: number;
  bettingClosesAt: number;
  serverNow: number;
  bets: Partial<Record<RoyalSpot, number>>;
  totalBet: number;
  canUndo: boolean;
  hasPreviousBets: boolean;
  history: RoyalSpot[];
  bettingHistory: BettingHistoryEntry[];
  topSlot: InternalTopSlot | null;
  pendingBonus: PendingBonusPayload | null;
  lastRoundResult: PlayerSession['lastRoundResult'];
  limits: {
    minBet: number;
    maxBet: number;
    bettingDurationSec: number;
  };
  spotMultipliers: Record<RoyalSpot, number>;
  bonusEnabled: Record<BonusSpot, boolean>;
}

export interface SpinOptions {
  nowMs?: number;
  randomIntFn?: (min: number, maxExclusive: number) => number;
}

const MAX_SESSIONS = 1000;
const MAX_HISTORY_ITEMS = 24;
const MAX_BETTING_HISTORY = 40;
const MAX_IDEMPOTENCY_KEYS = 500;
const MAX_ROUND_EXPIRE_MS = 2 * 60 * 60 * 1000;

export class RoyalSpinService {
  private readonly sessions = new Map<string, PlayerSession>();
  private readonly nowFn: () => number;
  private readonly randInt: (min: number, maxExclusive: number) => number;
  private readonly signingSecret: string;
  private config: RoyalSpinDynamicConfig = {
    minBet: DEFAULT_DYNAMIC_CONFIG.minBet,
    maxBet: DEFAULT_DYNAMIC_CONFIG.maxBet,
    bettingDurationSec: DEFAULT_DYNAMIC_CONFIG.bettingDurationSec,
    spotMultipliers: { ...DEFAULT_DYNAMIC_CONFIG.spotMultipliers },
    bonusEnabled: { ...DEFAULT_DYNAMIC_CONFIG.bonusEnabled },
  };

  constructor(deps?: { nowFn?: () => number; randomIntFn?: (min: number, maxExclusive: number) => number }) {
    this.nowFn = deps?.nowFn ?? (() => Date.now());
    this.randInt = deps?.randomIntFn ?? ((min, maxExclusive) => randomInt(min, maxExclusive));
    this.signingSecret =
      process.env.ROYAL_SPIN_SIGNING_SECRET && process.env.ROYAL_SPIN_SIGNING_SECRET.length >= 16
        ? process.env.ROYAL_SPIN_SIGNING_SECRET
        : randomBytes(32).toString('hex');
  }

  private signOutcome(parts: Array<string | number | boolean>): string {
    return createHmac('sha256', this.signingSecret)
      .update(parts.map(String).join('|'))
      .digest('hex')
      .slice(0, 48);
  }

  getConfig(): RoyalSpinDynamicConfig {
    return {
      minBet: this.config.minBet,
      maxBet: this.config.maxBet,
      bettingDurationSec: this.config.bettingDurationSec,
      spotMultipliers: { ...this.config.spotMultipliers },
      bonusEnabled: { ...this.config.bonusEnabled },
    };
  }

  updateConfig(raw: Partial<RoyalSpinDynamicConfig>): RoyalSpinDynamicConfig {
    const nextMin =
      typeof raw.minBet === 'number' && Number.isFinite(raw.minBet)
        ? Math.max(1, Math.min(100000, Math.round(raw.minBet)))
        : this.config.minBet;
    const nextMax =
      typeof raw.maxBet === 'number' && Number.isFinite(raw.maxBet)
        ? Math.max(nextMin, Math.min(10000000, Math.round(raw.maxBet)))
        : Math.max(nextMin, this.config.maxBet);
    const nextDuration =
      typeof raw.bettingDurationSec === 'number' && Number.isFinite(raw.bettingDurationSec)
        ? Math.max(10, Math.min(120, Math.round(raw.bettingDurationSec)))
        : this.config.bettingDurationSec;

    const nextMult = { ...this.config.spotMultipliers };
    if (raw.spotMultipliers && typeof raw.spotMultipliers === 'object') {
      for (const spot of ALL_SPOTS) {
        const val = Number((raw.spotMultipliers as Record<string, unknown>)[spot]);
        if (Number.isFinite(val) && val >= 1 && val <= 50000) {
          nextMult[spot] = Math.round(val);
        }
      }
    }

    const nextBonus = { ...this.config.bonusEnabled };
    if (raw.bonusEnabled && typeof raw.bonusEnabled === 'object') {
      for (const spot of BONUS_SPOTS) {
        const val = (raw.bonusEnabled as Record<string, unknown>)[spot];
        if (typeof val === 'boolean') nextBonus[spot] = val;
      }
    }

    this.config = {
      minBet: nextMin,
      maxBet: nextMax,
      bettingDurationSec: nextDuration,
      spotMultipliers: nextMult,
      bonusEnabled: nextBonus,
    };
    return this.getConfig();
  }

  private pruneOldSessions(): void {
    if (this.sessions.size < MAX_SESSIONS) return;
    const cutoff = this.nowFn() - MAX_ROUND_EXPIRE_MS;
    for (const [token, s] of this.sessions.entries()) {
      if (s.roundStartedAt < cutoff) {
        this.sessions.delete(token);
      }
      if (this.sessions.size < MAX_SESSIONS * 0.8) break;
    }
  }

  private generateRoundId(roundNumber: number): string {
    return `RS-${String(roundNumber).padStart(4, '0')}-${randomBytes(3).toString('hex').toUpperCase()}`;
  }

  private totalStakedInBets(bets: Partial<Record<RoyalSpot, number>>): number {
    let total = 0;
    for (const key of Object.keys(bets) as RoyalSpot[]) {
      const val = bets[key];
      if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
        total += val;
      }
    }
    return total;
  }

  private trackIdempotencyKey(session: PlayerSession, key: string): void {
    if (session.usedIdempotencyKeys.has(key)) {
      throw new RoyalSpinError(409, 'DUPLICATE_BET', 'Duplicate bet request rejected.');
    }
    if (session.usedIdempotencyKeys.size >= MAX_IDEMPOTENCY_KEYS) {
      const first = session.usedIdempotencyKeys.values().next().value;
      if (first) session.usedIdempotencyKeys.delete(first);
    }
    session.usedIdempotencyKeys.add(key);
  }

  private validateSpot(spot: unknown): RoyalSpot {
    if (typeof spot !== 'string' || !SPOT_SET.has(spot)) {
      throw new RoyalSpinError(400, 'INVALID_SPOT', 'Invalid betting spot.');
    }
    if (BONUS_SET.has(spot) && !this.config.bonusEnabled[spot as BonusSpot]) {
      throw new RoyalSpinError(403, 'BONUS_DISABLED', `${spot.replace('_', ' ')} bonus game is currently disabled by admin.`);
    }
    return spot as RoyalSpot;
  }

  private validateAmount(amount: unknown): number {
    const min = this.config.minBet;
    const max = this.config.maxBet;
    if (typeof amount !== 'number' || !Number.isInteger(amount) || amount < min || amount > max) {
      throw new RoyalSpinError(400, 'INVALID_AMOUNT', `Bet amount must be an integer between ${min} and ${max}.`);
    }
    return amount;
  }

  private validateIdempotencyKey(key: unknown): string {
    if (typeof key !== 'string' || key.trim().length < 6 || key.trim().length > 100) {
      throw new RoyalSpinError(400, 'INVALID_IDEMPOTENCY_KEY', 'A valid idempotencyKey is required.');
    }
    return key.trim();
  }

  private pickItem<T>(items: readonly T[], rng: (min: number, maxExclusive: number) => number): T {
    return items[rng(0, items.length)];
  }

  private requireSession(token: string): PlayerSession {
    const session = this.sessions.get(token);
    if (!session) {
      throw new RoyalSpinError(401, 'UNAUTHORIZED', 'Invalid or expired demo session token.');
    }
    return session;
  }

  private startNewBettingRound(session: PlayerSession): void {
    const now = this.nowFn();
    session.roundNumber += 1;
    session.roundId = this.generateRoundId(session.roundNumber);
    session.phase = 'betting';
    session.roundStartedAt = now;
    session.bettingClosesAt = now + this.config.bettingDurationSec * 1000;
    session.bets = {};
    session.betBatches = [];
    session.pendingBonus = null;
    session.lastRoundResult = null;
  }

  private ensureBettingOpen(session: PlayerSession, roundId: unknown): void {
    if (typeof roundId !== 'string' || roundId !== session.roundId) {
      throw new RoyalSpinError(409, 'ROUND_MISMATCH', 'Betting round has already changed.');
    }
    if (session.phase !== 'betting') {
      throw new RoyalSpinError(409, 'ROUND_CLOSED', 'Betting is closed for this round.');
    }
    if (this.nowFn() >= session.bettingClosesAt) {
      throw new RoyalSpinError(409, 'BETTING_CLOSED', 'Countdown reached zero — betting is closed.');
    }
  }

  private serializePendingBonus(pending: InternalPendingBonus | null): PendingBonusPayload | null {
    if (!pending || pending.consumed) return null;
    const base: PendingBonusPayload = {
      bonusId: pending.bonusId,
      bonusType: pending.bonusType,
      roundId: pending.roundId,
      roundNumber: pending.roundNumber,
      stake: pending.stake,
      topSlotMatched: pending.topSlotMatched,
      topSlotMultiplier: pending.topSlot.multiplier,
    };
    if (pending.bonusType === 'COIN_FLIP') {
      base.coinFlipPreview = {
        headsMultiplier: pending.coinFlipHeadsMult ?? 10,
        tailsMultiplier: pending.coinFlipTailsMult ?? 10,
      };
    } else if (pending.bonusType === 'CASH_HUNT') {
      base.cashHuntIcons = pending.cashHuntIcons;
    } else if (pending.bonusType === 'PACHINKO') {
      base.pachinkoPockets = pending.pachinkoPockets;
    }
    return base;
  }

  private serialize(session: PlayerSession): SerializedGameState {
    const now = this.nowFn();
    const countdownSec =
      session.phase === 'betting'
        ? Math.max(0, Math.ceil((session.bettingClosesAt - now) / 1000))
        : 0;

    return {
      demoBalance: session.demoBalance,
      roundNumber: session.roundNumber,
      roundId: session.roundId,
      phase: session.phase,
      countdownSec,
      bettingClosesAt: session.bettingClosesAt,
      serverNow: now,
      bets: { ...session.bets },
      totalBet: this.totalStakedInBets(session.bets),
      canUndo: session.phase === 'betting' && session.betBatches.length > 0 && now < session.bettingClosesAt,
      hasPreviousBets: this.totalStakedInBets(session.previousBets) > 0,
      history: session.history.slice(0, MAX_HISTORY_ITEMS),
      bettingHistory: session.bettingHistory.slice(0, MAX_BETTING_HISTORY),
      topSlot: session.lastTopSlot ? { ...session.lastTopSlot } : null,
      pendingBonus: this.serializePendingBonus(session.pendingBonus),
      lastRoundResult: session.lastRoundResult ? { ...session.lastRoundResult } : null,
      limits: {
        minBet: this.config.minBet,
        maxBet: this.config.maxBet,
        bettingDurationSec: this.config.bettingDurationSec,
      },
      spotMultipliers: { ...this.config.spotMultipliers },
      bonusEnabled: { ...this.config.bonusEnabled },
    };
  }

  createSession(firebaseUid?: string): { token: string; state: SerializedGameState } {
    this.pruneOldSessions();
    const now = this.nowFn();
    const token = randomBytes(32).toString('hex');
    const roundNumber = 1;
    const session: PlayerSession = {
      token,
      createdAt: now,
      demoBalance: STARTING_DEMO_CREDITS,
      roundNumber,
      roundId: this.generateRoundId(roundNumber),
      phase: 'betting',
      roundStartedAt: now,
      bettingClosesAt: now + this.config.bettingDurationSec * 1000,
      bets: {},
      betBatches: [],
      previousBets: {},
      usedIdempotencyKeys: new Set<string>(),
      history: [...INITIAL_SERVER_HISTORY],
      bettingHistory: [],
      lastTopSlot: { spot: 'COIN_FLIP', multiplier: 5 },
      lastLandedSegmentIndex: null,
      pendingBonus: null,
      firebaseUid,
      lastRoundResult: null,
    };
    this.sessions.set(token, session);
    return { token, state: this.serialize(session) };
  }

  getState(token: string): SerializedGameState {
    return this.serialize(this.requireSession(token));
  }

  placeBet(
    token: string,
    payload: { roundId?: unknown; spot?: unknown; amount?: unknown; idempotencyKey?: unknown }
  ): SerializedGameState {
    const session = this.requireSession(token);
    this.ensureBettingOpen(session, payload.roundId);
    const spot = this.validateSpot(payload.spot);
    const amount = this.validateAmount(payload.amount);
    const key = this.validateIdempotencyKey(payload.idempotencyKey);

    this.trackIdempotencyKey(session, key);

    const currentTotal = this.totalStakedInBets(session.bets);
    if (currentTotal + amount > this.config.maxBet) {
      session.usedIdempotencyKeys.delete(key);
      throw new RoyalSpinError(400, 'MAX_BET_EXCEEDED', `Total round bet cannot exceed ${this.config.maxBet}.`);
    }
    if (amount > session.demoBalance) {
      session.usedIdempotencyKeys.delete(key);
      throw new RoyalSpinError(409, 'INSUFFICIENT_BALANCE', 'Insufficient virtual demo credits.');
    }

    session.demoBalance -= amount;
    session.bets[spot] = (session.bets[spot] ?? 0) + amount;
    session.betBatches.push({
      idempotencyKey: key,
      entries: [{ spot, amount }],
      totalAmount: amount,
    });
    return this.serialize(session);
  }

  placeGroupBet(
    token: string,
    payload: { roundId?: unknown; spots?: unknown; amountEach?: unknown; idempotencyKey?: unknown }
  ): SerializedGameState {
    const session = this.requireSession(token);
    this.ensureBettingOpen(session, payload.roundId);

    if (!Array.isArray(payload.spots) || payload.spots.length === 0 || payload.spots.length > 8) {
      throw new RoyalSpinError(400, 'INVALID_SPOTS', 'Group bet requires 1 to 8 valid spots.');
    }
    const uniqueSpots = Array.from(new Set(payload.spots.map((s) => this.validateSpot(s))));
    const amountEach = this.validateAmount(payload.amountEach);
    const key = this.validateIdempotencyKey(payload.idempotencyKey);
    const totalAddition = uniqueSpots.length * amountEach;

    this.trackIdempotencyKey(session, key);

    const currentTotal = this.totalStakedInBets(session.bets);
    if (currentTotal + totalAddition > this.config.maxBet) {
      session.usedIdempotencyKeys.delete(key);
      throw new RoyalSpinError(400, 'MAX_BET_EXCEEDED', `Total round bet cannot exceed ${this.config.maxBet}.`);
    }
    if (totalAddition > session.demoBalance) {
      session.usedIdempotencyKeys.delete(key);
      throw new RoyalSpinError(409, 'INSUFFICIENT_BALANCE', 'Insufficient virtual demo credits.');
    }

    const entries: Array<{ spot: RoyalSpot; amount: number }> = [];
    session.demoBalance -= totalAddition;
    for (const spot of uniqueSpots) {
      session.bets[spot] = (session.bets[spot] ?? 0) + amountEach;
      entries.push({ spot, amount: amountEach });
    }
    session.betBatches.push({
      idempotencyKey: key,
      entries,
      totalAmount: totalAddition,
    });
    return this.serialize(session);
  }

  undoLastBet(token: string, roundId: unknown): SerializedGameState {
    const session = this.requireSession(token);
    this.ensureBettingOpen(session, roundId);
    const last = session.betBatches.pop();
    if (!last) return this.serialize(session);
    for (const entry of last.entries) {
      const next = (session.bets[entry.spot] ?? 0) - entry.amount;
      if (next <= 0) delete session.bets[entry.spot];
      else session.bets[entry.spot] = next;
    }
    session.demoBalance += last.totalAmount;
    return this.serialize(session);
  }

  doubleBets(
    token: string,
    payload: { roundId?: unknown; idempotencyKey?: unknown }
  ): SerializedGameState {
    const session = this.requireSession(token);
    this.ensureBettingOpen(session, payload.roundId);
    const currentTotal = this.totalStakedInBets(session.bets);
    if (currentTotal <= 0) {
      throw new RoyalSpinError(400, 'NO_BETS', 'Place at least one bet before doubling.');
    }
    const key = this.validateIdempotencyKey(payload.idempotencyKey);
    this.trackIdempotencyKey(session, key);

    if (currentTotal * 2 > this.config.maxBet) {
      session.usedIdempotencyKeys.delete(key);
      throw new RoyalSpinError(400, 'MAX_BET_EXCEEDED', `Total round bet cannot exceed ${this.config.maxBet}.`);
    }
    if (currentTotal > session.demoBalance) {
      session.usedIdempotencyKeys.delete(key);
      throw new RoyalSpinError(409, 'INSUFFICIENT_BALANCE', 'Insufficient virtual demo credits to double.');
    }

    const entries: Array<{ spot: RoyalSpot; amount: number }> = [];
    for (const spot of Object.keys(session.bets) as RoyalSpot[]) {
      const cur = session.bets[spot] ?? 0;
      if (cur > 0) {
        session.bets[spot] = cur * 2;
        entries.push({ spot, amount: cur });
      }
    }
    session.demoBalance -= currentTotal;
    session.betBatches.push({ idempotencyKey: key, entries, totalAmount: currentTotal });
    return this.serialize(session);
  }

  repeatPreviousBets(
    token: string,
    payload: { roundId?: unknown; idempotencyKey?: unknown }
  ): SerializedGameState {
    const session = this.requireSession(token);
    this.ensureBettingOpen(session, payload.roundId);
    const prevTotal = this.totalStakedInBets(session.previousBets);
    if (prevTotal <= 0) {
      throw new RoyalSpinError(400, 'NO_PREVIOUS_BET', 'No previous round bet to repeat.');
    }
    const key = this.validateIdempotencyKey(payload.idempotencyKey);
    this.trackIdempotencyKey(session, key);

    const currentTotal = this.totalStakedInBets(session.bets);
    if (currentTotal + prevTotal > this.config.maxBet) {
      session.usedIdempotencyKeys.delete(key);
      throw new RoyalSpinError(400, 'MAX_BET_EXCEEDED', `Total round bet cannot exceed ${this.config.maxBet}.`);
    }
    if (prevTotal > session.demoBalance) {
      session.usedIdempotencyKeys.delete(key);
      throw new RoyalSpinError(409, 'INSUFFICIENT_BALANCE', 'Insufficient virtual demo credits to repeat.');
    }

    const entries: Array<{ spot: RoyalSpot; amount: number }> = [];
    for (const spot of Object.keys(session.previousBets) as RoyalSpot[]) {
      const amt = session.previousBets[spot] ?? 0;
      if (amt > 0) {
        session.bets[spot] = (session.bets[spot] ?? 0) + amt;
        entries.push({ spot, amount: amt });
      }
    }
    session.demoBalance -= prevTotal;
    session.betBatches.push({ idempotencyKey: key, entries, totalAmount: prevTotal });
    return this.serialize(session);
  }

  spinRound(token: string, roundId: unknown, options?: SpinOptions): SerializedGameState {
    const session = this.requireSession(token);
    if (typeof roundId !== 'string' || roundId !== session.roundId) {
      throw new RoyalSpinError(409, 'ROUND_MISMATCH', 'Spin round ID does not match active round.');
    }
    if (session.phase !== 'betting') {
      throw new RoyalSpinError(409, 'ROUND_ALREADY_SPUN', 'This round has already been spun.');
    }

    const rng = options?.randomIntFn ?? this.randInt;
    session.phase = 'spinning';

    const roundBetsSnapshot: Partial<Record<RoyalSpot, number>> = { ...session.bets };
    const totalStaked = this.totalStakedInBets(roundBetsSnapshot);
    if (totalStaked > 0) session.previousBets = { ...roundBetsSnapshot };

    const allSpots = Object.keys(SPOT_BASE_MULTIPLIERS) as RoyalSpot[];
    const topSlot: InternalTopSlot = {
      spot: this.pickItem(allSpots, rng),
      multiplier: this.pickItem(TOP_SLOT_MULTIPLIERS, rng),
    };
    const landedSegmentIndex = rng(0, MAIN_WHEEL_ORDER.length);
    const landedSpot = MAIN_WHEEL_ORDER[landedSegmentIndex];
    const isBonus = BONUS_SET.has(landedSpot);
    const bonusIsEnabled = isBonus ? this.config.bonusEnabled[landedSpot as BonusSpot] : false;
    const topSlotMatched = topSlot.spot === landedSpot;
    const winningBet = roundBetsSnapshot[landedSpot] ?? 0;

    session.lastTopSlot = topSlot;
    session.lastLandedSegmentIndex = landedSegmentIndex;
    session.history = [landedSpot, ...session.history].slice(0, MAX_HISTORY_ITEMS);

    const timestamp = new Date(options?.nowMs ?? this.nowFn()).toISOString();
    const historyId = randomUUID();

    if (isBonus && bonusIsEnabled && winningBet > 0) {
      const bonusType = landedSpot as BonusSpot;
      const bonusId = `BN-${randomBytes(6).toString('hex').toUpperCase()}`;
      const pending: InternalPendingBonus = {
        bonusId,
        bonusType,
        roundId: session.roundId,
        roundNumber: session.roundNumber,
        stake: winningBet,
        totalRoundStaked: totalStaked,
        topSlot,
        topSlotMatched,
        consumed: false,
        historyEntryId: historyId,
      };

      if (bonusType === 'COIN_FLIP') {
        pending.coinFlipHeadsMult = this.pickItem(COIN_FLIP_MULTIPLIER_POOL, rng);
        pending.coinFlipTailsMult = this.pickItem(COIN_FLIP_MULTIPLIER_POOL, rng);
      } else if (bonusType === 'CASH_HUNT') {
        pending.cashHuntIcons = Array.from({ length: CASH_HUNT_GRID_SIZE }, () =>
          this.pickItem(CASH_HUNT_ICONS, rng)
        );
        pending.cashHuntGrid = Array.from({ length: CASH_HUNT_GRID_SIZE }, () =>
          this.pickItem(CASH_HUNT_MULTIPLIER_POOL, rng)
        );
      } else if (bonusType === 'PACHINKO') {
        pending.pachinkoPockets = [...PACHINKO_POCKETS];
      }

      session.pendingBonus = pending;
      session.phase = 'bonus_pending';

      const pendingBase = this.config.spotMultipliers[landedSpot] ?? SPOT_BASE_MULTIPLIERS[landedSpot];
      const pendingApplied = pendingBase * (topSlotMatched ? topSlot.multiplier : 1);
      const pendingSig = this.signOutcome([
        session.roundId,
        landedSpot,
        pendingApplied,
        totalStaked,
        0,
        'BONUS',
      ]);

      const pendingEntry: BettingHistoryEntry = {
        id: historyId,
        roundNumber: session.roundNumber,
        roundId: session.roundId,
        timestamp,
        bets: roundBetsSnapshot,
        totalStaked,
        landedSpot,
        topSlotSpot: topSlot.spot,
        topSlotMultiplier: topSlot.multiplier,
        topSlotMatched,
        baseMultiplier: pendingBase,
        appliedMultiplier: pendingApplied,
        bonusPlayed: bonusType,
        bonusDetail: 'Awaiting bonus pick',
        totalReturn: 0,
        netProfit: -totalStaked,
        status: 'BONUS',
      };
      session.bettingHistory = [pendingEntry, ...session.bettingHistory].slice(0, MAX_BETTING_HISTORY);

      session.lastRoundResult = {
        roundId: session.roundId,
        roundNumber: session.roundNumber,
        landedSegmentIndex,
        landedSpot,
        topSlot,
        topSlotMatched,
        baseMultiplier: pendingBase,
        appliedMultiplier: pendingApplied,
        winningBet,
        totalStaked,
        totalReturn: 0,
        netProfit: -totalStaked,
        won: true,
        resultSignature: pendingSig,
        pendingBonus: this.serializePendingBonus(pending),
      };
      return this.serialize(session);
    }

    const baseMultiplier = this.config.spotMultipliers[landedSpot] ?? SPOT_BASE_MULTIPLIERS[landedSpot];
    const appliedMultiplier = topSlotMatched ? baseMultiplier * topSlot.multiplier : baseMultiplier;
    const totalReturn =
      winningBet > 0
        ? isBonus
          ? winningBet * appliedMultiplier
          : winningBet * (appliedMultiplier + 1)
        : 0;
    const netProfit = totalReturn - totalStaked;
    const resultSignature = this.signOutcome([
      session.roundId,
      landedSpot,
      appliedMultiplier,
      totalStaked,
      totalReturn,
      netProfit,
    ]);

    if (totalReturn > 0) session.demoBalance += totalReturn;

    const entry: BettingHistoryEntry = {
      id: historyId,
      roundNumber: session.roundNumber,
      roundId: session.roundId,
      timestamp,
      bets: roundBetsSnapshot,
      totalStaked,
      landedSpot,
      topSlotSpot: topSlot.spot,
      topSlotMultiplier: topSlot.multiplier,
      topSlotMatched,
      baseMultiplier,
      appliedMultiplier,
      bonusPlayed: null,
      bonusDetail: null,
      totalReturn,
      netProfit,
      status: totalStaked === 0 ? 'NO_BET' : totalReturn > 0 ? 'WIN' : 'LOSS',
    };
    session.bettingHistory = [entry, ...session.bettingHistory].slice(0, MAX_BETTING_HISTORY);

    session.lastRoundResult = {
      roundId: session.roundId,
      roundNumber: session.roundNumber,
      landedSegmentIndex,
      landedSpot,
      topSlot,
      topSlotMatched,
      baseMultiplier,
      appliedMultiplier,
      winningBet,
      totalStaked,
      totalReturn,
      netProfit,
      won: totalReturn > 0,
      resultSignature,
      pendingBonus: null,
    };
    session.phase = 'resolved';
    return this.serialize(session);
  }

  private generatePachinkoDrop(
    lane: number,
    rng: (min: number, maxExclusive: number) => number,
    pockets: readonly (number | 'DOUBLE')[]
  ): { waypoints: Array<{ x: number; y: number }>; pocketIndex: number; pocketValue: number | 'DOUBLE' } {
    const startX = 12 + (lane / (PACHINKO_LANES - 1)) * 76;
    const waypoints: Array<{ x: number; y: number }> = [{ x: Number(startX.toFixed(2)), y: 6 }];
    let curX = startX;

    for (let row = 1; row <= PACHINKO_ROWS; row++) {
      const dir = rng(0, 2) === 0 ? -1 : 1;
      const step = 4.2 + rng(0, 4) * 1.1;
      curX = Math.max(8, Math.min(92, curX + dir * step));
      const y = 6 + (row / PACHINKO_ROWS) * 78;
      waypoints.push({ x: Number(curX.toFixed(2)), y: Number(y.toFixed(2)) });
    }

    const pocketIndex = Math.max(0, Math.min(pockets.length - 1, Math.floor((curX / 100) * pockets.length)));
    const pocketCenterX = ((pocketIndex + 0.5) / pockets.length) * 100;
    waypoints.push({ x: Number(pocketCenterX.toFixed(2)), y: 90 });

    return { waypoints, pocketIndex, pocketValue: pockets[pocketIndex] };
  }

  playBonus(
    token: string,
    payload: { bonusId?: unknown; choice?: unknown },
    options?: SpinOptions
  ): { resolution: BonusResolutionPayload; state: SerializedGameState } {
    const session = this.requireSession(token);
    const pending = session.pendingBonus;
    if (!pending || pending.consumed || session.phase !== 'bonus_pending') {
      throw new RoyalSpinError(409, 'NO_PENDING_BONUS', 'No active bonus round is available.');
    }
    if (typeof payload.bonusId !== 'string' || payload.bonusId !== pending.bonusId) {
      throw new RoyalSpinError(409, 'BONUS_ID_MISMATCH', 'Bonus ID does not match or was already played.');
    }

    const rng = options?.randomIntFn ?? this.randInt;
    pending.consumed = true;

    let baseMultiplier = SPOT_BASE_MULTIPLIERS[pending.bonusType];
    let appliedMultiplier = baseMultiplier;
    let totalReturn = 0;
    let won = false;
    let detailLabel = '';
    const resolution: BonusResolutionPayload = {
      bonusId: pending.bonusId,
      bonusType: pending.bonusType,
      choice: String(payload.choice ?? ''),
      stake: pending.stake,
      topSlotMatched: pending.topSlotMatched,
      topSlotMultiplier: pending.topSlot.multiplier,
      baseMultiplier,
      appliedMultiplier,
      totalReturn: 0,
      netProfit: -pending.totalRoundStaked,
      won: false,
      detailLabel: '',
    };

    if (pending.bonusType === 'COIN_FLIP') {
      if (payload.choice !== 'heads' && payload.choice !== 'tails') {
        pending.consumed = false;
        throw new RoyalSpinError(400, 'INVALID_CHOICE', 'Coin Flip choice must be heads or tails.');
      }
      const selectedSide = payload.choice as CoinSide;
      const landedSide: CoinSide = rng(0, 2) === 0 ? 'heads' : 'tails';
      const headsMultiplier = pending.coinFlipHeadsMult ?? 10;
      const tailsMultiplier = pending.coinFlipTailsMult ?? 10;
      const matchedSide = selectedSide === landedSide;
      const landedMult = landedSide === 'heads' ? headsMultiplier : tailsMultiplier;

      baseMultiplier = matchedSide ? landedMult : 0;
      appliedMultiplier = matchedSide ? landedMult * (pending.topSlotMatched ? pending.topSlot.multiplier : 1) : 0;
      totalReturn = matchedSide ? pending.stake * appliedMultiplier : 0;
      won = matchedSide;
      detailLabel = matchedSide
        ? `Picked ${selectedSide.toUpperCase()} · Hit ${landedSide.toUpperCase()} (${appliedMultiplier}×)`
        : `Picked ${selectedSide.toUpperCase()} · Landed ${landedSide.toUpperCase()}`;

      resolution.coinFlip = { selectedSide, landedSide, headsMultiplier, tailsMultiplier, matchedSide };
    } else if (pending.bonusType === 'CASH_HUNT') {
      const targetIndex = Number(payload.choice);
      if (!Number.isInteger(targetIndex) || targetIndex < 0 || targetIndex >= CASH_HUNT_GRID_SIZE) {
        pending.consumed = false;
        throw new RoyalSpinError(400, 'INVALID_CHOICE', `Cash Hunt target must be an integer 0-${CASH_HUNT_GRID_SIZE - 1}.`);
      }
      const grid = pending.cashHuntGrid ?? Array.from({ length: CASH_HUNT_GRID_SIZE }, () => 10);
      const pickedMultiplier = grid[targetIndex];
      baseMultiplier = pickedMultiplier;
      appliedMultiplier = pickedMultiplier * (pending.topSlotMatched ? pending.topSlot.multiplier : 1);
      totalReturn = pending.stake * appliedMultiplier;
      won = true;
      detailLabel = `Target #${targetIndex + 1} revealed ${appliedMultiplier}×`;
      resolution.choice = String(targetIndex);
      resolution.cashHunt = { targetIndex, revealedGrid: grid, pickedMultiplier };
    } else if (pending.bonusType === 'PACHINKO') {
      const lane = Number(payload.choice);
      if (!Number.isInteger(lane) || lane < 0 || lane >= PACHINKO_LANES) {
        pending.consumed = false;
        throw new RoyalSpinError(400, 'INVALID_CHOICE', `Pachinko drop lane must be 0-${PACHINKO_LANES - 1}.`);
      }
      const basePockets = pending.pachinkoPockets ?? [...PACHINKO_POCKETS];
      const drops: PachinkoDropTrace[] = [];
      let doubledCount = 0;
      let finalMult = 10;

      for (let attempt = 0; attempt < 4; attempt++) {
        const currentLane = attempt === 0 ? lane : rng(0, PACHINKO_LANES);
        const drop = this.generatePachinkoDrop(currentLane, rng, basePockets);
        const multFactor = Math.pow(2, doubledCount);
        if (drop.pocketValue === 'DOUBLE' && attempt < 3) {
          drops.push({ lane: currentLane, waypoints: drop.waypoints, pocketIndex: drop.pocketIndex, pocketValue: 'DOUBLE', multiplier: multFactor * 2 });
          doubledCount += 1;
          continue;
        }
        const numericVal = drop.pocketValue === 'DOUBLE' ? this.pickItem(PACHINKO_MULTIPLIER_POOL, rng) : drop.pocketValue;
        finalMult = numericVal * multFactor;
        drops.push({ lane: currentLane, waypoints: drop.waypoints, pocketIndex: drop.pocketIndex, pocketValue: numericVal, multiplier: finalMult });
        break;
      }

      baseMultiplier = finalMult;
      appliedMultiplier = finalMult * (pending.topSlotMatched ? pending.topSlot.multiplier : 1);
      totalReturn = pending.stake * appliedMultiplier;
      won = true;
      detailLabel = doubledCount > 0 ? `Lane ${lane + 1} · ${doubledCount}× DOUBLE → ${appliedMultiplier}×` : `Lane ${lane + 1} landed ${appliedMultiplier}×`;
      resolution.choice = String(lane);
      resolution.pachinko = { selectedLane: lane, drops, doubledCount, finalMultiplier: finalMult };
    } else if (pending.bonusType === 'CRAZY_TIME') {
      if (payload.choice !== 'blue' && payload.choice !== 'green' && payload.choice !== 'yellow') {
        pending.consumed = false;
        throw new RoyalSpinError(400, 'INVALID_CHOICE', 'Crazy Time flapper must be blue, green, or yellow.');
      }
      const selectedFlapper = payload.choice as FlapperColor;
      const segCount = CRAZY_BONUS_WHEEL_SEGMENTS.length;
      const offset = FLAPPER_OFFSET_SEGMENTS[selectedFlapper];
      const spinSteps: NonNullable<BonusResolutionPayload['crazyTime']>['spinSteps'] = [];
      let boostFactor = 1;
      let finalMult = 25;
      let lastWheelStopIndex = 0;
      let lastSegIndex = 0;

      for (let attempt = 0; attempt < 4; attempt++) {
        const wheelStopIndex = rng(0, segCount);
        const pointerSegmentIndex = (wheelStopIndex + offset) % segCount;
        const seg = CRAZY_BONUS_WHEEL_SEGMENTS[pointerSegmentIndex];
        lastWheelStopIndex = wheelStopIndex;
        lastSegIndex = pointerSegmentIndex;
        spinSteps.push({ wheelStopIndex, segmentIndex: pointerSegmentIndex, value: seg.value, label: seg.label });
        if (seg.value === 'DOUBLE' && attempt < 3) {
          boostFactor = Math.min(8, boostFactor * 2);
          continue;
        }
        if (seg.value === 'TRIPLE' && attempt < 3) {
          boostFactor = Math.min(9, boostFactor * 3);
          continue;
        }
        const rawVal = typeof seg.value === 'number' ? seg.value : 50;
        finalMult = rawVal * boostFactor;
        break;
      }

      baseMultiplier = finalMult;
      appliedMultiplier = finalMult * (pending.topSlotMatched ? pending.topSlot.multiplier : 1);
      totalReturn = pending.stake * appliedMultiplier;
      won = true;
      detailLabel = `${selectedFlapper.toUpperCase()} pointer → ${appliedMultiplier}×${boostFactor > 1 ? ` (${boostFactor}× boosted)` : ''}`;
      resolution.crazyTime = { selectedFlapper, wheelStopIndex: lastWheelStopIndex, pointerSegmentIndex: lastSegIndex, spinSteps, boostFactor, finalMultiplier: finalMult };
    }

    if (totalReturn > 0) session.demoBalance += totalReturn;

    const netProfit = totalReturn - pending.totalRoundStaked;
    resolution.baseMultiplier = baseMultiplier;
    resolution.appliedMultiplier = appliedMultiplier;
    resolution.totalReturn = totalReturn;
    resolution.netProfit = netProfit;
    resolution.won = won;
    resolution.detailLabel = detailLabel;

    const histEntry = session.bettingHistory.find((h) => h.id === pending.historyEntryId);
    if (histEntry) {
      histEntry.baseMultiplier = baseMultiplier;
      histEntry.appliedMultiplier = appliedMultiplier;
      histEntry.bonusDetail = detailLabel;
      histEntry.totalReturn = totalReturn;
      histEntry.netProfit = netProfit;
      histEntry.status = won ? 'WIN' : 'LOSS';
    }
    if (session.lastRoundResult) {
      const signed = this.signOutcome([
        pending.roundId,
        pending.bonusType,
        appliedMultiplier,
        pending.totalRoundStaked,
        totalReturn,
        netProfit,
      ]);
      session.lastRoundResult.baseMultiplier = baseMultiplier;
      session.lastRoundResult.appliedMultiplier = appliedMultiplier;
      session.lastRoundResult.totalReturn = totalReturn;
      session.lastRoundResult.netProfit = netProfit;
      session.lastRoundResult.won = won;
      session.lastRoundResult.resultSignature = signed;
      session.lastRoundResult.pendingBonus = null;
    }

    session.pendingBonus = null;
    session.phase = 'resolved';
    return { resolution, state: this.serialize(session) };
  }

  nextRound(token: string): SerializedGameState {
    const session = this.requireSession(token);
    if (session.phase === 'betting') return this.serialize(session);
    if (session.phase === 'bonus_pending') {
      throw new RoyalSpinError(409, 'BONUS_PENDING', 'Finish the active bonus round before starting the next round.');
    }
    this.startNewBettingRound(session);
    return this.serialize(session);
  }

  resetDemoCredits(token: string): SerializedGameState {
    const session = this.requireSession(token);
    session.demoBalance = STARTING_DEMO_CREDITS;
    this.startNewBettingRound(session);
    return this.serialize(session);
  }

  generatePracticeBonus(bonusType: BonusSpot, choice: string): BonusResolutionPayload {
    const rng = this.randInt;
    const baseResult: BonusResolutionPayload = {
      bonusId: `PRACTICE-${randomBytes(3).toString('hex').toUpperCase()}`,
      bonusType,
      choice,
      stake: 100,
      topSlotMatched: false,
      topSlotMultiplier: 1,
      baseMultiplier: 10,
      appliedMultiplier: 10,
      totalReturn: 1000,
      netProfit: 900,
      won: true,
      detailLabel: 'Practice preview (no credits deducted)',
    };

    if (bonusType === 'COIN_FLIP') {
      const selectedSide: CoinSide = choice === 'tails' ? 'tails' : 'heads';
      const landedSide: CoinSide = rng(0, 2) === 0 ? 'heads' : 'tails';
      const headsMultiplier = this.pickItem(COIN_FLIP_MULTIPLIER_POOL, rng);
      const tailsMultiplier = this.pickItem(COIN_FLIP_MULTIPLIER_POOL, rng);
      const matchedSide = selectedSide === landedSide;
      const landedMult = landedSide === 'heads' ? headsMultiplier : tailsMultiplier;
      return {
        ...baseResult,
        baseMultiplier: matchedSide ? landedMult : 0,
        appliedMultiplier: matchedSide ? landedMult : 0,
        totalReturn: matchedSide ? 100 * landedMult : 0,
        netProfit: matchedSide ? 100 * landedMult - 100 : -100,
        won: matchedSide,
        detailLabel: matchedSide
          ? `Practice hit ${landedSide.toUpperCase()} (${landedMult}×)`
          : `Practice landed ${landedSide.toUpperCase()} (Try again)`,
        coinFlip: { selectedSide, landedSide, headsMultiplier, tailsMultiplier, matchedSide },
      };
    }

    if (bonusType === 'CASH_HUNT') {
      const parsed = Number(choice);
      const targetIndex = Number.isInteger(parsed) && parsed >= 0 && parsed < CASH_HUNT_GRID_SIZE ? parsed : 0;
      const grid = Array.from({ length: CASH_HUNT_GRID_SIZE }, () => this.pickItem(CASH_HUNT_MULTIPLIER_POOL, rng));
      const pickedMultiplier = grid[targetIndex];
      return {
        ...baseResult,
        baseMultiplier: pickedMultiplier,
        appliedMultiplier: pickedMultiplier,
        totalReturn: 100 * pickedMultiplier,
        netProfit: 100 * pickedMultiplier - 100,
        detailLabel: `Practice target #${targetIndex + 1} revealed ${pickedMultiplier}×`,
        cashHunt: { targetIndex, revealedGrid: grid, pickedMultiplier },
      };
    }

    if (bonusType === 'PACHINKO') {
      const parsed = Number(choice);
      const lane = Number.isInteger(parsed) && parsed >= 0 && parsed < PACHINKO_LANES ? parsed : 2;
      const drops: PachinkoDropTrace[] = [];
      let doubledCount = 0;
      let finalMult = 10;
      for (let attempt = 0; attempt < 4; attempt++) {
        const curLane = attempt === 0 ? lane : rng(0, PACHINKO_LANES);
        const drop = this.generatePachinkoDrop(curLane, rng, PACHINKO_POCKETS);
        const multFactor = Math.pow(2, doubledCount);
        if (drop.pocketValue === 'DOUBLE' && attempt < 3) {
          drops.push({ lane: curLane, waypoints: drop.waypoints, pocketIndex: drop.pocketIndex, pocketValue: 'DOUBLE', multiplier: multFactor * 2 });
          doubledCount += 1;
          continue;
        }
        const raw = drop.pocketValue === 'DOUBLE' ? this.pickItem(PACHINKO_MULTIPLIER_POOL, rng) : drop.pocketValue;
        finalMult = raw * multFactor;
        drops.push({ lane: curLane, waypoints: drop.waypoints, pocketIndex: drop.pocketIndex, pocketValue: raw, multiplier: finalMult });
        break;
      }
      return {
        ...baseResult,
        baseMultiplier: finalMult,
        appliedMultiplier: finalMult,
        totalReturn: 100 * finalMult,
        netProfit: 100 * finalMult - 100,
        detailLabel: `Practice lane ${lane + 1} landed ${finalMult}×`,
        pachinko: { selectedLane: lane, drops, doubledCount, finalMultiplier: finalMult },
      };
    }

    const selectedFlapper: FlapperColor = choice === 'blue' || choice === 'yellow' ? choice : 'green';
    const segCount = CRAZY_BONUS_WHEEL_SEGMENTS.length;
    const offset = FLAPPER_OFFSET_SEGMENTS[selectedFlapper];
    const spinSteps: NonNullable<BonusResolutionPayload['crazyTime']>['spinSteps'] = [];
    let boostFactor = 1;
    let finalMult = 25;
    let lastStop = 0;
    let lastSeg = 0;
    for (let attempt = 0; attempt < 4; attempt++) {
      const wheelStopIndex = rng(0, segCount);
      const pointerSegmentIndex = (wheelStopIndex + offset) % segCount;
      const seg = CRAZY_BONUS_WHEEL_SEGMENTS[pointerSegmentIndex];
      lastStop = wheelStopIndex;
      lastSeg = pointerSegmentIndex;
      spinSteps.push({ wheelStopIndex, segmentIndex: pointerSegmentIndex, value: seg.value, label: seg.label });
      if (seg.value === 'DOUBLE' && attempt < 3) {
        boostFactor = Math.min(8, boostFactor * 2);
        continue;
      }
      if (seg.value === 'TRIPLE' && attempt < 3) {
        boostFactor = Math.min(9, boostFactor * 3);
        continue;
      }
      const raw = typeof seg.value === 'number' ? seg.value : 50;
      finalMult = raw * boostFactor;
      break;
    }
    return {
      ...baseResult,
      baseMultiplier: finalMult,
      appliedMultiplier: finalMult,
      totalReturn: 100 * finalMult,
      netProfit: 100 * finalMult - 100,
      detailLabel: `Practice ${selectedFlapper.toUpperCase()} pointer → ${finalMult}×`,
      crazyTime: { selectedFlapper, wheelStopIndex: lastStop, pointerSegmentIndex: lastSeg, spinSteps, boostFactor, finalMultiplier: finalMult },
    };
  }
}
