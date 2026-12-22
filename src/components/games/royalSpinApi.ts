import type {
  BettingHistoryEntry,
  BonusResolutionPayload,
  BonusSpot,
  PendingBonusPayload,
  RoundPhase,
  RoyalSpinDynamicConfig,
  RoyalSpot,
} from './royalSpinConfig';

export interface ServerGameState {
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
  topSlot: { spot: RoyalSpot; multiplier: number } | null;
  pendingBonus: PendingBonusPayload | null;
  lastRoundResult: {
    roundId: string;
    roundNumber: number;
    landedSegmentIndex: number;
    landedSpot: RoyalSpot;
    topSlot: { spot: RoyalSpot; multiplier: number };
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
  limits: {
    minBet: number;
    maxBet: number;
    bettingDurationSec: number;
  };
  spotMultipliers: Record<RoyalSpot, number>;
  bonusEnabled: Record<BonusSpot, boolean>;
}

export class RoyalSpinApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

let sessionToken: string | null = null;

function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `k-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

async function apiRequest<T>(
  path: string,
  options: { method?: string; body?: unknown; requireAuth?: boolean; firebaseIdToken?: string } = {}
): Promise<T> {
  const { method = 'GET', body, requireAuth = true, firebaseIdToken } = options;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (firebaseIdToken) headers['X-Firebase-Id-Token'] = firebaseIdToken;
  if (requireAuth) {
    if (!sessionToken) {
      throw new RoyalSpinApiError(401, 'NO_SESSION', 'Session not initialized yet.');
    }
    headers.Authorization = `Bearer ${sessionToken}`;
  }

  const res = await fetch(`/api/royal-spin${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    throw new RoyalSpinApiError(
      res.status,
      typeof data.code === 'string' ? data.code : 'REQUEST_FAILED',
      typeof data.error === 'string' ? data.error : 'Request failed.'
    );
  }
  return data as T;
}

export async function createOrRefreshSession(firebaseIdToken?: string): Promise<ServerGameState> {
  const data = await apiRequest<{ token: string; state: ServerGameState }>('/session', {
    method: 'POST',
    requireAuth: false,
    firebaseIdToken,
  });
  sessionToken = data.token;
  return data.state;
}

export async function pushServerConfig(
  firebaseIdToken: string,
  config: RoyalSpinDynamicConfig
): Promise<RoyalSpinDynamicConfig> {
  const data = await apiRequest<{ config: RoyalSpinDynamicConfig }>('/config', {
    method: 'POST',
    requireAuth: false,
    firebaseIdToken,
    body: config,
  });
  return data.config;
}

export async function fetchServerState(): Promise<ServerGameState> {
  const data = await apiRequest<{ state: ServerGameState }>('/state', { method: 'GET' });
  return data.state;
}

export async function submitSpotBet(
  roundId: string,
  spot: RoyalSpot,
  amount: number,
  idempotencyKey?: string
): Promise<ServerGameState> {
  const data = await apiRequest<{ state: ServerGameState }>('/bet', {
    method: 'POST',
    body: { roundId, spot, amount, idempotencyKey: idempotencyKey ?? createIdempotencyKey() },
  });
  return data.state;
}

export async function submitGroupBet(
  roundId: string,
  spots: readonly RoyalSpot[],
  amountEach: number,
  idempotencyKey?: string
): Promise<ServerGameState> {
  const data = await apiRequest<{ state: ServerGameState }>('/bet/group', {
    method: 'POST',
    body: { roundId, spots: [...spots], amountEach, idempotencyKey: idempotencyKey ?? createIdempotencyKey() },
  });
  return data.state;
}

export async function submitUndoBet(roundId: string): Promise<ServerGameState> {
  const data = await apiRequest<{ state: ServerGameState }>('/bet/last', {
    method: 'DELETE',
    body: { roundId },
  });
  return data.state;
}

export async function submitDoubleBets(
  roundId: string,
  idempotencyKey?: string
): Promise<ServerGameState> {
  const data = await apiRequest<{ state: ServerGameState }>('/bet/double', {
    method: 'POST',
    body: { roundId, idempotencyKey: idempotencyKey ?? createIdempotencyKey() },
  });
  return data.state;
}

export async function submitRepeatBets(
  roundId: string,
  idempotencyKey?: string
): Promise<ServerGameState> {
  const data = await apiRequest<{ state: ServerGameState }>('/bet/repeat', {
    method: 'POST',
    body: { roundId, idempotencyKey: idempotencyKey ?? createIdempotencyKey() },
  });
  return data.state;
}

export async function requestServerSpin(roundId: string): Promise<ServerGameState> {
  const data = await apiRequest<{ state: ServerGameState }>('/spin', {
    method: 'POST',
    body: { roundId },
  });
  return data.state;
}

export async function playServerBonus(
  bonusId: string,
  choice: string | number
): Promise<{ resolution: BonusResolutionPayload; state: ServerGameState }> {
  return apiRequest<{ resolution: BonusResolutionPayload; state: ServerGameState }>('/bonus/play', {
    method: 'POST',
    body: { bonusId, choice },
  });
}

export async function playPracticeBonus(
  bonusType: BonusSpot,
  choice: string | number
): Promise<BonusResolutionPayload> {
  const data = await apiRequest<{ resolution: BonusResolutionPayload }>('/bonus/practice', {
    method: 'POST',
    requireAuth: false,
    body: { bonusType, choice },
  });
  return data.resolution;
}

export async function requestNextRound(): Promise<ServerGameState> {
  const data = await apiRequest<{ state: ServerGameState }>('/round/next', { method: 'POST' });
  return data.state;
}

export async function requestResetDemo(): Promise<ServerGameState> {
  const data = await apiRequest<{ state: ServerGameState }>('/reset-demo', { method: 'POST' });
  return data.state;
}
