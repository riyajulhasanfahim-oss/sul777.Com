import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownCircle,
  ArrowLeftRight,
  ArrowUpCircle,
  Ban,
  Building2,
  Check,
  CheckCircle2,
  Coins,
  ExternalLink,
  Gamepad2,
  KeyRound,
  LayoutDashboard,
  Lock,
  Menu,
  MessageSquarePlus,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sliders,
  Sparkles,
  Trash2,
  Users,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import { CATEGORY_TABS, GAMES_CATALOG } from '../data/jaya9Data';
import {
  AgentApplication,
  CategoryId,
  CompanySharePurchase,
  GameItem,
  GameModeType,
  Language,
  MemberAccountRecord,
  PlatformControlConfig,
  WalletTransaction,
} from '../types/jaya9';
import { Jaya9Logo } from './JayaIcons';
import { BkashLogoSvg, NagadLogoSvg } from './MemberPaymentBadges';
import { RoyalSpinAdminSection } from './RoyalSpinAdminSection';
import { AdminBkashDepositsCard } from './AdminBkashDepositsCard';

type AdminSection =
  | 'overview'
  | 'royal_spin'
  | 'transactions'
  | 'shares'
  | 'agents'
  | 'users'
  | 'payments'
  | 'games'
  | 'settings';

interface AdminPanelViewProps {
  language: Language;
  onToggleLanguage: () => void;
  config: PlatformControlConfig;
  onUpdateConfig: (updater: (prev: PlatformControlConfig) => PlatformControlConfig) => void;
  onResetConfig: () => void;
  transactions: WalletTransaction[];
  onTransactionDecision: (txId: string, decision: 'approved' | 'rejected') => void;
  onDeleteTransaction: (txId: string) => void;
  onManualWalletAdjust: (
    username: string,
    mode: 'credit' | 'debit',
    amount: number,
    channel: WalletTransaction['channel'],
    note: string
  ) => void;
  shares: CompanySharePurchase[];
  onShareDecision: (shareId: string, decision: 'approved' | 'rejected') => void;
  onPayShareDividend: (shareId: string) => void;
  onDeleteShare: (shareId: string) => void;
  agents: AgentApplication[];
  onAgentDecision: (agentId: string, decision: 'approved' | 'rejected') => void;
  onCreditAgentCommission: (agentId: string, amount: number) => void;
  onDeleteAgent: (agentId: string) => void;
  members: MemberAccountRecord[];
  onToggleMemberStatus: (memberId: string) => void;
  onSendMemberMessage: (memberId: string, title: string, body: string) => void;
  onCreateMember: (username: string, phone: string, balance: number) => void;
  onExitAdmin: () => void;
}

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  language,
  onToggleLanguage,
  config,
  onUpdateConfig,
  onResetConfig,
  transactions,
  onTransactionDecision,
  onDeleteTransaction,
  onManualWalletAdjust,
  shares,
  onShareDecision,
  onPayShareDividend,
  onDeleteShare,
  agents,
  onAgentDecision,
  onCreditAgentCommission,
  onDeleteAgent,
  members,
  onToggleMemberStatus,
  onSendMemberMessage,
  onCreateMember,
  onExitAdmin,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [section, setSection] = useState<AdminSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Filters & search
  const [txFilter, setTxFilter] = useState<'all' | 'pending' | 'deposit' | 'withdraw'>('all');
  const [txSearch, setTxSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [gameSearch, setGameSearch] = useState('');
  const [gameCatFilter, setGameCatFilter] = useState<'all' | CategoryId>('all');

  // Forms & modals
  const [adjustModal, setAdjustModal] = useState<{
    open: boolean;
    username: string;
    mode: 'credit' | 'debit';
  }>({ open: false, username: '', mode: 'credit' });
  const [adjustAmount, setAdjustAmount] = useState('500');
  const [adjustChannel, setAdjustChannel] = useState<WalletTransaction['channel']>('bKash');
  const [adjustNote, setAdjustNote] = useState('');

  const [msgModal, setMsgModal] = useState<{ open: boolean; memberId: string; username: string }>({
    open: false,
    memberId: '',
    username: '',
  });
  const [msgTitle, setMsgTitle] = useState('');
  const [msgBody, setMsgBody] = useState('');

  const [newMemberOpen, setNewMemberOpen] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberPhone, setNewMemberPhone] = useState('017');
  const [newMemberBalance, setNewMemberBalance] = useState('500');

  // Custom game creator
  const [newGameOpen, setNewGameOpen] = useState(false);
  const [newGameTitle, setNewGameTitle] = useState('');
  const [newGameProvider, setNewGameProvider] = useState('JILI');
  const [newGameCat, setNewGameCat] = useState<CategoryId>('slot');
  const [newGameMode, setNewGameMode] = useState<GameModeType>('slot');

  // New voucher creator
  const [newVoucherCode, setNewVoucherCode] = useState('');
  const [newVoucherAmount, setNewVoucherAmount] = useState('150');

  // Local drafts for payment & settings forms
  const [pinDraft, setPinDraft] = useState(config.adminPin);
  const [paymentDraft, setPaymentDraft] = useState(config.paymentNumbers);
  const [nagadEnabledDraft, setNagadEnabledDraft] = useState(config.nagadEnabled);
  const [minDepDraft, setMinDepDraft] = useState(String(config.minDeposit));
  const [minWdrDraft, setMinWdrDraft] = useState(String(config.minWithdraw));
  const [nagadRateDraft, setNagadRateDraft] = useState(String(config.nagadBonusPercent));
  const [reloadRateDraft, setReloadRateDraft] = useState(String(config.reloadBonusPercent));
  const [sharePriceDraft, setSharePriceDraft] = useState(String(config.sharePricePerPercent));
  const [shareProfitDraft, setShareProfitDraft] = useState(
    String(config.shareMonthlyProfitPerPercent)
  );
  const [agentFeeDraft, setAgentFeeDraft] = useState(String(config.agentFee));
  const [marqueeBnDraft, setMarqueeBnDraft] = useState(config.marqueeTextBn);
  const [marqueeEnDraft, setMarqueeEnDraft] = useState(config.marqueeTextEn);

  const notify = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2600);
  };

  const allGames = useMemo(
    () => [...config.customGames, ...GAMES_CATALOG],
    [config.customGames]
  );

  const [fbPendingDepositCount, setFbPendingDepositCount] = useState(0);

  const pendingTxCount = useMemo(
    () => transactions.filter((t) => t.status === 'pending').length + fbPendingDepositCount,
    [transactions, fbPendingDepositCount]
  );

  const pendingShareCount = useMemo(
    () => shares.filter((s) => s.status === 'pending').length,
    [shares]
  );

  const pendingAgentCount = useMemo(
    () => agents.filter((a) => a.status === 'pending').length,
    [agents]
  );

  const stats = useMemo(() => {
    const totalMemberBalance = members.reduce((sum, m) => sum + (m.balance || 0), 0);
    const totalDeposits = transactions
      .filter((t) => t.type === 'deposit' && t.status !== 'rejected')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalWithdrawals = transactions
      .filter((t) => t.type === 'withdraw' && t.status !== 'rejected')
      .reduce((sum, t) => sum + t.amount, 0);
    const approvedShares = shares.filter((s) => s.status !== 'rejected');
    const soldSharePercent = approvedShares.reduce((sum, s) => sum + s.percent, 0);
    const shareCapital = approvedShares.reduce((sum, s) => sum + s.amount, 0);
    const monthlyProfitLiability = soldSharePercent * config.shareMonthlyProfitPerPercent;
    const activeGamesCount = allGames.filter(
      (g) => !config.disabledGameIds.includes(g.id)
    ).length;

    return {
      totalMemberBalance,
      totalDeposits,
      totalWithdrawals,
      soldSharePercent,
      shareCapital,
      monthlyProfitLiability,
      activeGamesCount,
    };
  }, [members, transactions, shares, config, allGames]);

  const filteredTransactions = useMemo(() => {
    const q = txSearch.trim().toLowerCase();
    return transactions.filter((t) => {
      const matchFilter =
        txFilter === 'all'
          ? true
          : txFilter === 'pending'
          ? t.status === 'pending'
          : t.type === txFilter;
      const matchQ =
        !q ||
        t.trxId.toLowerCase().includes(q) ||
        t.channel.toLowerCase().includes(q) ||
        (t.username || '').toLowerCase().includes(q);
      return matchFilter && matchQ;
    });
  }, [transactions, txFilter, txSearch]);

  const filteredMembers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return members.filter(
      (m) =>
        !q ||
        m.username.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        (m.referralCode || '').toLowerCase().includes(q)
    );
  }, [members, userSearch]);

  const filteredGames = useMemo(() => {
    const q = gameSearch.trim().toLowerCase();
    return allGames.filter((g) => {
      const matchCat = gameCatFilter === 'all' || g.categories.includes(gameCatFilter);
      const matchQ =
        !q ||
        g.title.toLowerCase().includes(q) ||
        g.provider.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [allGames, gameCatFilter, gameSearch]);

  const navItems: Array<{
    id: AdminSection;
    labelBn: string;
    labelEn: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    {
      id: 'overview',
      labelBn: 'ওভারভিউ',
      labelEn: 'Overview',
      icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'royal_spin',
      labelBn: 'রয়্যাল স্পিন (Firebase)',
      labelEn: 'Royal Spin (Firebase)',
      icon: <Sparkles className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'transactions',
      labelBn: 'ডিপোজিট ও উত্তোলন',
      labelEn: 'Transactions',
      icon: <ArrowLeftRight className="w-4 h-4 shrink-0" />,
      badge: pendingTxCount,
    },
    {
      id: 'shares',
      labelBn: 'কোম্পানি শেয়ার',
      labelEn: 'Company Shares',
      icon: <Building2 className="w-4 h-4 shrink-0" />,
      badge: pendingShareCount,
    },
    {
      id: 'agents',
      labelBn: 'এজেন্ট আবেদন',
      labelEn: 'Agent Requests',
      icon: <ShieldCheck className="w-4 h-4 shrink-0" />,
      badge: pendingAgentCount,
    },
    {
      id: 'users',
      labelBn: 'সদস্য ও ওয়ালেট',
      labelEn: 'Users & Wallets',
      icon: <Users className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'payments',
      labelBn: 'পেমেন্ট গেটওয়ে',
      labelEn: 'Payment Gateways',
      icon: <Wallet className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'games',
      labelBn: 'গেম ক্যাটালগ',
      labelEn: 'Games Catalog',
      icon: <Gamepad2 className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'settings',
      labelBn: 'প্রমোশন ও সেটিংস',
      labelEn: 'Promos & Settings',
      icon: <Sliders className="w-4 h-4 shrink-0" />,
    },
  ];

  const activeNavMeta = navItems.find((n) => n.id === section);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === config.adminPin) {
      setPinError('');
      setUnlocked(true);
    } else {
      setPinError(
        language === 'bn'
          ? 'ভুল এডমিন পাসকোড! সঠিক পিন দিন।'
          : 'Invalid admin passcode. Please try again.'
      );
    }
  };

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <Jaya9Logo className="h-8" />
            <button
              type="button"
              onClick={onExitAdmin}
              className="text-xs font-semibold text-slate-600 hover:text-[#0F172A] underline underline-offset-4"
            >
              {language === 'bn' ? 'সাইটে ফিরে যান' : 'Back to Site'}
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[#18237D] font-display font-bold text-lg">
              <ShieldCheck className="w-5 h-5 text-[#ED6E0A]" />
              <h1>{language === 'bn' ? 'Joya9 এডমিন কন্ট্রোল প্যানেল' : 'Joya9 Admin Console'}</h1>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              {language === 'bn'
                ? 'পেমেন্ট গেটওয়ে, ডিপোজিট/উত্তোলন, কোম্পানি শেয়ার, গেম ক্যাটালগ ও সদস্য অ্যাকাউন্ট নিয়ন্ত্রণ করতে পিন দিয়ে প্রবেশ করুন।'
                : 'Enter administrator passcode to manage payment gateways, deposits, withdrawals, company shares, games, and user wallets.'}
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {language === 'bn' ? 'এডমিন পাসকোড / PIN' : 'Admin Passcode / PIN'}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#18237D]"
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                <span>
                  {language === 'bn' ? 'ডিফল্ট পিন:' : 'Default PIN:'}{' '}
                  <code className="font-mono font-bold text-[#18237D]">{config.adminPin}</code>
                </span>
                <button
                  type="button"
                  onClick={() => setPinInput(config.adminPin)}
                  className="text-[#ED6E0A] font-semibold hover:underline"
                >
                  {language === 'bn' ? 'অটো ফিল করুন' : 'Fill PIN'}
                </button>
              </div>
            </div>

            {pinError && (
              <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{pinError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-[#18237D] hover:bg-[#10185a] text-white font-bold text-sm transition-colors"
            >
              {language === 'bn' ? 'এডমিন প্যানেল আনলক করুন' : 'Unlock Admin Console'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-[#0F172A] text-slate-200 flex-col border-r border-slate-800 sticky top-0 h-screen">
        <div className="h-14 px-5 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <Jaya9Logo className="h-7" />
            <span className="text-xs font-display font-semibold text-slate-400">Admin</span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`w-full px-3 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between gap-2 transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#ED6E0A] text-white font-semibold'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0 truncate">
                  {item.icon}
                  <span className="truncate">{language === 'bn' ? item.labelBn : item.labelEn}</span>
                </span>
                {item.badge && item.badge > 0 ? (
                  <span
                    className={`text-xs font-mono tabular-nums font-bold ${
                      active ? 'text-white' : 'text-amber-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800 space-y-1.5 shrink-0">
          <button
            type="button"
            onClick={onExitAdmin}
            className="w-full px-3 py-2 rounded-lg text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'লাইভ সাইট দেখুন' : 'View Live Site'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPinInput('');
              setUnlocked(false);
            }}
            className="w-full px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/70 flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'প্যানেল লক করুন' : 'Lock Console'}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-[#0F172A] text-slate-200 flex flex-col h-full">
            <div className="h-14 px-4 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Jaya9Logo className="h-7" />
                <span className="text-xs font-semibold text-slate-400">Admin</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {navItems.map((item) => {
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSection(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full px-3 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between gap-2 whitespace-nowrap ${
                      active
                        ? 'bg-[#ED6E0A] text-white font-semibold'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {item.icon}
                      <span>{language === 'bn' ? item.labelBn : item.labelEn}</span>
                    </span>
                    {item.badge && item.badge > 0 ? (
                      <span className="text-xs font-mono font-bold text-amber-300">
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-slate-800 space-y-1.5">
              <button
                type="button"
                onClick={onExitAdmin}
                className="w-full py-2 rounded-lg bg-slate-800 text-xs font-semibold text-white"
              >
                {language === 'bn' ? 'লাইভ সাইট দেখুন' : 'View Live Site'}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb on Left, Concise Actions on Right */}
        <header className="h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-8 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-400 font-medium hidden sm:inline">Joya9 Admin</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-display font-bold text-[#0F172A] truncate">
                {activeNavMeta
                  ? language === 'bn'
                    ? activeNavMeta.labelBn
                    : activeNavMeta.labelEn
                  : 'Overview'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleLanguage}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              {language === 'bn' ? 'EN' : 'বাংলা'}
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="px-3.5 py-1.5 rounded-lg bg-[#18237D] hover:bg-[#10185a] text-white text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'লাইভ সাইট' : 'Live Site'}</span>
            </button>
          </div>
        </header>

        {/* Feedback Toast */}
        {toastMsg && (
          <div className="fixed bottom-4 right-4 z-50 rounded-lg bg-[#0F172A] text-white px-4 py-2.5 text-xs font-semibold shadow-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">
          {/* SECTION 1: OVERVIEW */}
          {section === 'overview' && (
            <div className="space-y-6">
              {/* 4 KPI Summary Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-1">
                  <div className="text-xs font-medium text-slate-500">
                    {language === 'bn' ? 'মোট সদস্য ও ওয়ালেট ব্যালেন্স' : 'Members & Wallet Balance'}
                  </div>
                  <div className="font-display font-bold text-2xl text-[#0F172A] tabular-nums">
                    ৳{stats.totalMemberBalance.toLocaleString()}
                  </div>
                  <div className="text-xs text-slate-500 tabular-nums">
                    {members.length} {language === 'bn' ? 'জন নিবন্ধিত সদস্য' : 'registered members'}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-1">
                  <div className="text-xs font-medium text-slate-500">
                    {language === 'bn' ? 'মোট আমানত বনাম উত্তোলন' : 'Total Deposits vs Withdrawals'}
                  </div>
                  <div className="font-display font-bold text-2xl text-emerald-700 tabular-nums">
                    +৳{stats.totalDeposits.toLocaleString()}
                  </div>
                  <div className="text-xs text-slate-500 tabular-nums">
                    {language === 'bn' ? 'উত্তোলন:' : 'Withdrawn:'} ৳{stats.totalWithdrawals.toLocaleString()} ·{' '}
                    {pendingTxCount} {language === 'bn' ? 'অপেক্ষমান' : 'pending'}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-1">
                  <div className="text-xs font-medium text-slate-500">
                    {language === 'bn' ? 'বিক্রিত শেয়ার ও মাসিক প্রফিট' : 'Share Capital & Monthly Profit'}
                  </div>
                  <div className="font-display font-bold text-2xl text-[#18237D] tabular-nums">
                    {stats.soldSharePercent}% · ৳{stats.shareCapital.toLocaleString()}
                  </div>
                  <div className="text-xs text-emerald-700 font-medium tabular-nums">
                    {language === 'bn' ? 'মাসিক প্রফিট:' : 'Monthly Profit:'} ৳
                    {stats.monthlyProfitLiability.toLocaleString()}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-1">
                  <div className="text-xs font-medium text-slate-500">
                    {language === 'bn' ? 'সক্রিয় গেমস ও ভাউচার' : 'Active Games & Vouchers'}
                  </div>
                  <div className="font-display font-bold text-2xl text-[#ED6E0A] tabular-nums">
                    {stats.activeGamesCount} / {allGames.length}
                  </div>
                  <div className="text-xs text-slate-500 tabular-nums">
                    {config.vouchers.filter((v) => v.enabled).length}{' '}
                    {language === 'bn' ? 'টি সক্রিয় প্রোমো ভাউচার' : 'active vouchers'}
                  </div>
                </div>
              </div>

              {/* Pending Approvals Queue */}
              {(pendingTxCount > 0 || pendingShareCount > 0 || pendingAgentCount > 0) && (
                <section className="bg-white border border-amber-300 rounded-lg overflow-hidden">
                  <div className="px-4 py-3 bg-amber-50 border-b border-amber-200 flex items-center justify-between">
                    <h2 className="font-bold text-sm text-amber-950">
                      {language === 'bn'
                        ? `অনুমোদনের জন্য অপেক্ষমান (${pendingTxCount + pendingShareCount + pendingAgentCount})`
                        : `Pending Approvals (${pendingTxCount + pendingShareCount + pendingAgentCount})`}
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        setSection(
                          pendingAgentCount > 0
                            ? 'agents'
                            : pendingTxCount > 0
                            ? 'transactions'
                            : 'shares'
                        )
                      }
                      className="text-xs font-semibold text-[#18237D] hover:underline"
                    >
                      {language === 'bn' ? 'সব দেখুন' : 'View All'}
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {transactions
                      .filter((t) => t.status === 'pending')
                      .slice(0, 5)
                      .map((tx) => (
                        <div
                          key={tx.id}
                          className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-3">
                            {tx.channel === 'bKash' && <BkashLogoSvg className="w-7 h-7" />}
                            {tx.channel === 'Nagad' && <NagadLogoSvg className="w-7 h-7" />}
                            <div>
                              <div className="font-semibold text-[#0F172A]">
                                {tx.type === 'deposit'
                                  ? language === 'bn'
                                    ? 'আমানত অনুরোধ'
                                    : 'Deposit Request'
                                  : language === 'bn'
                                  ? 'উত্তোলন অনুরোধ'
                                  : 'Withdrawal Request'}{' '}
                                · {tx.username || 'Member'}
                              </div>
                              <div className="text-slate-500 font-mono tabular-nums">
                                {tx.channel} · {tx.trxId} · {tx.createdAt}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-display font-bold text-sm tabular-nums text-[#0F172A]">
                              ৳{tx.amount.toLocaleString()}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                onTransactionDecision(tx.id, 'approved');
                                notify(language === 'bn' ? 'লেনদেন অনুমোদিত হয়েছে!' : 'Transaction approved!');
                              }}
                              className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                            >
                              {language === 'bn' ? 'অনুমোদন' : 'Approve'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onTransactionDecision(tx.id, 'rejected');
                                notify(language === 'bn' ? 'লেনদেন বাতিল করা হয়েছে।' : 'Transaction rejected.');
                              }}
                              className="px-3 py-1.5 rounded bg-rose-600 hover:bg-rose-700 text-white font-semibold"
                            >
                              {language === 'bn' ? 'বাতিল' : 'Reject'}
                            </button>
                          </div>
                        </div>
                      ))}

                    {shares
                      .filter((s) => s.status === 'pending')
                      .slice(0, 5)
                      .map((sh) => (
                        <div
                          key={sh.id}
                          className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-3">
                            {sh.method === 'bKash' ? (
                              <BkashLogoSvg className="w-7 h-7" />
                            ) : (
                              <NagadLogoSvg className="w-7 h-7" />
                            )}
                            <div>
                              <div className="font-semibold text-[#0F172A]">
                                {language === 'bn' ? 'কোম্পানি শেয়ার ক্রয়' : 'Share Purchase'} ·{' '}
                                {sh.holderName} ({sh.percent}%)
                              </div>
                              <div className="text-slate-500 font-mono tabular-nums">
                                {sh.method} · {sh.trxId} · {sh.senderPhone}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-display font-bold text-sm tabular-nums text-[#18237D]">
                              ৳{sh.amount.toLocaleString()}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                onShareDecision(sh.id, 'approved');
                                notify(language === 'bn' ? 'শেয়ার অনুমোদিত হয়েছে!' : 'Share approved!');
                              }}
                              className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                            >
                              {language === 'bn' ? 'অনুমোদন' : 'Approve'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onShareDecision(sh.id, 'rejected');
                                notify(language === 'bn' ? 'শেয়ার বাতিল করা হয়েছে।' : 'Share rejected.');
                              }}
                              className="px-3 py-1.5 rounded bg-rose-600 hover:bg-rose-700 text-white font-semibold"
                            >
                              {language === 'bn' ? 'বাতিল' : 'Reject'}
                            </button>
                          </div>
                        </div>
                      ))}

                    {agents
                      .filter((a) => a.status === 'pending')
                      .slice(0, 5)
                      .map((ag) => (
                        <div
                          key={ag.id}
                          className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-3">
                            {ag.method === 'bKash' ? (
                              <BkashLogoSvg className="w-7 h-7" />
                            ) : (
                              <NagadLogoSvg className="w-7 h-7" />
                            )}
                            <div>
                              <div className="font-semibold text-[#0F172A]">
                                {language === 'bn' ? 'নতুন এজেন্ট আবেদন' : 'Agent Request'} ·{' '}
                                {ag.applicantName} ({ag.agentCode})
                              </div>
                              <div className="text-slate-500 font-mono tabular-nums">
                                {ag.method} · {ag.trxId} · {ag.phone}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-display font-bold text-sm tabular-nums text-[#ED6E0A]">
                              ৳{ag.feeAmount.toLocaleString()}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                onAgentDecision(ag.id, 'approved');
                                notify(
                                  language === 'bn'
                                    ? `${ag.applicantName}-এর এজেন্ট ড্যাশবোর্ড অনুমোদিত হয়েছে!`
                                    : `Approved Agent Dashboard for ${ag.applicantName}!`
                                );
                              }}
                              className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                            >
                              {language === 'bn' ? 'অনুমোদন' : 'Approve'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onAgentDecision(ag.id, 'rejected');
                                notify(language === 'bn' ? 'এজেন্ট আবেদন বাতিল হয়েছে।' : 'Agent rejected.');
                              }}
                              className="px-3 py-1.5 rounded bg-rose-600 hover:bg-rose-700 text-white font-semibold"
                            >
                              {language === 'bn' ? 'বাতিল' : 'Reject'}
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </section>
              )}

              {/* Quick Controls & Recent Transactions */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Transactions Table */}
                <section className="lg:col-span-2 bg-white border border-slate-200 rounded-lg overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                    <h2 className="font-bold text-sm text-[#0F172A]">
                      {language === 'bn' ? 'সাম্প্রতিক লেনদেন' : 'Recent Transactions'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setSection('transactions')}
                      className="text-xs font-semibold text-[#18237D] hover:underline"
                    >
                      {language === 'bn' ? 'সবগুলো দেখুন' : 'Manage All'}
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                        <tr>
                          <th className="px-4 py-2.5 font-semibold">
                            {language === 'bn' ? 'মাধ্যম ও ট্রানজেকশন' : 'Channel / TrxID'}
                          </th>
                          <th className="px-4 py-2.5 font-semibold">
                            {language === 'bn' ? 'ধরণ' : 'Type'}
                          </th>
                          <th className="px-4 py-2.5 font-semibold text-right">
                            {language === 'bn' ? 'পরিমাণ' : 'Amount'}
                          </th>
                          <th className="px-4 py-2.5 font-semibold text-right">
                            {language === 'bn' ? 'স্ট্যাটাস' : 'Status'}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {transactions.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                              {language === 'bn'
                                ? 'এখনো কোনো লেনদেন হয়নি। সদস্য ডিপোজিট বা উত্তোলন করলে এখানে দেখা যাবে।'
                                : 'No transactions recorded yet.'}
                            </td>
                          </tr>
                        ) : (
                          transactions.slice(0, 7).map((tx) => (
                            <tr key={tx.id} className="hover:bg-slate-50/70">
                              <td className="px-4 py-2.5">
                                <div className="flex items-center gap-2">
                                  {tx.channel === 'bKash' && <BkashLogoSvg className="w-5 h-5" />}
                                  {tx.channel === 'Nagad' && <NagadLogoSvg className="w-5 h-5" />}
                                  <div>
                                    <div className="font-semibold text-[#0F172A]">{tx.channel}</div>
                                    <div className="text-[11px] font-mono text-slate-500">
                                      {tx.trxId} · {tx.createdAt}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-2.5 capitalize text-slate-700">{tx.type}</td>
                              <td className="px-4 py-2.5 text-right font-mono font-bold tabular-nums">
                                ৳{tx.amount.toLocaleString()}
                              </td>
                              <td className="px-4 py-2.5 text-right">
                                {tx.status === 'pending' ? (
                                  <span className="text-amber-600 font-semibold">
                                    {language === 'bn' ? 'অপেক্ষমান' : 'Pending'}
                                  </span>
                                ) : tx.status === 'rejected' ? (
                                  <span className="text-rose-600 font-semibold">
                                    {language === 'bn' ? 'বাতিল' : 'Rejected'}
                                  </span>
                                ) : (
                                  <span className="text-emerald-700 font-semibold">
                                    {language === 'bn' ? 'অনুমোদিত' : 'Approved'}
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* Live Gateway & Limits Snapshot */}
                <section className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <h2 className="font-bold text-sm text-[#0F172A]">
                      {language === 'bn' ? 'অফিসিয়াল পেমেন্ট নম্বর' : 'Official Gateway Numbers'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setSection('payments')}
                      className="text-xs font-semibold text-[#ED6E0A] hover:underline"
                    >
                      {language === 'bn' ? 'পরিবর্তন' : 'Edit'}
                    </button>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 font-semibold text-slate-700">
                        <BkashLogoSvg className="w-6 h-6" />
                        <span>bKash</span>
                      </span>
                      <span className="font-mono font-bold tabular-nums text-[#0F172A]">
                        {config.paymentNumbers.bKash}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 font-semibold text-slate-700">
                        <NagadLogoSvg className={`w-6 h-6 ${!config.nagadEnabled ? 'grayscale opacity-60' : ''}`} />
                        <span>Nagad</span>
                      </span>
                      <span
                        className={`font-mono font-bold tabular-nums ${
                          config.nagadEnabled ? 'text-[#0F172A]' : 'text-rose-600 text-xs'
                        }`}
                      >
                        {config.nagadEnabled && config.paymentNumbers.Nagad
                          ? config.paymentNumbers.Nagad
                          : language === 'bn'
                          ? 'আপাতত বন্ধ'
                          : 'Closed'}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-slate-100 space-y-1.5 text-slate-600">
                      <div className="flex justify-between">
                        <span>{language === 'bn' ? 'সর্বনিম্ন ডিপোজিট:' : 'Min Deposit:'}</span>
                        <strong className="font-mono tabular-nums text-[#0F172A]">
                          ৳{config.minDeposit}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span>{language === 'bn' ? 'সর্বনিম্ন উত্তোলন:' : 'Min Withdraw:'}</span>
                        <strong className="font-mono tabular-nums text-[#0F172A]">
                          ৳{config.minWithdraw}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span>{language === 'bn' ? '১% শেয়ার দাম:' : '1% Share Price:'}</span>
                        <strong className="font-mono tabular-nums text-[#0F172A]">
                          ৳{config.sharePricePerPercent.toLocaleString()}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span>{language === 'bn' ? '১% মাসিক প্রফিট:' : '1% Monthly Profit:'}</span>
                        <strong className="font-mono tabular-nums text-emerald-700">
                          ৳{config.shareMonthlyProfitPerPercent.toLocaleString()}
                        </strong>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* SECTION 2: TRANSACTIONS */}
          {section === 'transactions' && (
            <div className="space-y-4">
              <AdminBkashDepositsCard
                language={language}
                onNotify={notify}
                onPendingCountChange={setFbPendingDepositCount}
              />

              <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {(
                    [
                      { id: 'all', bn: 'সব', en: 'All' },
                      { id: 'pending', bn: `অপেক্ষমান (${pendingTxCount})`, en: `Pending (${pendingTxCount})` },
                      { id: 'deposit', bn: 'আমানত', en: 'Deposits' },
                      { id: 'withdraw', bn: 'উত্তোলন', en: 'Withdrawals' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setTxFilter(tab.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        txFilter === tab.id
                          ? 'bg-white text-[#0F172A] shadow-xs'
                          : 'text-slate-600 hover:text-[#0F172A]'
                      }`}
                    >
                      {language === 'bn' ? tab.bn : tab.en}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={txSearch}
                      onChange={(e) => setTxSearch(e.target.value)}
                      placeholder={language === 'bn' ? 'TrxID বা মাধ্যম খুঁজুন...' : 'Search TrxID / Channel...'}
                      className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs w-48 focus:outline-none focus:border-[#18237D]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setAdjustModal({
                        open: true,
                        username: members[0]?.username || '',
                        mode: 'credit',
                      })
                    }
                    className="px-3 py-1.5 rounded-lg bg-[#ED6E0A] hover:bg-[#d96207] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'ম্যানুয়াল ব্যালেন্স যোগ/বিয়োগ' : 'Manual Wallet Entry'}</span>
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="px-4 py-3 font-semibold">{language === 'bn' ? 'সদস্য ও সময়' : 'Member & Time'}</th>
                        <th className="px-4 py-3 font-semibold">{language === 'bn' ? 'মাধ্যম' : 'Method'}</th>
                        <th className="px-4 py-3 font-semibold">TrxID / Account</th>
                        <th className="px-4 py-3 font-semibold text-right">{language === 'bn' ? 'পরিমাণ ও বোনাস' : 'Amount'}</th>
                        <th className="px-4 py-3 font-semibold">{language === 'bn' ? 'স্ট্যাটাস' : 'Status'}</th>
                        <th className="px-4 py-3 font-semibold text-right">{language === 'bn' ? 'অ্যাকশন' : 'Actions'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredTransactions.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                            {language === 'bn'
                              ? 'এই ফিল্টারে কোনো লেনদেন পাওয়া যায়নি।'
                              : 'No transactions match your current filter.'}
                          </td>
                        </tr>
                      ) : (
                        filteredTransactions.map((tx) => (
                          <tr key={tx.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3">
                              <div className="font-semibold text-[#0F172A]">
                                {tx.username || 'Member'}
                              </div>
                              <div className="text-[11px] text-slate-500 font-mono">
                                {tx.createdAt} · {tx.type.toUpperCase()}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                {tx.channel === 'bKash' && <BkashLogoSvg className="w-6 h-6" />}
                                {tx.channel === 'Nagad' && <NagadLogoSvg className="w-6 h-6" />}
                                <span className="font-semibold">{tx.channel}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 font-mono text-slate-700 tabular-nums">
                              {tx.trxId}
                            </td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums">
                              <div
                                className={`font-bold ${
                                  tx.type === 'withdraw' ? 'text-rose-600' : 'text-emerald-700'
                                }`}
                              >
                                {tx.type === 'withdraw' ? '-' : '+'}৳{tx.amount.toLocaleString()}
                              </div>
                              {tx.bonus > 0 && (
                                <div className="text-[11px] text-[#ED6E0A]">
                                  +৳{tx.bonus.toLocaleString()} bonus
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              {tx.status === 'pending' ? (
                                <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                                  <AlertTriangle className="w-3.5 h-3.5" />
                                  <span>{language === 'bn' ? 'অপেক্ষমান' : 'Pending'}</span>
                                </span>
                              ) : tx.status === 'rejected' ? (
                                <span className="inline-flex items-center gap-1 text-rose-600 font-semibold">
                                  <XCircle className="w-3.5 h-3.5" />
                                  <span>{language === 'bn' ? 'বাতিল' : 'Rejected'}</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>{language === 'bn' ? 'অনুমোদিত' : 'Approved'}</span>
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                {tx.status !== 'approved' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onTransactionDecision(tx.id, 'approved');
                                      notify(language === 'bn' ? 'লেনদেন অনুমোদিত!' : 'Approved!');
                                    }}
                                    className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                                  >
                                    {language === 'bn' ? 'অনুমোদন' : 'Approve'}
                                  </button>
                                )}
                                {tx.status !== 'rejected' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onTransactionDecision(tx.id, 'rejected');
                                      notify(language === 'bn' ? 'লেনদেন বাতিল করা হয়েছে।' : 'Rejected.');
                                    }}
                                    className="px-2.5 py-1 rounded bg-slate-200 hover:bg-rose-600 hover:text-white text-slate-700 font-semibold transition-colors"
                                  >
                                    {language === 'bn' ? 'বাতিল' : 'Reject'}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteTransaction(tx.id);
                                    notify(language === 'bn' ? 'রেকর্ড মুছে ফেলা হয়েছে।' : 'Deleted.');
                                  }}
                                  aria-label="Delete transaction"
                                  className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 3: COMPANY SHARES */}
          {section === 'shares' && (
            <div className="space-y-6">
              {/* Pricing & Monthly Profit Controls */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const price = Math.max(100, Number(sharePriceDraft) || 10000);
                  const profit = Math.max(0, Number(shareProfitDraft) || 5000);
                  onUpdateConfig((prev) => ({
                    ...prev,
                    sharePricePerPercent: price,
                    shareMonthlyProfitPerPercent: profit,
                  }));
                  notify(
                    language === 'bn'
                      ? 'শেয়ারের মূল্য ও মাসিক প্রফিট হার আপডেট হয়েছে!'
                      : 'Share pricing & monthly profit updated!'
                  );
                }}
                className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="font-bold text-sm text-[#0F172A]">
                      {language === 'bn'
                        ? 'কোম্পানি শেয়ার ও মাসিক প্রফিট সেটিংস'
                        : 'Share Pricing & Monthly Profit Settings'}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {language === 'bn'
                        ? 'এখান থেকে ১% শেয়ারের দাম এবং প্রতি মাসে ১% শেয়ারে প্রদেয় প্রফিট পরিবর্তন করতে পারবেন।'
                        : 'Configure price per 1% share and monthly profit earned per 1% share.'}
                    </p>
                  </div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.autoApproveShares}
                      onChange={(e) =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          autoApproveShares: e.target.checked,
                        }))
                      }
                      className="rounded border-slate-300 accent-[#ED6E0A]"
                    />
                    <span>
                      {language === 'bn' ? 'শেয়ার ক্রয় অটো-অনুমোদন' : 'Auto-Approve Share Purchases'}
                    </span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {language === 'bn' ? '১% শেয়ার মূল্য (৳)' : 'Price per 1% Share (৳)'}
                    </label>
                    <input
                      type="number"
                      min={100}
                      value={sharePriceDraft}
                      onChange={(e) => setSharePriceDraft(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono font-bold tabular-nums focus:outline-none focus:border-[#18237D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {language === 'bn' ? '১% শেয়ারে মাসিক প্রফিট (৳)' : 'Monthly Profit per 1% (৳)'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={shareProfitDraft}
                      onChange={(e) => setShareProfitDraft(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono font-bold tabular-nums focus:outline-none focus:border-[#18237D]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="py-2.5 px-4 rounded-lg bg-[#18237D] hover:bg-[#10185a] text-white text-xs font-bold whitespace-nowrap"
                  >
                    {language === 'bn' ? 'শেয়ার সেটিংস সংরক্ষণ করুন' : 'Save Share Rules'}
                  </button>
                </div>
              </form>

              {/* Share Certificates Ledger */}
              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                  <h2 className="font-bold text-sm text-[#0F172A]">
                    {language === 'bn'
                      ? `শেয়ার হোল্ডার তালিকা (${shares.length})`
                      : `Shareholder Certificates (${shares.length})`}
                  </h2>
                  <span className="text-xs text-slate-500 font-mono tabular-nums">
                    {stats.soldSharePercent}% / 100% {language === 'bn' ? 'বিক্রিত' : 'sold'}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="px-4 py-3 font-semibold">{language === 'bn' ? 'সার্টিফিকেট ও হোল্ডার' : 'Holder & Cert'}</th>
                        <th className="px-4 py-3 font-semibold">{language === 'bn' ? 'যোগাযোগ (নম্বর/ইমেইল)' : 'Contact'}</th>
                        <th className="px-4 py-3 font-semibold">{language === 'bn' ? 'পেমেন্ট ও TrxID' : 'Payment'}</th>
                        <th className="px-4 py-3 font-semibold text-right">{language === 'bn' ? 'শেয়ার / প্রফিট' : 'Equity / Profit'}</th>
                        <th className="px-4 py-3 font-semibold">{language === 'bn' ? 'স্ট্যাটাস' : 'Status'}</th>
                        <th className="px-4 py-3 font-semibold text-right">{language === 'bn' ? 'অ্যাকশন' : 'Actions'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {shares.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                            {language === 'bn'
                              ? 'এখনো কোনো শেয়ার হোল্ডার শেয়ার কেনেননি। কোম্পানি শেয়ার পেজ থেকে কিনলে এখানে দেখা যাবে।'
                              : 'No share purchases recorded yet.'}
                          </td>
                        </tr>
                      ) : (
                        shares.map((sh) => {
                          const monthlyProfit = sh.percent * config.shareMonthlyProfitPerPercent;
                          return (
                            <tr key={sh.id} className="hover:bg-slate-50/70">
                              <td className="px-4 py-3">
                                <div className="font-bold text-[#0F172A]">{sh.holderName}</div>
                                <div className="text-[11px] font-mono text-slate-500">
                                  {sh.certificateNo} · {sh.createdAt}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <div className="font-mono tabular-nums text-[#0F172A]">
                                  {sh.senderPhone}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  {sh.holderEmail || '—'}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                  {sh.method === 'bKash' ? (
                                    <BkashLogoSvg className="w-5 h-5" />
                                  ) : (
                                    <NagadLogoSvg className="w-5 h-5" />
                                  )}
                                  <div>
                                    <div className="font-semibold">{sh.method}</div>
                                    <div className="text-[11px] font-mono text-slate-500">
                                      {sh.trxId}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-right font-mono tabular-nums">
                                <div className="font-bold text-[#18237D]">
                                  {sh.percent}% · ৳{sh.amount.toLocaleString()}
                                </div>
                                <div className="text-[11px] text-emerald-700 font-semibold">
                                  ৳{monthlyProfit.toLocaleString()}/mo · Paid: ৳
                                  {(sh.dividendPaid || 0).toLocaleString()}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                {sh.status === 'pending' ? (
                                  <span className="text-amber-600 font-semibold">
                                    {language === 'bn' ? 'অপেক্ষমান' : 'Pending'}
                                  </span>
                                ) : sh.status === 'rejected' ? (
                                  <span className="text-rose-600 font-semibold">
                                    {language === 'bn' ? 'বাতিল' : 'Rejected'}
                                  </span>
                                ) : (
                                  <span className="text-emerald-700 font-semibold">
                                    {language === 'bn' ? 'সক্রিয়' : 'Verified'}
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  {sh.status !== 'approved' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onShareDecision(sh.id, 'approved');
                                        notify(language === 'bn' ? 'শেয়ার অনুমোদিত ও ড্যাশবোর্ড আনলক হয়েছে!' : 'Share approved!');
                                      }}
                                      className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                                    >
                                      {language === 'bn' ? 'অনুমোদন' : 'Approve'}
                                    </button>
                                  )}
                                  {sh.status === 'pending' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onShareDecision(sh.id, 'rejected');
                                        notify(language === 'bn' ? 'শেয়ার আবেদন বাতিল করা হয়েছে।' : 'Share rejected.');
                                      }}
                                      className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white font-semibold"
                                    >
                                      {language === 'bn' ? 'বাতিল' : 'Reject'}
                                    </button>
                                  )}
                                  {sh.status === 'approved' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onPayShareDividend(sh.id);
                                        notify(
                                          language === 'bn'
                                            ? `${sh.holderName}-কে মাসিক প্রফিট ৳${monthlyProfit.toLocaleString()} পাঠানো হয়েছে!`
                                            : `Paid ৳${monthlyProfit.toLocaleString()} dividend!`
                                        );
                                      }}
                                      className="px-2 py-1 rounded bg-[#ED6E0A] hover:bg-[#d96207] text-white font-semibold flex items-center gap-1"
                                    >
                                      <Coins className="w-3 h-3" />
                                      <span>{language === 'bn' ? 'প্রফিট দিন' : 'Pay Profit'}</span>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onDeleteShare(sh.id);
                                      notify(language === 'bn' ? 'শেয়ার রেকর্ড মুছে ফেলা হয়েছে।' : 'Share removed.');
                                    }}
                                    aria-label="Delete share"
                                    className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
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

          {/* SECTION 3B: AGENTS & ৳1,000 APPROVALS */}
          {section === 'agents' && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const fee = Math.max(100, Number(agentFeeDraft) || 1000);
                  onUpdateConfig((prev) => ({ ...prev, agentFee: fee }));
                  notify(
                    language === 'bn'
                      ? `এজেন্ট আবেদন ফি ৳${fee.toLocaleString()} নির্ধারণ হয়েছে!`
                      : `Agent activation fee updated to ৳${fee.toLocaleString()}!`
                  );
                }}
                className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 flex flex-wrap items-end justify-between gap-4"
              >
                <div className="space-y-1">
                  <h2 className="font-bold text-sm text-[#0F172A]">
                    {language === 'bn'
                      ? 'এজেন্ট অ্যাক্টিভেশন ফি (ডিফল্ট ৳১,০০০)'
                      : 'Agent Activation Fee (Default ৳1,000)'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {language === 'bn'
                      ? 'এজেন্ট ফি পরিশোধ করে আবেদন করার পর এখান থেকে অনুমোদন দিলে ব্যবহারকারী এজেন্ট ড্যাশবোর্ড দেখতে পাবে।'
                      : 'Applicants pay this fee and unlock the Agent Dashboard only after your approval.'}
                  </p>
                </div>
                <div className="flex items-end gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {language === 'bn' ? 'এজেন্ট ফি (৳)' : 'Agent Fee (৳)'}
                    </label>
                    <input
                      type="number"
                      min={100}
                      value={agentFeeDraft}
                      onChange={(e) => setAgentFeeDraft(e.target.value)}
                      className="w-32 px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono font-bold tabular-nums"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#18237D] hover:bg-[#10185a] text-white text-xs font-bold"
                  >
                    {language === 'bn' ? 'ফি সেভ করুন' : 'Save Fee'}
                  </button>
                </div>
              </form>

              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                  <h2 className="font-bold text-sm text-[#0F172A]">
                    {language === 'bn'
                      ? `এজেন্ট আবেদন ও সক্রিয় এজেন্ট (${agents.length})`
                      : `Agent Applications & Accounts (${agents.length})`}
                  </h2>
                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    {agents.filter((a) => a.status === 'approved').length}{' '}
                    {language === 'bn' ? 'সক্রিয়' : 'active'} · {pendingAgentCount}{' '}
                    {language === 'bn' ? 'অপেক্ষমান' : 'pending'}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="px-4 py-3 font-semibold">{language === 'bn' ? 'এজেন্ট ও কোড' : 'Agent & Code'}</th>
                        <th className="px-4 py-3 font-semibold">{language === 'bn' ? 'যোগাযোগ' : 'Contact'}</th>
                        <th className="px-4 py-3 font-semibold">{language === 'bn' ? 'পেমেন্ট ও TrxID' : 'Fee Payment'}</th>
                        <th className="px-4 py-3 font-semibold text-right">{language === 'bn' ? 'কমিশন ও প্লেয়ার' : 'Commission & Team'}</th>
                        <th className="px-4 py-3 font-semibold">{language === 'bn' ? 'স্ট্যাটাস' : 'Status'}</th>
                        <th className="px-4 py-3 font-semibold text-right">{language === 'bn' ? 'অনুমোদন / অ্যাকশন' : 'Actions'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {agents.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                            {language === 'bn'
                              ? 'এখনো কোনো এজেন্ট আবেদন জমা হয়নি। এজেন্ট ড্যাশবোর্ড পেজ থেকে ৳১,০০০ ফি দিয়ে আবেদন করলে এখানে দেখা যাবে।'
                              : 'No agent applications yet.'}
                          </td>
                        </tr>
                      ) : (
                        agents.map((ag) => (
                          <tr key={ag.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3">
                              <div className="font-bold text-[#0F172A]">{ag.applicantName}</div>
                              <div className="text-[11px] font-mono text-[#18237D]">
                                {ag.agentCode} · {ag.createdAt}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-mono tabular-nums text-[#0F172A]">{ag.phone}</div>
                              <div className="text-[11px] text-slate-500">{ag.email}</div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                {ag.method === 'bKash' ? (
                                  <BkashLogoSvg className="w-5 h-5" />
                                ) : (
                                  <NagadLogoSvg className="w-5 h-5" />
                                )}
                                <div>
                                  <div className="font-mono font-bold tabular-nums">
                                    ৳{ag.feeAmount.toLocaleString()} ({ag.method})
                                  </div>
                                  <div className="text-[11px] font-mono text-slate-500">{ag.trxId}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums">
                              <div className="font-bold text-emerald-700">
                                ৳{ag.commissionBalance.toLocaleString()}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {ag.invitedCount} {language === 'bn' ? 'প্লেয়ার' : 'players'}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              {ag.status === 'pending' ? (
                                <span className="text-amber-600 font-semibold">
                                  {language === 'bn' ? 'অপেক্ষমান' : 'Pending'}
                                </span>
                              ) : ag.status === 'rejected' ? (
                                <span className="text-rose-600 font-semibold">
                                  {language === 'bn' ? 'বাতিল' : 'Rejected'}
                                </span>
                              ) : (
                                <span className="text-emerald-700 font-semibold">
                                  {language === 'bn' ? 'অনুমোদিত' : 'Approved'}
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-1.5 flex-wrap justify-end">
                                {ag.status !== 'approved' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onAgentDecision(ag.id, 'approved');
                                      notify(
                                        language === 'bn'
                                          ? `${ag.applicantName}-এর এজেন্ট ড্যাশবোর্ড চালু করা হয়েছে!`
                                          : `Agent Dashboard unlocked for ${ag.applicantName}!`
                                      );
                                    }}
                                    className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                                  >
                                    {language === 'bn' ? 'এপ্রুভ করুন' : 'Approve'}
                                  </button>
                                )}
                                {ag.status === 'approved' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onCreditAgentCommission(ag.id, 500);
                                      notify(
                                        language === 'bn'
                                          ? `${ag.applicantName}-কে ৳৫০০ এজেন্ট বোনাস দেওয়া হয়েছে!`
                                          : `Credited ৳500 bonus to ${ag.applicantName}!`
                                      );
                                    }}
                                    className="px-2.5 py-1 rounded bg-[#ED6E0A] hover:bg-[#d96207] text-white font-semibold"
                                  >
                                    {language === 'bn' ? '+৳৫০০ বোনাস' : '+৳500 Bonus'}
                                  </button>
                                )}
                                {ag.status !== 'rejected' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onAgentDecision(ag.id, 'rejected');
                                      notify(language === 'bn' ? 'এজেন্ট স্থগিত/বাতিল করা হয়েছে।' : 'Agent rejected.');
                                    }}
                                    className="px-2.5 py-1 rounded bg-slate-200 hover:bg-rose-600 hover:text-white text-slate-700 font-semibold transition-colors"
                                  >
                                    {language === 'bn' ? 'বাতিল' : 'Reject'}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteAgent(ag.id);
                                    notify(language === 'bn' ? 'এজেন্ট রেকর্ড মুছে ফেলা হয়েছে।' : 'Removed.');
                                  }}
                                  aria-label="Delete agent"
                                  className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 4: USERS & WALLETS */}
          {section === 'users' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder={language === 'bn' ? 'নাম বা নম্বর খুঁজুন...' : 'Search username or phone...'}
                    className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs w-56 focus:outline-none focus:border-[#18237D]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setNewMemberOpen(true)}
                  className="px-3.5 py-2 rounded-lg bg-[#18237D] hover:bg-[#10185a] text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'নতুন সদস্য তৈরি করুন' : 'Create Member'}</span>
                </button>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="px-4 py-3 font-semibold">{language === 'bn' ? 'সদস্য' : 'Member'}</th>
                        <th className="px-4 py-3 font-semibold">{language === 'bn' ? 'মোবাইল ও কোড' : 'Phone & Code'}</th>
                        <th className="px-4 py-3 font-semibold text-right">{language === 'bn' ? 'ওয়ালেট ব্যালেন্স' : 'Wallet Balance'}</th>
                        <th className="px-4 py-3 font-semibold">{language === 'bn' ? 'স্ট্যাটাস' : 'Status'}</th>
                        <th className="px-4 py-3 font-semibold text-right">{language === 'bn' ? 'নিয়ন্ত্রণ' : 'Controls'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredMembers.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                            {language === 'bn'
                              ? 'কোনো সদস্য পাওয়া যায়নি। নতুন সদস্য তৈরি করুন অথবা গ্রাহক নিবন্ধনের পর এখানে দেখা যাবে।'
                              : 'No members found yet.'}
                          </td>
                        </tr>
                      ) : (
                        filteredMembers.map((m) => (
                          <tr key={m.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3">
                              <div className="font-bold text-[#0F172A]">{m.username}</div>
                              <div className="text-[11px] text-slate-500">
                                {language === 'bn' ? 'যোগ:' : 'Joined:'} {m.joinedAt}
                              </div>
                            </td>
                            <td className="px-4 py-3 font-mono tabular-nums">
                              <div className="text-[#0F172A]">{m.phone}</div>
                              <div className="text-[11px] text-slate-500">
                                {m.referralCode || 'J9VIP'}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums">
                              <div className="font-bold text-sm text-[#18237D]">
                                ৳{m.balance.toLocaleString()}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                Bonus: ৳{(m.bonusClaimed || 0).toLocaleString()}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              {m.status === 'suspended' ? (
                                <span className="inline-flex items-center gap-1 text-rose-600 font-semibold">
                                  <Ban className="w-3.5 h-3.5" />
                                  <span>{language === 'bn' ? 'স্থগিত' : 'Suspended'}</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>{language === 'bn' ? 'সক্রিয়' : 'Active'}</span>
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-1.5 flex-wrap justify-end">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setAdjustModal({ open: true, username: m.username, mode: 'credit' })
                                  }
                                  className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold flex items-center gap-1"
                                >
                                  <ArrowDownCircle className="w-3 h-3" />
                                  <span>{language === 'bn' ? '+ টাকা' : '+ Credit'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setAdjustModal({ open: true, username: m.username, mode: 'debit' })
                                  }
                                  className="px-2.5 py-1 rounded bg-slate-200 text-slate-700 font-semibold flex items-center gap-1"
                                >
                                  <ArrowUpCircle className="w-3 h-3" />
                                  <span>{language === 'bn' ? '- কাটুন' : '- Debit'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setMsgModal({ open: true, memberId: m.id, username: m.username })
                                  }
                                  className="px-2.5 py-1 rounded bg-[#18237D] text-white font-semibold flex items-center gap-1"
                                >
                                  <MessageSquarePlus className="w-3 h-3" />
                                  <span>{language === 'bn' ? 'বার্তা' : 'Inbox'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onToggleMemberStatus(m.id);
                                    notify(
                                      m.status === 'active'
                                        ? language === 'bn'
                                          ? 'অ্যাকাউন্ট স্থগিত করা হয়েছে।'
                                          : 'Account suspended.'
                                        : language === 'bn'
                                        ? 'অ্যাকাউন্ট সক্রিয় করা হয়েছে!'
                                        : 'Account activated!'
                                    );
                                  }}
                                  className={`px-2.5 py-1 rounded font-semibold ${
                                    m.status === 'active'
                                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  }`}
                                >
                                  {m.status === 'active'
                                    ? language === 'bn'
                                      ? 'ব্লক'
                                      : 'Suspend'
                                    : language === 'bn'
                                    ? 'সক্রিয় করুন'
                                    : 'Activate'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 5: PAYMENT GATEWAYS */}
          {section === 'payments' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onUpdateConfig((prev) => ({
                  ...prev,
                  paymentNumbers: { ...paymentDraft },
                  nagadEnabled: nagadEnabledDraft,
                  minDeposit: Math.max(10, Number(minDepDraft) || 100),
                  minWithdraw: Math.max(10, Number(minWdrDraft) || 100),
                  nagadBonusPercent: Math.max(0, Number(nagadRateDraft) || 0),
                  reloadBonusPercent: Math.max(0, Number(reloadRateDraft) || 0),
                }));
                notify(
                  language === 'bn'
                    ? 'সব পেমেন্ট গেটওয়ে নম্বর ও লিমিট সেভ হয়েছে!'
                    : 'Payment gateways & limits saved!'
                );
              }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <BkashLogoSvg className="w-10 h-10" />
                    <div>
                      <h3 className="font-bold text-sm text-[#0F172A]">bKash Official Number</h3>
                      <p className="text-xs text-slate-500">
                        {language === 'bn'
                          ? 'আমানত, ওয়ালেট ও কোম্পানি শেয়ার পেমেন্টে ব্যবহৃত হবে'
                          : 'Shown on Deposit, Wallet & Company Share pages'}
                      </p>
                    </div>
                  </div>
                  <input
                    type="text"
                    required
                    value={paymentDraft.bKash}
                    onChange={(e) =>
                      setPaymentDraft((prev) => ({ ...prev, bKash: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono font-bold text-sm tabular-nums focus:outline-none focus:border-[#18237D]"
                  />
                </div>

                <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <NagadLogoSvg className={`w-10 h-10 ${!nagadEnabledDraft ? 'grayscale opacity-60' : ''}`} />
                      <div>
                        <h3 className="font-bold text-sm text-[#0F172A]">Nagad Official Number</h3>
                        <p className="text-xs text-slate-500">
                          {nagadEnabledDraft
                            ? language === 'bn'
                              ? 'নগদ ডিপোজিট ও শেয়ার পেমেন্টে ব্যবহৃত হবে'
                              : 'Shown on Nagad Deposit & Share checkout'
                            : language === 'bn'
                            ? 'নগদ গেটওয়ে আপাতত বন্ধ রয়েছে'
                            : 'Nagad gateway is currently disabled'}
                        </p>
                      </div>
                    </div>
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={nagadEnabledDraft}
                        onChange={(e) => setNagadEnabledDraft(e.target.checked)}
                        className="w-4 h-4 accent-[#ED6E0A]"
                      />
                      <span>{nagadEnabledDraft ? (language === 'bn' ? 'চালু' : 'Active') : (language === 'bn' ? 'বন্ধ' : 'Closed')}</span>
                    </label>
                  </div>
                  <input
                    type="text"
                    disabled={!nagadEnabledDraft}
                    value={paymentDraft.Nagad}
                    placeholder={language === 'bn' ? 'নগদ আপাতত বন্ধ' : 'Nagad temporarily disabled'}
                    onChange={(e) =>
                      setPaymentDraft((prev) => ({ ...prev, Nagad: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono font-bold text-sm tabular-nums focus:outline-none focus:border-[#18237D] disabled:bg-slate-100 disabled:text-slate-400"
                  />
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 opacity-75">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-slate-600">
                      Rocket Number
                    </label>
                    <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-600 text-[10px] font-bold">
                      {language === 'bn' ? 'আপাতত বন্ধ' : 'Closed'}
                    </span>
                  </div>
                  <input
                    type="text"
                    disabled
                    value={paymentDraft.Rocket}
                    placeholder={language === 'bn' ? 'আপাতত বন্ধ রাখা হয়েছে' : 'Temporarily disabled'}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-100 font-mono text-sm text-slate-400"
                  />
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 opacity-75">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-slate-600">
                      Upay Number
                    </label>
                    <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-600 text-[10px] font-bold">
                      {language === 'bn' ? 'আপাতত বন্ধ' : 'Closed'}
                    </span>
                  </div>
                  <input
                    type="text"
                    disabled
                    value={paymentDraft.Upay}
                    placeholder={language === 'bn' ? 'আপাতত বন্ধ রাখা হয়েছে' : 'Temporarily disabled'}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-100 font-mono text-sm text-slate-400"
                  />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <h3 className="font-bold text-sm text-[#0F172A]">
                    {language === 'bn'
                      ? 'আমানত / উত্তোলন লিমিট ও বোনাস হার'
                      : 'Limits, Bonuses & Approval Mode'}
                  </h3>
                  <label className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                    <input
                      type="checkbox"
                      checked={false}
                      disabled
                      readOnly
                      className="rounded border-slate-300 accent-[#ED6E0A]"
                    />
                    <span>
                      {language === 'bn'
                        ? 'ম্যানুয়াল অ্যাডমিন অনুমোদন সক্রিয় (অটো-অ্যাপ্রুভ বন্ধ)'
                        : 'Manual Admin Approval Enforced (Auto-Approve Off)'}
                    </span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {language === 'bn' ? 'সর্বনিম্ন ডিপোজিট (৳)' : 'Min Deposit (৳)'}
                    </label>
                    <input
                      type="number"
                      min={10}
                      value={minDepDraft}
                      onChange={(e) => setMinDepDraft(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono font-bold tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {language === 'bn' ? 'সর্বনিম্ন উত্তোলন (৳)' : 'Min Withdrawal (৳)'}
                    </label>
                    <input
                      type="number"
                      min={10}
                      value={minWdrDraft}
                      onChange={(e) => setMinWdrDraft(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono font-bold tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {language === 'bn' ? 'নগদ ক্যাশব্যাক (%)' : 'Nagad Cashback (%)'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={nagadRateDraft}
                      onChange={(e) => setNagadRateDraft(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono font-bold tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {language === 'bn' ? 'রিলোড বোনাস (%)' : 'Reload Bonus (%)'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={200}
                      value={reloadRateDraft}
                      onChange={(e) => setReloadRateDraft(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono font-bold tabular-nums"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="py-2.5 px-5 rounded-lg bg-[#ED6E0A] hover:bg-[#d96207] text-white font-bold text-xs sm:text-sm"
                  >
                    {language === 'bn' ? 'পেমেন্ট সেটিংস সংরক্ষণ করুন' : 'Save Payment Gateways'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* SECTION 6: GAMES CATALOG CONTROL */}
          {section === 'games' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={gameSearch}
                      onChange={(e) => setGameSearch(e.target.value)}
                      placeholder={language === 'bn' ? 'গেম বা প্রোভাইডার খুঁজুন...' : 'Search games...'}
                      className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs w-48 focus:outline-none focus:border-[#18237D]"
                    />
                  </div>
                  <select
                    value={gameCatFilter}
                    onChange={(e) => setGameCatFilter(e.target.value as 'all' | CategoryId)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                  >
                    <option value="all">{language === 'bn' ? 'সব ক্যাটাগরি' : 'All Categories'}</option>
                    {CATEGORY_TABS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {language === 'bn' ? c.labelBn : c.labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  {config.disabledGameIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateConfig((prev) => ({ ...prev, disabledGameIds: [] }));
                        notify(language === 'bn' ? 'সব গেম চালু করা হয়েছে!' : 'All games enabled!');
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {language === 'bn' ? 'সব চালু করুন' : 'Enable All'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setNewGameOpen(true)}
                    className="px-3.5 py-1.5 rounded-lg bg-[#18237D] hover:bg-[#10185a] text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'নতুন গেম যোগ করুন' : 'Add Custom Game'}</span>
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="px-4 py-3 font-semibold">{language === 'bn' ? 'গেমের নাম' : 'Game Title'}</th>
                        <th className="px-4 py-3 font-semibold">{language === 'bn' ? 'প্রোভাইডার ও ইঞ্জিন' : 'Provider / Mode'}</th>
                        <th className="px-4 py-3 font-semibold">{language === 'bn' ? 'ক্যাটাগরি' : 'Categories'}</th>
                        <th className="px-4 py-3 font-semibold text-center">{language === 'bn' ? 'হট ব্যাজ' : 'Hot'}</th>
                        <th className="px-4 py-3 font-semibold text-right">{language === 'bn' ? 'লবি স্ট্যাটাস' : 'Status'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredGames.map((g) => {
                        const isDisabled = config.disabledGameIds.includes(g.id);
                        const isHot =
                          config.hotOverrideIds[g.id] !== undefined
                            ? config.hotOverrideIds[g.id]
                            : Boolean(g.isHot);
                        return (
                          <tr key={g.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-2.5">
                              <div className="font-bold text-[#0F172A]">{g.title}</div>
                              <div className="text-[11px] text-slate-500">
                                {language === 'bn' ? g.subtitleBn : g.subtitleEn}
                              </div>
                            </td>
                            <td className="px-4 py-2.5">
                              <span className="font-semibold text-slate-700">{g.provider}</span>
                              <span className="text-slate-400"> · {g.mode}</span>
                            </td>
                            <td className="px-4 py-2.5 text-slate-600">
                              {g.categories.join(' · ')}
                            </td>
                            <td className="px-4 py-2.5 text-center">
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateConfig((prev) => ({
                                    ...prev,
                                    hotOverrideIds: {
                                      ...prev.hotOverrideIds,
                                      [g.id]: !isHot,
                                    },
                                  }))
                                }
                                className={`px-2.5 py-1 rounded text-[11px] font-semibold border ${
                                  isHot
                                    ? 'bg-orange-50 border-orange-300 text-[#ED6E0A]'
                                    : 'bg-slate-50 border-slate-200 text-slate-500'
                                }`}
                              >
                                {isHot ? 'HOT' : 'Normal'}
                              </button>
                            </td>
                            <td className="px-4 py-2.5 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateConfig((prev) => ({
                                    ...prev,
                                    disabledGameIds: isDisabled
                                      ? prev.disabledGameIds.filter((id) => id !== g.id)
                                      : [...prev.disabledGameIds, g.id],
                                  }))
                                }
                                className={`px-3 py-1 rounded text-xs font-semibold ${
                                  isDisabled
                                    ? 'bg-slate-200 text-slate-600'
                                    : 'bg-emerald-600 text-white'
                                }`}
                              >
                                {isDisabled
                                  ? language === 'bn'
                                    ? 'বন্ধ আছে'
                                    : 'Hidden'
                                  : language === 'bn'
                                  ? 'চালু আছে'
                                  : 'Active'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 7: PROMOTIONS, MARQUEE & SYSTEM SETTINGS */}
          {section === 'settings' && (
            <div className="space-y-6">
              {/* Announcement Marquee & Maintenance Mode */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onUpdateConfig((prev) => ({
                    ...prev,
                    marqueeTextBn: marqueeBnDraft.trim() || prev.marqueeTextBn,
                    marqueeTextEn: marqueeEnDraft.trim() || prev.marqueeTextEn,
                    adminPin: pinDraft.trim() || prev.adminPin,
                  }));
                  notify(
                    language === 'bn'
                      ? 'নোটিশ, অ্যানাউন্সমেন্ট ও এডমিন পিন আপডেট হয়েছে!'
                      : 'Notices, marquee & admin PIN updated!'
                  );
                }}
                className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <h2 className="font-bold text-sm text-[#0F172A]">
                    {language === 'bn'
                      ? 'অ্যানাউন্সমেন্ট বার ও সাইট সেটিংস'
                      : 'Live Marquee & System Controls'}
                  </h2>
                  <label className="flex items-center gap-2 text-xs font-semibold text-rose-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.maintenanceMode}
                      onChange={(e) =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          maintenanceMode: e.target.checked,
                        }))
                      }
                      className="rounded border-slate-300 accent-rose-600"
                    />
                    <span>
                      {language === 'bn'
                        ? 'মেইনটেন্যান্স নোটিশ ব্যানার চালু করুন'
                        : 'Show Maintenance Banner on Site'}
                    </span>
                  </label>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {language === 'bn'
                        ? 'হোমপেজ স্ক্রলিং নোটিশ (বাংলা)'
                        : 'Homepage Marquee Text (Bengali)'}
                    </label>
                    <input
                      type="text"
                      value={marqueeBnDraft}
                      onChange={(e) => setMarqueeBnDraft(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[#18237D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {language === 'bn'
                        ? 'হোমপেজ স্ক্রলিং নোটিশ (ইংরেজি)'
                        : 'Homepage Marquee Text (English)'}
                    </label>
                    <input
                      type="text"
                      value={marqueeEnDraft}
                      onChange={(e) => setMarqueeEnDraft(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[#18237D]"
                    />
                  </div>
                  <div className="max-w-xs">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {language === 'bn' ? 'এডমিন প্যানেল পিন পরিবর্তন' : 'Change Admin Passcode'}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={4}
                      value={pinDraft}
                      onChange={(e) => setPinDraft(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono font-bold focus:outline-none focus:border-[#18237D]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetConfig();
                      notify(language === 'bn' ? 'ডিফল্ট সেটিংস রিসেট হয়েছে।' : 'Settings reset to defaults.');
                    }}
                    className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'ডিফল্ট রিসেট' : 'Reset Defaults'}</span>
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#18237D] hover:bg-[#10185a] text-white text-xs sm:text-sm font-bold"
                  >
                    {language === 'bn' ? 'সব পরিবর্তন সেভ করুন' : 'Save Settings'}
                  </button>
                </div>
              </form>

              {/* Promo Vouchers Manager */}
              <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 space-y-4">
                <h2 className="font-bold text-sm text-[#0F172A] border-b border-slate-100 pb-2.5">
                  {language === 'bn' ? 'ভাউচার কোড ম্যানেজার' : 'Promo Voucher Codes'}
                </h2>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const code = newVoucherCode.trim().toUpperCase();
                    const amt = Math.max(10, Number(newVoucherAmount) || 100);
                    if (!code) return;
                    onUpdateConfig((prev) => ({
                      ...prev,
                      vouchers: [
                        { code, amount: amt, enabled: true },
                        ...prev.vouchers.filter((v) => v.code !== code),
                      ],
                    }));
                    setNewVoucherCode('');
                    notify(language === 'bn' ? `ভাউচার ${code} যুক্ত হয়েছে!` : `Voucher ${code} added!`);
                  }}
                  className="flex flex-wrap items-end gap-3"
                >
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {language === 'bn' ? 'নতুন কোড' : 'Voucher Code'}
                    </label>
                    <input
                      type="text"
                      required
                      value={newVoucherCode}
                      onChange={(e) => setNewVoucherCode(e.target.value)}
                      placeholder="EID2026"
                      className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono uppercase w-36"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {language === 'bn' ? 'বোনাস (৳)' : 'Amount (৳)'}
                    </label>
                    <input
                      type="number"
                      min={10}
                      value={newVoucherAmount}
                      onChange={(e) => setNewVoucherAmount(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono font-bold w-28"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#ED6E0A] hover:bg-[#d96207] text-white text-xs font-bold"
                  >
                    {language === 'bn' ? 'ভাউচার যোগ করুন' : 'Add Voucher'}
                  </button>
                </form>

                <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                  {config.vouchers.map((v) => (
                    <div
                      key={v.code}
                      className="px-3.5 py-2.5 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-[#18237D]">{v.code}</span>
                        <span className="text-slate-400">·</span>
                        <span className="font-mono font-bold tabular-nums text-emerald-700">
                          ৳{v.amount.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              vouchers: prev.vouchers.map((item) =>
                                item.code === v.code ? { ...item, enabled: !item.enabled } : item
                              ),
                            }))
                          }
                          className={`px-2.5 py-1 rounded font-semibold ${
                            v.enabled
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {v.enabled
                            ? language === 'bn'
                              ? 'সক্রিয়'
                              : 'Active'
                            : language === 'bn'
                            ? 'বন্ধ'
                            : 'Disabled'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              vouchers: prev.vouchers.filter((item) => item.code !== v.code),
                            }))
                          }
                          aria-label="Delete voucher"
                          className="p-1 text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {section === 'royal_spin' && <RoyalSpinAdminSection />}
        </main>
      </div>

      {/* Manual Wallet Adjustment Modal */}
      {adjustModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const amt = Math.max(1, Number(adjustAmount) || 0);
              if (!adjustModal.username.trim()) return;
              onManualWalletAdjust(
                adjustModal.username.trim(),
                adjustModal.mode,
                amt,
                adjustChannel,
                adjustNote.trim() || `ADMIN-${Date.now().toString().slice(-5)}`
              );
              setAdjustModal((prev) => ({ ...prev, open: false }));
              setAdjustNote('');
              notify(
                language === 'bn'
                  ? `${adjustModal.username}-এর ওয়ালেটে ৳${amt.toLocaleString()} আপডেট হয়েছে!`
                  : `Updated ${adjustModal.username} wallet by ৳${amt.toLocaleString()}!`
              );
            }}
            className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-[#0F172A]">
                {adjustModal.mode === 'credit'
                  ? language === 'bn'
                    ? 'সদস্য ওয়ালেটে টাকা যোগ করুন'
                    : 'Credit Member Wallet'
                  : language === 'bn'
                  ? 'সদস্য ওয়ালেট থেকে টাকা কাটুন'
                  : 'Debit Member Wallet'}
              </h3>
              <button
                type="button"
                onClick={() => setAdjustModal((prev) => ({ ...prev, open: false }))}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  {language === 'bn' ? 'সদস্যের ইউজারনেম' : 'Member Username'}
                </label>
                <select
                  value={adjustModal.username}
                  onChange={(e) =>
                    setAdjustModal((prev) => ({ ...prev, username: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.username}>
                      {m.username} (৳{m.balance.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    {language === 'bn' ? 'ধরণ' : 'Action'}
                  </label>
                  <select
                    value={adjustModal.mode}
                    onChange={(e) =>
                      setAdjustModal((prev) => ({
                        ...prev,
                        mode: e.target.value as 'credit' | 'debit',
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="credit">{language === 'bn' ? '+ টাকা যোগ' : '+ Credit'}</option>
                    <option value="debit">{language === 'bn' ? '- টাকা কাটুন' : '- Debit'}</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    {language === 'bn' ? 'মাধ্যম' : 'Channel'}
                  </label>
                  <select
                    value={adjustChannel}
                    onChange={(e) =>
                      setAdjustChannel(e.target.value as WalletTransaction['channel'])
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="bKash">bKash</option>
                    <option value="Nagad">Nagad</option>
                    <option value="Rocket">Rocket</option>
                    <option value="Bonus">Bonus</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  {language === 'bn' ? 'পরিমাণ (৳)' : 'Amount (৳)'}
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  {language === 'bn' ? 'রেফারেন্স / নোট (ঐচ্ছিক)' : 'Reference / Note'}
                </label>
                <input
                  type="text"
                  value={adjustNote}
                  onChange={(e) => setAdjustNote(e.target.value)}
                  placeholder="ADMIN-BONUS"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#18237D] hover:bg-[#10185a] text-white font-bold text-sm"
            >
              {language === 'bn' ? 'নিশ্চিত করুন' : 'Confirm Adjustment'}
            </button>
          </form>
        </div>
      )}

      {/* Send Inbox Message Modal */}
      {msgModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!msgTitle.trim() || !msgBody.trim()) return;
              onSendMemberMessage(msgModal.memberId, msgTitle.trim(), msgBody.trim());
              setMsgModal({ open: false, memberId: '', username: '' });
              setMsgTitle('');
              setMsgBody('');
              notify(language === 'bn' ? 'সদস্যের ইনবক্সে বার্তা পাঠানো হয়েছে!' : 'Message sent to inbox!');
            }}
            className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-[#0F172A]">
                {language === 'bn'
                  ? `${msgModal.username}-কে ইনবক্স বার্তা পাঠান`
                  : `Send Inbox Message to ${msgModal.username}`}
              </h3>
              <button
                type="button"
                onClick={() => setMsgModal({ open: false, memberId: '', username: '' })}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  {language === 'bn' ? 'বার্তার শিরোনাম' : 'Message Subject'}
                </label>
                <input
                  type="text"
                  required
                  value={msgTitle}
                  onChange={(e) => setMsgTitle(e.target.value)}
                  placeholder={language === 'bn' ? 'যেমন: আপনার বোনাস ক্রেডিট হয়েছে' : 'e.g. VIP Bonus Credited'}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  {language === 'bn' ? 'বিস্তারিত বার্তা' : 'Message Body'}
                </label>
                <textarea
                  rows={3}
                  required
                  value={msgBody}
                  onChange={(e) => setMsgBody(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#ED6E0A] hover:bg-[#d96207] text-white font-bold text-sm"
            >
              {language === 'bn' ? 'বার্তা পাঠান' : 'Send Message'}
            </button>
          </form>
        </div>
      )}

      {/* Create New Member Modal */}
      {newMemberOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newMemberName.trim()) return;
              onCreateMember(
                newMemberName.trim(),
                newMemberPhone.trim() || '01700000000',
                Math.max(0, Number(newMemberBalance) || 0)
              );
              setNewMemberOpen(false);
              setNewMemberName('');
              notify(language === 'bn' ? 'নতুন সদস্য তৈরি হয়েছে!' : 'Member created!');
            }}
            className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-[#0F172A]">
                {language === 'bn' ? 'নতুন সদস্য অ্যাকাউন্ট তৈরি করুন' : 'Create Member Account'}
              </h3>
              <button
                type="button"
                onClick={() => setNewMemberOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  {language === 'bn' ? 'ইউজারনেম' : 'Username'}
                </label>
                <input
                  type="text"
                  required
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  {language === 'bn' ? 'মোবাইল নম্বর' : 'Mobile Number'}
                </label>
                <input
                  type="tel"
                  required
                  value={newMemberPhone}
                  onChange={(e) => setNewMemberPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  {language === 'bn' ? 'প্রাথমিক ব্যালেন্স (৳)' : 'Initial Balance (৳)'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={newMemberBalance}
                  onChange={(e) => setNewMemberBalance(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono font-bold"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#18237D] hover:bg-[#10185a] text-white font-bold text-sm"
            >
              {language === 'bn' ? 'অ্যাকাউন্ট তৈরি করুন' : 'Create Account'}
            </button>
          </form>
        </div>
      )}

      {/* Add Custom Game Modal */}
      {newGameOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newGameTitle.trim()) return;
              const custom: GameItem = {
                id: `custom-${Date.now()}`,
                title: newGameTitle.trim(),
                provider: newGameProvider.trim() || 'JILI',
                categories: ['hot', newGameCat],
                isHot: true,
                artKey: newGameMode === 'slot' ? 'slot' : newGameMode,
                accentFrom: '#EA580C',
                accentTo: '#18237D',
                mode: newGameMode,
                badgeText: 'NEW',
                subtitleBn: `${newGameProvider.trim() || 'JILI'} লাইভ এক্সক্লুসিভ গেম`,
                subtitleEn: `${newGameProvider.trim() || 'JILI'} Live Exclusive Game`,
              };
              onUpdateConfig((prev) => ({
                ...prev,
                customGames: [custom, ...prev.customGames],
              }));
              setNewGameOpen(false);
              setNewGameTitle('');
              notify(language === 'bn' ? 'নতুন গেম লবিতে যুক্ত হয়েছে!' : 'Custom game added to lobby!');
            }}
            className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-[#0F172A]">
                {language === 'bn' ? 'লবিতে নতুন গেম যোগ করুন' : 'Add Custom Game to Lobby'}
              </h3>
              <button
                type="button"
                onClick={() => setNewGameOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  {language === 'bn' ? 'গেমের নাম' : 'Game Title'}
                </label>
                <input
                  type="text"
                  required
                  value={newGameTitle}
                  onChange={(e) => setNewGameTitle(e.target.value)}
                  placeholder="e.g. Joya9 Mega Spin"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  {language === 'bn' ? 'প্রোভাইডার' : 'Provider'}
                </label>
                <input
                  type="text"
                  required
                  value={newGameProvider}
                  onChange={(e) => setNewGameProvider(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    {language === 'bn' ? 'ক্যাটাগরি' : 'Category'}
                  </label>
                  <select
                    value={newGameCat}
                    onChange={(e) => setNewGameCat(e.target.value as CategoryId)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {CATEGORY_TABS.filter((c) => c.id !== 'hot').map((c) => (
                      <option key={c.id} value={c.id}>
                        {language === 'bn' ? c.labelBn : c.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    {language === 'bn' ? 'গেম ইঞ্জিন' : 'Game Engine'}
                  </label>
                  <select
                    value={newGameMode}
                    onChange={(e) => setNewGameMode(e.target.value as GameModeType)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="slot">Slot Machine</option>
                    <option value="crash">Crash / Aviator</option>
                    <option value="cricket">Cricket / Sports</option>
                    <option value="wheel">Live Wheel</option>
                    <option value="table">Table / Cards</option>
                    <option value="mines">Mines</option>
                    <option value="plinko">Plinko / Keno</option>
                  </select>
                </div>
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#ED6E0A] hover:bg-[#d96207] text-white font-bold text-sm"
            >
              {language === 'bn' ? 'গেম পাবলিশ করুন' : 'Publish Game'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
