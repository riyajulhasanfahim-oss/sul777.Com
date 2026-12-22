import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  LogIn,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { auth } from '../firebase';
import type { Language } from '../types/jaya9';
import { checkIsFirebaseAdmin, signInRoyalSpinGoogle } from './games/royalSpinFirebase';
import {
  adminDecideDepositRequest,
  subscribeAllDepositRequests,
  type DepositRequestRecord,
} from '../services/depositFirebase';
import { BKASH_SEND_MONEY_NUMBER } from '../services/depositValidation';
import { BkashLogoSvg } from './MemberPaymentBadges';

interface AdminBkashDepositsCardProps {
  language: Language;
  onNotify: (message: string) => void;
  onPendingCountChange?: (count: number) => void;
}

export const AdminBkashDepositsCard: React.FC<AdminBkashDepositsCardProps> = ({
  language,
  onNotify,
  onPendingCountChange,
}) => {
  const [fbUser, setFbUser] = useState<User | null>(auth.currentUser);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [signingIn, setSigningIn] = useState(false);

  const [requests, setRequests] = useState<DepositRequestRecord[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setFbUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setCheckingAuth(false);
        return;
      }
      setCheckingAuth(true);
      const allowed = await checkIsFirebaseAdmin(nextUser);
      setIsAdmin(allowed);
      setCheckingAuth(false);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!isAdmin) {
      setRequests([]);
      onPendingCountChange?.(0);
      return;
    }
    setLoadingList(true);
    setListError(null);
    const unsub = subscribeAllDepositRequests(
      (rows) => {
        setRequests(rows);
        setLoadingList(false);
        onPendingCountChange?.(rows.filter((r) => r.status === 'pending').length);
      },
      (err) => {
        setLoadingList(false);
        setListError(err.message);
      }
    );
    return unsub;
  }, [isAdmin, onPendingCountChange]);

  const pendingCount = useMemo(
    () => requests.filter((r) => r.status === 'pending').length,
    [requests]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests.filter((r) => {
      const matchStatus = filter === 'all' || r.status === filter;
      const matchQ =
        !q ||
        r.trxId.toLowerCase().includes(q) ||
        r.userEmail.toLowerCase().includes(q) ||
        r.userDisplayName.toLowerCase().includes(q) ||
        (r.senderPhone || '').toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [requests, filter, search]);

  const handleAdminSignIn = async () => {
    setSigningIn(true);
    setListError(null);
    try {
      await signInRoyalSpinGoogle();
    } catch (err) {
      setListError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleDecision = async (req: DepositRequestRecord, decision: 'approved' | 'rejected') => {
    if (!fbUser || busyId) return;
    setBusyId(req.id);
    setListError(null);
    try {
      const res = await adminDecideDepositRequest(fbUser, req.id, decision);
      if (decision === 'approved') {
        onNotify(
          language === 'bn'
            ? `অনুমোদিত! ${req.userDisplayName}-এর ওয়ালেটে ৳${res.creditAmount.toLocaleString()} যুক্ত হয়েছে।`
            : `Approved! ৳${res.creditAmount.toLocaleString()} credited to ${req.userDisplayName}.`
        );
      } else {
        onNotify(
          language === 'bn'
            ? `ডিপোজিট অনুরোধ (${req.trxId}) বাতিল করা হয়েছে।`
            : `Deposit request (${req.trxId}) rejected.`
        );
      }
    } catch (err) {
      setListError(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="bg-white border border-[#E2136E]/30 rounded-lg overflow-hidden shadow-xs">
      <div className="px-4 py-3 bg-[#FDF2F8] border-b border-[#E2136E]/20 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <BkashLogoSvg className="w-7 h-7" />
          <div>
            <h2 className="font-bold text-sm text-[#0F172A] flex items-center gap-2">
              <span>
                {language === 'bn'
                  ? 'বিকাশ সেন্ড মানি ডিপোজিট অনুরোধ (Firebase Live)'
                  : 'bKash Send Money Deposit Requests (Firebase Live)'}
              </span>
              {pendingCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-bold">
                  {pendingCount} {language === 'bn' ? 'পেন্ডিং' : 'Pending'}
                </span>
              )}
            </h2>
            <p className="text-[11px] text-slate-600 font-mono">
              {language === 'bn'
                ? `সক্রিয় নম্বর: ${BKASH_SEND_MONEY_NUMBER} · অনুমোদন দিলে সাথে সাথে ইউজারের ওয়ালেটে ব্যালেন্স যুক্ত হবে`
                : `Active: ${BKASH_SEND_MONEY_NUMBER} · Approving atomically credits user wallet`}
            </p>
          </div>
        </div>
      </div>

      {checkingAuth ? (
        <div className="p-6 flex items-center justify-center gap-2 text-xs text-slate-500">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>{language === 'bn' ? 'অ্যাডমিন যাচাই হচ্ছে...' : 'Checking admin session...'}</span>
        </div>
      ) : !isAdmin ? (
        <div className="p-5 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
          <div className="space-y-1 max-w-xl">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
              <ShieldCheck className="w-4 h-4 text-[#E2136E]" />
              <span>
                {language === 'bn'
                  ? 'সব ইউজারের পেন্ডিং ডিপোজিট দেখতে ও অনুমোদন দিতে ভেরিফাইড Google অ্যাডমিন লগইন করুন'
                  : 'Sign in with verified Google Admin account to review & approve deposit requests'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              {fbUser
                ? language === 'bn'
                  ? `বর্তমান লগইন (${fbUser.email || 'Unknown'}) অ্যাডমিন অনুমোদিত নয়।`
                  : `Signed in as ${fbUser.email || 'Unknown'}, which is not a verified admin account.`
                : language === 'bn'
                ? 'নিরাপত্তার জন্য শুধুমাত্র অনুমোদিত অ্যাডমিনই ইউজারের ওয়ালেটে ব্যালেন্স যুক্ত করতে পারবেন।'
                : 'For security, only verified admins can approve deposits and credit user wallets.'}
            </p>
          </div>
          <button
            type="button"
            disabled={signingIn}
            onClick={() => void handleAdminSignIn()}
            className="px-4 py-2 rounded-lg bg-[#E2136E] hover:bg-[#BE185D] disabled:opacity-60 text-white text-xs font-bold flex items-center gap-2 shrink-0"
          >
            {signingIn ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
            <span>{language === 'bn' ? 'Google দিয়ে অ্যাডমিন লগইন' : 'Admin Sign In with Google'}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'pending', bn: `পেন্ডিং (${pendingCount})`, en: `Pending (${pendingCount})` },
                  { id: 'approved', bn: 'অনুমোদিত', en: 'Approved' },
                  { id: 'rejected', bn: 'বাতিল', en: 'Rejected' },
                  { id: 'all', bn: 'সব', en: 'All' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    filter === tab.id
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {language === 'bn' ? tab.bn : tab.en}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={language === 'bn' ? 'TrxID / ইমেইল খুঁজুন...' : 'Search TrxID / email...'}
                className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs w-52 focus:outline-none focus:border-[#E2136E]"
              />
            </div>
          </div>

          {listError && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{listError}</span>
            </div>
          )}

          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-3.5 py-2.5 font-semibold">{language === 'bn' ? 'ইউজার ও সময়' : 'User & Time'}</th>
                    <th className="px-3.5 py-2.5 font-semibold">TrxID</th>
                    <th className="px-3.5 py-2.5 font-semibold">{language === 'bn' ? 'প্রেরক নম্বর' : 'Sender'}</th>
                    <th className="px-3.5 py-2.5 font-semibold text-right">{language === 'bn' ? 'পরিমাণ ও বোনাস' : 'Amount'}</th>
                    <th className="px-3.5 py-2.5 font-semibold">{language === 'bn' ? 'স্ট্যাটাস' : 'Status'}</th>
                    <th className="px-3.5 py-2.5 font-semibold text-right">{language === 'bn' ? 'অ্যাকশন' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loadingList ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                        <Loader2 className="w-4 h-4 animate-spin inline mr-2" />
                        {language === 'bn' ? 'অনুরোধ লোড হচ্ছে...' : 'Loading requests...'}
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                        {language === 'bn'
                          ? 'এই তালিকায় কোনো বিকাশ ডিপোজিট অনুরোধ নেই।'
                          : 'No bKash deposit requests in this view.'}
                      </td>
                    </tr>
                  ) : (
                    filtered.map((req) => {
                      const isBusy = busyId === req.id;
                      return (
                        <tr key={req.id} className="hover:bg-slate-50/70">
                          <td className="px-3.5 py-2.5">
                            <div className="font-semibold text-[#0F172A]">{req.userDisplayName}</div>
                            <div className="text-[11px] text-slate-500">
                              {req.userEmail}
                              {req.createdAt
                                ? ` · ${req.createdAt.toLocaleString('en-GB', {
                                    day: '2-digit',
                                    month: 'short',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}`
                                : ''}
                            </div>
                          </td>
                          <td className="px-3.5 py-2.5 font-mono font-bold text-[#9D174D]">
                            {req.trxId}
                          </td>
                          <td className="px-3.5 py-2.5 font-mono text-slate-600">
                            {req.senderPhone || '—'}
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-mono tabular-nums">
                            <div className="font-bold text-emerald-700">
                              +৳{req.amount.toLocaleString()}
                            </div>
                            {req.bonus > 0 && (
                              <div className="text-[10.5px] text-[#ED6E0A]">
                                +৳{req.bonus.toLocaleString()} bonus
                              </div>
                            )}
                          </td>
                          <td className="px-3.5 py-2.5">
                            {req.status === 'pending' ? (
                              <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                                <Clock className="w-3.5 h-3.5" />
                                <span>{language === 'bn' ? 'পেন্ডিং' : 'Pending'}</span>
                              </span>
                            ) : req.status === 'approved' ? (
                              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{language === 'bn' ? 'অনুমোদিত' : 'Approved'}</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-rose-600 font-semibold">
                                <XCircle className="w-3.5 h-3.5" />
                                <span>{language === 'bn' ? 'বাতিল' : 'Rejected'}</span>
                              </span>
                            )}
                          </td>
                          <td className="px-3.5 py-2.5 text-right">
                            {req.status === 'pending' ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleDecision(req, 'approved')}
                                  className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold"
                                >
                                  {isBusy
                                    ? '...'
                                    : language === 'bn'
                                    ? 'অনুমোদন'
                                    : 'Approve'}
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleDecision(req, 'rejected')}
                                  className="px-2.5 py-1 rounded bg-slate-200 hover:bg-rose-600 hover:text-white disabled:opacity-50 text-slate-700 font-semibold transition-colors"
                                >
                                  {language === 'bn' ? 'বাতিল' : 'Reject'}
                                </button>
                              </div>
                            ) : (
                              <span className="text-[11px] text-slate-400">
                                {req.decidedBy ? req.decidedBy.split('@')[0] : '—'}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
