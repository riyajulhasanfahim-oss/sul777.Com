import React, { useState } from 'react';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Check,
  CheckCircle2,
  Copy,
  History,
  Wallet,
  X,
} from 'lucide-react';
import { Language, UserSession, WalletTransaction } from '../types/jaya9';
import { Jaya9Logo } from './JayaIcons';
import { BkashLogoSvg, NagadLogoSvg } from './MemberPaymentBadges';

export type AuthModalTab = 'login' | 'register' | 'deposit' | 'withdraw' | 'history';

interface AuthWalletModalProps {
  isOpen: boolean;
  initialTab: AuthModalTab;
  language: Language;
  session: UserSession | null;
  balance: number;
  transactions: WalletTransaction[];
  noticeMessage?: string;
  paymentNumbers?: { bKash: string; Nagad: string; Rocket: string; Upay: string };
  nagadEnabled?: boolean;
  minDeposit?: number;
  minWithdraw?: number;
  nagadBonusPercent?: number;
  reloadBonusPercent?: number;
  onLoginSuccess: (user: UserSession) => void;
  onDepositSuccess: (
    amount: number,
    bonus: number,
    channel: WalletTransaction['channel'],
    trxId: string
  ) => void;
  onWithdrawSuccess: (
    amount: number,
    channel: WalletTransaction['channel'],
    accountNo: string
  ) => void;
  onLogout: () => void;
  onClose: () => void;
}

export const AuthWalletModal: React.FC<AuthWalletModalProps> = ({
  isOpen,
  initialTab,
  language,
  session,
  balance,
  transactions,
  noticeMessage,
  paymentNumbers = {
    bKash: '01884267928',
    Nagad: '',
    Rocket: '01977-331144',
    Upay: '01666-774420',
  },
  nagadEnabled = false,
  minDeposit = 100,
  minWithdraw = 100,
  nagadBonusPercent = 3,
  reloadBonusPercent = 9,
  onLoginSuccess,
  onDepositSuccess,
  onWithdrawSuccess,
  onLogout,
  onClose,
}) => {
  const AGENT_NUMBERS: Record<WalletTransaction['channel'], string> = {
    ...paymentNumbers,
    Voucher: 'SYSTEM',
    Bonus: 'SYSTEM',
  };
  const [tab, setTab] = useState<AuthModalTab>(initialTab);
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('017');
  const [password, setPassword] = useState('');
  const [depositAmount, setDepositAmount] = useState(minDeposit);
  const [withdrawAmount, setWithdrawAmount] = useState(minWithdraw);
  const [channel, setChannel] = useState<WalletTransaction['channel']>('bKash');
  const [trxId, setTrxId] = useState('');
  const [withdrawAccount, setWithdrawAccount] = useState('017');
  const [copiedAgent, setCopiedAgent] = useState(false);
  const [feedback, setFeedback] = useState('');

  React.useEffect(() => {
    setTab(initialTab);
    setFeedback('');
    if (!nagadEnabled && channel === 'Nagad') {
      setChannel('bKash');
    }
  }, [initialTab, isOpen, nagadEnabled, channel]);

  if (!isOpen) return null;

  const bonus3 = Math.round(depositAmount * (nagadBonusPercent / 100));
  const bonus9 = Math.round(depositAmount * (reloadBonusPercent / 100));
  const bonusTotal = bonus3 + bonus9;

  const handleCopyAgent = () => {
    const num = AGENT_NUMBERS[channel];
    if (navigator.clipboard) {
      navigator.clipboard.writeText(num).catch(() => {});
    }
    setCopiedAgent(true);
    window.setTimeout(() => setCopiedAgent(false), 1800);
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = username.trim() || 'Joya9Player';
    const cleanPhone = phone.trim() || '01700000000';
    const codeSuffix = Math.floor(10000 + Math.random() * 89999);
    const nextUser: UserSession = {
      username: cleanName,
      phone: cleanPhone,
      balance: 0,
      bonusClaimed: 0,
      password: password || '123456',
      referralCode: `J9VIP${codeSuffix}`,
      vouchersClaimed: [],
      turnoverRequired: 0,
      turnoverCompleted: 0,
      betRecords: [],
      inboxMessages: [
        {
          id: `welcome-${Date.now()}`,
          titleBn: 'Joya9 অ্যাকাউন্টে স্বাগতম!',
          titleEn: 'Welcome to Joya9!',
          bodyBn:
            'আপনার নিবন্ধন সফল হয়েছে। এখন আমানত, ৩৫০% স্বাগতম বোনাস, সুপারিশ এবং সকল প্রোফাইল সুবিধা ব্যবহার করতে পারবেন।',
          bodyEn:
            'Your registration is complete. You now have full access to Deposit, 350% Welcome Bonus, Referral, and Member Center.',
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          read: false,
        },
      ],
    };
    onLoginSuccess(nextUser);
    setFeedback(
      language === 'bn'
        ? `স্বাগতম ${cleanName}! আপনার অ্যাকাউন্ট ও ওয়ালেট এখন সক্রিয়।`
        : `Welcome ${cleanName}! Your account and wallet are now active.`
    );
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (depositAmount < minDeposit) {
      setFeedback(
        language === 'bn' ? `সর্বনিম্ন আমানত ${minDeposit} টাকা।` : `Minimum deposit is ৳${minDeposit}.`
      );
      return;
    }
    const finalTrx = trxId.trim() || `TXN${Math.floor(100000 + Math.random() * 899999)}`;
    onDepositSuccess(depositAmount, bonusTotal, channel, finalTrx);
    setTrxId('');
    setFeedback(
      language === 'bn'
        ? `${channel}-এ ৳${depositAmount} + বোনাস (৳${bonusTotal}) অনুরোধ সম্পন্ন হয়েছে!`
        : `Submitted ৳${depositAmount} + bonus (৳${bonusTotal}) via ${channel}!`
    );
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (withdrawAmount < minWithdraw) {
      setFeedback(
        language === 'bn'
          ? `সর্বনিম্ন উত্তোলন ${minWithdraw} টাকা।`
          : `Minimum withdrawal is ৳${minWithdraw}.`
      );
      return;
    }
    if (withdrawAmount > balance) {
      setFeedback(
        language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient balance!'
      );
      return;
    }
    onWithdrawSuccess(withdrawAmount, channel, withdrawAccount.trim() || '01700000000');
    setFeedback(
      language === 'bn'
        ? `${channel} (${withdrawAccount})-এ ৳${withdrawAmount} উত্তোলন অনুরোধ সম্পন্ন হয়েছে!`
        : `Withdrawal of ৳${withdrawAmount} to ${channel} (${withdrawAccount}) submitted!`
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl bg-white text-[#1E2235] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
      >
        {/* Top Indigo Header */}
        <div className="bg-[#2D328C] px-4 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <Jaya9Logo className="h-7" />
            <span className="px-2.5 py-0.5 rounded-md bg-white/15 text-amber-300 font-display font-bold text-xs tabular-nums">
              ৳ {balance.toLocaleString()}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-lg text-white/80 hover:text-white hover:bg-white/10 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-5 border-b border-slate-200 bg-slate-50 text-[11px] sm:text-xs font-semibold shrink-0">
          <button
            type="button"
            onClick={() => {
              setTab('deposit');
              setFeedback('');
            }}
            className={`py-2.5 px-1 transition-colors flex flex-col items-center gap-0.5 ${
              tab === 'deposit'
                ? 'bg-white text-[#ED6E0A] border-b-2 border-[#ED6E0A]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ArrowDownCircle className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'জমা' : 'Deposit'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTab('withdraw');
              setFeedback('');
            }}
            className={`py-2.5 px-1 transition-colors flex flex-col items-center gap-0.5 ${
              tab === 'withdraw'
                ? 'bg-white text-[#2D328C] border-b-2 border-[#2D328C]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ArrowUpCircle className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'উত্তোলন' : 'Withdraw'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTab('history');
              setFeedback('');
            }}
            className={`py-2.5 px-1 transition-colors flex flex-col items-center gap-0.5 ${
              tab === 'history'
                ? 'bg-white text-[#2D328C] border-b-2 border-[#2D328C]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'ইতিহাস' : 'History'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTab('login');
              setFeedback('');
            }}
            className={`py-2.5 px-1 transition-colors flex flex-col items-center justify-center ${
              tab === 'login'
                ? 'bg-white text-[#2D328C] border-b-2 border-[#2D328C]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>{language === 'bn' ? 'প্রবেশ' : 'Login'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTab('register');
              setFeedback('');
            }}
            className={`py-2.5 px-1 transition-colors flex flex-col items-center justify-center ${
              tab === 'register'
                ? 'bg-white text-[#ED6E0A] border-b-2 border-[#ED6E0A]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>{language === 'bn' ? 'নিবন্ধন' : 'Register'}</span>
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto flex-1">
          {!session && noticeMessage && (
            <div className="mb-3.5 rounded-xl bg-amber-50 border border-amber-300 px-3.5 py-2.5 text-xs font-semibold text-amber-900">
              {noticeMessage}
            </div>
          )}

          {!session && (tab === 'deposit' || tab === 'withdraw' || tab === 'history') ? (
            <div className="space-y-4 text-center py-4">
              <div className="w-12 h-12 rounded-full bg-orange-100 text-[#ED6E0A] mx-auto flex items-center justify-center">
                <Wallet className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-base text-[#1E2235]">
                  {language === 'bn'
                    ? 'প্রথমে অ্যাকাউন্ট নিবন্ধন করুন'
                    : 'Please Register First'}
                </h4>
                <p className="text-xs text-slate-600 max-w-xs mx-auto leading-relaxed">
                  {language === 'bn'
                    ? 'আমানত, উত্তোলন, প্রমোশন, সুপারিশ ও প্রোফাইল সুবিধাগুলো শুধুমাত্র নিবন্ধিত সদস্যদের জন্য। একাউন্ট না থাকলে নিবন্ধন করুন।'
                    : 'Deposit, withdrawal, promotions, referral and profile features are unlocked after registration.'}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setTab('register')}
                  className="py-2.5 rounded-xl bg-[#ED6E0A] text-white font-bold text-sm hover:bg-[#d96207]"
                >
                  {language === 'bn' ? 'নিবন্ধন করুন' : 'Register Now'}
                </button>
                <button
                  type="button"
                  onClick={() => setTab('login')}
                  className="py-2.5 rounded-xl bg-[#2D328C] text-white font-bold text-sm hover:bg-[#242875]"
                >
                  {language === 'bn' ? 'প্রবেশ করুন' : 'Login'}
                </button>
              </div>
            </div>
          ) : session && (tab === 'login' || tab === 'register') ? (
            <div className="space-y-4 text-center py-2">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
                <Wallet className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-lg text-[#1E2235]">{session.username}</h4>
                <p className="text-sm text-slate-600 tabular-nums mt-0.5">
                  {language === 'bn' ? 'বর্তমান ব্যালেন্স:' : 'Current Balance:'}{' '}
                  <strong className="text-[#2D328C]">৳ {balance.toLocaleString()}</strong>
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setTab('deposit')}
                  className="py-2.5 rounded-xl bg-[#ED6E0A] text-white font-bold text-sm hover:bg-[#d96207]"
                >
                  {language === 'bn' ? 'জমা করুন' : 'Deposit'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    onClose();
                  }}
                  className="py-2.5 rounded-xl bg-slate-100 text-slate-700 font-semibold text-sm hover:bg-slate-200"
                >
                  {language === 'bn' ? 'লগ আউট' : 'Log Out'}
                </button>
              </div>
            </div>
          ) : tab === 'deposit' ? (
            <form onSubmit={handleDepositSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  {language === 'bn' ? 'পেমেন্ট মাধ্যম নির্বাচন করুন' : 'Payment Channel'}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['bKash', 'Nagad', 'Rocket', 'Upay'] as const).map((m) => {
                    const isDisabled = m === 'Nagad' && !nagadEnabled;
                    return (
                      <button
                        key={m}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => {
                          if (!isDisabled) setChannel(m);
                        }}
                        className={`relative py-2 px-1 rounded-lg border text-xs font-bold transition-colors flex flex-col items-center justify-center gap-1 ${
                          isDisabled
                            ? 'bg-slate-100 border-slate-200 text-slate-400 opacity-60 cursor-not-allowed'
                            : channel === m
                            ? 'bg-[#ED6E0A]/10 border-[#ED6E0A] text-[#ED6E0A]'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {m === 'bKash' && <BkashLogoSvg className="w-6 h-6" />}
                        {m === 'Nagad' && (
                          <NagadLogoSvg className={`w-6 h-6 ${isDisabled ? 'grayscale' : ''}`} />
                        )}
                        <span>{m}</span>
                        {isDisabled && (
                          <span className="text-[9px] font-semibold text-rose-600 leading-none">
                            {language === 'bn' ? 'বন্ধ' : 'Closed'}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Agent Wallet Box */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2.5">
                  {channel === 'bKash' && <BkashLogoSvg className="w-8 h-8" />}
                  {channel === 'Nagad' && <NagadLogoSvg className="w-8 h-8" />}
                  <div>
                    <div className="text-slate-500">
                      {channel} {language === 'bn' ? 'এজেন্ট নম্বর:' : 'Agent Number:'}
                    </div>
                    <div className="font-display font-bold text-sm text-[#2D328C] tabular-nums">
                      {AGENT_NUMBERS[channel]}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyAgent}
                  className="px-2.5 py-1.5 rounded-lg bg-[#2D328C] text-white font-semibold flex items-center gap-1"
                >
                  {copiedAgent ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedAgent ? (language === 'bn' ? 'কপি' : 'Copied') : (language === 'bn' ? 'কপি' : 'Copy')}</span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  {language === 'bn' ? 'ডিপোজিট পরিমাণ (৳)' : 'Deposit Amount (৳)'}
                </label>
                <div className="grid grid-cols-4 gap-2 mb-2">
                  {[100, 500, 1000, 5000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setDepositAmount(amt)}
                      className={`py-1.5 rounded-lg text-xs font-display font-bold tabular-nums border ${
                        depositAmount === amt
                          ? 'bg-[#2D328C] text-white border-[#2D328C]'
                          : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >
                      ৳{amt}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min={minDeposit}
                  max={50000}
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-display font-bold tabular-nums focus:outline-none focus:border-[#2D328C]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {language === 'bn' ? 'ট্রানজেকশন আইডি (TrxID)' : 'Transaction ID (Optional)'}
                </label>
                <input
                  type="text"
                  value={trxId}
                  onChange={(e) => setTrxId(e.target.value)}
                  placeholder="e.g. 9K4X7M2P"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono focus:outline-none focus:border-[#2D328C]"
                />
              </div>

              {/* Bonus Preview */}
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs space-y-1">
                <div className="flex justify-between text-slate-700">
                  <span>
                    {language === 'bn'
                      ? `${nagadBonusPercent}% তাৎক্ষণিক + ${reloadBonusPercent}% রিলোড:`
                      : `${nagadBonusPercent}% Instant + ${reloadBonusPercent}% Reload:`}
                  </span>
                  <span className="font-bold text-[#ED6E0A] tabular-nums">
                    ৳{bonus3} + ৳{bonus9} = ৳{bonusTotal}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-[#1E2235]">
                  <span>{language === 'bn' ? 'মোট ব্যালেন্স যোগ হবে:' : 'Total Credit (1x Rollover):'}</span>
                  <span className="tabular-nums">৳{(depositAmount + bonusTotal).toLocaleString()}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#ED6E0A] hover:bg-[#d96207] text-white font-bold text-sm transition-colors shadow-md"
              >
                {language === 'bn' ? 'এখনই জমা নিশ্চিত করুন' : 'Confirm Deposit Now'}
              </button>
            </form>
          ) : tab === 'withdraw' ? (
            <form onSubmit={handleWithdrawSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  {language === 'bn' ? 'উত্তোলন মাধ্যম' : 'Withdraw Method'}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['bKash', 'Nagad', 'Rocket', 'Upay'] as const).map((m) => {
                    const isDisabled = m === 'Nagad' && !nagadEnabled;
                    return (
                      <button
                        key={m}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => {
                          if (!isDisabled) setChannel(m);
                        }}
                        className={`py-2 px-1 rounded-lg border text-xs font-bold flex flex-col items-center justify-center gap-1 ${
                          isDisabled
                            ? 'bg-slate-100 border-slate-200 text-slate-400 opacity-60 cursor-not-allowed'
                            : channel === m
                            ? 'bg-[#2D328C]/10 border-[#2D328C] text-[#2D328C]'
                            : 'border-slate-200 text-slate-700'
                        }`}
                      >
                        {m === 'bKash' && <BkashLogoSvg className="w-6 h-6" />}
                        {m === 'Nagad' && (
                          <NagadLogoSvg className={`w-6 h-6 ${isDisabled ? 'grayscale' : ''}`} />
                        )}
                        <span>{m}</span>
                        {isDisabled && (
                          <span className="text-[9px] font-semibold text-rose-600 leading-none">
                            {language === 'bn' ? 'বন্ধ' : 'Closed'}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {language === 'bn' ? `${channel} ব্যক্তিগত নম্বর` : `${channel} Account Number`}
                </label>
                <input
                  type="tel"
                  required
                  value={withdrawAccount}
                  onChange={(e) => setWithdrawAccount(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-[#2D328C]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {language === 'bn' ? 'উত্তোলনের পরিমাণ (৳)' : 'Withdraw Amount (৳)'}
                </label>
                <input
                  type="number"
                  min={minWithdraw}
                  max={Math.max(minWithdraw, balance)}
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-display font-bold tabular-nums focus:outline-none focus:border-[#2D328C]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#2D328C] hover:bg-[#242875] text-white font-bold text-sm transition-colors"
              >
                {language === 'bn' ? 'উত্তোলন অনুরোধ পাঠান' : 'Submit Withdrawal'}
              </button>
            </form>
          ) : tab === 'history' ? (
            <div className="space-y-2.5">
              {transactions.length === 0 ? (
                <p className="text-center text-xs text-slate-500 py-8">
                  {language === 'bn' ? 'এখনো কোনো লেনদেন হয়নি।' : 'No transactions recorded yet.'}
                </p>
              ) : (
                transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="rounded-xl border border-slate-200 p-3 flex items-center justify-between text-xs bg-slate-50"
                  >
                    <div>
                      <div className="font-bold text-[#1E2235]">
                        {tx.type === 'deposit'
                          ? language === 'bn'
                            ? `জমা (${tx.channel})`
                            : `Deposit (${tx.channel})`
                          : language === 'bn'
                          ? `উত্তোলন (${tx.channel})`
                          : `Withdraw (${tx.channel})`}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {tx.trxId} · {tx.createdAt}
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className={`font-display font-bold text-sm tabular-nums ${
                          tx.type === 'deposit' ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {tx.type === 'deposit' ? '+' : '-'}৳{tx.amount.toLocaleString()}
                      </div>
                      {tx.bonus > 0 && (
                        <div className="text-[10px] text-[#ED6E0A] font-semibold tabular-nums">
                          +৳{tx.bonus} bonus
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <form onSubmit={handleAuthSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {language === 'bn' ? 'ব্যবহারকারীর নাম' : 'Username'}
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={language === 'bn' ? 'আপনার নাম লিখুন' : 'Enter username'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2D328C]"
                />
              </div>

              {tab === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {language === 'bn' ? 'মোবাইল নম্বর (বাংলাদেশ)' : 'Mobile Number (BD)'}
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-[#2D328C]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {language === 'bn' ? 'পাসওয়ার্ড' : 'Password'}
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2D328C]"
                />
              </div>

              <button
                type="submit"
                className={`w-full py-3 rounded-xl text-white font-bold text-sm transition-colors ${
                  tab === 'login'
                    ? 'bg-[#424799] hover:bg-[#353982]'
                    : 'bg-[#E66400] hover:bg-[#cf5900]'
                }`}
              >
                {tab === 'login'
                  ? language === 'bn'
                    ? 'প্রবেশ করুন'
                    : 'Login'
                  : language === 'bn'
                  ? 'নিবন্ধন সম্পন্ন করুন'
                  : 'Complete Registration'}
              </button>
            </form>
          )}

          {feedback && (
            <div className="mt-4 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
