import { type User } from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  BKASH_METHOD_LABEL,
  BKASH_SEND_MONEY_NUMBER,
  validateBkashDepositInput,
} from './depositValidation';

export type DepositRequestStatus = 'pending' | 'approved' | 'rejected';

export interface DepositRequestRecord {
  id: string;
  userId: string;
  userEmail: string;
  userDisplayName: string;
  channel: 'bKash';
  methodLabel: typeof BKASH_METHOD_LABEL;
  receiverNumber: typeof BKASH_SEND_MONEY_NUMBER;
  trxId: string;
  amount: number;
  bonus: number;
  senderPhone?: string;
  status: DepositRequestStatus;
  decidedBy?: string;
  decidedAt?: Date | null;
  adminNote?: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface UserWalletRecord {
  uid: string;
  balance: number;
  totalApprovedDeposits: number;
  lastDepositRequestId?: string;
  updatedBy?: string;
  updatedAt: Date | null;
}

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  return null;
}

function mapDepositRequest(id: string, data: Record<string, unknown>): DepositRequestRecord {
  return {
    id,
    userId: String(data.userId || ''),
    userEmail: String(data.userEmail || ''),
    userDisplayName: String(data.userDisplayName || 'Member'),
    channel: 'bKash',
    methodLabel: BKASH_METHOD_LABEL,
    receiverNumber: BKASH_SEND_MONEY_NUMBER,
    trxId: String(data.trxId || ''),
    amount: Number(data.amount || 0),
    bonus: Number(data.bonus || 0),
    senderPhone: typeof data.senderPhone === 'string' ? data.senderPhone : undefined,
    status:
      data.status === 'approved' || data.status === 'rejected' ? data.status : 'pending',
    decidedBy: typeof data.decidedBy === 'string' ? data.decidedBy : undefined,
    decidedAt: toDate(data.decidedAt),
    adminNote: typeof data.adminNote === 'string' ? data.adminNote : undefined,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

export async function submitBkashDepositRequest(params: {
  amount: number;
  bonus: number;
  trxId: string;
  senderPhone?: string;
  minDeposit?: number;
  fallbackDisplayName?: string;
}): Promise<{ id: string; trxId: string; amount: number; bonus: number }> {
  const user = auth.currentUser;
  if (!user || !user.email) {
    throw new Error('AUTH_REQUIRED');
  }

  const check = validateBkashDepositInput({
    amount: params.amount,
    bonus: params.bonus,
    trxId: params.trxId,
    minDeposit: params.minDeposit,
  });
  if (!check.ok) {
    throw new Error(`VALIDATION:${check.errorBn}`);
  }

  const docRef = doc(db, 'depositRequests', check.requestId);
  const payload: Record<string, unknown> = {
    id: check.requestId,
    userId: user.uid,
    userEmail: user.email,
    userDisplayName: (
      user.displayName ||
      params.fallbackDisplayName ||
      user.email.split('@')[0] ||
      'Member'
    ).slice(0, 120),
    channel: 'bKash',
    methodLabel: BKASH_METHOD_LABEL,
    receiverNumber: BKASH_SEND_MONEY_NUMBER,
    trxId: check.trxId,
    amount: Math.round(params.amount),
    bonus: check.bonus,
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (params.senderPhone && params.senderPhone.trim()) {
    payload.senderPhone = params.senderPhone.trim().slice(0, 20);
  }

  try {
    await setDoc(docRef, payload);
  } catch (error) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code)
        : '';
    if (code === 'permission-denied') {
      throw new Error('DUPLICATE_OR_DENIED');
    }
    handleFirestoreError(error, OperationType.CREATE, `depositRequests/${check.requestId}`);
  }

  return {
    id: check.requestId,
    trxId: check.trxId,
    amount: Math.round(params.amount),
    bonus: check.bonus,
  };
}

export function subscribeUserDepositRequests(
  uid: string,
  onData: (rows: DepositRequestRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, 'depositRequests'),
    where('userId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(50)
  );

  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => mapDepositRequest(d.id, d.data() as Record<string, unknown>)));
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, 'depositRequests');
      } catch {
        // surfaced via onError
      }
    }
  );
}

export function subscribeAllDepositRequests(
  onData: (rows: DepositRequestRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, 'depositRequests'),
    orderBy('createdAt', 'desc'),
    limit(150)
  );

  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => mapDepositRequest(d.id, d.data() as Record<string, unknown>)));
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, 'depositRequests');
      } catch {
        // surfaced via onError
      }
    }
  );
}

export function subscribeUserWallet(
  uid: string,
  onData: (wallet: UserWalletRecord | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const ref = doc(db, 'userWallets', uid);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const data = snap.data() as Record<string, unknown>;
      onData({
        uid: String(data.uid || uid),
        balance: Number(data.balance || 0),
        totalApprovedDeposits: Number(data.totalApprovedDeposits || 0),
        lastDepositRequestId:
          typeof data.lastDepositRequestId === 'string'
            ? data.lastDepositRequestId
            : undefined,
        updatedBy: typeof data.updatedBy === 'string' ? data.updatedBy : undefined,
        updatedAt: toDate(data.updatedAt),
      });
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.GET, `userWallets/${uid}`);
      } catch {
        // surfaced via onError
      }
    }
  );
}

export async function adminDecideDepositRequest(
  adminUser: User,
  requestId: string,
  decision: 'approved' | 'rejected',
  adminNote?: string
): Promise<{ creditAmount: number; userId: string }> {
  if (!adminUser.email || !adminUser.emailVerified) {
    throw new Error('Verified admin sign-in is required.');
  }

  const reqRef = doc(db, 'depositRequests', requestId);

  try {
    return await runTransaction(db, async (tx) => {
      const reqSnap = await tx.get(reqRef);
      if (!reqSnap.exists()) {
        throw new Error('Deposit request not found.');
      }
      const reqData = reqSnap.data() as Record<string, unknown>;
      if (reqData.status !== 'pending') {
        throw new Error('This request has already been processed.');
      }

      const targetUid = String(reqData.userId || '');
      const amount = Math.round(Number(reqData.amount || 0));
      const bonus = Math.round(Number(reqData.bonus || 0));
      const creditAmount = decision === 'approved' ? amount + bonus : 0;

      const updatePayload: Record<string, unknown> = {
        status: decision,
        decidedBy: adminUser.email,
        decidedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (adminNote && adminNote.trim()) {
        updatePayload.adminNote = adminNote.trim().slice(0, 300);
      }

      if (decision === 'approved') {
        const walletRef = doc(db, 'userWallets', targetUid);
        const walletSnap = await tx.get(walletRef);
        const prevBalance = walletSnap.exists()
          ? Number((walletSnap.data() as Record<string, unknown>).balance || 0)
          : 0;
        const prevTotalApproved = walletSnap.exists()
          ? Number((walletSnap.data() as Record<string, unknown>).totalApprovedDeposits || 0)
          : 0;

        tx.set(walletRef, {
          uid: targetUid,
          balance: prevBalance + creditAmount,
          totalApprovedDeposits: prevTotalApproved + amount,
          lastDepositRequestId: requestId,
          updatedBy: adminUser.email,
          updatedAt: serverTimestamp(),
        });
      }

      tx.update(reqRef, updatePayload);
      return { creditAmount, userId: targetUid };
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('already been processed') ||
        error.message.includes('not found'))
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, `depositRequests/${requestId}`);
  }
}
