import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  ArrowLeft,
  Coins,
  History,
  LogOut,
  MailCheck,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { auth } from '../../firebase';
import { SPOT_META } from './crazyTimeEngine';
import type { RoyalSpot } from './royalSpinConfig';
import { HistoryBadgeIcon } from './CrazyTimeArtwork';
import { RoyalSpinAuthForm } from './RoyalSpinAuthModal';
import {
  mapFirebaseAuthError,
  resendRoyalSpinVerification,
  signOutRoyalSpin,
  subscribeRoyalSpinUser,
  subscribeUserBets,
  type RoyalSpinBetRecord,
  type RoyalSpinUserProfile,
} from './royalSpinFirebase';

interface PersonalHistoryPageProps {
  onClose: () => void;
}

type StatusFilter = 'ALL' | 'WIN' | 'LOSS' | 'NO_BET';

function fmt(n: number): string {
  return Math.round(n).toLocaleString('en-US');
}

function summarizeBets(bets: Partial<Record<RoyalSpot, number>>): string {
  const entries = (Object.keys(bets) as RoyalSpot[])
    .filter((k) => (bets[k] ?? 0) > 0)
    .map((k) => `${SPOT_META[k].shortLabel}: ${fmt(bets[k] ?? 0)}`);
  return entries.length > 0 ? entries.join(', ') : 'No bet placed';
}

function formatDateTime(d: Date | null): string {
  if (!d) return 'Just now';
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export const PersonalHistoryPage: React.FC<PersonalHistoryPageProps> = ({ onClose }) => {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<RoyalSpinUserProfile | null>(null);
  const [bets, setBets] = useState<RoyalSpinBetRecord[]>([]);
  const [filter, setFilter] = useState<StatusFilter>('ALL');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [verifyMsg, setVerifyMsg] = useState<string>('');
  const [sendingVerify, setSendingVerify] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!authReady || !user) {
      setProfile(null);
      setBets([]);
      return;
    }
    const unsubUser = subscribeRoyalSpinUser(
      user.uid,
      (p) => setProfile(p),
      () => setErrorMsg('Unable to sync profile. Please verify your connection.')
    );
    const unsubBets = subscribeUserBets(
      user.uid,
      100,
      (records) => setBets(records),
      () => setErrorMsg('Unable to load betting history.')
    );
    return () => {
      unsubUser();
      unsubBets();
    };
  }, [authReady, user]);

  const filteredBets = useMemo(() => {
    if (filter === 'ALL') return bets;
    return bets.filter((b) => b.status === filter);
  }, [bets, filter]);

  const netTotal = (profile?.totalDemoWinnings ?? 0) - (profile?.totalDemoBets ?? 0);

  const handleResendVerification = async () => {
    if (!user || sendingVerify) return;
    setErrorMsg('');
    setVerifyMsg('');
    setSendingVerify(true);
    try {
      await resendRoyalSpinVerification(user);
      setVerifyMsg('Verification link sent! Please check your Gmail inbox or spam folder.');
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err, 'en'));
    } finally {
      setSendingVerify(false);
    }
  };

  return (
    <div
      data-testid="personal-history-page"
      className="min-h-screen w-full bg-[#0C1216] text-white flex flex-col"
    >
      <header className="sticky top-0 z-20 px-4 sm:px-6 h-14 flex items-center justify-between gap-3 bg-[#101C18]/95 border-b border-amber-300/20 backdrop-blur">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back to Royal Spin"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display font-black text-base sm:text-lg text-[#FEF08A] truncate">
              My Royal Spin History
            </h1>
            <p className="text-[11px] text-white/60 truncate">
              Virtual demo credits only · Cross-device synced
            </p>
          </div>
        </div>
        {user && (
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline text-xs text-white/80 truncate max-w-[180px]">
              {user.displayName || user.email}
            </span>
            <button
              type="button"
              onClick={() => void signOutRoyalSpin()}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
        {!authReady ? (
          <div className="py-20 text-center text-sm text-white/65">Loading account...</div>
        ) : !user ? (
          <div className="max-w-md mx-auto mt-8 rounded-2xl bg-[#131E24] border border-amber-300/25 p-5 sm:p-6 space-y-4 shadow-xl">
            <div className="w-12 h-12 mx-auto rounded-full bg-amber-400/15 border border-amber-300/40 flex items-center justify-center">
              <History className="w-6 h-6 text-[#FEF08A]" />
            </div>
            <RoyalSpinAuthForm
              language="en"
              title="Sign In to Sync Your History"
              subtitle="Sign in or create an account with Google or Gmail & password to save every round and sync your virtual demo credits across devices."
            />
          </div>
        ) : (
          <>
            {!user.emailVerified && (
              <div className="rounded-xl bg-amber-950/55 border border-amber-400/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-100">
                <div className="flex items-center gap-2 min-w-0">
                  <MailCheck className="w-4 h-4 text-amber-300 shrink-0" />
                  <span className="truncate">
                    {verifyMsg || 'Verify your email address to keep your account protected.'}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={sendingVerify}
                  onClick={() => void handleResendVerification()}
                  className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#231403] font-bold shrink-0 transition disabled:opacity-60"
                >
                  {sendingVerify ? 'Sending...' : 'Resend Link'}
                </button>
              </div>
            )}
            {errorMsg && (
              <div className="rounded-xl bg-rose-950/60 border border-rose-400/40 px-4 py-2.5 text-xs text-rose-200">
                {errorMsg}
              </div>
            )}

            {/* User Demo Credit Summary KPIs */}
            <section className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="col-span-2 lg:col-span-1 rounded-xl bg-gradient-to-br from-[#1C3222] to-[#122018] border border-amber-300/35 p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-200/80 uppercase tracking-wide">
                  <Coins className="w-3.5 h-3.5 text-[#FDE047]" />
                  <span>Demo Balance</span>
                </div>
                <div
                  data-testid="history-demo-balance"
                  className="mt-1 font-display font-black text-2xl text-[#FFE875] tabular-nums"
                >
                  {fmt(profile?.demoBalance ?? 0)}
                </div>
                <div className="mt-1 flex items-center gap-1 text-[10px] text-emerald-300">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Synced · Virtual Only</span>
                </div>
              </div>

              <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                <div className="text-[11px] font-semibold text-white/60 uppercase tracking-wide">
                  Games Played
                </div>
                <div className="mt-1 font-display font-black text-xl text-white tabular-nums">
                  {fmt(profile?.totalGamesPlayed ?? 0)}
                </div>
              </div>

              <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                <div className="text-[11px] font-semibold text-white/60 uppercase tracking-wide">
                  Total Demo Bets
                </div>
                <div className="mt-1 font-display font-black text-xl text-white tabular-nums">
                  {fmt(profile?.totalDemoBets ?? 0)}
                </div>
              </div>

              <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-300/80 uppercase tracking-wide">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>Total Winnings</span>
                </div>
                <div className="mt-1 font-display font-black text-xl text-emerald-400 tabular-nums">
                  +{fmt(profile?.totalDemoWinnings ?? 0)}
                </div>
              </div>

              <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                <div className="flex items-center gap-1 text-[11px] font-semibold text-rose-300/80 uppercase tracking-wide">
                  {netTotal >= 0 ? (
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
                  )}
                  <span>Total Losses</span>
                </div>
                <div className="mt-1 font-display font-black text-xl text-rose-400 tabular-nums">
                  -{fmt(profile?.totalDemoLosses ?? 0)}
                </div>
              </div>
            </section>

            {/* Personal Betting History */}
            <section className="rounded-2xl bg-[#121A22] border border-white/12 overflow-hidden">
              <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-sm sm:text-base text-[#FEF08A]">
                    Completed Rounds &amp; Bets ({filteredBets.length})
                  </h2>
                  <p className="text-[11px] text-white/55">
                    Immutable server-signed results stored securely in Firebase
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  {(['ALL', 'WIN', 'LOSS', 'NO_BET'] as StatusFilter[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setFilter(key)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                        filter === key
                          ? 'bg-amber-400 text-[#231403]'
                          : 'bg-white/8 text-white/75 hover:bg-white/15'
                      }`}
                    >
                      {key === 'NO_BET' ? 'NO BET' : key}
                    </button>
                  ))}
                </div>
              </div>

              {filteredBets.length === 0 ? (
                <div className="py-14 text-center text-sm text-white/55">
                  No recorded rounds match this filter yet.
                </div>
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-black/30 text-white/60 uppercase text-[10px] tracking-wider">
                        <tr>
                          <th className="px-4 py-3">Time</th>
                          <th className="px-4 py-3">Round</th>
                          <th className="px-4 py-3">Selected Tiles</th>
                          <th className="px-4 py-3">Result</th>
                          <th className="px-4 py-3 text-right">Staked</th>
                          <th className="px-4 py-3 text-right">Return</th>
                          <th className="px-4 py-3 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/8">
                        {filteredBets.map((row) => (
                          <tr key={row.id} className="hover:bg-white/4">
                            <td className="px-4 py-3 text-white/65 tabular-nums whitespace-nowrap">
                              {formatDateTime(row.createdAt)}
                            </td>
                            <td className="px-4 py-3 font-mono text-white/90 whitespace-nowrap">
                              #{row.roundNumber}
                              <span className="block text-[10px] text-white/45">{row.roundId}</span>
                            </td>
                            <td className="px-4 py-3 text-white/80 max-w-[260px]">
                              <div className="truncate">{summarizeBets(row.bets)}</div>
                              {row.bonusDetail && (
                                <div className="text-[10px] text-emerald-300 truncate">
                                  {row.bonusDetail}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2 whitespace-nowrap">
                                <HistoryBadgeIcon spot={row.landedSpot} />
                                <div>
                                  <div className="font-semibold text-white">
                                    {SPOT_META[row.landedSpot].label} ({row.appliedMultiplier}×)
                                  </div>
                                  {row.topSlotMatched && (
                                    <div className="text-[10px] text-amber-300">
                                      Top Slot {row.topSlotMultiplier}×
                                    </div>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-right tabular-nums text-white/85">
                              {fmt(row.totalStaked)}
                            </td>
                            <td className="px-4 py-3 text-right tabular-nums font-bold text-[#FFE875]">
                              {fmt(row.totalReturn)}
                            </td>
                            <td className="px-4 py-3 text-right whitespace-nowrap">
                              <span
                                className={`font-display font-black ${
                                  row.status === 'WIN'
                                    ? 'text-emerald-400'
                                    : row.status === 'LOSS'
                                    ? 'text-rose-400'
                                    : 'text-white/50'
                                }`}
                              >
                                {row.status === 'WIN'
                                  ? `WIN +${fmt(row.totalReturn)}`
                                  : row.status === 'LOSS'
                                  ? `LOSS -${fmt(row.totalStaked)}`
                                  : 'NO BET'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Card List */}
                  <div className="md:hidden divide-y divide-white/8">
                    {filteredBets.map((row) => (
                      <div key={row.id} className="p-3.5 flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <HistoryBadgeIcon spot={row.landedSpot} />
                          <div className="min-w-0 space-y-0.5">
                            <div className="text-xs font-bold text-white">
                              R#{row.roundNumber} · {SPOT_META[row.landedSpot].label} (
                              {row.appliedMultiplier}×)
                            </div>
                            <div className="text-[11px] text-white/65 truncate">
                              {summarizeBets(row.bets)}
                            </div>
                            {row.bonusDetail && (
                              <div className="text-[10px] text-emerald-300 truncate">
                                {row.bonusDetail}
                              </div>
                            )}
                            <div className="text-[10px] text-white/45 tabular-nums">
                              {formatDateTime(row.createdAt)}
                            </div>
                          </div>
                        </div>
                        <div className="text-right shrink-0 tabular-nums">
                          <div
                            className={`text-xs font-display font-black ${
                              row.status === 'WIN'
                                ? 'text-emerald-400'
                                : row.status === 'LOSS'
                                ? 'text-rose-400'
                                : 'text-white/50'
                            }`}
                          >
                            {row.status === 'WIN'
                              ? `+${fmt(row.totalReturn)}`
                              : row.status === 'LOSS'
                              ? `-${fmt(row.totalStaked)}`
                              : '—'}
                          </div>
                          <div className="text-[10px] text-white/50">Bet {fmt(row.totalStaked)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
};
