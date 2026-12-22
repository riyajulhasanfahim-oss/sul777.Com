import React, { useState } from 'react';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Check,
  CheckCircle2,
  ChevronLeft,
  Copy,
  Eye,
  EyeOff,
  History,
  Loader2,
  Lock,
  Mail,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { Language, UserSession, WalletTransaction } from '../types/jaya9';
import { Jaya9Logo } from './JayaIcons';
import { BkashLogoSvg, NagadLogoSvg } from './MemberPaymentBadges';
import {
  mapFirebaseAuthError,
  registerRoyalSpinEmail,
  sendRoyalSpinPasswordReset,
  signInRoyalSpinEmail,
  signInRoyalSpinGoogle,
} from './games/royalSpinFirebase';
import {
  BKASH_SEND_MONEY_NUMBER,
  isWithdrawChannelEnabled,
  validateBkashDepositInput,
} from '../services/depositValidation';
import type { DepositSubmitResult } from './MemberDepositView';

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
  ) => Promise<DepositSubmitResult | void> | DepositSubmitResult | void;
  onWithdrawSuccess: (
    amount: number,
    channel: WalletTransaction['channel'],
    accountNo: string
  ) => void;
  onLogout: () => void;
  onClose: () => void;
}

const GoldTakaCoinSvg: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
  <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="coinFaceGold" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FFF6C4" />
        <stop offset="45%" stopColor="#E6B964" />
        <stop offset="85%" stopColor="#BA8332" />
        <stop offset="100%" stopColor="#8B5A16" />
      </radialGradient>
      <linearGradient id="coinRimGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FDECB2" />
        <stop offset="50%" stopColor="#C8923B" />
        <stop offset="100%" stopColor="#7C4E12" />
      </linearGradient>
    </defs>
    {/* Subtle bottom shadow */}
    <ellipse cx="42" cy="70" rx="28" ry="6" fill="rgba(0,0,0,0.22)" />
    {/* Outer milled rim */}
    <circle cx="40" cy="40" r="36" fill="url(#coinRimGold)" stroke="#FFF0B8" strokeWidth="1.2" />
    {/* Inner face */}
    <circle cx="40" cy="40" r="31" fill="url(#coinFaceGold)" stroke="#8B5A16" strokeWidth="1.5" />
    {/* Decorative inner dashed laurel ring */}
    <circle
      cx="40"
      cy="40"
      r="25"
      fill="none"
      stroke="#966219"
      strokeWidth="2.5"
      strokeDasharray="3 3"
      opacity="0.7"
    />
    <circle cx="40" cy="40" r="21" fill="none" stroke="#FFF4C2" strokeWidth="1" opacity="0.65" />
    {/* Embossed Bengali Taka Symbol */}
    <text
      x="40"
      y="50"
      textAnchor="middle"
      fill="#7A4C0E"
      fontSize="30"
      fontWeight="900"
      fontFamily='"Hind Siliguri", "Outfit", sans-serif'
    >
      ৳
    </text>
    <text
      x="39"
      y="49"
      textAnchor="middle"
      fill="#FFEAA0"
      fontSize="30"
      fontWeight="900"
      fontFamily='"Hind Siliguri", "Outfit", sans-serif'
      opacity="0.75"
    >
      ৳
    </text>
  </svg>
);

const GoogleCircleSvg: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.5 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.83z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.28a12 12 0 0 0 0 10.8l4-3.1z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.76 0 3.34.6 4.58 1.8l3.44-3.44A11.96 11.96 0 0 0 12 0 12 12 0 0 0 1.28 6.6l4 3.1c.95-2.84 3.6-4.95 6.72-4.95z"
    />
  </svg>
);

const TelegramPlaneSvg: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-6 h-6" fill="#FFFFFF" aria-hidden="true">
    <path d="M21.9 4.5 18.7 19.6c-.24 1.08-.88 1.35-1.78.84l-4.92-3.63-2.37 2.28c-.26.26-.48.48-.99.48l.35-5.01 9.12-8.24c.4-.35-.09-.55-.62-.2L5.22 13.28l-4.85-1.52c-1.05-.33-1.07-1.05.22-1.56l18.96-7.3c.88-.32 1.65.2 1.35 1.6z" />
  </svg>
);

export const AuthWalletModal: React.FC<AuthWalletModalProps> = ({
  isOpen,
  initialTab,
  language,
  session,
  balance,
  transactions,
  noticeMessage,
  paymentNumbers = {
    bKash: BKASH_SEND_MONEY_NUMBER,
    Nagad: '',
    Rocket: '',
    Upay: '',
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
    bKash: paymentNumbers.bKash || BKASH_SEND_MONEY_NUMBER,
    USDT: '',
    Voucher: 'SYSTEM',
    Bonus: 'SYSTEM',
  };
  const [tab, setTab] = useState<AuthModalTab>(initialTab);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone] = useState('01700000000');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState<'none' | 'email' | 'google' | 'reset'>('none');
  const [depositAmount, setDepositAmount] = useState(minDeposit);
  const [withdrawAmount, setWithdrawAmount] = useState(minWithdraw);
  const [channel, setChannel] = useState<WalletTransaction['channel']>('bKash');
  const [trxId, setTrxId] = useState('');
  const [withdrawAccount, setWithdrawAccount] = useState('017');
  const [copiedAgent, setCopiedAgent] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  React.useEffect(() => {
    setTab(initialTab);
    setFeedback('');
    setErrorMsg('');
    if (!nagadEnabled && channel === 'Nagad') {
      setChannel('bKash');
    }
  }, [initialTab, isOpen, nagadEnabled, channel]);

  if (!isOpen) return null;

  const isAuthScreen = (tab === 'login' || tab === 'register') && !session;
  const bonus3 = Math.round(depositAmount * (nagadBonusPercent / 100));
  const bonus9 = Math.round(depositAmount * (reloadBonusPercent / 100));
  const bonusTotal = bonus3 + bonus9;

  const canRegisterSubmit =
    email.trim().includes('@') &&
    password.length >= 6 &&
    confirmPassword === password &&
    acceptTerms;

  const buildSessionFromFirebase = (displayName: string, userEmail: string): UserSession => {
    const codeSuffix = Math.floor(10000 + Math.random() * 89999);
    const resolvedName = displayName.trim() || userEmail.split('@')[0] || 'Player';
    return {
      username: resolvedName,
      phone,
      balance: 0,
      bonusClaimed: 0,
      // Never persist real Firebase passwords in client state or localStorage
      password: '',
      referralCode: `SUL${codeSuffix}`,
      vouchersClaimed: [],
      turnoverRequired: 0,
      turnoverCompleted: 0,
      betRecords: [],
      inboxMessages: [
        {
          id: `welcome-${Date.now()}`,
          titleBn: 'SUL777 অ্যাকাউন্টে স্বাগতম!',
          titleEn: 'Welcome to SUL777!',
          bodyBn:
            'আপনার Firebase অ্যাকাউন্ট সংযুক্ত হয়েছে। আপনার ডেমো ক্রেডিট ও গেম হিস্ট্রি এখন নিরাপদে সিঙ্ক থাকবে।',
          bodyEn:
            'Your Firebase account is connected. Your demo credits and game history are now securely synced.',
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          read: false,
        },
      ],
    };
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting !== 'none') return;
    setErrorMsg('');
    setFeedback('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg(
        language === 'bn'
          ? 'সঠিক Gmail বা ইমেইল ঠিকানা লিখুন।'
          : 'Please enter a valid Gmail or email address.'
      );
      return;
    }
    if (!password) {
      setErrorMsg(language === 'bn' ? 'পাসওয়ার্ড লিখুন।' : 'Please enter your password.');
      return;
    }

    if (tab === 'register') {
      if (password.length < 6) {
        setErrorMsg(
          language === 'bn'
            ? 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।'
            : 'Password must be at least 6 characters long.'
        );
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg(
          language === 'bn'
            ? 'পাসওয়ার্ড এবং নিশ্চিত পাসওয়ার্ড মেলেনি!'
            : 'Password and confirmation do not match!'
        );
        return;
      }
      if (!acceptTerms) {
        setErrorMsg(
          language === 'bn'
            ? 'অনুগ্রহ করে শর্তাবলী ও ১৮+ বয়সের সম্মতি দিন।'
            : 'Please accept the terms and 18+ age requirement.'
        );
        return;
      }
    }

    setSubmitting('email');
    try {
      if (tab === 'register') {
        const { user, verificationSent } = await registerRoyalSpinEmail(
          cleanEmail,
          password,
          username.trim()
        );
        setPassword('');
        setConfirmPassword('');
        const nextUser = buildSessionFromFirebase(
          user.displayName || username.trim(),
          user.email || cleanEmail
        );
        setFeedback(
          verificationSent
            ? language === 'bn'
              ? `স্বাগতম ${nextUser.username}! অ্যাকাউন্ট তৈরি হয়েছে এবং ভেরিফিকেশন ইমেইল পাঠানো হয়েছে।`
              : `Welcome ${nextUser.username}! Account created and verification email sent.`
            : language === 'bn'
            ? `স্বাগতম ${nextUser.username}! আপনার অ্যাকাউন্ট এখন সক্রিয়।`
            : `Welcome ${nextUser.username}! Your account is now active.`
        );
        onLoginSuccess(nextUser);
      } else {
        const user = await signInRoyalSpinEmail(cleanEmail, password);
        setPassword('');
        const nextUser = buildSessionFromFirebase(
          user.displayName || '',
          user.email || cleanEmail
        );
        setFeedback(
          language === 'bn'
            ? `স্বাগতম ${nextUser.username}! সফলভাবে লগইন হয়েছে।`
            : `Welcome back ${nextUser.username}! Signed in successfully.`
        );
        onLoginSuccess(nextUser);
      }
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err, language));
    } finally {
      setSubmitting('none');
    }
  };

  const handleForgotPassword = async () => {
    if (submitting !== 'none') return;
    setErrorMsg('');
    setFeedback('');
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg(
        language === 'bn'
          ? 'পাসওয়ার্ড রিসেট করতে আগে আপনার Gmail/ইমেইল ঠিকানা লিখুন।'
          : 'Enter your Gmail or email address first to reset your password.'
      );
      return;
    }
    setSubmitting('reset');
    try {
      await sendRoyalSpinPasswordReset(cleanEmail);
      setFeedback(
        language === 'bn'
          ? 'পাসওয়ার্ড রিসেট লিংক আপনার ইমেইলে পাঠানো হয়েছে।'
          : 'A password reset link has been sent to your email.'
      );
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err, language));
    } finally {
      setSubmitting('none');
    }
  };

  const handleSocialLogin = async (provider: 'Google' | 'Telegram') => {
    if (submitting !== 'none') return;
    setErrorMsg('');
    setFeedback('');
    if (provider === 'Telegram') {
      setErrorMsg(
        language === 'bn'
          ? 'টেলিগ্রাম লগইন এখনো চালু নেই। অনুগ্রহ করে Google অথবা Gmail ও পাসওয়ার্ড ব্যবহার করুন।'
          : 'Telegram sign-in is not configured yet. Please use Google or Gmail & password.'
      );
      return;
    }
    setSubmitting('google');
    try {
      const user = await signInRoyalSpinGoogle();
      const nextUser = buildSessionFromFirebase(
        user.displayName || 'Player',
        user.email || 'player@gmail.com'
      );
      setFeedback(
        language === 'bn'
          ? 'Google দিয়ে সফলভাবে প্রবেশ সম্পন্ন হয়েছে!'
          : 'Signed in successfully with Google!'
      );
      onLoginSuccess(nextUser);
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err, language));
    } finally {
      setSubmitting('none');
    }
  };

  const handleCopyAgent = () => {
    const num = AGENT_NUMBERS[channel];
    if (navigator.clipboard) {
      navigator.clipboard.writeText(num).catch(() => {});
    }
    setCopiedAgent(true);
    window.setTimeout(() => setCopiedAgent(false), 1800);
  };

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback('');
    setErrorMsg('');
    const check = validateBkashDepositInput({
      amount: depositAmount,
      bonus: bonusTotal,
      trxId,
      minDeposit,
    });
    if (!check.ok) {
      setErrorMsg(language === 'bn' ? check.errorBn : check.errorEn);
      return;
    }
    setSubmitting('email');
    try {
      const result = await onDepositSuccess(depositAmount, check.bonus, 'bKash', check.trxId);
      if (result && result.ok === false) {
        setErrorMsg(
          result.error ||
            (language === 'bn'
              ? 'অনুরোধ পাঠানো যায়নি। আবার চেষ্টা করুন।'
              : 'Could not submit request. Please try again.')
        );
        return;
      }
      setTrxId('');
      setFeedback(
        language === 'bn'
          ? `বিকাশ সেন্ড মানি (৳${depositAmount}) অনুরোধ পেন্ডিং আছে! TrxID: ${check.trxId}। এডমিন অ্যাপ্রুভ করলে ব্যালেন্স ওয়ালেটে যুক্ত হবে।`
          : `Submitted bKash Send Money request (৳${depositAmount}, TrxID: ${check.trxId}). Status: Pending admin approval.`
      );
    } finally {
      setSubmitting('none');
    }
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback('');
    setErrorMsg('');
    if (withdrawAmount < minWithdraw) {
      setErrorMsg(
        language === 'bn'
          ? `সর্বনিম্ন উত্তোলন ${minWithdraw} টাকা।`
          : `Minimum withdrawal is ৳${minWithdraw}.`
      );
      return;
    }
    if (withdrawAmount > balance) {
      setErrorMsg(language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient balance!');
      return;
    }
    onWithdrawSuccess(withdrawAmount, 'bKash', withdrawAccount.trim() || '01700000000');
    setFeedback(
      language === 'bn'
        ? `bKash (${withdrawAccount})-এ ৳${withdrawAmount} উত্তোলন অনুরোধ পাঠানো হয়েছে!`
        : `Withdrawal of ৳${withdrawAmount} to bKash (${withdrawAccount}) submitted!`
    );
  };

  /* ─────────────────────────────────────────────────────────────
     FULL-SCREEN LOGIN & REGISTER VIEW (exact match to screenshots)
     ───────────────────────────────────────────────────────────── */
  if (isAuthScreen) {
    const isRegister = tab === 'register';
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={
          isRegister
            ? language === 'bn'
              ? 'নিবন্ধন'
              : 'Register'
            : language === 'bn'
            ? 'লগইন'
            : 'Login'
        }
        className="fixed inset-0 z-[75] flex flex-col overflow-y-auto bg-gradient-to-b from-[#25855E] via-[#459979] to-[#1A7D53] text-white"
      >
        {/* Top Green Header Bar */}
        <header className="sticky top-0 z-20 h-13 shrink-0 bg-[#2E8E67] border-b border-white/15 px-3 flex items-center justify-between shadow-sm">
          <button
            type="button"
            onClick={onClose}
            aria-label={language === 'bn' ? 'পিছনে যান' : 'Back'}
            className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-white/15 active:scale-95 transition-all"
          >
            <ChevronLeft className="w-7 h-7 stroke-[2.5]" />
          </button>
          <h1 className="font-bold text-xl tracking-wide text-white">
            {isRegister
              ? language === 'bn'
                ? 'নিবন্ধন'
                : 'Register'
              : language === 'bn'
              ? 'লগইন'
              : 'Login'}
          </h1>
          <div className="w-9 h-9" aria-hidden="true" />
        </header>

        {/* Main Centered Card Stage */}
        <div className="flex-1 flex flex-col items-center justify-start px-3.5 pt-7 pb-8">
          <div className="relative w-full max-w-[400px]">
            {/* Floating Left & Right Gold Taka Coins */}
            <GoldTakaCoinSvg className="w-15 h-15 -rotate-12 absolute -top-6 -left-2 z-20 pointer-events-none drop-shadow-md" />
            <GoldTakaCoinSvg className="w-20 h-20 rotate-12 absolute -top-7 -right-3 z-20 pointer-events-none drop-shadow-lg" />

            {/* Bright Lime-Gold Outlined Emerald Card */}
            <div className="relative z-10 rounded-[20px] border-2 border-[#D4EE36] bg-[#5DA388]/85 shadow-[0_14px_40px_rgba(4,40,25,0.35)] px-5 pt-9 pb-6">
              {/* Brand Logo */}
              <div className="flex justify-center mb-3">
                <Jaya9Logo className="h-11 scale-115" />
              </div>

              {/* Switch Link Prompt */}
              <p className="text-center text-sm font-medium text-white/95 mb-6">
                {isRegister ? (
                  <>
                    {language === 'bn'
                      ? 'ইতিমধ্যে একটি অ্যাকাউন্ট আছে? '
                      : 'Already have an account? '}
                    <button
                      type="button"
                      onClick={() => {
                        setTab('login');
                        setErrorMsg('');
                        setFeedback('');
                      }}
                      className="text-[#FFE600] font-bold underline underline-offset-4 hover:text-yellow-200"
                    >
                      {language === 'bn' ? 'লগইন' : 'Login'}
                    </button>
                  </>
                ) : (
                  <>
                    {language === 'bn'
                      ? 'এখনও কোনো একাউন্ট নেই? '
                      : "Don't have an account yet? "}
                    <button
                      type="button"
                      onClick={() => {
                        setTab('register');
                        setErrorMsg('');
                        setFeedback('');
                      }}
                      className="text-[#FFE600] font-bold underline underline-offset-4 hover:text-yellow-200"
                    >
                      {language === 'bn' ? 'নিবন্ধন' : 'Register'}
                    </button>
                  </>
                )}
              </p>

              {/* Auth Notice Banner (if redirected from Deposit/Referral) */}
              {noticeMessage && (
                <div className="mb-4 rounded-xl bg-[#0D4A31]/75 border border-[#FFE600]/50 px-3 py-2 text-[11px] font-medium text-[#FFF2A6] text-center">
                  {noticeMessage}
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {/* Display Name Pill (Register Only, optional) */}
                {isRegister && (
                  <div className="relative flex items-center h-12 rounded-full bg-[#4A4E4E]/95 border border-white/10 px-4 focus-within:border-[#FFE600]/80 transition-colors shadow-inner">
                    <User className="w-5 h-5 text-[#FFE600] fill-[#FFE600] shrink-0" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      autoComplete="name"
                      placeholder={
                        language === 'bn' ? 'আপনার নাম (ঐচ্ছিক)' : 'Display name (optional)'
                      }
                      aria-label={language === 'bn' ? 'আপনার নাম' : 'Display name'}
                      className="w-full h-full bg-transparent pl-2.5 pr-2 text-sm sm:text-[15px] text-white placeholder:text-white/55 focus:outline-none"
                    />
                  </div>
                )}

                {/* Gmail / Email Pill */}
                <div className="relative flex items-center h-12 rounded-full bg-[#4A4E4E]/95 border border-white/10 px-4 focus-within:border-[#FFE600]/80 transition-colors shadow-inner">
                  <Mail className="w-5 h-5 text-[#FFE600] shrink-0" />
                  {isRegister && (
                    <span className="ml-1.5 text-[#FF84A6] font-bold text-sm leading-none">*</span>
                  )}
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    placeholder={
                      language === 'bn'
                        ? 'Gmail / ইমেইল ঠিকানা'
                        : 'Gmail / Email address'
                    }
                    aria-label={language === 'bn' ? 'Gmail বা ইমেইল ঠিকানা' : 'Gmail or email'}
                    className="w-full h-full bg-transparent pl-2.5 pr-2 text-sm sm:text-[15px] text-white placeholder:text-white/55 focus:outline-none"
                  />
                </div>

                {/* Password Pill */}
                <div className="relative flex items-center h-12 rounded-full bg-[#4A4E4E]/95 border border-white/10 px-4 focus-within:border-[#FFE600]/80 transition-colors shadow-inner">
                  <Lock className="w-5 h-5 text-[#FFE600] fill-[#FFE600] shrink-0" />
                  {isRegister && (
                    <span className="ml-1.5 text-[#FF84A6] font-bold text-sm leading-none">*</span>
                  )}
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={isRegister ? 6 : 1}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                    placeholder={
                      isRegister
                        ? language === 'bn'
                          ? 'পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)'
                          : 'Password (min 6 chars)'
                        : language === 'bn'
                        ? 'পাসওয়ার্ড'
                        : 'Password'
                    }
                    aria-label={language === 'bn' ? 'পাসওয়ার্ড' : 'Password'}
                    className="w-full h-full bg-transparent pl-2.5 pr-8 text-sm sm:text-[15px] text-white placeholder:text-white/55 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="text-white/60 hover:text-white p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Confirm Password Pill (Register Only) */}
                {isRegister && (
                  <div className="relative flex items-center h-12 rounded-full bg-[#4A4E4E]/95 border border-white/10 px-4 focus-within:border-[#FFE600]/80 transition-colors shadow-inner">
                    <Lock className="w-5 h-5 text-[#FFE600] fill-[#FFE600] shrink-0" />
                    <span className="ml-1.5 text-[#FF84A6] font-bold text-sm leading-none">*</span>
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder={
                        language === 'bn' ? 'পাসওয়ার্ড নিশ্চিত করুন' : 'Confirm password'
                      }
                      aria-label={
                        language === 'bn' ? 'পাসওয়ার্ড নিশ্চিত করুন' : 'Confirm password'
                      }
                      className="w-full h-full bg-transparent pl-2.5 pr-8 text-sm sm:text-[15px] text-white placeholder:text-white/55 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((v) => !v)}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      className="text-white/60 hover:text-white p-1"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                )}

                {/* Remember / Forgot Row OR 18+ Terms Checkbox */}
                {isRegister ? (
                  <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={acceptTerms}
                      onClick={() => setAcceptTerms((v) => !v)}
                      className={`mt-0.5 w-6 h-6 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors ${
                        acceptTerms
                          ? 'border-[#FFE600] bg-[#FFE600]/20 text-[#FFE600]'
                          : 'border-[#FFE600]/90 bg-transparent text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </button>
                    <span className="text-[12.5px] leading-snug text-white/95">
                      {language === 'bn'
                        ? 'আমার বয়স ১৮ বছরের বেশি এবং আমি সাইটে প্রকাশিত শর্তাবলী, গোপনীয়তা নীতি ও বাজি নিয়ম পড়েছি এবং গ্রহণ করেছি।'
                        : 'I am over 18 years old and I have read and accepted the Terms, Privacy Policy, and Betting Rules.'}
                    </span>
                  </label>
                ) : (
                  <div className="flex items-center justify-between pt-0.5 px-1">
                    <button
                      type="button"
                      onClick={() => setRememberMe((v) => !v)}
                      className="flex items-center gap-2 text-sm font-semibold text-[#FFE600]"
                    >
                      <span
                        className={`w-5.5 h-5.5 rounded-full border-2 flex items-center justify-center transition-colors ${
                          rememberMe
                            ? 'border-[#FFE600] text-[#FFE600]'
                            : 'border-white/60 text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                      <span>{language === 'bn' ? 'মনে রাখুন' : 'Remember me'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={submitting !== 'none'}
                      onClick={() => void handleForgotPassword()}
                      className="text-sm font-semibold text-[#FFE600] hover:underline disabled:opacity-60"
                    >
                      {submitting === 'reset'
                        ? language === 'bn'
                          ? 'পাঠানো হচ্ছে...'
                          : 'Sending...'
                        : language === 'bn'
                        ? 'পাসওয়ার্ড ভুলে গেছেন'
                        : 'Forgot password?'}
                    </button>
                  </div>
                )}

                {errorMsg && (
                  <p className="text-xs font-semibold text-amber-100 bg-rose-900/65 border border-rose-300/40 rounded-xl px-3 py-2 text-center">
                    {errorMsg}
                  </p>
                )}

                {feedback && (
                  <div className="rounded-xl bg-[#0C4E34]/85 border border-emerald-300/50 px-3 py-2 text-xs text-emerald-100 flex items-center justify-center gap-1.5 text-center">
                    <CheckCircle2 className="w-4 h-4 text-[#FFE600] shrink-0" />
                    <span>{feedback}</span>
                  </div>
                )}

                {/* Primary Pill Submit Button */}
                <button
                  type="submit"
                  disabled={submitting !== 'none'}
                  className={`w-full h-12 rounded-full font-extrabold text-lg tracking-wide transition-all shadow-lg active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-70 ${
                    isRegister && !canRegisterSubmit
                      ? 'bg-[#868E8C] text-[#1F2423]/80 shadow-none'
                      : 'bg-gradient-to-b from-[#FFF59D] via-[#F2CE22] to-[#C89606] text-[#1A1A1A] border border-[#FFF8C4]/80 hover:brightness-105'
                  }`}
                >
                  {submitting === 'email' && <Loader2 className="w-5 h-5 animate-spin" />}
                  <span>
                    {isRegister
                      ? language === 'bn'
                        ? 'নিবন্ধন'
                        : 'Register'
                      : language === 'bn'
                      ? 'লগইন'
                      : 'Login'}
                  </span>
                </button>
              </form>

              {/* OR Divider */}
              <div className="flex items-center gap-3 my-5">
                <div className="h-[1px] flex-1 bg-white/75" />
                <span className="text-sm font-bold text-white/95">
                  {language === 'bn' ? 'অথবা' : 'OR'}
                </span>
                <div className="h-[1px] flex-1 bg-white/75" />
              </div>

              {/* Google & Telegram Circular Social Buttons */}
              <div className="flex items-center justify-center gap-6 mb-5">
                <button
                  type="button"
                  disabled={submitting !== 'none'}
                  onClick={() => void handleSocialLogin('Google')}
                  aria-label={language === 'bn' ? 'Google দিয়ে লগইন' : 'Continue with Google'}
                  className="w-11 h-11 rounded-full bg-white shadow-md hover:scale-105 active:scale-95 transition-transform flex items-center justify-center disabled:opacity-60"
                >
                  {submitting === 'google' ? (
                    <Loader2 className="w-5 h-5 animate-spin text-slate-700" />
                  ) : (
                    <GoogleCircleSvg />
                  )}
                </button>
                <button
                  type="button"
                  disabled={submitting !== 'none'}
                  onClick={() => void handleSocialLogin('Telegram')}
                  aria-label={language === 'bn' ? 'Telegram দিয়ে লগইন' : 'Continue with Telegram'}
                  className="w-11 h-11 rounded-full bg-[#24A1DE]/80 shadow-md hover:scale-105 active:scale-95 transition-transform flex items-center justify-center pr-0.5 disabled:opacity-60"
                >
                  <TelegramPlaneSvg />
                </button>
              </div>

              {/* Bottom DOWNLOAD 1.1.1.1 Pill Badge matching screenshot */}
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() =>
                    setFeedback(
                      language === 'bn'
                        ? 'দ্রুত ও নিরাপদ ব্রাউজিংয়ের জন্য আপনার ফোনে 1.1.1.1 অ্যাপ ব্যবহার করুন।'
                        : 'Use the 1.1.1.1 DNS app on your phone for faster, uninterrupted access.'
                    )
                  }
                  className="h-10 px-4 rounded-full bg-gradient-to-b from-[#FFFFFF] to-[#EEF2F6] border-2 border-[#E6B33E] shadow-md flex items-center gap-2 hover:brightness-95 active:scale-[0.98] transition-all"
                >
                  <span className="w-6 h-6 rounded-md bg-gradient-to-br from-[#F472B6] via-[#FB923C] to-[#38BDF8] text-white text-[10px] font-black flex items-center justify-center leading-none shadow-xs">
                    1⁴
                  </span>
                  <span className="font-display font-black text-base tracking-tight text-[#1E3A8A]">
                    DOWNLOAD
                  </span>
                  <span className="font-display font-black text-base tracking-tight bg-gradient-to-r from-[#2563EB] via-[#EC4899] to-[#F59E0B] bg-clip-text text-transparent">
                    1.1.1.1
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ─────────────────────────────────────────────────────────────
     FALLBACK WALLET / ACCOUNT MODAL (Deposit, Withdraw, History, Logged-in Info)
     ───────────────────────────────────────────────────────────── */
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl bg-white text-[#1E2235] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
      >
        <div className="bg-[#2D8B64] px-4 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <Jaya9Logo className="h-7" />
            <span className="px-2.5 py-0.5 rounded-md bg-white/15 text-[#FFE98A] font-display font-bold text-xs tabular-nums">
              ৳ {balance.toLocaleString()}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-lg text-white/85 hover:text-white hover:bg-white/15 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50 text-xs font-semibold shrink-0">
          <button
            type="button"
            onClick={() => {
              setTab('deposit');
              setFeedback('');
            }}
            className={`py-2.5 px-1 transition-colors flex items-center justify-center gap-1 ${
              tab === 'deposit'
                ? 'bg-white text-[#0D7A4C] border-b-2 border-[#0D7A4C]'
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
            className={`py-2.5 px-1 transition-colors flex items-center justify-center gap-1 ${
              tab === 'withdraw'
                ? 'bg-white text-[#0D7A4C] border-b-2 border-[#0D7A4C]'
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
            className={`py-2.5 px-1 transition-colors flex items-center justify-center gap-1 ${
              tab === 'history'
                ? 'bg-white text-[#0D7A4C] border-b-2 border-[#0D7A4C]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'ইতিহাস' : 'History'}</span>
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto flex-1">
          {session && (tab === 'login' || tab === 'register') ? (
            <div className="space-y-4 text-center py-2">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
                <Wallet className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-lg text-[#1E2235]">{session.username}</h4>
                <p className="text-sm text-slate-600 tabular-nums mt-0.5">
                  {language === 'bn' ? 'বর্তমান ব্যালেন্স:' : 'Current Balance:'}{' '}
                  <strong className="text-[#0D7A4C]">৳ {balance.toLocaleString()}</strong>
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setTab('deposit')}
                  className="py-2.5 rounded-xl bg-[#2D8B64] text-white font-bold text-sm hover:bg-[#247352]"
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
            <form onSubmit={(e) => void handleDepositSubmit(e)} className="space-y-3.5">
              <div className="grid grid-cols-4 gap-2">
                {(['bKash', 'Nagad', 'Rocket', 'Upay'] as const).map((m) => {
                  const enabled = isWithdrawChannelEnabled(m);
                  return (
                    <button
                      key={m}
                      type="button"
                      disabled={!enabled}
                      aria-disabled={!enabled}
                      onClick={() => {
                        if (!enabled) return;
                        setChannel(m);
                      }}
                      className={`py-2 px-1 rounded-lg border text-xs font-bold flex flex-col items-center gap-1 ${
                        !enabled
                          ? 'border-slate-200 bg-slate-100 text-slate-400 opacity-60 grayscale cursor-not-allowed'
                          : 'bg-pink-50 border-[#E2136E] text-[#9D174D]'
                      }`}
                    >
                      {m === 'bKash' && <BkashLogoSvg className="w-6 h-6" />}
                      {m === 'Nagad' && <NagadLogoSvg className="w-6 h-6" />}
                      <span>{m}</span>
                      {!enabled && (
                        <span className="text-[9px] font-semibold">
                          {language === 'bn' ? 'বন্ধ' : 'Closed'}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="rounded-xl bg-[#FDF2F8] border border-[#E2136E]/30 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                <div>
                  <div className="text-[10px] font-semibold text-[#9D174D]">
                    {language === 'bn' ? 'বিকাশ সেন্ড মানি নম্বর:' : 'bKash Send Money:'}
                  </div>
                  <span className="font-mono font-bold text-[#111827] text-sm">
                    {AGENT_NUMBERS.bKash}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyAgent}
                  className="px-2.5 py-1.5 rounded-lg bg-[#E2136E] text-white font-semibold flex items-center gap-1"
                >
                  {copiedAgent ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{language === 'bn' ? 'কপি' : 'Copy'}</span>
                </button>
              </div>
              <p className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                {language === 'bn'
                  ? 'বাকি সব পেমেন্ট অপশন আপাতত বন্ধ। TrxID সাবমিট দিলে পেন্ডিং দেখাবে ও এডমিন অ্যাপ্রুভ করলে ব্যালেন্স যুক্ত হবে।'
                  : 'Other options are closed. Requests stay Pending until admin approves.'}
              </p>
              <input
                type="number"
                min={minDeposit}
                max={50000}
                value={depositAmount}
                onChange={(e) => setDepositAmount(Number(e.target.value) || 0)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-bold tabular-nums"
              />
              <input
                type="text"
                required
                value={trxId}
                onChange={(e) => {
                  setTrxId(e.target.value.toUpperCase());
                  setErrorMsg('');
                }}
                placeholder={language === 'bn' ? 'সঠিক TrxID লিখুন (e.g. 9K4X7M2P)' : 'TrxID (e.g. 9K4X7M2P)'}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono uppercase"
              />
              <button
                type="submit"
                disabled={submitting !== 'none'}
                className="w-full py-3 rounded-xl bg-[#2D8B64] hover:bg-[#237150] disabled:opacity-60 text-white font-bold text-sm"
              >
                {language === 'bn' ? 'অনুরোধ সাবমিট করুন (পেন্ডিং)' : 'Submit Request (Pending)'}
              </button>
            </form>
          ) : tab === 'withdraw' ? (
            <form onSubmit={handleWithdrawSubmit} className="space-y-3.5">
              <div className="grid grid-cols-4 gap-2">
                {(['bKash', 'Nagad', 'Rocket', 'Upay'] as const).map((m) => {
                  const enabled = isWithdrawChannelEnabled(m);
                  return (
                    <button
                      key={m}
                      type="button"
                      disabled={!enabled}
                      aria-disabled={!enabled}
                      onClick={() => {
                        if (!enabled) return;
                        setChannel(m);
                      }}
                      className={`py-2 px-1 rounded-lg border text-xs font-bold ${
                        !enabled
                          ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                          : 'bg-pink-50 border-[#E2136E] text-[#9D174D]'
                      }`}
                    >
                      <div>{m}</div>
                      {!enabled && (
                        <div className="text-[9px] font-semibold">
                          {language === 'bn' ? 'বন্ধ' : 'Closed'}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
              <input
                type="tel"
                required
                value={withdrawAccount}
                onChange={(e) => setWithdrawAccount(e.target.value)}
                placeholder="017XXXXXXXX"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm tabular-nums"
              />
              <input
                type="number"
                min={minWithdraw}
                max={Math.max(minWithdraw, balance)}
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(Number(e.target.value) || 0)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-bold tabular-nums"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#2D8B64] text-white font-bold text-sm"
              >
                {language === 'bn' ? 'উত্তোলন অনুরোধ পাঠান' : 'Submit Withdrawal'}
              </button>
            </form>
          ) : (
            <div className="space-y-2.5">
              {transactions.length === 0 ? (
                <p className="text-center text-xs text-slate-500 py-8">
                  {language === 'bn' ? 'এখনো কোনো লেনদেন হয়নি।' : 'No transactions recorded yet.'}
                </p>
              ) : (
                transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="rounded-xl border border-slate-200 p-3 flex items-center justify-between text-xs bg-slate-50"
                  >
                    <div>
                      <div className="font-bold text-[#1E2235]">
                        {tx.type === 'deposit' ? 'জমা' : 'উত্তোলন'} ({tx.channel})
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {tx.trxId} · {tx.createdAt}
                      </div>
                    </div>
                    <div
                      className={`font-display font-bold text-sm tabular-nums ${
                        tx.type === 'deposit' ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {tx.type === 'deposit' ? '+' : '-'}৳{tx.amount.toLocaleString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {errorMsg && (
            <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {errorMsg}
            </div>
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
