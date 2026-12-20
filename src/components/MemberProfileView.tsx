import React, { useState } from 'react';
import {
  Aperture,
  AtSign,
  Check,
  CheckCircle2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Copy,
  FileText,
  Gift,
  Headset,
  History,
  LogOut,
  Medal,
  MessageSquareText,
  Pencil,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Trophy,
  UserCircle2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  BankAccountInfo,
  Language,
  UserSession,
  WalletTransaction,
} from '../types/jaya9';
import { BkashLogoSvg, NagadLogoSvg } from './MemberPaymentBadges';

export type ProfileSubPanel =
  | null
  | 'bet_record'
  | 'turnover'
  | 'transfer_record'
  | 'bonus'
  | 'transaction_record'
  | 'claim_voucher'
  | 'rewards'
  | 'personal_info'
  | 'change_password'
  | 'bank_details'
  | 'inbox'
  | 'contact_whatsapp'
  | 'contact_telegram'
  | 'contact_facebook';

interface MemberProfileViewProps {
  language: Language;
  session: UserSession;
  transactions: WalletTransaction[];
  nagadEnabled?: boolean;
  initialSubPanel?: ProfileSubPanel;
  onClearInitialSubPanel?: () => void;
  onBack?: () => void;
  onNavigate: (view: 'home' | 'deposit' | 'withdraw' | 'referral') => void;
  onOpenChat: () => void;
  onOpenAppDownload: () => void;
  onClaimVoucher: (code: string) => { ok: boolean; message: string };
  onClaimDailyReward: () => { ok: boolean; message: string };
  onSaveBankAccount: (bank: BankAccountInfo) => void;
  onChangePassword: (oldPass: string, newPass: string) => { ok: boolean; message: string };
  onMarkInboxRead: () => void;
  onLogout: () => void;
}

const AVATAR_PORTRAIT_SRC = '/src/assets/images/soul_promo_refer_1797678609500.jpg';

export const MemberProfileView: React.FC<MemberProfileViewProps> = ({
  language,
  session,
  transactions,
  nagadEnabled = false,
  initialSubPanel = null,
  onClearInitialSubPanel,
  onBack,
  onNavigate,
  onOpenChat,
  onOpenAppDownload,
  onClaimVoucher,
  onClaimDailyReward,
  onSaveBankAccount,
  onChangePassword,
  onMarkInboxRead,
  onLogout,
}) => {
  const [refreshing, setRefreshing] = useState(false);
  const [copiedUser, setCopiedUser] = useState(false);
  const [nickname, setNickname] = useState(session.username);
  const [editingNickname, setEditingNickname] = useState(false);
  const [subPanel, setSubPanel] = useState<ProfileSubPanel>(initialSubPanel);

  // Sub-form states
  const [voucherCode, setVoucherCode] = useState('');
  const [voucherMsg, setVoucherMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [rewardMsg, setRewardMsg] = useState<string | null>(null);
  const [bankMethod, setBankMethod] = useState<'Nagad' | 'bKash'>(
    nagadEnabled && session.bankAccount?.method === 'Nagad' ? 'Nagad' : 'bKash'
  );
  const [bankNumber, setBankNumber] = useState(
    session.bankAccount?.number ?? session.phone ?? ''
  );
  const [bankHolder, setBankHolder] = useState(
    session.bankAccount?.holderName ?? session.username
  );
  const [bankSaved, setBankSaved] = useState(false);

  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passMsg, setPassMsg] = useState<{ ok: boolean; text: string } | null>(null);

  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  React.useEffect(() => {
    if (initialSubPanel) {
      setSubPanel(initialSubPanel);
      if (initialSubPanel === 'inbox') onMarkInboxRead();
      onClearInitialSubPanel?.();
    }
  }, [initialSubPanel, onClearInitialSubPanel, onMarkInboxRead]);

  const unreadCount = (session.inboxMessages || []).filter((m) => !m.read).length;
  const joinedDate = new Date().toISOString().slice(0, 10);

  const openSubPanel = (panel: ProfileSubPanel) => {
    setVoucherMsg(null);
    setRewardMsg(null);
    setBankSaved(false);
    setPassMsg(null);
    setSubPanel(panel);
    if (panel === 'inbox') onMarkInboxRead();
  };

  const handleCopyUsername = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(session.username).catch(() => {});
    }
    setCopiedUser(true);
    window.setTimeout(() => setCopiedUser(false), 1600);
  };

  const memberTiles: Array<{
    id: string;
    labelBn: string;
    labelEn: string;
    badge?: number;
    icon: React.ReactNode;
    onClick: () => void;
  }> = [
    {
      id: 'rewards',
      labelBn: 'আমার পুরস্কার',
      labelEn: 'My Rewards',
      badge: 4,
      icon: <Trophy className="w-7 h-7 stroke-[1.9]" />,
      onClick: () => openSubPanel('rewards'),
    },
    {
      id: 'bet_record',
      labelBn: 'বাজির ইতিহাস',
      labelEn: 'Bet History',
      icon: <Aperture className="w-7 h-7 stroke-[1.9]" />,
      onClick: () => openSubPanel('bet_record'),
    },
    {
      id: 'pnl',
      labelBn: 'লাভ এবং লস',
      labelEn: 'Profit & Loss',
      icon: <FileText className="w-7 h-7 stroke-[1.9]" />,
      onClick: () => openSubPanel('turnover'),
    },
    {
      id: 'deposit_record',
      labelBn: 'জমা রেকর্ড',
      labelEn: 'Deposit Record',
      icon: <ClipboardList className="w-7 h-7 stroke-[1.9]" />,
      onClick: () => openSubPanel('transfer_record'),
    },
    {
      id: 'withdraw_record',
      labelBn: 'উত্তোলন রেকর্ড',
      labelEn: 'Withdraw Record',
      icon: <ClipboardList className="w-7 h-7 stroke-[1.9]" />,
      onClick: () => openSubPanel('transaction_record'),
    },
    {
      id: 'tx_history',
      labelBn: 'লেনদেনের ইতিহাস',
      labelEn: 'Transactions',
      icon: <History className="w-7 h-7 stroke-[1.9]" />,
      onClick: () => openSubPanel('transaction_record'),
    },
    {
      id: 'account_info',
      labelBn: 'আমার অ্যাকাউন্ট',
      labelEn: 'My Account',
      icon: <UserCircle2 className="w-7 h-7 stroke-[1.9]" />,
      onClick: () => openSubPanel('personal_info'),
    },
    {
      id: 'security',
      labelBn: 'সুরক্ষা কেন্দ্র',
      labelEn: 'Security',
      icon: <ShieldCheck className="w-7 h-7 stroke-[1.9]" />,
      onClick: () => openSubPanel('change_password'),
    },
    {
      id: 'invite',
      labelBn: 'বন্ধুদের আমন্ত্রণ জানান',
      labelEn: 'Invite Friends',
      icon: <UserPlus className="w-7 h-7 stroke-[1.9]" />,
      onClick: () => onNavigate('referral'),
    },
    {
      id: 'mission',
      labelBn: 'মিশন',
      labelEn: 'Missions',
      badge: 3,
      icon: <Gift className="w-7 h-7 stroke-[1.9]" />,
      onClick: () => openSubPanel('claim_voucher'),
    },
    {
      id: 'rebate',
      labelBn: 'রিবেট',
      labelEn: 'Rebate',
      icon: <RefreshCw className="w-7 h-7 stroke-[1.9]" />,
      onClick: () => openSubPanel('bonus'),
    },
    {
      id: 'mail',
      labelBn: 'মেইল',
      labelEn: 'Inbox',
      badge: unreadCount > 0 ? unreadCount : 1,
      icon: <AtSign className="w-7 h-7 stroke-[1.9]" />,
      onClick: () => openSubPanel('inbox'),
    },
    {
      id: 'feedback',
      labelBn: 'পরামর্শ',
      labelEn: 'Feedback',
      icon: <MessageSquareText className="w-7 h-7 stroke-[1.9]" />,
      onClick: onOpenChat,
    },
    {
      id: 'download',
      labelBn: 'অ্যাপ ডাউনলোড করুন',
      labelEn: 'Download App',
      icon: <Smartphone className="w-7 h-7 stroke-[1.9]" />,
      onClick: onOpenAppDownload,
    },
    {
      id: 'support',
      labelBn: 'কাস্টমার সার্ভিস',
      labelEn: 'Live Support',
      icon: <Headset className="w-7 h-7 stroke-[1.9]" />,
      onClick: onOpenChat,
    },
    {
      id: 'logout',
      labelBn: 'লগআউট',
      labelEn: 'Logout',
      icon: <LogOut className="w-7 h-7 stroke-[1.9]" />,
      onClick: onLogout,
    },
  ];

  return (
    <div className="min-h-screen bg-[#0E6A3A] bg-gradient-to-b from-[#0E6A3A] via-[#136E3E] to-[#1D7F49] pb-20 text-white animate-sul-view-enter">
      {/* Top Dark-Emerald Header Bar matching Screenshots */}
      <header className="sticky top-0 z-30 h-13 bg-[#2D3D35] bg-gradient-to-r from-[#2D3D35] via-[#314A3E] to-[#264134] px-3 flex items-center justify-between shadow-sm">
        <button
          type="button"
          onClick={() => (onBack ? onBack() : onNavigate('home'))}
          aria-label={language === 'bn' ? 'পিছনে যান' : 'Back'}
          className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-white/15 active:scale-95 transition-all"
        >
          <ChevronLeft className="w-7 h-7 stroke-[2.4]" />
        </button>
        <h1 className="font-bold text-xl tracking-wide text-white">
          {language === 'bn' ? 'আমার অ্যাকাউন্ট' : 'My Account'}
        </h1>
        <div className="w-9 h-9" aria-hidden="true" />
      </header>

      <div className="max-w-lg mx-auto">
        {/* Top Silver-White VIP Member Card matching Screenshots */}
        <section className="relative rounded-b-[22px] overflow-hidden bg-gradient-to-br from-[#F4F7F6] via-[#E9EFEE] to-[#D4DFDD] text-[#111827] shadow-[0_10px_28px_rgba(4,40,22,0.32)] px-4 pt-9 pb-5">
          {/* Top-Right Red Check-In Ribbon Button ("সাইন ইন >") */}
          <button
            type="button"
            onClick={() => openSubPanel('rewards')}
            className="absolute top-0 right-0 z-10 h-9 pl-4 pr-3 rounded-bl-2xl bg-gradient-to-r from-[#E11D48] to-[#D62839] hover:brightness-105 active:scale-95 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow transition-all"
          >
            <CheckSquare className="w-4 h-4" />
            <span>{language === 'bn' ? 'সাইন ইন' : 'Sign In'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Subtle Watermark Medal SVG on the right */}
          <svg
            viewBox="0 0 120 120"
            className="absolute -right-4 top-8 w-36 h-36 text-[#B6C5C1]/35 pointer-events-none"
            fill="currentColor"
            aria-hidden="true"
          >
            <circle cx="60" cy="48" r="36" />
            <polygon points="60,24 67,41 85,42 71,53 76,71 60,61 44,71 49,53 35,42 53,41" fill="#E9EFEE" />
          </svg>

          {/* Profile Avatar + VIP Badge + Details Row */}
          <div className="relative z-10 flex items-center gap-4">
            <div className="relative w-22 h-22 sm:w-24 sm:h-24 rounded-full border-4 border-white shadow-md overflow-hidden bg-[#5B1C4E] shrink-0">
              <img
                src={AVATAR_PORTRAIT_SRC}
                alt={session.username}
                referrerPolicy="no-referrer"
                className="absolute max-w-none w-[356%] h-[200%] -left-[238%] -top-[16%]"
              />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              {/* Silver VIP0 Pill */}
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#8E9694] to-[#6E7674] text-white text-xs font-extrabold shadow-xs">
                <Medal className="w-3.5 h-3.5 text-[#FFE066]" />
                <span>VIP0</span>
              </div>

              {/* Bold Username + Copy */}
              <div className="flex items-center gap-2 min-w-0">
                <h2 className="font-display font-extrabold text-lg sm:text-xl text-[#111827] truncate">
                  {session.username}
                </h2>
                <button
                  type="button"
                  onClick={handleCopyUsername}
                  aria-label={language === 'bn' ? 'ইউজারনেম কপি করুন' : 'Copy username'}
                  className="text-[#1F2937] hover:text-[#0E6A3A] shrink-0 active:scale-90 transition-transform"
                >
                  {copiedUser ? (
                    <Check className="w-4 h-4 text-emerald-600 stroke-[2.8]" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Nickname Row with Inline Edit */}
              <div className="flex items-center gap-1.5 text-xs sm:text-[13px] text-[#5F6966]">
                {editingNickname ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setEditingNickname(false);
                    }}
                    className="flex items-center gap-1"
                  >
                    <input
                      type="text"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      autoFocus
                      className="w-28 px-1.5 py-0.5 rounded bg-white border border-emerald-500 text-xs text-[#111827] focus:outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Save nickname"
                      className="text-emerald-700 font-bold"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </form>
                ) : (
                  <>
                    <span className="truncate">
                      {language === 'bn' ? 'ডাকনাম:' : 'Nickname:'}{' '}
                      <strong className="font-semibold text-[#4B5553]">{nickname}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingNickname(true)}
                      aria-label={language === 'bn' ? 'ডাকনাম পরিবর্তন করুন' : 'Edit nickname'}
                      className="text-[#6B7472] hover:text-[#0E6A3A]"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>

              {/* Joined Date */}
              <p className="text-xs sm:text-[13px] text-[#5F6966] tabular-nums">
                {language === 'bn' ? 'যোগদান করেছেন:' : 'Joined:'}{' '}
                <strong className="font-semibold text-[#4B5553]">{joinedDate}</strong>
              </p>
            </div>
          </div>

          {/* Live Balance Row + Refresh Button */}
          <div className="relative z-10 mt-4 flex items-center justify-between px-1">
            <div className="font-display font-extrabold text-[22px] sm:text-2xl text-[#3B4240] tabular-nums tracking-tight">
              ৳ {session.balance.toFixed(2)}
            </div>
            <button
              type="button"
              onClick={() => {
                setRefreshing(true);
                window.setTimeout(() => setRefreshing(false), 550);
              }}
              aria-label={language === 'bn' ? 'ব্যালেন্স রিফ্রেশ করুন' : 'Refresh balance'}
              className="w-8 h-8 rounded-full hover:bg-black/5 flex items-center justify-center text-[#78827F]"
            >
              <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* 3 White Pill Action Buttons: জমা দিন | উত্তোলন | আমার কার্ড */}
          <div className="relative z-10 mt-4 grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('deposit')}
              className="h-9.5 rounded-full bg-gradient-to-b from-white to-[#EDF1F0] border border-white shadow-[0_3px_8px_rgba(15,23,42,0.12)] text-[#1F2937] font-bold text-xs sm:text-sm hover:brightness-98 active:scale-95 transition-all"
            >
              {language === 'bn' ? 'জমা দিন' : 'Deposit'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('withdraw')}
              className="h-9.5 rounded-full bg-gradient-to-b from-white to-[#EDF1F0] border border-white shadow-[0_3px_8px_rgba(15,23,42,0.12)] text-[#1F2937] font-bold text-xs sm:text-sm hover:brightness-98 active:scale-95 transition-all"
            >
              {language === 'bn' ? 'উত্তোলন' : 'Withdraw'}
            </button>
            <button
              type="button"
              onClick={() => openSubPanel('bank_details')}
              className="h-9.5 rounded-full bg-gradient-to-b from-white to-[#EDF1F0] border border-white shadow-[0_3px_8px_rgba(15,23,42,0.12)] text-[#1F2937] font-bold text-xs sm:text-sm hover:brightness-98 active:scale-95 transition-all"
            >
              {language === 'bn' ? 'আমার কার্ড' : 'My Card'}
            </button>
          </div>
        </section>

        {/* Gold Member Center Badge ("সদস্য সেন্টার") */}
        <div className="px-4 pt-5 pb-3.5">
          <span className="inline-block px-4 py-1 rounded-full bg-gradient-to-b from-[#FFF176] to-[#EDC11D] text-[#113D2B] font-extrabold text-xs sm:text-[13px] shadow-md">
            {language === 'bn' ? 'সদস্য সেন্টার' : 'Member Center'}
          </span>
        </div>

        {/* 4×4 Circular Light-Sage Icon Grid matching Both Screenshots */}
        <section className="px-3 grid grid-cols-4 gap-y-5 gap-x-2">
          {memberTiles.map((tile) => (
            <button
              key={tile.id}
              type="button"
              onClick={tile.onClick}
              className="flex flex-col items-center gap-2 text-center group"
            >
              <div className="relative w-14 h-14 sm:w-15 sm:h-15 rounded-full bg-gradient-to-b from-[#CDE6D2] to-[#B0D6B9] border-2 border-white/55 text-[#C89632] shadow-[inset_0_2px_6px_rgba(255,255,255,0.6),0_4px_10px_rgba(5,40,22,0.22)] flex items-center justify-center group-active:scale-92 transition-transform">
                {tile.icon}
                {tile.badge && tile.badge > 0 ? (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[21px] h-[21px] px-1 rounded-full bg-[#FF2438] text-white text-[11px] font-extrabold flex items-center justify-center shadow border border-white/70">
                    {tile.badge}
                  </span>
                ) : null}
              </div>
              <span className="text-[12px] sm:text-[12.5px] font-bold text-white leading-[1.22] drop-shadow-xs">
                {language === 'bn' ? tile.labelBn : tile.labelEn}
              </span>
            </button>
          ))}
        </section>
      </div>

      {/* Cohesive Emerald Sub-Panel Modal */}
      {subPanel && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-white overflow-hidden shadow-2xl max-h-[85vh] flex flex-col">
            <div className="bg-gradient-to-r from-[#0E6A3A] to-[#1D7F49] text-white px-4 py-3 flex items-center justify-between shrink-0">
              <h4 className="font-bold text-sm sm:text-base">
                {subPanel === 'bet_record' &&
                  (language === 'bn' ? 'বাজির ইতিহাস' : 'Bet History')}
                {subPanel === 'turnover' &&
                  (language === 'bn' ? 'লাভ এবং লস / টার্নওভার' : 'Profit & Loss')}
                {subPanel === 'transfer_record' &&
                  (language === 'bn' ? 'জমা রেকর্ড' : 'Deposit Record')}
                {subPanel === 'bonus' && (language === 'bn' ? 'রিবেট ও বোনাস' : 'Rebate & Bonus')}
                {subPanel === 'transaction_record' &&
                  (language === 'bn' ? 'লেনদেনের ইতিহাস' : 'Transaction History')}
                {subPanel === 'claim_voucher' && (language === 'bn' ? 'মিশন ও ভাউচার' : 'Missions')}
                {subPanel === 'rewards' &&
                  (language === 'bn' ? 'আমার পুরস্কার ও সাইন ইন' : 'My Rewards')}
                {subPanel === 'personal_info' &&
                  (language === 'bn' ? 'আমার অ্যাকাউন্ট তথ্য' : 'Account Info')}
                {subPanel === 'change_password' &&
                  (language === 'bn' ? 'সুরক্ষা কেন্দ্র' : 'Security Center')}
                {subPanel === 'bank_details' && (language === 'bn' ? 'আমার কার্ড' : 'My Card')}
                {subPanel === 'inbox' && (language === 'bn' ? 'মেইল ইনবক্স' : 'Inbox Messages')}
                {subPanel === 'contact_whatsapp' && 'WhatsApp Support'}
                {subPanel === 'contact_telegram' && 'Telegram Channel'}
                {subPanel === 'contact_facebook' && 'Facebook Community'}
              </h4>
              <button
                type="button"
                onClick={() => setSubPanel(null)}
                aria-label="Close"
                className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-3 text-xs sm:text-sm text-[#1E2235]">
              {subPanel === 'bet_record' && (
                <div className="space-y-2">
                  {(session.betRecords || []).length === 0 ? (
                    <p className="text-center text-slate-500 py-6">
                      {language === 'bn'
                        ? 'এখনো কোনো বাজির রেকর্ড নেই। গেম খেললে এখানে দেখা যাবে।'
                        : 'No bet records yet. Play any game to view history here.'}
                    </p>
                  ) : (
                    (session.betRecords || []).map((b) => (
                      <div
                        key={b.id}
                        className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between"
                      >
                        <div>
                          <div className="font-bold">{b.gameTitle}</div>
                          <div className="text-[11px] text-slate-500">{b.createdAt}</div>
                        </div>
                        <div className="text-right tabular-nums">
                          <div className="text-xs text-slate-600">Stake: ৳{b.stake}</div>
                          <div
                            className={`font-bold ${
                              b.payout >= b.stake ? 'text-emerald-600' : 'text-rose-600'
                            }`}
                          >
                            Payout: ৳{b.payout}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {subPanel === 'turnover' && (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-600">
                      {language === 'bn' ? 'মোট প্রয়োজনীয় টার্নওভার:' : 'Required Turnover:'}
                    </span>
                    <strong className="tabular-nums">
                      ৳ {(session.turnoverRequired ?? 0).toFixed(2)}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">
                      {language === 'bn' ? 'সম্পন্ন টার্নওভার:' : 'Completed Turnover:'}
                    </span>
                    <strong className="text-emerald-600 tabular-nums">
                      ৳ {(session.turnoverCompleted ?? 0).toFixed(2)}
                    </strong>
                  </div>
                </div>
              )}

              {(subPanel === 'transfer_record' ||
                subPanel === 'transaction_record' ||
                subPanel === 'bonus') && (
                <div className="space-y-2">
                  {transactions.filter((t) =>
                    subPanel === 'bonus'
                      ? t.bonus > 0 || t.type === 'voucher' || t.type === 'bonus'
                      : subPanel === 'transfer_record'
                      ? t.type === 'deposit'
                      : true
                  ).length === 0 ? (
                    <p className="text-center text-slate-500 py-6">
                      {language === 'bn' ? 'কোনো রেকর্ড পাওয়া যায়নি।' : 'No records found.'}
                    </p>
                  ) : (
                    transactions
                      .filter((t) =>
                        subPanel === 'bonus'
                          ? t.bonus > 0 || t.type === 'voucher' || t.type === 'bonus'
                          : subPanel === 'transfer_record'
                          ? t.type === 'deposit'
                          : true
                      )
                      .map((tx) => (
                        <div
                          key={tx.id}
                          className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between"
                        >
                          <div>
                            <div className="font-bold">
                              {tx.type.toUpperCase()} ({tx.channel})
                            </div>
                            <div className="text-[11px] text-slate-500 font-mono">
                              {tx.trxId} · {tx.createdAt}
                            </div>
                          </div>
                          <div className="text-right tabular-nums">
                            <div
                              className={`font-bold ${
                                tx.type === 'withdraw' ? 'text-rose-600' : 'text-emerald-600'
                              }`}
                            >
                              {tx.type === 'withdraw' ? '-' : '+'}৳{tx.amount.toLocaleString()}
                            </div>
                            {tx.bonus > 0 && (
                              <div className="text-[11px] text-amber-600 font-semibold">
                                +৳{tx.bonus} bonus
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                  )}
                </div>
              )}

              {subPanel === 'claim_voucher' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const res = onClaimVoucher(voucherCode);
                    setVoucherMsg({ ok: res.ok, text: res.message });
                    if (res.ok) setVoucherCode('');
                  }}
                  className="space-y-3"
                >
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                    {language === 'bn'
                      ? 'প্রোমো কোড লিখুন: WELCOME500 (৳৫০০) অথবা 3XBET100 (৳১০০)'
                      : 'Try promo codes: WELCOME500 (৳500) or 3XBET100 (৳100)'}
                  </div>
                  <input
                    type="text"
                    required
                    value={voucherCode}
                    onChange={(e) => setVoucherCode(e.target.value)}
                    placeholder="WELCOME500"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-mono uppercase focus:outline-none focus:border-[#0E6A3A]"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#0E6A3A] text-white font-bold"
                  >
                    {language === 'bn' ? 'ভাউচার দাবি করুন' : 'Claim Voucher'}
                  </button>
                  {voucherMsg && (
                    <div
                      className={`p-2.5 rounded-xl text-xs ${
                        voucherMsg.ok
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-rose-50 text-rose-800 border border-rose-200'
                      }`}
                    >
                      {voucherMsg.text}
                    </div>
                  )}
                </form>
              )}

              {subPanel === 'rewards' && (
                <div className="space-y-3 text-center py-2">
                  <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-600 mx-auto flex items-center justify-center">
                    <Gift className="w-7 h-7" />
                  </div>
                  <p className="text-slate-700 font-medium">
                    {language === 'bn'
                      ? 'দৈনিক সাইন-ইন পুরস্কার হিসেবে আপনার অ্যাকাউন্টে ৳৫০ ফ্রি বোনাস সংগ্রহ করুন!'
                      : 'Claim your daily check-in reward of ৳50 bonus credit!'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const res = onClaimDailyReward();
                      setRewardMsg(res.message);
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#0E6A3A] text-white font-bold"
                  >
                    {language === 'bn' ? '৳৫০ পুরস্কার সংগ্রহ করুন' : 'Collect ৳50 Reward'}
                  </button>
                  {rewardMsg && (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
                      {rewardMsg}
                    </div>
                  )}
                </div>
              )}

              {subPanel === 'personal_info' && (
                <div className="space-y-2.5">
                  <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-slate-500">
                      {language === 'bn' ? 'ইউজারনেম' : 'Username'}
                    </span>
                    <strong>{session.username}</strong>
                  </div>
                  <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-slate-500">
                      {language === 'bn' ? 'মোবাইল নম্বর' : 'Phone'}
                    </span>
                    <strong className="tabular-nums">{session.phone}</strong>
                  </div>
                  <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-slate-500">
                      {language === 'bn' ? 'রেফারেল কোড' : 'Referral Code'}
                    </span>
                    <strong className="font-mono">{session.referralCode || 'SUL777VIP'}</strong>
                  </div>
                  <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-slate-500">
                      {language === 'bn' ? 'স্ট্যাটাস' : 'Status'}
                    </span>
                    <strong className="text-emerald-600">
                      {language === 'bn' ? 'ভেরিফাইড সদস্য (VIP0)' : 'Verified Member (VIP0)'}
                    </strong>
                  </div>
                </div>
              )}

              {subPanel === 'change_password' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const res = onChangePassword(oldPass, newPass);
                    setPassMsg({ ok: res.ok, text: res.message });
                    if (res.ok) {
                      setOldPass('');
                      setNewPass('');
                    }
                  }}
                  className="space-y-3"
                >
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {language === 'bn' ? 'বর্তমান পাসওয়ার্ড' : 'Current Password'}
                    </label>
                    <input
                      type="password"
                      required
                      value={oldPass}
                      onChange={(e) => setOldPass(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {language === 'bn' ? 'নতুন পাসওয়ার্ড' : 'New Password'}
                    </label>
                    <input
                      type="password"
                      required
                      minLength={4}
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#0E6A3A] text-white font-bold"
                  >
                    {language === 'bn' ? 'পাসওয়ার্ড আপডেট করুন' : 'Update Password'}
                  </button>
                  {passMsg && (
                    <div
                      className={`p-2.5 rounded-xl text-xs ${
                        passMsg.ok
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-rose-50 text-rose-800 border border-rose-200'
                      }`}
                    >
                      {passMsg.text}
                    </div>
                  )}
                </form>
              )}

              {subPanel === 'bank_details' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onSaveBankAccount({
                      method: bankMethod,
                      number: bankNumber.trim(),
                      holderName: bankHolder.trim() || session.username,
                    });
                    setBankSaved(true);
                  }}
                  className="space-y-3"
                >
                  <div className="grid grid-cols-2 gap-2">
                    {(['Nagad', 'bKash'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setBankMethod(m)}
                        className={`py-2 px-3 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 ${
                          bankMethod === m
                            ? 'bg-[#0E6A3A] text-white border-[#0E6A3A]'
                            : 'border-slate-300 text-slate-700'
                        }`}
                      >
                        {m === 'Nagad' ? (
                          <NagadLogoSvg className="w-6 h-6" />
                        ) : (
                          <BkashLogoSvg className="w-6 h-6" />
                        )}
                        <span>{m}</span>
                      </button>
                    ))}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {language === 'bn' ? 'ওয়ালেট নম্বর' : 'Wallet Number'}
                    </label>
                    <input
                      type="tel"
                      required
                      value={bankNumber}
                      onChange={(e) => setBankNumber(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {language === 'bn' ? 'একাউন্ট হোল্ডারের নাম' : 'Account Holder Name'}
                    </label>
                    <input
                      type="text"
                      required
                      value={bankHolder}
                      onChange={(e) => setBankHolder(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#0E6A3A] text-white font-bold"
                  >
                    {language === 'bn' ? 'কার্ড সংরক্ষণ করুন' : 'Save Card'}
                  </button>
                  {bankSaved && (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>
                        {language === 'bn' ? 'ব্যাংক কার্ড সংরক্ষিত হয়েছে!' : 'Card saved!'}
                      </span>
                    </div>
                  )}
                </form>
              )}

              {subPanel === 'inbox' && (
                <div className="space-y-2.5">
                  {(session.inboxMessages || []).length === 0 ? (
                    <p className="text-center text-slate-500 py-6">
                      {language === 'bn' ? 'কোনো নতুন বার্তা নেই।' : 'No messages yet.'}
                    </p>
                  ) : (
                    (session.inboxMessages || []).map((msg) => (
                      <div
                        key={msg.id}
                        className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-[#0E6A3A]">
                            {language === 'bn' ? msg.titleBn : msg.titleEn}
                          </strong>
                          <span className="text-[10px] text-slate-500">{msg.createdAt}</span>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          {language === 'bn' ? msg.bodyBn : msg.bodyEn}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {(subPanel === 'contact_whatsapp' ||
                subPanel === 'contact_telegram' ||
                subPanel === 'contact_facebook') && (
                <div className="space-y-3 text-center py-2">
                  <p className="text-slate-700 leading-relaxed">
                    {language === 'bn'
                      ? 'আমাদের অফিসিয়াল ২৪/৭ সাপোর্ট টিম সবসময় আপনার সহায়তায় প্রস্তুত।'
                      : 'Our official 24/7 support team is ready to assist you.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubPanel(null);
                      onOpenChat();
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#0E6A3A] text-white font-bold"
                  >
                    {language === 'bn' ? '২৪/৭ লাইভ চ্যাটে কথা বলুন' : 'Open 24/7 Live Chat'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
