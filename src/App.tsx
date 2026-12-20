import React, { useEffect, useMemo, useState } from 'react';
import {
  Crown,
  Gift,
  Home,
  Mail,
  Megaphone,
  Menu,
  Search,
  Smartphone,
  Star,
  UserPlus,
  Wallet,
  X,
} from 'lucide-react';
import { AdminPanelView } from './components/AdminPanelView';
import { AgentDashboardView } from './components/AgentDashboardView';
import { AuthModalTab, AuthWalletModal } from './components/AuthWalletModal';
import { CompanyShareView } from './components/CompanyShareView';
import { GameGrid } from './components/GameGrid';
import { GamePlayModal } from './components/GamePlayModal';
import { HeroCarousel } from './components/HeroCarousel';
import { InfoFooterSection } from './components/InfoFooterSection';
import {
  BangladeshFlagIcon,
  CategoryIcon,
  J9AppIcon,
  Jaya9Logo,
} from './components/JayaIcons';
import { LiveChatWidget } from './components/LiveChatWidget';
import { MemberDepositView } from './components/MemberDepositView';
import { MemberNoticesModal, MemberNoticeType } from './components/MemberNoticesModal';
import { MemberProfileView, ProfileSubPanel } from './components/MemberProfileView';
import { MemberPromosView } from './components/MemberPromosView';
import { MemberReferralView } from './components/MemberReferralView';
import { InfoModalType, PromoReferralModal } from './components/PromoReferralModal';
import { SidebarDrawer } from './components/SidebarDrawer';
import { SoulJackpotPromoSection } from './components/SoulJackpotPromoSection';
import { SoulPromoVideoShowcase } from './components/SoulPromoVideoShowcase';
import { DEFAULT_ADMIN_CONFIG } from './data/adminDefaults';
import { CATEGORY_TABS, GAMES_CATALOG, UI_COPY } from './data/jaya9Data';
import { toggleFavoriteGameId } from './utils/soulLobby';
import { PromoVideoAction } from './utils/promoVideo';
import {
  AgentApplication,
  BankAccountInfo,
  CategoryId,
  CompanySharePurchase,
  DrawerNavId,
  GameItem,
  Language,
  MemberAccountRecord,
  MemberPageView,
  PlatformControlConfig,
  UserSession,
  WalletTransaction,
} from './types/jaya9';

const STORAGE_LANG_KEY = 'jaya9_lang';
const STORAGE_USER_KEY = 'jaya9_demo_user';
const STORAGE_TX_KEY = 'jaya9_wallet_txs';
const STORAGE_SHARES_KEY = 'jaya9_company_shares';
const STORAGE_ADMIN_CFG_KEY = 'joya9_admin_config';
const STORAGE_MEMBERS_KEY = 'joya9_members_registry';
const STORAGE_AGENT_APPS_KEY = 'joya9_agent_apps';
const STORAGE_CURRENT_AGENT_ID_KEY = 'joya9_current_agent_id';

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      return saved === 'en' ? 'en' : 'bn';
    } catch {
      return 'bn';
    }
  });

  const [session, setSession] = useState<UserSession | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_USER_KEY);
      return raw ? (JSON.parse(raw) as UserSession) : null;
    } catch {
      return null;
    }
  });

  const [transactions, setTransactions] = useState<WalletTransaction[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_TX_KEY);
      return raw ? (JSON.parse(raw) as WalletTransaction[]) : [];
    } catch {
      return [];
    }
  });

  const [showAppBanner, setShowAppBanner] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<CategoryId>('hot');
  const [drawerActiveNav, setDrawerActiveNav] = useState<DrawerNavId>('home');
  const [selectedProvider, setSelectedProvider] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('soul777_favorites');
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('soul777_favorites', JSON.stringify(favoriteIds));
    } catch {
      // ignore storage errors
    }
  }, [favoriteIds]);

  const handleToggleFavorite = (gameId: string) => {
    setFavoriteIds((prev) => toggleFavoriteGameId(prev, gameId));
  };

  // Member View & Gating State
  const [activeMemberView, setActiveMemberView] = useState<MemberPageView>('home');
  const [pendingMemberView, setPendingMemberView] = useState<MemberPageView | null>(null);
  const [preselectedPromoBonus, setPreselectedPromoBonus] = useState<string>('none');
  const [noticeModal, setNoticeModal] = useState<MemberNoticeType>(null);
  const [hasShownDepositNotice, setHasShownDepositNotice] = useState(false);
  const [profileSubPanel, setProfileSubPanel] = useState<ProfileSubPanel>(null);
  const [chatOpenSignal, setChatOpenSignal] = useState(0);
  const [authGateNotice, setAuthGateNotice] = useState('');

  // Modals & Internal Pages
  const [selectedGame, setSelectedGame] = useState<GameItem | null>(null);
  const [sharePageOpen, setSharePageOpen] = useState(() => {
    try {
      return window.location.hash === '#company-share';
    } catch {
      return false;
    }
  });
  const [agentPageOpen, setAgentPageOpen] = useState(() => {
    try {
      return window.location.hash === '#agent-dashboard';
    } catch {
      return false;
    }
  });
  const [adminPageOpen, setAdminPageOpen] = useState(() => {
    try {
      return window.location.hash === '#admin';
    } catch {
      return false;
    }
  });
  const [agentApplications, setAgentApplications] = useState<AgentApplication[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_AGENT_APPS_KEY);
      return saved ? (JSON.parse(saved) as AgentApplication[]) : [];
    } catch {
      return [];
    }
  });
  const [currentAgentId, setCurrentAgentId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_CURRENT_AGENT_ID_KEY);
    } catch {
      return null;
    }
  });
  const [companyShares, setCompanyShares] = useState<CompanySharePurchase[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SHARES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [adminConfig, setAdminConfig] = useState<PlatformControlConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ADMIN_CFG_KEY);
      if (!saved) return DEFAULT_ADMIN_CONFIG;
      const parsed = JSON.parse(saved) as Partial<PlatformControlConfig>;
      const merged: PlatformControlConfig = {
        ...DEFAULT_ADMIN_CONFIG,
        ...parsed,
        paymentNumbers: {
          ...DEFAULT_ADMIN_CONFIG.paymentNumbers,
          ...(parsed.paymentNumbers || {}),
        },
        nagadEnabled:
          typeof parsed.nagadEnabled === 'boolean' ? parsed.nagadEnabled : false,
      };
      if (merged.paymentNumbers.bKash === '01799-448812') {
        merged.paymentNumbers.bKash = DEFAULT_ADMIN_CONFIG.paymentNumbers.bKash;
      }
      if (merged.paymentNumbers.Nagad === '01888-552209') {
        merged.paymentNumbers.Nagad = '';
        merged.nagadEnabled = false;
      }
      if (!localStorage.getItem('joya9_share_manual_v2')) {
        merged.autoApproveShares = false;
        localStorage.setItem('joya9_share_manual_v2', '1');
      }
      return merged;
    } catch {
      return DEFAULT_ADMIN_CONFIG;
    }
  });
  const [membersRegistry, setMembersRegistry] = useState<MemberAccountRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_MEMBERS_KEY);
      if (saved) return JSON.parse(saved) as MemberAccountRecord[];
    } catch {
      // ignore
    }
    return [];
  });
  const [authModal, setAuthModal] = useState<{ open: boolean; tab: AuthModalTab }>({
    open: false,
    tab: 'login',
  });
  const [infoModal, setInfoModal] = useState<InfoModalType>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LANG_KEY, language);
    } catch {
      // ignore storage errors
    }
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(STORAGE_USER_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [session]);

  // Keep current session synced into membersRegistry
  useEffect(() => {
    if (!session) return;
    setMembersRegistry((prev) => {
      const idx = prev.findIndex(
        (m) => m.username.toLowerCase() === session.username.toLowerCase()
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], ...session };
        return updated;
      }
      return [
        {
          ...session,
          id: `mem-${Date.now()}`,
          status: 'active',
          joinedAt: new Date().toLocaleDateString(),
        },
        ...prev,
      ];
    });
  }, [session]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TX_KEY, JSON.stringify(transactions));
    } catch {
      // ignore storage errors
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SHARES_KEY, JSON.stringify(companyShares));
    } catch {
      // ignore storage errors
    }
  }, [companyShares]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ADMIN_CFG_KEY, JSON.stringify(adminConfig));
    } catch {
      // ignore storage errors
    }
  }, [adminConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MEMBERS_KEY, JSON.stringify(membersRegistry));
    } catch {
      // ignore storage errors
    }
  }, [membersRegistry]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_AGENT_APPS_KEY, JSON.stringify(agentApplications));
    } catch {
      // ignore storage errors
    }
  }, [agentApplications]);

  useEffect(() => {
    try {
      if (currentAgentId) {
        localStorage.setItem(STORAGE_CURRENT_AGENT_ID_KEY, currentAgentId);
      } else {
        localStorage.removeItem(STORAGE_CURRENT_AGENT_ID_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [currentAgentId]);

  useEffect(() => {
    const onStorageSync = (e: StorageEvent) => {
      if (!e.newValue) return;
      try {
        if (e.key === STORAGE_SHARES_KEY) {
          setCompanyShares(JSON.parse(e.newValue) as CompanySharePurchase[]);
        } else if (e.key === STORAGE_AGENT_APPS_KEY) {
          setAgentApplications(JSON.parse(e.newValue) as AgentApplication[]);
        } else if (e.key === STORAGE_ADMIN_CFG_KEY) {
          setAdminConfig((prev) => ({
            ...prev,
            ...(JSON.parse(e.newValue!) as Partial<PlatformControlConfig>),
          }));
        }
      } catch {
        // ignore parse errors
      }
    };
    window.addEventListener('storage', onStorageSync);
    return () => window.removeEventListener('storage', onStorageSync);
  }, []);

  const currentAgent = useMemo(() => {
    if (currentAgentId) {
      const byId = agentApplications.find((a) => a.id === currentAgentId);
      if (byId) return byId;
    }
    if (session) {
      const bySession = agentApplications.find(
        (a) =>
          (a.username && a.username.toLowerCase() === session.username.toLowerCase()) ||
          a.phone === session.phone
      );
      if (bySession) return bySession;
    }
    return null;
  }, [agentApplications, currentAgentId, session]);

  const copy = UI_COPY[language];
  const demoBalance = session ? session.balance : 1500;
  const unreadInboxCount = (session?.inboxMessages || []).filter((m) => !m.read).length;

  const openAdminPage = () => {
    setSelectedGame(null);
    setSharePageOpen(false);
    setAgentPageOpen(false);
    setAdminPageOpen(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (window.location.hash !== '#admin') {
      window.history.pushState({ page: 'admin' }, '', '#admin');
    }
  };

  const closeAdminPage = () => {
    setAdminPageOpen(false);
    if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', '#lobby');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openAgentPage = () => {
    setSelectedGame(null);
    setSharePageOpen(false);
    setAdminPageOpen(false);
    setAgentPageOpen(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (window.location.hash !== '#agent-dashboard') {
      window.history.pushState({ page: 'agent-dashboard' }, '', '#agent-dashboard');
    }
  };

  const closeAgentPage = () => {
    setAgentPageOpen(false);
    if (window.location.hash === '#agent-dashboard') {
      window.history.replaceState(null, '', '#lobby');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openSharePage = () => {
    setSelectedGame(null);
    setAdminPageOpen(false);
    setAgentPageOpen(false);
    setSharePageOpen(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (window.location.hash !== '#company-share') {
      window.history.pushState({ page: 'company-share' }, '', '#company-share');
    }
  };

  const closeSharePage = () => {
    setSharePageOpen(false);
    if (window.location.hash === '#company-share') {
      window.history.replaceState(null, '', '#lobby');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openGamePage = (game: GameItem) => {
    setSharePageOpen(false);
    setAdminPageOpen(false);
    setAgentPageOpen(false);
    setSelectedGame(game);
    window.scrollTo({ top: 0, behavior: 'auto' });
    const nextHash = `#game/${game.id}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState({ gameId: game.id }, '', nextHash);
    }
  };

  const closeGamePage = () => {
    setSelectedGame(null);
    setSharePageOpen(false);
    setAdminPageOpen(false);
    setAgentPageOpen(false);
    if (
      window.location.hash.startsWith('#game/') ||
      window.location.hash === '#company-share' ||
      window.location.hash === '#agent-dashboard' ||
      window.location.hash === '#admin'
    ) {
      window.history.replaceState(null, '', '#lobby');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const activeCatalog = useMemo(() => {
    const merged = [...adminConfig.customGames, ...GAMES_CATALOG];
    return merged
      .filter((g) => !adminConfig.disabledGameIds.includes(g.id))
      .map((g) => ({
        ...g,
        isHot:
          adminConfig.hotOverrideIds[g.id] !== undefined
            ? adminConfig.hotOverrideIds[g.id]
            : g.isHot,
      }));
  }, [adminConfig.customGames, adminConfig.disabledGameIds, adminConfig.hotOverrideIds]);

  useEffect(() => {
    const syncFromHash = () => {
      const h = window.location.hash;
      if (h === '#admin') {
        setSelectedGame(null);
        setSharePageOpen(false);
        setAgentPageOpen(false);
        setAdminPageOpen(true);
      } else if (h === '#agent-dashboard') {
        setSelectedGame(null);
        setSharePageOpen(false);
        setAdminPageOpen(false);
        setAgentPageOpen(true);
      } else if (h.startsWith('#game/')) {
        const id = h.slice('#game/'.length);
        const found = activeCatalog.find((g) => g.id === id) || null;
        setSharePageOpen(false);
        setAdminPageOpen(false);
        setAgentPageOpen(false);
        setSelectedGame(found);
      } else if (h === '#company-share') {
        setSelectedGame(null);
        setAdminPageOpen(false);
        setAgentPageOpen(false);
        setSharePageOpen(true);
      } else {
        setSelectedGame(null);
        setSharePageOpen(false);
        setAdminPageOpen(false);
        setAgentPageOpen(false);
      }
    };
    const onShortcut = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        openAdminPage();
      }
    };
    window.addEventListener('popstate', syncFromHash);
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('keydown', onShortcut);
    return () => {
      window.removeEventListener('popstate', syncFromHash);
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('keydown', onShortcut);
    };
  }, [activeCatalog]);

  useEffect(() => {
    setSelectedProvider('all');
  }, [activeCategory]);

  const availableProviders = useMemo(() => {
    const counts = new Map<string, number>();
    for (const game of activeCatalog) {
      if (game.categories.includes(activeCategory)) {
        counts.set(game.provider, (counts.get(game.provider) || 0) + 1);
      }
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [activeCategory, activeCatalog]);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeCatalog.filter((game) => {
      const matchesCat = game.categories.includes(activeCategory);
      const matchesProvider =
        selectedProvider === 'all' || game.provider === selectedProvider;
      const matchesQuery =
        !q ||
        game.title.toLowerCase().includes(q) ||
        game.provider.toLowerCase().includes(q);
      return matchesCat && matchesProvider && matchesQuery;
    });
  }, [activeCategory, selectedProvider, searchQuery, activeCatalog]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'bn' ? 'en' : 'bn'));
  };

  const openAuthPrompt = (tab: AuthModalTab, notice?: string) => {
    setAuthGateNotice(notice || '');
    setAuthModal({ open: true, tab });
  };

  const openMemberView = (view: MemberPageView, subPanel?: ProfileSubPanel) => {
    closeGamePage();
    if (view === 'home') {
      setActiveMemberView('home');
      return;
    }

    if (!session) {
      setPendingMemberView(view);
      if (subPanel) setProfileSubPanel(subPanel);
      openAuthPrompt(
        'register',
        language === 'bn'
          ? 'আমানত, প্রমোশন, সুপারিশ ও প্রোফাইল দেখতে অনুগ্রহ করে নিবন্ধন করুন অথবা প্রবেশ করুন।'
          : 'Please register or log in first to view Deposit, Promotions, Referral & Profile.'
      );
      return;
    }

    if (subPanel) setProfileSubPanel(subPanel);
    setActiveMemberView(view);
    if (view === 'deposit' && !hasShownDepositNotice) {
      setHasShownDepositNotice(true);
      setNoticeModal('important');
    }
  };

  const handleDrawerSelect = (id: DrawerNavId) => {
    closeGamePage();
    setDrawerActiveNav(id);
    if (id === 'home') {
      setActiveMemberView('home');
      setActiveCategory('hot');
      return;
    }
    if (id === 'promotions') {
      openMemberView('promotions');
      return;
    }
    if (id === 'referral') {
      openMemberView('referral');
      return;
    }
    setActiveMemberView('home');
    setActiveCategory(id);
  };

  const handleBannerAction = (target: 'deposit' | 'cricket' | 'crash') => {
    closeGamePage();
    if (target === 'deposit') {
      openMemberView('deposit');
    } else if (target === 'cricket') {
      setActiveMemberView('home');
      setActiveCategory('cricket');
      setDrawerActiveNav('cricket');
    } else if (target === 'crash') {
      setActiveMemberView('home');
      setActiveCategory('crash');
      setDrawerActiveNav('crash');
    }
  };

  const handlePromoVideoAction = (action: PromoVideoAction) => {
    closeGamePage();
    if (action.type === 'deposit') {
      openMemberView('deposit');
      return;
    }
    if (action.type === 'category') {
      setActiveMemberView('home');
      setActiveCategory(action.category);
      setDrawerActiveNav(action.category);
      return;
    }
    const found = activeCatalog.find((g) => g.id === action.gameId);
    if (found) {
      openGamePage(found);
    }
  };

  const handleUpdateBalance = (delta: number) => {
    if (!session) return;
    setSession((prev) => {
      if (!prev) return prev;
      const absDelta = Math.abs(delta);
      const nextBalance = Math.max(0, prev.balance + delta);
      const nextTurnover = (prev.turnoverCompleted ?? 0) + (delta < 0 ? absDelta : 0);
      const nextBets =
        selectedGame && absDelta > 0
          ? [
              {
                id: `bet-${Date.now()}`,
                gameTitle: selectedGame.title,
                stake: delta < 0 ? absDelta : 0,
                payout: delta > 0 ? absDelta : 0,
                createdAt: new Date().toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              },
              ...(prev.betRecords || []).slice(0, 19),
            ]
          : prev.betRecords || [];

      return {
        ...prev,
        balance: nextBalance,
        turnoverCompleted: nextTurnover,
        betRecords: nextBets,
      };
    });
  };

  const handleDepositSuccess = (
    amount: number,
    bonus: number,
    channel: WalletTransaction['channel'],
    trxId: string,
    subChannel?: WalletTransaction['subChannel']
  ) => {
    const autoCredit = adminConfig.autoApproveDeposits;
    if (autoCredit) {
      setSession((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          balance: prev.balance + amount + bonus,
          bonusClaimed: prev.bonusClaimed + bonus,
          turnoverRequired: (prev.turnoverRequired ?? 0) + amount + bonus,
        };
      });
    }
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        type: 'deposit',
        channel,
        subChannel,
        amount,
        bonus,
        trxId,
        status: autoCredit ? 'approved' : 'pending',
        username: session?.username || 'Member',
        phone: session?.phone,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev.slice(0, 49),
    ]);
  };

  const handleWithdrawSuccess = (
    amount: number,
    channel: WalletTransaction['channel'],
    accountNo: string
  ) => {
    setSession((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        balance: Math.max(0, prev.balance - amount),
      };
    });
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        type: 'withdraw',
        channel,
        amount,
        bonus: 0,
        trxId: accountNo,
        status: 'pending',
        username: session?.username || 'Member',
        phone: session?.phone,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev.slice(0, 49),
    ]);
  };

  const handleClaimVoucher = (rawCode: string): { ok: boolean; message: string } => {
    const code = rawCode.trim().toUpperCase();
    const matched = adminConfig.vouchers.find((v) => v.code.toUpperCase() === code && v.enabled);
    const rewardAmount = matched ? matched.amount : 0;
    if (!rewardAmount) {
      const sampleCodes = adminConfig.vouchers
        .filter((v) => v.enabled)
        .map((v) => v.code)
        .slice(0, 2)
        .join(' / ');
      return {
        ok: false,
        message:
          language === 'bn'
            ? `সঠিক ভাউচার কোড নয়। চেষ্টা করুন: ${sampleCodes || 'JOYA9100'}`
            : `Invalid voucher code. Try ${sampleCodes || 'JOYA9100'}.`,
      };
    }
    if ((session?.vouchersClaimed || []).includes(code)) {
      return {
        ok: false,
        message:
          language === 'bn'
            ? 'এই ভাউচার কোডটি ইতোমধ্যে ব্যবহার করা হয়েছে।'
            : 'This voucher code has already been claimed.',
      };
    }
    setSession((prev) =>
      prev
        ? {
            ...prev,
            balance: prev.balance + rewardAmount,
            bonusClaimed: prev.bonusClaimed + rewardAmount,
            vouchersClaimed: [...(prev.vouchersClaimed || []), code],
          }
        : prev
    );
    setTransactions((prev) => [
      {
        id: `tx-v-${Date.now()}`,
        type: 'voucher',
        channel: 'Voucher',
        amount: rewardAmount,
        bonus: rewardAmount,
        trxId: code,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev.slice(0, 19),
    ]);
    return {
      ok: true,
      message:
        language === 'bn'
          ? `অভিনন্দন! ৳${rewardAmount} ভাউচার বোনাস আপনার ওয়ালেটে যুক্ত হয়েছে।`
          : `Congrats! ৳${rewardAmount} voucher credit added to your wallet.`,
    };
  };

  const handleClaimDailyReward = (): { ok: boolean; message: string } => {
    const todayKey = `DAILY_${new Date().toISOString().slice(0, 10)}`;
    if ((session?.vouchersClaimed || []).includes(todayKey)) {
      return {
        ok: false,
        message:
          language === 'bn'
            ? 'আজকের দৈনিক পুরস্কার ইতোমধ্যে নেওয়া হয়েছে।'
            : 'Today’s daily reward has already been collected.',
      };
    }
    setSession((prev) =>
      prev
        ? {
            ...prev,
            balance: prev.balance + 50,
            bonusClaimed: prev.bonusClaimed + 50,
            vouchersClaimed: [...(prev.vouchersClaimed || []), todayKey],
          }
        : prev
    );
    setTransactions((prev) => [
      {
        id: `tx-r-${Date.now()}`,
        type: 'bonus',
        channel: 'Bonus',
        amount: 50,
        bonus: 50,
        trxId: 'DAILY50',
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev.slice(0, 19),
    ]);
    return {
      ok: true,
      message:
        language === 'bn'
          ? 'দৈনিক পুরস্কার ৳৫০ আপনার প্রধান ওয়ালেটে যুক্ত হয়েছে!'
          : '৳50 daily reward credited to your Main Wallet!',
    };
  };

  const handleSaveBankAccount = (bank: BankAccountInfo) => {
    setSession((prev) => (prev ? { ...prev, bankAccount: bank } : prev));
  };

  const handleChangePassword = (
    oldPass: string,
    newPass: string
  ): { ok: boolean; message: string } => {
    if (session?.password && oldPass !== session.password) {
      return {
        ok: false,
        message:
          language === 'bn'
            ? 'বর্তমান পাসওয়ার্ড সঠিক নয়।'
            : 'Current password does not match.',
      };
    }
    setSession((prev) => (prev ? { ...prev, password: newPass } : prev));
    return {
      ok: true,
      message:
        language === 'bn'
          ? 'পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে!'
          : 'Password updated successfully!',
    };
  };

  const handleMarkInboxRead = () => {
    setSession((prev) =>
      prev
        ? {
            ...prev,
            inboxMessages: (prev.inboxMessages || []).map((m) => ({ ...m, read: true })),
          }
        : prev
    );
  };

  const handleAdminTxDecision = (txId: string, decision: 'approved' | 'rejected') => {
    const target = transactions.find((t) => t.id === txId);
    if (!target || target.status === decision) return;

    setTransactions((prev) =>
      prev.map((t) => (t.id === txId ? { ...t, status: decision } : t))
    );

    const deltaForMember = (() => {
      if (target.type === 'deposit') {
        const creditAmt = target.amount + (target.bonus || 0);
        if (decision === 'approved' && target.status === 'pending') return creditAmt;
        if (decision === 'rejected' && target.status !== 'pending') return -creditAmt;
      } else if (target.type === 'withdraw') {
        if (decision === 'rejected' && target.status !== 'rejected') return target.amount;
        if (decision === 'approved' && target.status === 'rejected') return -target.amount;
      }
      return 0;
    })();

    if (deltaForMember !== 0 && target.username) {
      setMembersRegistry((prev) =>
        prev.map((m) =>
          m.username === target.username
            ? { ...m, balance: Math.max(0, m.balance + deltaForMember) }
            : m
        )
      );
      setSession((prev) =>
        prev && prev.username === target.username
          ? { ...prev, balance: Math.max(0, prev.balance + deltaForMember) }
          : prev
      );
    }
  };

  const handleAdminManualWalletAdjust = (
    username: string,
    mode: 'credit' | 'debit',
    amount: number,
    channel: WalletTransaction['channel'],
    note: string
  ) => {
    const delta = mode === 'credit' ? amount : -amount;
    setMembersRegistry((prev) =>
      prev.map((m) =>
        m.username === username ? { ...m, balance: Math.max(0, m.balance + delta) } : m
      )
    );
    setSession((prev) =>
      prev && prev.username === username
        ? { ...prev, balance: Math.max(0, prev.balance + delta) }
        : prev
    );
    setTransactions((prev) => [
      {
        id: `adm-${Date.now()}`,
        type: mode === 'credit' ? 'deposit' : 'withdraw',
        channel,
        amount,
        bonus: 0,
        trxId: note,
        status: 'approved',
        username,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev.slice(0, 49),
    ]);
  };

  const handleAdminSendMessage = (memberId: string, title: string, body: string) => {
    const targetMember = membersRegistry.find((m) => m.id === memberId);
    const newMsg = {
      id: `adm-msg-${Date.now()}`,
      titleBn: title,
      titleEn: title,
      bodyBn: body,
      bodyEn: body,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
    };
    setMembersRegistry((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? { ...m, inboxMessages: [newMsg, ...(m.inboxMessages || [])] }
          : m
      )
    );
    if (targetMember) {
      setSession((prev) =>
        prev && prev.username === targetMember.username
          ? { ...prev, inboxMessages: [newMsg, ...(prev.inboxMessages || [])] }
          : prev
      );
    }
  };

  const activeCategoryMeta = CATEGORY_TABS.find((c) => c.id === activeCategory);

  if (adminPageOpen) {
    return (
      <AdminPanelView
        language={language}
        onToggleLanguage={toggleLanguage}
        config={adminConfig}
        onUpdateConfig={(updater) => setAdminConfig((prev) => updater(prev))}
        onResetConfig={() => setAdminConfig(DEFAULT_ADMIN_CONFIG)}
        transactions={transactions}
        onTransactionDecision={handleAdminTxDecision}
        onDeleteTransaction={(txId) =>
          setTransactions((prev) => prev.filter((t) => t.id !== txId))
        }
        onManualWalletAdjust={handleAdminManualWalletAdjust}
        shares={companyShares}
        onShareDecision={(shareId, decision) =>
          setCompanyShares((prev) =>
            prev.map((s) =>
              s.id === shareId
                ? {
                    ...s,
                    status: decision,
                    approvedAt:
                      decision === 'approved'
                        ? new Date().toLocaleDateString()
                        : s.approvedAt,
                  }
                : s
            )
          )
        }
        onPayShareDividend={(shareId) =>
          setCompanyShares((prev) =>
            prev.map((s) =>
              s.id === shareId
                ? {
                    ...s,
                    dividendPaid:
                      (s.dividendPaid || 0) + s.percent * adminConfig.shareMonthlyProfitPerPercent,
                  }
                : s
            )
          )
        }
        onDeleteShare={(shareId) =>
          setCompanyShares((prev) => prev.filter((s) => s.id !== shareId))
        }
        members={membersRegistry}
        onToggleMemberStatus={(memberId) =>
          setMembersRegistry((prev) =>
            prev.map((m) =>
              m.id === memberId
                ? { ...m, status: m.status === 'active' ? 'suspended' : 'active' }
                : m
            )
          )
        }
        onSendMemberMessage={handleAdminSendMessage}
        onCreateMember={(username, phone, balance) => {
          const created: MemberAccountRecord = {
            id: `mem-${Date.now()}`,
            username,
            phone,
            balance,
            bonusClaimed: 0,
            referralCode: `J9VIP${Math.floor(10000 + Math.random() * 89999)}`,
            vouchersClaimed: [],
            turnoverRequired: 0,
            turnoverCompleted: 0,
            betRecords: [],
            inboxMessages: [],
            status: 'active',
            joinedAt: new Date().toLocaleDateString(),
          };
          setMembersRegistry((prev) => [created, ...prev]);
        }}
        agents={agentApplications}
        onAgentDecision={(agentId, decision) =>
          setAgentApplications((prev) =>
            prev.map((a) =>
              a.id === agentId
                ? {
                    ...a,
                    status: decision,
                    approvedAt:
                      decision === 'approved'
                        ? new Date().toLocaleDateString()
                        : a.approvedAt,
                  }
                : a
            )
          )
        }
        onCreditAgentCommission={(agentId, amount) =>
          setAgentApplications((prev) =>
            prev.map((a) =>
              a.id === agentId
                ? { ...a, commissionBalance: a.commissionBalance + amount }
                : a
            )
          )
        }
        onDeleteAgent={(agentId) =>
          setAgentApplications((prev) => prev.filter((a) => a.id !== agentId))
        }
        onExitAdmin={closeAdminPage}
      />
    );
  }

  if (selectedGame) {
    return (
      <GamePlayModal
        game={selectedGame}
        language={language}
        balance={demoBalance}
        onUpdateBalance={handleUpdateBalance}
        onOpenDeposit={() => {
          closeGamePage();
          openMemberView('deposit');
        }}
        onOpenPromotions={() => {
          closeGamePage();
          openMemberView('promotions');
        }}
        onSelectGame={(nextGame) => openGamePage(nextGame)}
        onClose={closeGamePage}
      />
    );
  }

  const isHomeLobby =
    !agentPageOpen && !sharePageOpen && !(session && activeMemberView !== 'home');

  return (
    <div
      className={`min-h-screen flex flex-col ${
        isHomeLobby
          ? 'bg-gradient-to-b from-[#B9E2CA] via-[#A9D8BE] to-[#98CCA7] text-[#113D2B]'
          : 'bg-[#EEF7F1] text-[#113D2B]'
      }`}
    >
      {/* Dismissible Top Emerald App Download Bar matching Screenshots 1–4 */}
      {showAppBanner && (
        <div className="bg-gradient-to-r from-[#00A35A] via-[#00C26A] to-[#009A55] px-2.5 sm:px-4 h-13 flex items-center justify-between gap-2 shadow-sm">
          <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <J9AppIcon className="w-9 h-9" />
              <div className="min-w-0 leading-tight">
                <p className="text-xs sm:text-sm font-display font-extrabold text-white tracking-wide truncate">
                  {copy.appBannerText}
                </p>
                <div className="flex items-center gap-0.5 mt-0.5" aria-label="5 stars">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star
                      key={i}
                      className="w-3 h-3 fill-[#FFD21E] text-[#FFD21E]"
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setInfoModal('app')}
                className="px-4 py-1.5 rounded-lg bg-gradient-to-b from-[#FFE54D] to-[#FFC300] hover:brightness-105 active:scale-[0.97] text-[#113D2B] font-extrabold text-xs sm:text-sm shadow transition-all whitespace-nowrap"
              >
                {copy.downloadBtn}
              </button>
              <button
                type="button"
                onClick={() => setShowAppBanner(false)}
                aria-label={language === 'bn' ? 'ব্যানার বন্ধ করুন' : 'Dismiss app banner'}
                className="w-6 h-6 rounded-full bg-white text-[#00A35A] hover:bg-emerald-50 flex items-center justify-center shrink-0 shadow-xs transition-colors"
              >
                <X className="w-3.5 h-3.5 stroke-[3]" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Sticky Emerald Header matching Screenshots 1–4 */}
      <header className="sticky top-0 z-30 bg-gradient-to-r from-[#388E67] via-[#409A71] to-[#348561] text-white border-b-2 border-[#E6CA69]/55 shadow-[0_3px_14px_rgba(17,77,50,0.3)]">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-5 h-12 md:h-14 flex items-center justify-between gap-2 md:gap-6">
          {/* Left: SOUL777 Metallic Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              closeGamePage();
              setActiveMemberView('home');
              setActiveCategory('hot');
              setDrawerActiveNav('home');
            }}
            className="inline-flex items-center shrink-0"
          >
            <Jaya9Logo className="h-8" />
          </a>

          {/* Desktop Center Nav Links */}
          <nav className="hidden md:flex items-center gap-5 text-sm font-semibold text-white/95">
            <button
              type="button"
              onClick={() => {
                closeGamePage();
                setActiveMemberView('home');
                setActiveCategory('hot');
                setDrawerActiveNav('home');
              }}
              className="hover:text-[#FFE14D] transition-colors whitespace-nowrap shrink-0"
            >
              {language === 'bn' ? 'হোম' : 'Home'}
            </button>
            <button
              type="button"
              onClick={() => {
                closeGamePage();
                setActiveMemberView('home');
                setActiveCategory('slot');
                setDrawerActiveNav('slot');
              }}
              className="hover:text-[#FFE14D] transition-colors whitespace-nowrap shrink-0"
            >
              {language === 'bn' ? 'স্লট' : 'Slots'}
            </button>
            <button
              type="button"
              onClick={() => {
                closeGamePage();
                setActiveMemberView('home');
                setActiveCategory('sports');
                setDrawerActiveNav('sports');
              }}
              className="hover:text-[#FFE14D] transition-colors whitespace-nowrap shrink-0"
            >
              {language === 'bn' ? 'স্পোর্টস' : 'Sports'}
            </button>
            <button
              type="button"
              onClick={() => openMemberView('promotions')}
              className={`hover:text-[#FFE14D] transition-colors whitespace-nowrap shrink-0 ${
                activeMemberView === 'promotions' ? 'text-[#FFE14D] font-extrabold' : ''
              }`}
            >
              {language === 'bn' ? 'প্রমোশন' : 'Promotions'}
            </button>
            <button
              type="button"
              onClick={() => openMemberView('referral')}
              className={`hover:text-[#FFE14D] transition-colors whitespace-nowrap shrink-0 ${
                activeMemberView === 'referral' ? 'text-[#FFE14D] font-extrabold' : ''
              }`}
            >
              {language === 'bn' ? 'আমন্ত্রণ' : 'Invite'}
            </button>
          </nav>

          {/* Right Controls: Login/Register Pills (or Balance), BD Flag Language Switch, Hamburger Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {session ? (
              <>
                <button
                  type="button"
                  onClick={() => openMemberView('profile', 'inbox')}
                  aria-label="Inbox Messages"
                  className="relative w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  {unreadInboxCount > 0 && (
                    <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#FFE14D] ring-1 ring-[#2B825B]" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openMemberView('deposit')}
                  className="px-3 py-1 rounded-full bg-gradient-to-b from-[#FFF27A] to-[#F4C414] hover:brightness-105 text-[#113D2B] text-xs font-extrabold tabular-nums whitespace-nowrap shrink-0 flex items-center gap-1 shadow transition-all"
                >
                  <Wallet className="w-3.5 h-3.5" />
                  <span>৳{session.balance.toFixed(0)}</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuthPrompt('login')}
                  className="px-3.5 sm:px-4 py-1.5 rounded-full bg-white hover:bg-emerald-50 text-[#23704D] text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 shadow-xs active:scale-95 transition-all"
                >
                  {copy.loginBtn}
                </button>
                <button
                  type="button"
                  onClick={() => openAuthPrompt('register')}
                  className="px-3.5 sm:px-4 py-1.5 rounded-full bg-gradient-to-b from-[#FFF06B] via-[#FFD829] to-[#E5B800] hover:brightness-105 text-[#174F36] border border-[#FFF5A6] text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 shadow active:scale-95 transition-all"
                >
                  {copy.registerBtn}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={language === 'bn' ? 'ভাষা পরিবর্তন করুন' : 'Switch language'}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:scale-105 transition-transform shrink-0 ring-1 ring-white/40"
            >
              <BangladeshFlagIcon className="w-7 h-7" />
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={language === 'bn' ? 'মেনু খুলুন' : 'Open menu'}
              className="w-9 h-9 flex items-center justify-center text-white hover:bg-white/15 rounded-lg focus-visible:outline-2 focus-visible:outline-[#FFD21E] transition-colors shrink-0"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area: Agent Dashboard OR Company Share Page OR Dedicated Game Page OR Member Pages OR Public Lobby */}
      {agentPageOpen ? (
        <AgentDashboardView
          language={language}
          session={session}
          currentAgent={currentAgent}
          agentFee={adminConfig.agentFee}
          minWithdraw={adminConfig.minWithdraw}
          paymentNumbers={{
            bKash: adminConfig.paymentNumbers.bKash,
            Nagad: adminConfig.paymentNumbers.Nagad,
          }}
          nagadEnabled={adminConfig.nagadEnabled}
          onSubmitApplication={(data) => {
            const nextId = `agt-${Date.now()}`;
            const nextApp: AgentApplication = {
              id: nextId,
              agentCode: `J9AGT${Math.floor(1000 + Math.random() * 8999)}`,
              applicantName: data.applicantName,
              phone: data.phone,
              email: data.email,
              username: session?.username,
              feeAmount: adminConfig.agentFee,
              method: data.method,
              trxId: data.trxId,
              status: 'pending',
              commissionBalance: 0,
              totalWithdrawn: 0,
              invitedCount: 0,
              teamVolume: 0,
              createdAt: new Date().toLocaleDateString(),
            };
            setAgentApplications((prev) => [nextApp, ...prev]);
            setCurrentAgentId(nextId);
          }}
          onAgentAddPlayerDeposit={(agentId, _playerName, _playerPhone, depositAmount) => {
            const commissionEarned = 229 + Math.round(depositAmount * 0.0077);
            setAgentApplications((prev) =>
              prev.map((a) =>
                a.id === agentId
                  ? {
                      ...a,
                      commissionBalance: a.commissionBalance + commissionEarned,
                      invitedCount: a.invitedCount + 1,
                      teamVolume: a.teamVolume + depositAmount,
                    }
                  : a
              )
            );
            return commissionEarned;
          }}
          onAgentWithdrawCommission={(agentId, amount, method, accountPhone) => {
            const agent = agentApplications.find((a) => a.id === agentId);
            setAgentApplications((prev) =>
              prev.map((a) =>
                a.id === agentId
                  ? {
                      ...a,
                      commissionBalance: Math.max(0, a.commissionBalance - amount),
                      totalWithdrawn: a.totalWithdrawn + amount,
                    }
                  : a
              )
            );
            setTransactions((prev) => [
              {
                id: `agw-${Date.now()}`,
                type: 'withdraw',
                channel: method,
                amount,
                bonus: 0,
                trxId: accountPhone,
                status: 'pending',
                username: agent?.applicantName || agent?.agentCode || 'Agent',
                phone: accountPhone,
                createdAt: new Date().toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              },
              ...prev.slice(0, 49),
            ]);
          }}
          onOpenChat={() => setChatOpenSignal((n) => n + 1)}
          onBack={closeAgentPage}
        />
      ) : sharePageOpen ? (
        <CompanyShareView
          language={language}
          session={session}
          shares={companyShares}
          paymentNumbers={{
            bKash: adminConfig.paymentNumbers.bKash,
            Nagad: adminConfig.paymentNumbers.Nagad,
          }}
          nagadEnabled={adminConfig.nagadEnabled}
          pricePerPercent={adminConfig.sharePricePerPercent}
          monthlyProfitPerPercent={adminConfig.shareMonthlyProfitPerPercent}
          minWithdraw={adminConfig.minWithdraw}
          autoApproveShares={adminConfig.autoApproveShares}
          onPurchaseShare={(purchase) => setCompanyShares((prev) => [purchase, ...prev])}
          onWithdrawProfit={(shareId, amount, method, accountPhone) => {
            const targetShare = companyShares.find((s) => s.id === shareId);
            setCompanyShares((prev) =>
              prev.map((s) =>
                s.id === shareId
                  ? {
                      ...s,
                      dividendWithdrawn: (s.dividendWithdrawn || 0) + amount,
                    }
                  : s
              )
            );
            setTransactions((prev) => [
              {
                id: `shw-${Date.now()}`,
                type: 'withdraw',
                channel: method,
                amount,
                bonus: 0,
                trxId: accountPhone,
                status: 'pending',
                username: targetShare?.holderName || 'Shareholder',
                phone: accountPhone,
                createdAt: new Date().toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              },
              ...prev.slice(0, 49),
            ]);
          }}
          onOpenChat={() => setChatOpenSignal((n) => n + 1)}
          onBack={closeSharePage}
        />
      ) : session && activeMemberView === 'profile' ? (
        <MemberProfileView
          language={language}
          session={session}
          transactions={transactions}
          nagadEnabled={adminConfig.nagadEnabled}
          initialSubPanel={profileSubPanel}
          onClearInitialSubPanel={() => setProfileSubPanel(null)}
          onNavigate={(v) => openMemberView(v)}
          onOpenChat={() => setChatOpenSignal((n) => n + 1)}
          onOpenAppDownload={() => setInfoModal('app')}
          onClaimVoucher={handleClaimVoucher}
          onClaimDailyReward={handleClaimDailyReward}
          onSaveBankAccount={handleSaveBankAccount}
          onChangePassword={handleChangePassword}
          onMarkInboxRead={handleMarkInboxRead}
          onLogout={() => {
            setSession(null);
            setActiveMemberView('home');
            setPendingMemberView(null);
            setHasShownDepositNotice(false);
          }}
        />
      ) : session && (activeMemberView === 'deposit' || activeMemberView === 'withdraw') ? (
        <MemberDepositView
          mode={activeMemberView}
          language={language}
          session={session}
          preselectedBonus={preselectedPromoBonus}
          paymentNumbers={{
            Nagad: adminConfig.paymentNumbers.Nagad,
            bKash: adminConfig.paymentNumbers.bKash,
          }}
          nagadEnabled={adminConfig.nagadEnabled}
          minDeposit={adminConfig.minDeposit}
          minWithdraw={adminConfig.minWithdraw}
          nagadBonusPercent={adminConfig.nagadBonusPercent}
          reloadBonusPercent={adminConfig.reloadBonusPercent}
          onModeChange={(nextMode) => setActiveMemberView(nextMode)}
          onOpenNotice={(t) => setNoticeModal(t)}
          onOpenChat={() => setChatOpenSignal((n) => n + 1)}
          onDepositSuccess={handleDepositSuccess}
          onWithdrawSuccess={handleWithdrawSuccess}
        />
      ) : session && activeMemberView === 'promotions' ? (
        <MemberPromosView
          language={language}
          onApplyPromo={(bonusKey) => {
            setPreselectedPromoBonus(bonusKey);
            openMemberView('deposit');
          }}
        />
      ) : session && activeMemberView === 'referral' ? (
        <MemberReferralView
          language={language}
          session={session}
          transactions={transactions}
          onBack={() => openMemberView('home')}
          onClaimCommission={(amount, label) => {
            setSession((prev) =>
              prev
                ? {
                    ...prev,
                    balance: prev.balance + amount,
                    bonusClaimed: prev.bonusClaimed + amount,
                  }
                : prev
            );
            setTransactions((prev) => [
              {
                id: `ref-${Date.now()}`,
                type: 'bonus',
                channel: 'Bonus',
                amount,
                bonus: 0,
                trxId: label,
                createdAt: new Date().toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              },
              ...prev.slice(0, 19),
            ]);
          }}
        />
      ) : (
        <main id="top" className="flex-1">
          {adminConfig.maintenanceMode && (
            <div className="bg-rose-600 text-white px-3 py-2 text-xs font-semibold text-center">
              {language === 'bn'
                ? 'সিস্টেম রক্ষণাবেক্ষণ চলছে — সাময়িকভাবে কিছু সেবা ধীর হতে পারে।'
                : 'Scheduled system maintenance is active — some services may be slower.'}
            </div>
          )}

          {/* Hero Promotional Banner */}
          <HeroCarousel language={language} onAction={handleBannerAction} />

          {/* Announcement Marquee Pill Bar matching Screenshot 1 */}
          <div className="max-w-7xl mx-auto px-2 sm:px-4 pt-0.5 pb-1.5">
            <div className="bg-gradient-to-r from-[#2A7E5A] via-[#34946B] to-[#267552] border border-white/25 rounded-full text-white h-8 sm:h-9 px-2.5 flex items-center gap-2 overflow-hidden shadow-sm">
              <span className="w-6 h-6 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                <Megaphone className="w-3.5 h-3.5 text-[#FFE14D]" aria-hidden="true" />
              </span>
              <div className="flex-1 overflow-hidden relative">
                <div className="animate-jaya-marquee text-xs sm:text-sm font-bold tracking-wide text-white whitespace-nowrap">
                  <span className="pr-10">
                    {language === 'bn' ? adminConfig.marqueeTextBn : adminConfig.marqueeTextEn}
                  </span>
                  <span className="pr-10" aria-hidden="true">
                    {language === 'bn' ? adminConfig.marqueeTextBn : adminConfig.marqueeTextEn}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Signature 2-Column Split: Jackpot Counter + Live Winners & 3 Right Promo Cards */}
          <SoulJackpotPromoSection
            language={language}
            onOpenReferral={() => openMemberView('referral')}
            onOpenCheckIn={() =>
              session ? openMemberView('profile', 'rewards') : openMemberView('promotions')
            }
            onOpenDeposit={() => openMemberView('deposit')}
          />

          {/* Rounded Emerald Category Tabs Row matching Screenshots 1–4 */}
          <div className="max-w-7xl mx-auto px-2 sm:px-4 pt-1 pb-1.5">
            <div className="grid grid-flow-col auto-cols-[23.2%] sm:auto-cols-[minmax(96px,1fr)] gap-2 overflow-x-auto no-scrollbar py-0.5">
              {CATEGORY_TABS.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setActiveCategory(cat.id);
                      setDrawerActiveNav(cat.id);
                    }}
                    className={`py-2 px-1.5 rounded-xl border-2 flex flex-col items-center justify-center gap-1 transition-all duration-150 shrink-0 shadow-sm ${
                      isActive
                        ? 'bg-gradient-to-b from-[#4BA97F] to-[#2F845F] text-[#FFE14D] border-white shadow-[0_4px_12px_rgba(18,75,49,0.3)]'
                        : 'bg-gradient-to-b from-[#4EA67E]/90 to-[#398D68]/95 text-white border-white/25 hover:border-white/70'
                    }`}
                  >
                    <CategoryIcon
                      id={cat.id}
                      active={isActive}
                      tone="gold-tab"
                      className="w-7 h-7 sm:w-8 sm:h-8 drop-shadow-xs"
                    />
                    <span
                      className={`text-[11px] sm:text-[13px] leading-tight whitespace-nowrap ${
                        isActive ? 'font-extrabold text-[#FFE14D]' : 'font-semibold text-white'
                      }`}
                    >
                      {language === 'bn' ? cat.labelBn : cat.labelEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Games Showcase Section */}
          <section className="max-w-7xl mx-auto px-2 sm:px-4 pt-1.5 sm:pt-2.5">
            {/* Autoplay Promotional Video Reel Directly Above the Games */}
            <SoulPromoVideoShowcase language={language} onAction={handlePromoVideoAction} />

            {/* Compact Search & Provider Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div className="relative flex-1 max-w-[260px]">
                <Search className="w-3.5 h-3.5 text-[#1B6645] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={copy.searchPlaceholder}
                  className="w-full pl-8 pr-3 py-1.5 rounded-full bg-white/85 border border-[#2C825C]/30 text-xs font-medium text-[#113D2B] placeholder:text-[#2F6F52]/70 focus:outline-none focus:bg-white focus:border-[#2C825C] shadow-xs transition-colors"
                />
              </div>

              <span className="text-xs font-bold text-[#145137] tabular-nums">
                {activeCategoryMeta
                  ? language === 'bn'
                    ? activeCategoryMeta.labelBn
                    : activeCategoryMeta.labelEn
                  : ''}{' '}
                ({filteredGames.length})
              </span>
            </div>

            {availableProviders.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedProvider('all')}
                  className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap shrink-0 border transition-all ${
                    selectedProvider === 'all'
                      ? 'bg-[#267853] text-[#FFE14D] border-[#FFE14D]/80 shadow-xs'
                      : 'bg-white/75 text-[#185A3D] border-[#2B825B]/25 hover:bg-white'
                  }`}
                >
                  {language === 'bn' ? 'সব' : 'All'}
                </button>
                {availableProviders.map((prov) => {
                  const active = selectedProvider === prov.name;
                  return (
                    <button
                      key={prov.name}
                      type="button"
                      onClick={() => setSelectedProvider(prov.name)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 border transition-all flex items-center gap-1 ${
                        active
                          ? 'bg-[#267853] text-[#FFE14D] border-[#FFE14D]/80 font-bold shadow-xs'
                          : 'bg-white/75 text-[#185A3D] border-[#2B825B]/25 hover:bg-white'
                      }`}
                    >
                      <span>{prov.name}</span>
                      <span className="text-[10px] opacity-80 tabular-nums">{prov.count}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <GameGrid
              games={filteredGames}
              language={language}
              onSelectGame={(game) => openGamePage(game)}
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
            />
          </section>

          {/* App Download Promo Card & Emerald Footer */}
          <InfoFooterSection
            language={language}
            nagadEnabled={adminConfig.nagadEnabled}
            onOpenAbout={() => setInfoModal('about')}
            onOpenShare={openSharePage}
            onOpenAgent={openAgentPage}
            onOpenAppDownload={() => setInfoModal('app')}
          />
        </main>
      )}

      {/* Signature 5-Tab Bottom Navigation Bar with Elevated Center Gold Deposit Button (Screenshots 1–4) */}
      <nav
        aria-label={language === 'bn' ? 'প্রধান নেভিগেশন বার' : 'Primary Bottom Navigation'}
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-gradient-to-b from-[#3E9A71] to-[#23704D] border-t border-white/35 shadow-[0_-6px_22px_rgba(12,56,36,0.35)] grid grid-cols-5 items-end pb-1.5 px-1"
      >
        <button
          type="button"
          onClick={() => openMemberView('home')}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 transition-colors ${
            activeMemberView === 'home' ? 'text-[#FFE14D]' : 'text-white/90 hover:text-white'
          }`}
        >
          <Home className="w-5.5 h-5.5" />
          <span className="text-[11px] font-bold leading-none">
            {language === 'bn' ? 'হোম' : 'Home'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => openMemberView('promotions')}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 transition-colors ${
            activeMemberView === 'promotions'
              ? 'text-[#FFE14D]'
              : 'text-white/90 hover:text-white'
          }`}
        >
          <Gift className="w-5.5 h-5.5" />
          <span className="text-[11px] font-bold leading-none">
            {language === 'bn' ? 'প্রমোশন' : 'Promo'}
          </span>
        </button>

        {/* Center Elevated Circular Gold Deposit Button with +১৮৮৮ Badge */}
        <div className="relative flex flex-col items-center justify-end h-full">
          <span className="pointer-events-none absolute -top-9 right-0 z-20 px-1.5 py-[2px] rounded-md bg-gradient-to-b from-[#FF7833] to-[#E63B00] text-white font-display font-black text-[10px] leading-none shadow-md border border-white/60 whitespace-nowrap">
            {language === 'bn' ? '+১৮৮৮' : '+1888'}
          </span>
          <button
            type="button"
            onClick={() => openMemberView('deposit')}
            aria-label={language === 'bn' ? 'ডিপোজিট' : 'Deposit'}
            className="absolute -top-6 w-16 h-16 rounded-full bg-gradient-to-b from-[#FFF475] via-[#FFD324] to-[#E0A800] border-[3px] border-[#FFF8B8] shadow-[0_6px_18px_rgba(12,56,36,0.45)] flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-transform"
          >
            <Wallet className="w-6 h-6 text-[#1E75C8] fill-[#53A8F5]/40" />
            <span className="text-[11px] font-black text-[#1A583B] leading-none">
              {language === 'bn' ? 'ডিপোজিট' : 'Deposit'}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => openMemberView('referral')}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 transition-colors ${
            activeMemberView === 'referral'
              ? 'text-[#FFE14D]'
              : 'text-white/90 hover:text-white'
          }`}
        >
          <UserPlus className="w-5.5 h-5.5" />
          <span className="text-[11px] font-bold leading-none">
            {language === 'bn' ? 'আমন্ত্রণ' : 'Invite'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => openMemberView('profile')}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 transition-colors ${
            activeMemberView === 'profile'
              ? 'text-[#FFE14D]'
              : 'text-white/90 hover:text-white'
          }`}
        >
          <Crown className="w-5.5 h-5.5 text-[#FFD21E]" />
          <span className="text-[11px] font-bold leading-none">
            {language === 'bn' ? 'সদস্যরা' : 'Member'}
          </span>
        </button>
      </nav>

      {/* Slide-out Navigation Drawer */}
      <SidebarDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        language={language}
        activeNav={drawerActiveNav}
        onSelectNav={handleDrawerSelect}
        onOpenAgent={openAgentPage}
      />

      {/* Auth & Registration Gate Modal */}
      <AuthWalletModal
        isOpen={authModal.open}
        initialTab={authModal.tab}
        language={language}
        session={session}
        balance={demoBalance}
        transactions={transactions}
        noticeMessage={authGateNotice}
        paymentNumbers={adminConfig.paymentNumbers}
        nagadEnabled={adminConfig.nagadEnabled}
        minDeposit={adminConfig.minDeposit}
        minWithdraw={adminConfig.minWithdraw}
        nagadBonusPercent={adminConfig.nagadBonusPercent}
        reloadBonusPercent={adminConfig.reloadBonusPercent}
        onLoginSuccess={(user) => {
          setSession(user);
          setAuthGateNotice('');
          const target = pendingMemberView;
          setPendingMemberView(null);
          window.setTimeout(() => {
            setAuthModal((prev) => ({ ...prev, open: false }));
            if (target && target !== 'home') {
              setActiveMemberView(target);
              if (target === 'deposit' && !hasShownDepositNotice) {
                setHasShownDepositNotice(true);
                setNoticeModal('important');
              }
            }
          }, 550);
        }}
        onDepositSuccess={handleDepositSuccess}
        onWithdrawSuccess={handleWithdrawSuccess}
        onLogout={() => {
          setSession(null);
          setActiveMemberView('home');
        }}
        onClose={() => {
          setPendingMemberView(null);
          setAuthGateNotice('');
          setAuthModal((prev) => ({ ...prev, open: false }));
        }}
      />

      {/* Important Notice & Deposit/Withdrawal Schedule Modals */}
      <MemberNoticesModal
        noticeType={noticeModal}
        language={language}
        onOpenChat={() => setChatOpenSignal((n) => n + 1)}
        onClose={() => setNoticeModal(null)}
      />

      {/* App Download & About Modal */}
      <PromoReferralModal
        modalType={infoModal}
        language={language}
        onClaimPromo={() => openMemberView('deposit')}
        onClose={() => setInfoModal(null)}
      />

      {/* Floating 24/7 Live Chat Support Widget */}
      <LiveChatWidget language={language} externalOpenSignal={chatOpenSignal} />
    </div>
  );
}
