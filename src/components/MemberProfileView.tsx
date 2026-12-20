import React, { useState } from 'react';
import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Facebook,
  Gift,
  HandCoins,
  Headphones,
  History,
  LockKeyhole,
  LogOut,
  Mail,
  MessageCircle,
  Network,
  RefreshCw,
  Send,
  Smartphone,
  UserCheck,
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

export const MemberProfileView: React.FC<MemberProfileViewProps> = ({
  language,
  session,
  transactions,
  nagadEnabled = false,
  initialSubPanel = null,
  onClearInitialSubPanel,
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
  const [hideBalance, setHideBalance] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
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
    if (initialSubPanel) {
      setSubPanel(initialSubPanel);
      if (initialSubPanel === 'inbox') onMarkInboxRead();
      onClearInitialSubPanel?.();
    }
  }, [initialSubPanel, onClearInitialSubPanel, onMarkInboxRead]);

  const initialLetter = (session.username?.trim()?.[0] || 'U').toUpperCase();
  const unreadCount = (session.inboxMessages || []).filter((m) => !m.read).length;

  const openSubPanel = (panel: ProfileSubPanel) => {
    setVoucherMsg(null);
    setRewardMsg(null);
    setBankSaved(false);
    setPassMsg(null);
    setSubPanel(panel);
    if (panel === 'inbox') onMarkInboxRead();
  };

  const TileButton: React.FC<{
    icon: React.ReactNode;
    label: string;
    filled?: boolean;
    badge?: number;
    onClick: () => void;
  }> = ({ icon, label, filled = false, badge, onClick }) => (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center gap-1.5 text-center group"
    >
      <div
        className={`relative w-11 h-11 rounded-lg flex items-center justify-center transition-transform group-active:scale-95 ${
          filled
            ? 'bg-[#ED6E0A] text-white shadow-xs'
            : 'bg-white border border-slate-100 text-[#ED6E0A] shadow-2xs'
        }`}
      >
        {icon}
        {badge && badge > 0 ? (
          <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center">
            {badge}
          </span>
        ) : null}
      </div>
      <span className="text-[11.5px] leading-tight text-[#374151] font-medium max-w-[72px]">
        {label}
      </span>
    </button>
  );

  const SectionCard: React.FC<{ title: string; children: React.ReactNode }> = ({
    title,
    children,
  }) => (
    <section className="bg-[#F2F3F5] rounded-md overflow-hidden shadow-2xs border border-slate-200/70">
      <div className="bg-white px-3 py-2 border-b border-slate-200/80 flex items-center gap-2">
        <span className="w-1 h-4 bg-[#182885] rounded-xs shrink-0" />
        <h3 className="text-sm font-medium text-[#1E2235]">{title}</h3>
      </div>
      <div className="p-3.5 grid grid-cols-4 gap-y-4 gap-x-2">{children}</div>
    </section>
  );

  return (
    <div className="bg-[#E5E7EB] min-h-screen pb-24">
      {/* Top Purple Orb Header matching Screenshot 2 */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#6457D1] via-[#4C3AB6] to-[#231874] px-4 pt-6 pb-8 rounded-b-[28px] shadow-md">
        {/* Decorative 3D Orbs */}
        <div className="absolute -top-8 -left-8 w-28 h-28 rounded-full bg-white/10 pointer-events-none" />
        <div className="absolute top-3 left-1/2 -translate-x-1/4 w-24 h-24 rounded-full bg-white/10 pointer-events-none" />
        <div className="absolute top-1 right-10 w-10 h-10 rounded-full bg-white/10 pointer-events-none" />

        {/* Close X Circle top-right */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          aria-label="Close Profile"
          className="absolute top-0 right-0 w-12 h-12 rounded-bl-full bg-white/85 hover:bg-white text-slate-600 flex items-center justify-center pl-1 pb-1 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="relative z-10 flex items-center gap-4 max-w-xl mx-auto">
          <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-full bg-[#09090B] flex items-center justify-center shadow-lg shrink-0 border-2 border-white/15">
            <span className="font-display font-black text-3xl sm:text-4xl text-[#ED6E0A]">
              {initialLetter}
            </span>
          </div>
          <div className="min-w-0">
            <div className="text-base sm:text-lg font-bold text-[#111827] bg-white/15 backdrop-blur-xs px-3 py-0.5 rounded-md inline-block truncate max-w-full">
              {session.username}
            </div>
            <div className="text-xs text-white/80 mt-1 font-medium tabular-nums">
              {session.phone} · VIP 1
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-xl mx-auto px-2.5 pt-2.5 space-y-2.5">
        {/* Main Wallet Bar with Refresh & Eye Toggle matching Screenshot 2 */}
        <div className="bg-[#F2F3F5] rounded-md px-3.5 py-2.5 flex items-center justify-between border border-slate-200/80 shadow-2xs">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-[#ED6E0A]">
              {language === 'bn' ? 'প্রধান ওয়ালেট' : 'Main Wallet'}
            </span>
            <button
              type="button"
              onClick={() => {
                setRefreshing(true);
                window.setTimeout(() => setRefreshing(false), 500);
              }}
              aria-label="Refresh wallet"
              className="text-[#ED6E0A] p-1 rounded hover:bg-orange-100/60"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setHideBalance((prev) => !prev)}
              aria-label="Toggle balance visibility"
              className="text-[#ED6E0A] p-1 rounded hover:bg-orange-100/60"
            >
              {hideBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <span className="font-display font-bold text-base text-slate-600 tabular-nums">
            {hideBalance ? '৳ *.**' : `৳ ${session.balance.toFixed(2)}`}
          </span>
        </div>

        {/* তহবিল (Funds) */}
        <SectionCard title={language === 'bn' ? 'তহবিল' : 'Funds'}>
          <TileButton
            filled
            icon={<ArrowDownToLine className="w-6 h-6" />}
            label={language === 'bn' ? 'আমানত' : 'Deposit'}
            onClick={() => onNavigate('deposit')}
          />
          <TileButton
            filled
            icon={<ArrowUpFromLine className="w-6 h-6" />}
            label={language === 'bn' ? 'উত্তোলন' : 'Withdraw'}
            onClick={() => onNavigate('withdraw')}
          />
        </SectionCard>

        {/* ইতিহাস (History) */}
        <SectionCard title={language === 'bn' ? 'ইতিহাস' : 'History'}>
          <TileButton
            icon={<History className="w-6 h-6" />}
            label={language === 'bn' ? 'বাজি রেকর্ড' : 'Betting Record'}
            onClick={() => openSubPanel('bet_record')}
          />
          <TileButton
            icon={<Clock className="w-6 h-6" />}
            label={language === 'bn' ? 'টার্নওভার' : 'Turnover'}
            onClick={() => openSubPanel('turnover')}
          />
          <TileButton
            icon={<ArrowLeftRight className="w-6 h-6" />}
            label={language === 'bn' ? 'স্থানান্তর রেকর্ড' : 'Transfer Record'}
            onClick={() => openSubPanel('transfer_record')}
          />
          <TileButton
            icon={<Gift className="w-6 h-6" />}
            label={language === 'bn' ? 'বোনাস' : 'Bonus'}
            onClick={() => openSubPanel('bonus')}
          />
          <TileButton
            icon={<RefreshCw className="w-6 h-6" />}
            label={language === 'bn' ? 'লেনদেন রেকর্ড' : 'Transaction Record'}
            onClick={() => openSubPanel('transaction_record')}
          />
        </SectionCard>

        {/* ঘটনা (Events) */}
        <SectionCard title={language === 'bn' ? 'ঘটনা' : 'Events'}>
          <TileButton
            icon={<HandCoins className="w-6 h-6" />}
            label={language === 'bn' ? 'দাবি ভাউচার' : 'Claim Voucher'}
            onClick={() => openSubPanel('claim_voucher')}
          />
          <TileButton
            icon={<CalendarCheck2 className="w-6 h-6" />}
            label={language === 'bn' ? 'পুরস্কার' : 'Rewards'}
            onClick={() => openSubPanel('rewards')}
          />
        </SectionCard>

        {/* প্রোফাইল (Profile) */}
        <SectionCard title={language === 'bn' ? 'প্রোফাইল' : 'Profile'}>
          <TileButton
            icon={<UserCheck className="w-6 h-6" />}
            label={language === 'bn' ? 'ব্যাক্তিগত তথ্য' : 'Personal Info'}
            onClick={() => openSubPanel('personal_info')}
          />
          <TileButton
            icon={<LockKeyhole className="w-6 h-6" />}
            label={language === 'bn' ? 'পাসওয়ার্ড পরিবর্তন করুন' : 'Change Password'}
            onClick={() => openSubPanel('change_password')}
          />
          <TileButton
            icon={<UserCheck className="w-6 h-6" />}
            label={language === 'bn' ? 'ব্যাংক বিবরণ' : 'Bank Details'}
            onClick={() => openSubPanel('bank_details')}
          />
          <TileButton
            icon={<Mail className="w-6 h-6" />}
            label={language === 'bn' ? 'ইনবক্স বার্তা' : 'Inbox Messages'}
            badge={unreadCount}
            onClick={() => openSubPanel('inbox')}
          />
          <TileButton
            icon={<Network className="w-6 h-6" />}
            label={language === 'bn' ? 'সুপারিশ' : 'Referral'}
            onClick={() => onNavigate('referral')}
          />
          <TileButton
            icon={<Network className="w-6 h-6" />}
            label="Referral Bonus"
            onClick={() => onNavigate('referral')}
          />
        </SectionCard>

        {/* যোগাযোগ করুন (Contact Us) */}
        <SectionCard title={language === 'bn' ? 'যোগাযোগ করুন' : 'Contact Us'}>
          <TileButton
            icon={<Headphones className="w-6 h-6" />}
            label={language === 'bn' ? '24/7 সমর্থন' : '24/7 Support'}
            onClick={onOpenChat}
          />
          <TileButton
            icon={<MessageCircle className="w-6 h-6" />}
            label={language === 'bn' ? 'হোয়াটসঅ্যাপ' : 'WhatsApp'}
            onClick={() => openSubPanel('contact_whatsapp')}
          />
          <TileButton
            icon={<Send className="w-6 h-6" />}
            label="Telegram"
            onClick={() => openSubPanel('contact_telegram')}
          />
          <TileButton
            icon={<Facebook className="w-6 h-6" />}
            label={language === 'bn' ? 'ফেসবুক' : 'Facebook'}
            onClick={() => openSubPanel('contact_facebook')}
          />
        </SectionCard>

        {/* ডাউনলোড করুন (Download) */}
        <SectionCard title={language === 'bn' ? 'ডাউনলোড করুন' : 'Download'}>
          <TileButton
            icon={<Smartphone className="w-6 h-6" />}
            label={language === 'bn' ? 'অ্যান্ড্রয়েড ডাউনলোড করুন' : 'Android Download'}
            onClick={onOpenAppDownload}
          />
        </SectionCard>

        {/* Logout (প্রস্থান) */}
        <button
          type="button"
          onClick={onLogout}
          className="w-full py-3.5 rounded-md bg-[#F2F3F5] hover:bg-white border border-slate-200/80 text-[#1E2235] font-bold text-sm flex items-center justify-center gap-2.5 shadow-2xs transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>{language === 'bn' ? 'প্রস্থান' : 'Logout'}</span>
        </button>
      </div>

      {/* Interactive Sub-Panel Drawer / Modal */}
      {subPanel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65">
          <div className="w-full max-w-md rounded-xl bg-white overflow-hidden shadow-2xl max-h-[85vh] flex flex-col">
            <div className="bg-[#182885] text-white px-4 py-3 flex items-center justify-between shrink-0">
              <h4 className="font-bold text-sm">
                {subPanel === 'bet_record' && (language === 'bn' ? 'বাজি রেকর্ড' : 'Betting Record')}
                {subPanel === 'turnover' && (language === 'bn' ? 'টার্নওভার স্ট্যাটাস' : 'Turnover Status')}
                {subPanel === 'transfer_record' && (language === 'bn' ? 'স্থানান্তর রেকর্ড' : 'Transfer Record')}
                {subPanel === 'bonus' && (language === 'bn' ? 'বোনাস ইতিহাস' : 'Bonus History')}
                {subPanel === 'transaction_record' && (language === 'bn' ? 'লেনদেন রেকর্ড' : 'Transaction Record')}
                {subPanel === 'claim_voucher' && (language === 'bn' ? 'দাবি ভাউচার' : 'Claim Voucher')}
                {subPanel === 'rewards' && (language === 'bn' ? 'দৈনিক পুরস্কার' : 'Daily Rewards')}
                {subPanel === 'personal_info' && (language === 'bn' ? 'ব্যাক্তিগত তথ্য' : 'Personal Info')}
                {subPanel === 'change_password' && (language === 'bn' ? 'পাসওয়ার্ড পরিবর্তন করুন' : 'Change Password')}
                {subPanel === 'bank_details' && (language === 'bn' ? 'ব্যাংক বিবরণ' : 'Bank Details')}
                {subPanel === 'inbox' && (language === 'bn' ? 'ইনবক্স বার্তা' : 'Inbox Messages')}
                {subPanel === 'contact_whatsapp' && 'WhatsApp Support'}
                {subPanel === 'contact_telegram' && 'Telegram Official Channel'}
                {subPanel === 'contact_facebook' && 'Facebook Community'}
              </h4>
              <button
                type="button"
                onClick={() => setSubPanel(null)}
                aria-label="Close"
                className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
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
                        className="p-3 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between"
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
                <div className="space-y-3">
                  <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-600">
                        {language === 'bn' ? 'মোট প্রয়োজনীয় টার্নওভার:' : 'Required Turnover:'}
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
                </div>
              )}

              {(subPanel === 'transfer_record' || subPanel === 'transaction_record' || subPanel === 'bonus') && (
                <div className="space-y-2">
                  {transactions.filter((t) => (subPanel === 'bonus' ? t.bonus > 0 || t.type === 'voucher' || t.type === 'bonus' : true)).length === 0 ? (
                    <p className="text-center text-slate-500 py-6">
                      {language === 'bn' ? 'কোনো রেকর্ড পাওয়া যায়নি।' : 'No records found.'}
                    </p>
                  ) : (
                    transactions
                      .filter((t) =>
                        subPanel === 'bonus'
                          ? t.bonus > 0 || t.type === 'voucher' || t.type === 'bonus'
                          : true
                      )
                      .map((tx) => (
                        <div
                          key={tx.id}
                          className="p-3 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between"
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
                              <div className="text-[11px] text-[#ED6E0A] font-semibold">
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
                  <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                    {language === 'bn'
                      ? 'প্রোমো কোড লিখুন: JOYA9100 (৳১০০) অথবা WELCOME500 (৳৫০০)'
                      : 'Try promo codes: JOYA9100 (৳100) or WELCOME500 (৳500)'}
                  </div>
                  <input
                    type="text"
                    required
                    value={voucherCode}
                    onChange={(e) => setVoucherCode(e.target.value)}
                    placeholder="JOYA9100"
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm font-mono uppercase focus:outline-none focus:border-[#182885]"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-[#ED6E0A] text-white font-bold"
                  >
                    {language === 'bn' ? 'ভাউচার দাবি করুন' : 'Claim Voucher'}
                  </button>
                  {voucherMsg && (
                    <div
                      className={`p-2.5 rounded-lg text-xs ${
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
                  <div className="w-12 h-12 rounded-full bg-orange-100 text-[#ED6E0A] mx-auto flex items-center justify-center">
                    <Gift className="w-6 h-6" />
                  </div>
                  <p className="text-slate-700">
                    {language === 'bn'
                      ? 'দৈনিক লগইন পুরস্কার হিসেবে আপনার অ্যাকাউন্টে ৳৫০ ফ্রি বোনাস দাবি করুন!'
                      : 'Claim your daily check-in reward of ৳50 bonus credit!'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const res = onClaimDailyReward();
                      setRewardMsg(res.message);
                    }}
                    className="w-full py-2.5 rounded-lg bg-[#182885] text-white font-bold"
                  >
                    {language === 'bn' ? '৳৫০ পুরস্কার সংগ্রহ করুন' : 'Collect ৳50 Reward'}
                  </button>
                  {rewardMsg && (
                    <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
                      {rewardMsg}
                    </div>
                  )}
                </div>
              )}

              {subPanel === 'personal_info' && (
                <div className="space-y-2.5 text-xs sm:text-sm">
                  <div className="flex justify-between p-2.5 rounded bg-slate-50 border border-slate-200">
                    <span className="text-slate-500">{language === 'bn' ? 'ইউজারনেম' : 'Username'}</span>
                    <strong>{session.username}</strong>
                  </div>
                  <div className="flex justify-between p-2.5 rounded bg-slate-50 border border-slate-200">
                    <span className="text-slate-500">{language === 'bn' ? 'মোবাইল নম্বর' : 'Phone'}</span>
                    <strong className="tabular-nums">{session.phone}</strong>
                  </div>
                  <div className="flex justify-between p-2.5 rounded bg-slate-50 border border-slate-200">
                    <span className="text-slate-500">{language === 'bn' ? 'রেফারেল কোড' : 'Referral Code'}</span>
                    <strong className="font-mono">{session.referralCode || 'GM45UR32984'}</strong>
                  </div>
                  <div className="flex justify-between p-2.5 rounded bg-slate-50 border border-slate-200">
                    <span className="text-slate-500">{language === 'bn' ? 'স্ট্যাটাস' : 'Status'}</span>
                    <strong className="text-emerald-600">{language === 'bn' ? 'ভেরিফাইড সদস্য' : 'Verified Member'}</strong>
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
                      {language === 'bn' ? 'বর্তমান পাসওয়ার্ড' : 'Current Password'}
                    </label>
                    <input
                      type="password"
                      required
                      value={oldPass}
                      onChange={(e) => setOldPass(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {language === 'bn' ? 'নতুন পাসওয়ার্ড' : 'New Password'}
                    </label>
                    <input
                      type="password"
                      required
                      minLength={4}
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-[#182885] text-white font-bold"
                  >
                    {language === 'bn' ? 'পাসওয়ার্ড আপডেট করুন' : 'Update Password'}
                  </button>
                  {passMsg && (
                    <div
                      className={`p-2.5 rounded-lg text-xs ${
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
                    {(['Nagad', 'bKash'] as const).map((m) => {
                      const isDisabled = m === 'Nagad' && !nagadEnabled;
                      return (
                        <button
                          key={m}
                          type="button"
                          disabled={isDisabled}
                          onClick={() => {
                            if (!isDisabled) setBankMethod(m);
                          }}
                          className={`py-2 px-3 rounded-lg border font-bold text-xs flex items-center justify-center gap-2 ${
                            isDisabled
                              ? 'bg-slate-100 border-slate-200 text-slate-400 opacity-65 cursor-not-allowed'
                              : bankMethod === m
                              ? 'bg-[#182885] text-white border-[#182885]'
                              : 'border-slate-300 text-slate-700'
                          }`}
                        >
                          {m === 'Nagad' ? (
                            <NagadLogoSvg className={`w-6 h-6 ${isDisabled ? 'grayscale' : ''}`} />
                          ) : (
                            <BkashLogoSvg className="w-6 h-6" />
                          )}
                          <span>
                            {isDisabled
                              ? language === 'bn'
                                ? 'Nagad (বন্ধ)'
                                : 'Nagad (Closed)'
                              : m}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {language === 'bn' ? 'ওয়ালেট নম্বর' : 'Wallet Number'}
                    </label>
                    <input
                      type="tel"
                      required
                      value={bankNumber}
                      onChange={(e) => setBankNumber(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 tabular-nums"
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
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-[#ED6E0A] text-white font-bold"
                  >
                    {language === 'bn' ? 'ব্যাংক বিবরণ সংরক্ষণ করুন' : 'Save Bank Details'}
                  </button>
                  {bankSaved && (
                    <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>
                        {language === 'bn'
                          ? 'ব্যাংক বিবরণ সংরক্ষিত হয়েছে!'
                          : 'Bank details saved!'}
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
                        className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-[#182885]">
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
                    {subPanel === 'contact_whatsapp' &&
                      (language === 'bn'
                        ? 'আমাদের অফিসিয়াল হোয়াটসঅ্যাপ সাপোর্ট নম্বর: +880 1700-JOYA99 (২৪/৭ সক্রিয়)'
                        : 'Official WhatsApp Support: +880 1700-JOYA99 (Active 24/7)')}
                    {subPanel === 'contact_telegram' &&
                      (language === 'bn'
                        ? 'অফিসিয়াল টেলিগ্রাম চ্যানেল ও প্রোমো আপডেট: @Joya9_OfficialBD'
                        : 'Official Telegram Channel & Promo Updates: @Joya9_OfficialBD')}
                    {subPanel === 'contact_facebook' &&
                      (language === 'bn'
                        ? 'ফেসবুক অফিশিয়াল কমিউনিটি পেজ: fb.com/Joya9Bangla'
                        : 'Official Facebook Page: fb.com/Joya9Bangla')}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubPanel(null);
                      onOpenChat();
                    }}
                    className="w-full py-2.5 rounded-lg bg-[#ED6E0A] text-white font-bold"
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
