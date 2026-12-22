import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Activity,
  AlertTriangle,
  Ban,
  CheckCircle2,
  Coins,
  History,
  LogIn,
  LogOut,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { auth } from '../firebase';
import { SPOT_META } from './games/crazyTimeEngine';
import {
  ALL_SPOTS,
  BONUS_SPOTS,
  DEFAULT_DYNAMIC_CONFIG,
  type BonusSpot,
  type RoyalSpinDynamicConfig,
  type RoyalSpot,
} from './games/royalSpinConfig';
import { pushServerConfig } from './games/royalSpinApi';
import {
  adminAdjustUserDemoCredits,
  adminSaveGlobalConfig,
  adminToggleUserStatus,
  checkIsFirebaseAdmin,
  fetchActivityLogs,
  fetchAllRoyalSpinBets,
  fetchAllRoyalSpinUsers,
  fetchRoyalSpinRounds,
  signInRoyalSpinGoogle,
  signOutRoyalSpin,
  subscribeGlobalConfig,
  type RoyalSpinActivityLogRecord,
  type RoyalSpinBetRecord,
  type RoyalSpinRoundRecord,
  type RoyalSpinUserProfile,
} from './games/royalSpinFirebase';

type AdminSubTab = 'overview' | 'users' | 'settings' | 'rounds' | 'logs';

function fmt(n: number): string {
  return Math.round(n).toLocaleString('en-US');
}

function fmtTime(d: Date | null): string {
  if (!d) return '—';
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function summarizeBets(bets: Partial<Record<RoyalSpot, number>>): string {
  const parts = (Object.keys(bets) as RoyalSpot[])
    .filter((k) => (bets[k] ?? 0) > 0)
    .map((k) => `${SPOT_META[k].shortLabel}: ${fmt(bets[k] ?? 0)}`);
  return parts.length > 0 ? parts.join(', ') : 'No bet';
}

export const RoyalSpinAdminSection: React.FC = () => {
  const [fbUser, setFbUser] = useState<User | null>(auth.currentUser);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [authChecking, setAuthChecking] = useState<boolean>(true);
  const [subTab, setSubTab] = useState<AdminSubTab>('overview');
  const [loading, setLoading] = useState<boolean>(false);
  const [toast, setToast] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const [users, setUsers] = useState<RoyalSpinUserProfile[]>([]);
  const [bets, setBets] = useState<RoyalSpinBetRecord[]>([]);
  const [rounds, setRounds] = useState<RoyalSpinRoundRecord[]>([]);
  const [logs, setLogs] = useState<RoyalSpinActivityLogRecord[]>([]);
  const [configDraft, setConfigDraft] = useState<RoyalSpinDynamicConfig>({
    ...DEFAULT_DYNAMIC_CONFIG,
    spotMultipliers: { ...DEFAULT_DYNAMIC_CONFIG.spotMultipliers },
    bonusEnabled: { ...DEFAULT_DYNAMIC_CONFIG.bonusEnabled },
  });

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedUser, setSelectedUser] = useState<RoyalSpinUserProfile | null>(null);
  const [creditDelta, setCreditDelta] = useState<string>('1000');
  const [creditReason, setCreditReason] = useState<string>('Admin virtual demo credit bonus');

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2800);
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setFbUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setAuthChecking(false);
        return;
      }
      setAuthChecking(true);
      const allowed = await checkIsFirebaseAdmin(nextUser);
      setIsAdmin(allowed);
      setAuthChecking(false);
    });
    return unsub;
  }, []);

  const loadAllAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const [uList, bList, rList, lList] = await Promise.all([
        fetchAllRoyalSpinUsers(),
        fetchAllRoyalSpinBets(200),
        fetchRoyalSpinRounds(100),
        fetchActivityLogs(150),
      ]);
      setUsers(uList);
      setBets(bList);
      setRounds(rList);
      setLogs(lList);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load Royal Spin data.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;
    void loadAllAdminData();
    const unsubCfg = subscribeGlobalConfig((cfg) => {
      setConfigDraft({
        minBet: cfg.minBet,
        maxBet: cfg.maxBet,
        bettingDurationSec: cfg.bettingDurationSec,
        spotMultipliers: { ...cfg.spotMultipliers },
        bonusEnabled: { ...cfg.bonusEnabled },
      });
    });
    return unsubCfg;
  }, [isAdmin, loadAllAdminData]);

  const kpis = useMemo(() => {
    const now = Date.now();
    const activePlayers = users.filter(
      (u) => u.lastActiveAt && now - u.lastActiveAt.getTime() < 24 * 60 * 60 * 1000
    ).length;
    const totalDemoStaked = users.reduce((s, u) => s + u.totalDemoBets, 0);
    const totalDemoWon = users.reduce((s, u) => s + u.totalDemoWinnings, 0);
    const totalDemoRounds = users.reduce((s, u) => s + u.totalGamesPlayed, 0);
    return {
      totalUsers: users.length,
      activePlayers,
      totalDemoRounds: Math.max(totalDemoRounds, rounds.length),
      totalDemoStaked,
      totalDemoWon,
    };
  }, [users, rounds]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.uid.toLowerCase().includes(q)
    );
  }, [users, searchQuery]);

  const selectedUserBets = useMemo(() => {
    if (!selectedUser) return [];
    return bets.filter((b) => b.userId === selectedUser.uid);
  }, [bets, selectedUser]);

  const handleSignIn = async () => {
    setErrorMsg('');
    try {
      await signInRoyalSpinGoogle();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google Sign-In failed.');
    }
  };

  const handleAdjustCredits = async (mode: 'credit' | 'debit') => {
    if (!fbUser || !selectedUser) return;
    const raw = Math.max(1, Math.round(Number(creditDelta) || 0));
    const delta = mode === 'credit' ? raw : -raw;
    try {
      const nextBalance = await adminAdjustUserDemoCredits(
        fbUser,
        selectedUser,
        delta,
        creditReason.trim()
      );
      setUsers((prev) =>
        prev.map((u) => (u.uid === selectedUser.uid ? { ...u, demoBalance: nextBalance } : u))
      );
      setSelectedUser((prev) => (prev ? { ...prev, demoBalance: nextBalance } : null));
      notify(
        `${mode === 'credit' ? 'Added' : 'Deducted'} ${fmt(raw)} demo credits.`
      );
      void loadAllAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Credit adjustment failed.');
    }
  };

  const handleToggleUserStatus = async (target: RoyalSpinUserProfile) => {
    if (!fbUser) return;
    const nextStatus = target.status === 'active' ? 'suspended' : 'active';
    try {
      await adminToggleUserStatus(fbUser, target, nextStatus);
      setUsers((prev) =>
        prev.map((u) => (u.uid === target.uid ? { ...u, status: nextStatus } : u))
      );
      if (selectedUser?.uid === target.uid) {
        setSelectedUser({ ...target, status: nextStatus });
      }
      notify(`User status updated to ${nextStatus}.`);
      void loadAllAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleSaveConfig = async (
    action: 'ADMIN_CONFIG_UPDATE' | 'ADMIN_BONUS_TOGGLE' = 'ADMIN_CONFIG_UPDATE',
    overrideCfg?: RoyalSpinDynamicConfig,
    summaryText?: string
  ) => {
    if (!fbUser) return;
    const next = overrideCfg ?? configDraft;
    const minBet = Math.max(1, Math.round(next.minBet));
    const maxBet = Math.max(minBet, Math.round(next.maxBet));
    const bettingDurationSec = Math.max(10, Math.min(120, Math.round(next.bettingDurationSec)));
    const normalized: RoyalSpinDynamicConfig = {
      ...next,
      minBet,
      maxBet,
      bettingDurationSec,
    };
    try {
      await adminSaveGlobalConfig(
        fbUser,
        normalized,
        action,
        summaryText ||
          `Limits ${minBet}–${maxBet}, countdown ${bettingDurationSec}s, multipliers updated.`
      );
      const idToken = await fbUser.getIdToken();
      await pushServerConfig(idToken, normalized).catch(() => {});
      setConfigDraft(normalized);
      notify('Royal Spin settings saved & synced live.');
      void loadAllAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save configuration.');
    }
  };

  const handleToggleBonus = (spot: BonusSpot) => {
    const nextEnabled = !configDraft.bonusEnabled[spot];
    const updated: RoyalSpinDynamicConfig = {
      ...configDraft,
      bonusEnabled: { ...configDraft.bonusEnabled, [spot]: nextEnabled },
    };
    setConfigDraft(updated);
    void handleSaveConfig(
      'ADMIN_BONUS_TOGGLE',
      updated,
      `${SPOT_META[spot].label} bonus game ${nextEnabled ? 'ENABLED' : 'DISABLED'}.`
    );
  };

  if (authChecking) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
        Verifying Firebase administrator access...
      </div>
    );
  }

  if (!fbUser || !isAdmin) {
    return (
      <div
        data-testid="royal-spin-admin-gate"
        className="max-w-lg mx-auto bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4 text-center"
      >
        <div className="w-12 h-12 mx-auto rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center">
          <ShieldAlert className="w-6 h-6 text-[#18237D]" />
        </div>
        <h2 className="font-display font-bold text-lg text-[#0F172A]">
          Firebase Admin Verification Required
        </h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          {!fbUser
            ? 'Sign in with your authorized Firebase administrator Google account to manage Royal Spin users, demo credits, multipliers, bonus games, and activity logs.'
            : `Signed in as ${fbUser.email || 'unknown'}, which does not have administrator permissions for Royal Spin.`}
        </p>
        {errorMsg && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
            {errorMsg}
          </div>
        )}
        {!fbUser ? (
          <button
            type="button"
            onClick={() => void handleSignIn()}
            className="w-full py-2.5 px-4 rounded-lg bg-[#18237D] hover:bg-[#10185a] text-white text-sm font-bold flex items-center justify-center gap-2 transition"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign in as Firebase Admin</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void signOutRoyalSpin()}
            className="w-full py-2.5 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold flex items-center justify-center gap-2 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Switch Google Account</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div data-testid="royal-spin-admin-dashboard" className="space-y-5">
      {/* Header Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h2 className="font-display font-bold text-base sm:text-lg text-[#0F172A]">
              Royal Spin · Firebase Game Management
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Virtual demo credits only · Verified Admin: {fbUser.email}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadAllAdminData()}
            disabled={loading}
            className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => void signOutRoyalSpin()}
            className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {toast && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
      {errorMsg && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-2 text-xs text-rose-700 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Sub-Navigation */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'overview', label: 'Overview', icon: <Activity className="w-3.5 h-3.5" /> },
            { id: 'users', label: `Users (${users.length})`, icon: <Users className="w-3.5 h-3.5" /> },
            { id: 'settings', label: 'Limits & Bonus Controls', icon: <Settings className="w-3.5 h-3.5" /> },
            { id: 'rounds', label: `Game Results (${rounds.length})`, icon: <History className="w-3.5 h-3.5" /> },
            { id: 'logs', label: `Activity Logs (${logs.length})`, icon: <Sparkles className="w-3.5 h-3.5" /> },
          ] as Array<{ id: AdminSubTab; label: string; icon: React.ReactNode }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
              subTab === tab.id
                ? 'bg-[#18237D] text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {subTab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <div className="text-xs font-semibold text-slate-500">Total Users</div>
              <div className="mt-1 font-display font-black text-2xl text-[#0F172A] tabular-nums">
                {fmt(kpis.totalUsers)}
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <div className="text-xs font-semibold text-slate-500">Active Players (24h)</div>
              <div className="mt-1 font-display font-black text-2xl text-emerald-600 tabular-nums">
                {fmt(kpis.activePlayers)}
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <div className="text-xs font-semibold text-slate-500">Total Demo Rounds</div>
              <div className="mt-1 font-display font-black text-2xl text-[#18237D] tabular-nums">
                {fmt(kpis.totalDemoRounds)}
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <div className="text-xs font-semibold text-slate-500">Total Demo Staked</div>
              <div className="mt-1 font-display font-black text-2xl text-[#ED6E0A] tabular-nums">
                {fmt(kpis.totalDemoStaked)}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <h3 className="font-bold text-sm text-[#0F172A] mb-3">Bonus Games Quick Toggle</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {BONUS_SPOTS.map((spot) => {
                const enabled = configDraft.bonusEnabled[spot];
                return (
                  <button
                    key={spot}
                    type="button"
                    onClick={() => handleToggleBonus(spot)}
                    className={`rounded-xl border p-3 text-left transition ${
                      enabled
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-slate-100 border-slate-300 text-slate-600'
                    }`}
                  >
                    <div className="font-bold text-xs">{SPOT_META[spot].label}</div>
                    <div className="text-[11px] font-semibold mt-1">
                      {enabled ? 'Enabled' : 'Disabled'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* USERS */}
      {subTab === 'users' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, email, or UID..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#18237D]"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px]">
                <tr>
                  <th className="px-4 py-3">Player</th>
                  <th className="px-4 py-3 text-right">Demo Balance</th>
                  <th className="px-4 py-3 text-right">Rounds</th>
                  <th className="px-4 py-3 text-right">Winnings / Losses</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <tr key={u.uid} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#0F172A]">{u.displayName}</div>
                      <div className="text-[11px] text-slate-500">{u.email}</div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-[#18237D] tabular-nums">
                      {fmt(u.demoBalance)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{fmt(u.totalGamesPlayed)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      <span className="text-emerald-600 font-semibold">+{fmt(u.totalDemoWinnings)}</span>
                      <span className="text-slate-300 mx-1">/</span>
                      <span className="text-rose-600 font-semibold">-{fmt(u.totalDemoLosses)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          u.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedUser(u)}
                        className="px-2.5 py-1 rounded bg-[#18237D] text-white text-[11px] font-semibold hover:bg-[#10185a]"
                      >
                        Manage
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleToggleUserStatus(u)}
                        className="px-2 py-1 rounded border border-slate-300 text-slate-700 text-[11px] font-semibold hover:bg-slate-100"
                      >
                        {u.status === 'active' ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                      No matching Firebase players found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SETTINGS */}
      {subTab === 'settings' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-5">
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Min Demo Bet
              </label>
              <input
                type="number"
                min={1}
                value={configDraft.minBet}
                onChange={(e) =>
                  setConfigDraft((prev) => ({ ...prev, minBet: Number(e.target.value) || 1 }))
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Max Demo Bet
              </label>
              <input
                type="number"
                min={10}
                value={configDraft.maxBet}
                onChange={(e) =>
                  setConfigDraft((prev) => ({ ...prev, maxBet: Number(e.target.value) || 10 }))
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Countdown Timer (sec)
              </label>
              <input
                type="number"
                min={10}
                max={120}
                value={configDraft.bettingDurationSec}
                onChange={(e) =>
                  setConfigDraft((prev) => ({
                    ...prev,
                    bettingDurationSec: Number(e.target.value) || 10,
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">
              Base Multipliers
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {ALL_SPOTS.map((spot) => (
                <div key={spot} className="rounded-lg border border-slate-200 p-2.5">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {SPOT_META[spot].label}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50000}
                    value={configDraft.spotMultipliers[spot]}
                    onChange={(e) =>
                      setConfigDraft((prev) => ({
                        ...prev,
                        spotMultipliers: {
                          ...prev.spotMultipliers,
                          [spot]: Math.max(1, Number(e.target.value) || 1),
                        },
                      }))
                    }
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 text-xs font-mono font-bold tabular-nums"
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">
              Enable / Disable Bonus Rounds
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {BONUS_SPOTS.map((spot) => {
                const enabled = configDraft.bonusEnabled[spot];
                return (
                  <button
                    key={spot}
                    type="button"
                    onClick={() => handleToggleBonus(spot)}
                    className={`rounded-lg border px-3 py-2.5 text-xs font-bold flex items-center justify-between ${
                      enabled
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-slate-100 border-slate-300 text-slate-500'
                    }`}
                  >
                    <span>{SPOT_META[spot].label}</span>
                    <span>{enabled ? 'ON' : 'OFF'}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleSaveConfig('ADMIN_CONFIG_UPDATE')}
            className="px-5 py-2.5 rounded-lg bg-[#18237D] hover:bg-[#10185a] text-white text-sm font-bold"
          >
            Save Limits &amp; Multipliers
          </button>
        </div>
      )}

      {/* ROUNDS */}
      {subTab === 'rounds' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px]">
              <tr>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Round</th>
                <th className="px-4 py-3">Landed</th>
                <th className="px-4 py-3">Top Slot</th>
                <th className="px-4 py-3 text-right">Applied Mult</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rounds.map((r) => (
                <tr key={r.roundId} className="hover:bg-slate-50">
                  <td className="px-4 py-2.5 text-slate-500 tabular-nums">{fmtTime(r.createdAt)}</td>
                  <td className="px-4 py-2.5 font-mono text-slate-800">
                    #{r.roundNumber} <span className="text-[10px] text-slate-400">{r.roundId}</span>
                  </td>
                  <td className="px-4 py-2.5 font-bold">{SPOT_META[r.landedSpot].label}</td>
                  <td className="px-4 py-2.5 text-slate-600">
                    {SPOT_META[r.topSlotSpot].label} {r.topSlotMultiplier}×
                    {r.topSlotMatched && (
                      <span className="ml-1.5 text-amber-600 font-bold">MATCH</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono font-bold text-[#18237D] tabular-nums">
                    {r.appliedMultiplier}×
                  </td>
                </tr>
              ))}
              {rounds.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-400">
                    No completed wheel rounds recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* LOGS */}
      {subTab === 'logs' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px]">
              <tr>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2.5 text-slate-500 tabular-nums whitespace-nowrap">
                    {fmtTime(l.createdAt)}
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-mono text-[10px] font-bold">
                      {l.action}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-slate-700 font-medium">{l.actorLabel}</td>
                  <td className="px-4 py-2.5 text-slate-600">{l.details}</td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-slate-400">
                    No system activity logs yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* User Detail & Credit Adjustment Drawer */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[88vh] flex flex-col bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-[#0F172A]">{selectedUser.displayName}</h3>
                <p className="text-[11px] text-slate-500">
                  {selectedUser.email} · Balance:{' '}
                  <strong className="text-[#18237D]">{fmt(selectedUser.demoBalance)}</strong> Demo
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                aria-label="Close user detail"
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                  <Coins className="w-4 h-4 text-[#ED6E0A]" />
                  <span>Manage Virtual Demo Credits</span>
                </div>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <input
                    type="number"
                    min={1}
                    value={creditDelta}
                    onChange={(e) => setCreditDelta(e.target.value)}
                    placeholder="Amount"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono tabular-nums"
                  />
                  <input
                    type="text"
                    value={creditReason}
                    onChange={(e) => setCreditReason(e.target.value)}
                    placeholder="Reason / note"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void handleAdjustCredits('credit')}
                    className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                  >
                    + Credit Demo
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleAdjustCredits('debit')}
                    className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                  >
                    - Debit Demo
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleToggleUserStatus(selectedUser)}
                    className="px-3.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    <span>
                      {selectedUser.status === 'active' ? 'Suspend User' : 'Activate User'}
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">
                  User Betting History ({selectedUserBets.length})
                </h4>
                {selectedUserBets.length === 0 ? (
                  <p className="text-xs text-slate-400">No bets recorded for this player yet.</p>
                ) : (
                  <div className="space-y-2">
                    {selectedUserBets.slice(0, 40).map((b) => (
                      <div
                        key={b.id}
                        className="rounded-lg border border-slate-200 p-2.5 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900">
                            R#{b.roundNumber} · {SPOT_META[b.landedSpot].label} ({b.appliedMultiplier}×)
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {summarizeBets(b.bets)}
                          </div>
                        </div>
                        <div className="text-right shrink-0 tabular-nums font-bold">
                          <span
                            className={
                              b.status === 'WIN'
                                ? 'text-emerald-600'
                                : b.status === 'LOSS'
                                ? 'text-rose-600'
                                : 'text-slate-400'
                            }
                          >
                            {b.status === 'WIN'
                              ? `+${fmt(b.totalReturn)}`
                              : b.status === 'LOSS'
                              ? `-${fmt(b.totalStaked)}`
                              : 'NO BET'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
