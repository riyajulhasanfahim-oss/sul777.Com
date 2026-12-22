import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  INITIAL_ADMIN_EMAIL,
  OperationType,
} from '../../firebase';
import {
  ALL_SPOTS,
  BONUS_SPOTS,
  DEFAULT_DYNAMIC_CONFIG,
  STARTING_DEMO_CREDITS,
  type BonusSpot,
  type RoyalSpinDynamicConfig,
  type RoyalSpot,
} from './royalSpinConfig';

export interface RoyalSpinUserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  demoBalance: number;
  totalGamesPlayed: number;
  totalDemoBets: number;
  totalDemoWinnings: number;
  totalDemoLosses: number;
  lastBetId?: string;
  status: 'active' | 'suspended';
  lastActiveAt: Date | null;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface RoyalSpinBetRecord {
  id: string;
  userId: string;
  userDisplayName: string;
  roundId: string;
  roundNumber: number;
  bets: Partial<Record<RoyalSpot, number>>;
  totalStaked: number;
  landedSpot: RoyalSpot;
  topSlotSpot: RoyalSpot;
  topSlotMultiplier: number;
  topSlotMatched: boolean;
  baseMultiplier: number;
  appliedMultiplier: number;
  bonusPlayed?: string | null;
  bonusDetail?: string | null;
  totalReturn: number;
  netProfit: number;
  status: 'WIN' | 'LOSS' | 'NO_BET';
  resultSignature: string;
  createdAt: Date | null;
}

export interface RoyalSpinRoundRecord {
  roundId: string;
  roundNumber: number;
  userId: string;
  landedSpot: RoyalSpot;
  topSlotSpot: RoyalSpot;
  topSlotMultiplier: number;
  topSlotMatched: boolean;
  appliedMultiplier: number;
  createdAt: Date | null;
}

export interface RoyalSpinActivityLogRecord {
  id: string;
  actorUid: string;
  actorLabel: string;
  action:
    | 'ADMIN_CREDIT_ADJUST'
    | 'ADMIN_CONFIG_UPDATE'
    | 'ADMIN_BONUS_TOGGLE'
    | 'ADMIN_USER_STATUS'
    | 'DEMO_RESET'
    | 'ROUND_SETTLED';
  targetUid?: string;
  details: string;
  createdAt: Date | null;
}

export interface StoredRoyalSpinConfig extends RoyalSpinDynamicConfig {
  updatedBy: string;
  updatedAt: Date | null;
}

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  if (typeof value === 'string') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
}

function makeDocId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/[^a-zA-Z0-9]/g, '').slice(0, 16)
      : `${Date.now()}${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${rand}`;
}

function safeDisplayName(user: User): string {
  const raw = user.displayName || user.email?.split('@')[0] || 'Player';
  return raw.slice(0, 120);
}

function parseUserProfile(data: Record<string, unknown>, fallbackUid: string): RoyalSpinUserProfile {
  return {
    uid: typeof data.uid === 'string' ? data.uid : fallbackUid,
    email: typeof data.email === 'string' ? data.email : '',
    displayName: typeof data.displayName === 'string' ? data.displayName : 'Player',
    photoURL: typeof data.photoURL === 'string' ? data.photoURL : undefined,
    demoBalance: Number(data.demoBalance) || 0,
    totalGamesPlayed: Number(data.totalGamesPlayed) || 0,
    totalDemoBets: Number(data.totalDemoBets) || 0,
    totalDemoWinnings: Number(data.totalDemoWinnings) || 0,
    totalDemoLosses: Number(data.totalDemoLosses) || 0,
    lastBetId: typeof data.lastBetId === 'string' ? data.lastBetId : undefined,
    status: data.status === 'suspended' ? 'suspended' : 'active',
    lastActiveAt: toDate(data.lastActiveAt),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

function parseBetRecord(data: Record<string, unknown>, fallbackId: string): RoyalSpinBetRecord {
  const rawBets =
    data.bets && typeof data.bets === 'object' ? (data.bets as Record<string, unknown>) : {};
  const bets: Partial<Record<RoyalSpot, number>> = {};
  for (const spot of ALL_SPOTS) {
    const val = Number(rawBets[spot]);
    if (Number.isFinite(val) && val > 0) bets[spot] = val;
  }
  const statusRaw = data.status;
  const status: 'WIN' | 'LOSS' | 'NO_BET' =
    statusRaw === 'WIN' || statusRaw === 'LOSS' ? statusRaw : 'NO_BET';
  return {
    id: typeof data.id === 'string' ? data.id : fallbackId,
    userId: typeof data.userId === 'string' ? data.userId : '',
    userDisplayName: typeof data.userDisplayName === 'string' ? data.userDisplayName : 'Player',
    roundId: typeof data.roundId === 'string' ? data.roundId : fallbackId,
    roundNumber: Number(data.roundNumber) || 1,
    bets,
    totalStaked: Number(data.totalStaked) || 0,
    landedSpot: (data.landedSpot as RoyalSpot) || '1',
    topSlotSpot: (data.topSlotSpot as RoyalSpot) || '1',
    topSlotMultiplier: Number(data.topSlotMultiplier) || 1,
    topSlotMatched: Boolean(data.topSlotMatched),
    baseMultiplier: Number(data.baseMultiplier) || 1,
    appliedMultiplier: Number(data.appliedMultiplier) || 1,
    bonusPlayed: typeof data.bonusPlayed === 'string' ? data.bonusPlayed : null,
    bonusDetail: typeof data.bonusDetail === 'string' ? data.bonusDetail : null,
    totalReturn: Number(data.totalReturn) || 0,
    netProfit: Number(data.netProfit) || 0,
    status,
    resultSignature: typeof data.resultSignature === 'string' ? data.resultSignature : '',
    createdAt: toDate(data.createdAt),
  };
}

function parseConfigDoc(data: Record<string, unknown> | undefined): StoredRoyalSpinConfig {
  if (!data) {
    return {
      ...DEFAULT_DYNAMIC_CONFIG,
      spotMultipliers: { ...DEFAULT_DYNAMIC_CONFIG.spotMultipliers },
      bonusEnabled: { ...DEFAULT_DYNAMIC_CONFIG.bonusEnabled },
      updatedBy: 'system',
      updatedAt: null,
    };
  }
  const rawMult =
    data.spotMultipliers && typeof data.spotMultipliers === 'object'
      ? (data.spotMultipliers as Record<string, unknown>)
      : {};
  const spotMultipliers: Record<RoyalSpot, number> = {
    ...DEFAULT_DYNAMIC_CONFIG.spotMultipliers,
  };
  for (const spot of ALL_SPOTS) {
    const val = Number(rawMult[spot]);
    if (Number.isFinite(val) && val >= 1 && val <= 50000) {
      spotMultipliers[spot] = val;
    }
  }
  const rawBonus =
    data.bonusEnabled && typeof data.bonusEnabled === 'object'
      ? (data.bonusEnabled as Record<string, unknown>)
      : {};
  const bonusEnabled: Record<BonusSpot, boolean> = {
    ...DEFAULT_DYNAMIC_CONFIG.bonusEnabled,
  };
  for (const spot of BONUS_SPOTS) {
    if (typeof rawBonus[spot] === 'boolean') bonusEnabled[spot] = rawBonus[spot] as boolean;
  }
  const minBet = Math.max(1, Number(data.minBet) || DEFAULT_DYNAMIC_CONFIG.minBet);
  const maxBet = Math.max(minBet, Number(data.maxBet) || DEFAULT_DYNAMIC_CONFIG.maxBet);
  const bettingDurationSec = Math.max(
    10,
    Math.min(120, Number(data.bettingDurationSec) || DEFAULT_DYNAMIC_CONFIG.bettingDurationSec)
  );
  return {
    minBet,
    maxBet,
    bettingDurationSec,
    spotMultipliers,
    bonusEnabled,
    updatedBy: typeof data.updatedBy === 'string' ? data.updatedBy : 'system',
    updatedAt: toDate(data.updatedAt),
  };
}

export function mapFirebaseAuthError(err: unknown, language: 'bn' | 'en' = 'en'): string {
  const code =
    err && typeof err === 'object' && 'code' in err ? String((err as { code?: unknown }).code) : '';
  const bn = language === 'bn';
  switch (code) {
    case 'auth/invalid-email':
      return bn
        ? 'সঠিক Gmail বা ইমেইল ঠিকানা লিখুন।'
        : 'Please enter a valid Gmail or email address.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return bn
        ? 'ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।'
        : 'Invalid email or password.';
    case 'auth/email-already-in-use':
      return bn
        ? 'এই ইমেইল দিয়ে ইতিমধ্যে অ্যাকাউন্ট খোলা আছে। অনুগ্রহ করে লগইন করুন।'
        : 'An account already exists with this email. Please sign in instead.';
    case 'auth/weak-password':
      return bn
        ? 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।'
        : 'Password must be at least 6 characters long.';
    case 'auth/operation-not-allowed':
      return bn
        ? 'Firebase Console-এ Email/Password সাইন-ইন পদ্ধতি এখনো চালু করা হয়নি।'
        : 'Email/Password sign-in is not enabled in Firebase Console yet.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return bn
        ? 'Google লগইন পপআপ বন্ধ করা হয়েছে।'
        : 'Google sign-in popup was closed.';
    case 'auth/popup-blocked':
      return bn
        ? 'ব্রাউজার পপআপ ব্লক করেছে। পপআপ অনুমতি দিয়ে আবার চেষ্টা করুন।'
        : 'Popup blocked by browser. Please allow popups and try again.';
    case 'auth/too-many-requests':
      return bn
        ? 'অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।'
        : 'Too many attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return bn
        ? 'ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'
        : 'Network error. Please check your connection and try again.';
    default:
      return err instanceof Error && err.message
        ? err.message
        : bn
        ? 'লগইন সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।'
        : 'Authentication failed. Please try again.';
  }
}

export async function signInRoyalSpinGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  await ensureRoyalSpinUserDoc(result.user);
  return result.user;
}

export async function signInRoyalSpinEmail(email: string, password: string): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  await ensureRoyalSpinUserDoc(result.user);
  return result.user;
}

export async function registerRoyalSpinEmail(
  email: string,
  password: string,
  displayName?: string
): Promise<{ user: User; verificationSent: boolean }> {
  const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const cleanName = displayName?.trim().slice(0, 60);
  if (cleanName) {
    await updateProfile(result.user, { displayName: cleanName }).catch(() => {});
  }
  let verificationSent = false;
  try {
    await sendEmailVerification(result.user);
    verificationSent = true;
  } catch {
    verificationSent = false;
  }
  await ensureRoyalSpinUserDoc(result.user);
  return { user: result.user, verificationSent };
}

export async function sendRoyalSpinPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function resendRoyalSpinVerification(user: User): Promise<void> {
  await sendEmailVerification(user);
}

export async function signOutRoyalSpin(): Promise<void> {
  await signOut(auth);
}

export async function checkIsFirebaseAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === INITIAL_ADMIN_EMAIL.toLowerCase()) return true;
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function ensureRoyalSpinUserDoc(user: User): Promise<RoyalSpinUserProfile | null> {
  if (!user.email) return null;
  const path = `royalSpinUsers/${user.uid}`;
  try {
    const ref = doc(db, 'royalSpinUsers', user.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const payload: Record<string, unknown> = {
        uid: user.uid,
        email: user.email,
        displayName: safeDisplayName(user),
        demoBalance: STARTING_DEMO_CREDITS,
        totalGamesPlayed: 0,
        totalDemoBets: 0,
        totalDemoWinnings: 0,
        totalDemoLosses: 0,
        status: 'active',
        lastActiveAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (user.photoURL && user.photoURL.length <= 500) {
        payload.photoURL = user.photoURL;
      }
      await setDoc(ref, payload);
      return {
        uid: user.uid,
        email: user.email,
        displayName: safeDisplayName(user),
        photoURL: user.photoURL ?? undefined,
        demoBalance: STARTING_DEMO_CREDITS,
        totalGamesPlayed: 0,
        totalDemoBets: 0,
        totalDemoWinnings: 0,
        totalDemoLosses: 0,
        status: 'active',
        lastActiveAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }

    const existingProfile = parseUserProfile(snap.data() as Record<string, unknown>, user.uid);
    if (existingProfile.status === 'active') {
      const updatePayload: Record<string, unknown> = {
        displayName: safeDisplayName(user),
        lastActiveAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (user.photoURL && user.photoURL.length <= 500) {
        updatePayload.photoURL = user.photoURL;
      }
      await updateDoc(ref, updatePayload);
    }
    return existingProfile;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export function subscribeRoyalSpinUser(
  uid: string,
  onData: (profile: RoyalSpinUserProfile | null) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = `royalSpinUsers/${uid}`;
  return onSnapshot(
    doc(db, 'royalSpinUsers', uid),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(parseUserProfile(snap.data() as Record<string, unknown>, uid));
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export function subscribeUserBets(
  uid: string,
  limitCount: number,
  onData: (records: RoyalSpinBetRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'royalSpinBets';
  const q = query(
    collection(db, path),
    where('userId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(Math.max(1, Math.min(200, limitCount)))
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => parseBetRecord(d.data() as Record<string, unknown>, d.id))
      );
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeGlobalConfig(
  onData: (cfg: StoredRoyalSpinConfig) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'royalSpinConfig/global';
  return onSnapshot(
    doc(db, 'royalSpinConfig', 'global'),
    (snap) => {
      onData(parseConfigDoc(snap.exists() ? (snap.data() as Record<string, unknown>) : undefined));
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export interface SettleRoundFirestorePayload {
  roundId: string;
  roundNumber: number;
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
  status: 'WIN' | 'LOSS' | 'NO_BET';
  resultSignature: string;
}

export async function recordCompletedRoundAtomic(
  user: User,
  payload: SettleRoundFirestorePayload
): Promise<void> {
  if (!user.email) return;
  const userRef = doc(db, 'royalSpinUsers', user.uid);
  const betId = makeDocId('BET');
  const logId = makeDocId('LOG');
  const safeRoundId = payload.roundId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || makeDocId('RND');

  try {
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) {
      await ensureRoyalSpinUserDoc(user);
    }
    const freshSnap = userSnap.exists() ? userSnap : await getDoc(userRef);
    if (!freshSnap.exists()) return;
    const prev = parseUserProfile(freshSnap.data() as Record<string, unknown>, user.uid);
    if (prev.status !== 'active') return;

    const lossDelta = payload.netProfit < 0 ? Math.abs(payload.netProfit) : 0;
    const nextBalance = Math.max(0, prev.demoBalance + payload.netProfit);
    const cleanBets: Record<string, number> = {};
    for (const spot of ALL_SPOTS) {
      const val = payload.bets[spot];
      if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
        cleanBets[spot] = val;
      }
    }

    const batch = writeBatch(db);
    batch.set(doc(db, 'royalSpinBets', betId), {
      id: betId,
      userId: user.uid,
      userDisplayName: safeDisplayName(user),
      roundId: safeRoundId,
      roundNumber: payload.roundNumber,
      bets: cleanBets,
      totalStaked: payload.totalStaked,
      landedSpot: payload.landedSpot,
      topSlotSpot: payload.topSlotSpot,
      topSlotMultiplier: payload.topSlotMultiplier,
      topSlotMatched: payload.topSlotMatched,
      baseMultiplier: payload.baseMultiplier,
      appliedMultiplier: payload.appliedMultiplier,
      bonusPlayed: payload.bonusPlayed,
      bonusDetail: payload.bonusDetail ? payload.bonusDetail.slice(0, 200) : null,
      totalReturn: payload.totalReturn,
      netProfit: payload.netProfit,
      status: payload.status,
      resultSignature: payload.resultSignature.slice(0, 128),
      createdAt: serverTimestamp(),
    });

    batch.set(doc(db, 'royalSpinRounds', safeRoundId), {
      roundId: safeRoundId,
      roundNumber: payload.roundNumber,
      userId: user.uid,
      landedSpot: payload.landedSpot,
      topSlotSpot: payload.topSlotSpot,
      topSlotMultiplier: payload.topSlotMultiplier,
      topSlotMatched: payload.topSlotMatched,
      appliedMultiplier: payload.appliedMultiplier,
      createdAt: serverTimestamp(),
    });

    batch.update(userRef, {
      demoBalance: nextBalance,
      totalGamesPlayed: prev.totalGamesPlayed + 1,
      totalDemoBets: prev.totalDemoBets + payload.totalStaked,
      totalDemoWinnings: prev.totalDemoWinnings + payload.totalReturn,
      totalDemoLosses: prev.totalDemoLosses + lossDelta,
      lastBetId: betId,
      lastActiveAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'royalSpinActivityLogs', logId), {
      id: logId,
      actorUid: user.uid,
      actorLabel: safeDisplayName(user),
      action: 'ROUND_SETTLED',
      targetUid: user.uid,
      details: `Round #${payload.roundNumber} landed ${payload.landedSpot} (${payload.appliedMultiplier}×) · Stake ${payload.totalStaked} · Return ${payload.totalReturn}`.slice(0, 400),
      createdAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'royalSpinBets');
  }
}

export async function resetRoyalSpinDemoBalanceAtomic(user: User): Promise<void> {
  if (!user.email) return;
  const userRef = doc(db, 'royalSpinUsers', user.uid);
  const logId = makeDocId('LOG');
  try {
    const batch = writeBatch(db);
    batch.update(userRef, {
      demoBalance: STARTING_DEMO_CREDITS,
      lastActiveAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'royalSpinActivityLogs', logId), {
      id: logId,
      actorUid: user.uid,
      actorLabel: safeDisplayName(user),
      action: 'DEMO_RESET',
      targetUid: user.uid,
      details: `Player reset virtual demo credits to ${STARTING_DEMO_CREDITS.toLocaleString()}.`,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `royalSpinUsers/${user.uid}`);
  }
}

// ------------------------------------------------------------------
// Admin-Only Dashboard Data Operations
// ------------------------------------------------------------------

export async function fetchAllRoyalSpinUsers(): Promise<RoyalSpinUserProfile[]> {
  const path = 'royalSpinUsers';
  try {
    const q = query(collection(db, path), orderBy('lastActiveAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => parseUserProfile(d.data() as Record<string, unknown>, d.id));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchAllRoyalSpinBets(limitCount = 150): Promise<RoyalSpinBetRecord[]> {
  const path = 'royalSpinBets';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(Math.max(1, Math.min(300, limitCount)))
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => parseBetRecord(d.data() as Record<string, unknown>, d.id));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchRoyalSpinRounds(limitCount = 100): Promise<RoyalSpinRoundRecord[]> {
  const path = 'royalSpinRounds';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(Math.max(1, Math.min(200, limitCount)))
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        roundId: typeof data.roundId === 'string' ? data.roundId : d.id,
        roundNumber: Number(data.roundNumber) || 1,
        userId: typeof data.userId === 'string' ? data.userId : '',
        landedSpot: (data.landedSpot as RoyalSpot) || '1',
        topSlotSpot: (data.topSlotSpot as RoyalSpot) || '1',
        topSlotMultiplier: Number(data.topSlotMultiplier) || 1,
        topSlotMatched: Boolean(data.topSlotMatched),
        appliedMultiplier: Number(data.appliedMultiplier) || 1,
        createdAt: toDate(data.createdAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchActivityLogs(limitCount = 150): Promise<RoyalSpinActivityLogRecord[]> {
  const path = 'royalSpinActivityLogs';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(Math.max(1, Math.min(250, limitCount)))
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: typeof data.id === 'string' ? data.id : d.id,
        actorUid: typeof data.actorUid === 'string' ? data.actorUid : '',
        actorLabel: typeof data.actorLabel === 'string' ? data.actorLabel : 'System',
        action: (data.action as RoyalSpinActivityLogRecord['action']) || 'ADMIN_CONFIG_UPDATE',
        targetUid: typeof data.targetUid === 'string' ? data.targetUid : undefined,
        details: typeof data.details === 'string' ? data.details : '',
        createdAt: toDate(data.createdAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminAdjustUserDemoCredits(
  adminUser: User,
  targetUser: RoyalSpinUserProfile,
  delta: number,
  reason: string
): Promise<number> {
  const nextBalance = Math.max(0, Math.min(1000000000, Math.round(targetUser.demoBalance + delta)));
  const logId = makeDocId('LOG');
  const userRef = doc(db, 'royalSpinUsers', targetUser.uid);
  try {
    const batch = writeBatch(db);
    batch.update(userRef, {
      demoBalance: nextBalance,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'royalSpinActivityLogs', logId), {
      id: logId,
      actorUid: adminUser.uid,
      actorLabel: safeDisplayName(adminUser),
      action: 'ADMIN_CREDIT_ADJUST',
      targetUid: targetUser.uid,
      details: `${delta >= 0 ? '+' : ''}${delta.toLocaleString()} demo credits (${targetUser.demoBalance.toLocaleString()} → ${nextBalance.toLocaleString()}) · ${reason || 'Admin adjustment'}`.slice(0, 400),
      createdAt: serverTimestamp(),
    });
    await batch.commit();
    return nextBalance;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `royalSpinUsers/${targetUser.uid}`);
  }
}

export async function adminToggleUserStatus(
  adminUser: User,
  targetUser: RoyalSpinUserProfile,
  nextStatus: 'active' | 'suspended'
): Promise<void> {
  const logId = makeDocId('LOG');
  const userRef = doc(db, 'royalSpinUsers', targetUser.uid);
  try {
    const batch = writeBatch(db);
    batch.update(userRef, {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'royalSpinActivityLogs', logId), {
      id: logId,
      actorUid: adminUser.uid,
      actorLabel: safeDisplayName(adminUser),
      action: 'ADMIN_USER_STATUS',
      targetUid: targetUser.uid,
      details: `Account status changed from ${targetUser.status} to ${nextStatus} for ${targetUser.email}.`.slice(0, 400),
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `royalSpinUsers/${targetUser.uid}`);
  }
}

export async function adminSaveGlobalConfig(
  adminUser: User,
  nextConfig: RoyalSpinDynamicConfig,
  action: 'ADMIN_CONFIG_UPDATE' | 'ADMIN_BONUS_TOGGLE',
  detailSummary: string
): Promise<void> {
  const logId = makeDocId('LOG');
  const cfgRef = doc(db, 'royalSpinConfig', 'global');
  try {
    const batch = writeBatch(db);
    batch.set(cfgRef, {
      minBet: nextConfig.minBet,
      maxBet: nextConfig.maxBet,
      bettingDurationSec: nextConfig.bettingDurationSec,
      spotMultipliers: { ...nextConfig.spotMultipliers },
      bonusEnabled: { ...nextConfig.bonusEnabled },
      updatedBy: adminUser.email || adminUser.uid,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'royalSpinActivityLogs', logId), {
      id: logId,
      actorUid: adminUser.uid,
      actorLabel: safeDisplayName(adminUser),
      action,
      details: detailSummary.slice(0, 400),
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'royalSpinConfig/global');
  }
}
