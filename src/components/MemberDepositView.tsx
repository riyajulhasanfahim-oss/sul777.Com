import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ClipboardList,
  Clock,
  Copy,
  Loader2,
  Lock,
  ShieldCheck,
  ThumbsUp,
  User,
  Wifi,
  X,
  XCircle,
} from 'lucide-react';
import { Language, UserSession, WalletTransaction } from '../types/jaya9';
import { MemberNoticeType } from './MemberNoticesModal';
import {
  BKASH_SEND_MONEY_NUMBER,
  isDepositMethodEnabled,
  isWithdrawChannelEnabled,
  validateBkashDepositInput,
} from '../services/depositValidation';
import type { DepositRequestRecord } from '../services/depositFirebase';

export interface DepositSubmitResult {
  ok: boolean;
  error?: string;
  trxId?: string;
}

interface MemberDepositViewProps {
  mode: 'deposit' | 'withdraw';
  language: Language;
  session: UserSession;
  preselectedBonus?: string;
  paymentNumbers?: { Nagad: string; bKash: string; Rocket?: string; Upay?: string };
  nagadEnabled?: boolean;
  minDeposit?: number;
  minWithdraw?: number;
  nagadBonusPercent?: number;
  reloadBonusPercent?: number;
  depositRequests?: DepositRequestRecord[];
  isFirebaseAuthenticated?: boolean;
  onOpenAuth?: () => void;
  onModeChange: (mode: 'deposit' | 'withdraw') => void;
  onBack?: () => void;
  onOpenNotice: (type: MemberNoticeType) => void;
  onOpenChat: () => void;
  onDepositSuccess: (
    amount: number,
    bonus: number,
    channel: WalletTransaction['channel'],
    trxId: string,
    subChannel?: WalletTransaction['subChannel'],
    senderPhone?: string
  ) => Promise<DepositSubmitResult | void> | DepositSubmitResult | void;
  onWithdrawSuccess: (
    amount: number,
    channel: WalletTransaction['channel'],
    accountNo: string
  ) => void;
}

type DepositMethodId =
  | 'send_nagad'
  | 'send_bkash'
  | 'nagad'
  | 'bkash'
  | 'rocket'
  | 'upay'
  | 'usdt';

interface DepositMethodOption {
  id: DepositMethodId;
  label: string;
  bonusText?: string;
  channel: WalletTransaction['channel'];
  brand: 'nagad' | 'bkash' | 'rocket' | 'upay' | 'usdt';
  isSendMoney?: boolean;
}

const DEPOSIT_METHODS: DepositMethodOption[] = [
  {
    id: 'send_bkash',
    label: 'Send Money bKash',
    bonusText: '+1.5%',
    channel: 'bKash',
    brand: 'bkash',
    isSendMoney: true,
  },
  {
    id: 'send_nagad',
    label: 'Send Money Nagad',
    channel: 'Nagad',
    brand: 'nagad',
    isSendMoney: true,
  },
  { id: 'nagad', label: 'NAGAD', channel: 'Nagad', brand: 'nagad' },
  { id: 'bkash', label: 'bKash', channel: 'bKash', brand: 'bkash' },
  { id: 'rocket', label: 'ROCKET', channel: 'Rocket', brand: 'rocket' },
  { id: 'upay', label: 'UPAY', channel: 'Upay', brand: 'upay' },
  { id: 'usdt', label: 'USDT', channel: 'USDT', brand: 'usdt' },
];

const DEPOSIT_AMOUNTS = [
  100, 200, 300, 500, 1000, 2000, 3000, 5000, 10000, 20000, 30000, 50000,
];

const MethodIconBadge: React.FC<{ option: DepositMethodOption }> = ({ option }) => {
  if (option.id === 'send_nagad') {
    return (
      <div className="w-11 h-11 rounded-md bg-gradient-to-b from-[#0E59D1] to-[#083B8E] text-white flex flex-col items-center justify-center shadow-xs px-1">
        <div className="w-5 h-5 rounded-full bg-gradient-to-br from-[#F97316] to-[#DC2626] flex items-center justify-center text-[10px] font-black leading-none border border-white/60">
          ন
        </div>
        <span className="text-[6px] font-bold leading-tight mt-0.5 whitespace-nowrap">
          Send Money
        </span>
      </div>
    );
  }
  if (option.id === 'send_bkash') {
    return (
      <div className="w-11 h-11 rounded-md bg-gradient-to-b from-[#D81B60] to-[#9C0F43] text-white flex flex-col items-center justify-center shadow-xs px-1">
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white" aria-hidden="true">
          <path d="M12 3L4 14l8-2.5L20 14 12 3zm0 11l-4 7 4-2.5 4 2.5-4-7z" />
        </svg>
        <span className="text-[6px] font-bold leading-tight mt-0.5 whitespace-nowrap">
          Send Money
        </span>
      </div>
    );
  }
  if (option.brand === 'nagad') {
    return (
      <div className="flex flex-col items-center justify-center">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#F59E0B] via-[#EA580C] to-[#DC2626] flex items-center justify-center text-white font-black text-base shadow-xs">
          ন
        </div>
        <span className="text-[10px] font-extrabold text-[#DC2626] leading-tight">নগদ</span>
      </div>
    );
  }
  if (option.brand === 'bkash') {
    return (
      <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#F43F5E] to-[#E2136E] text-white flex flex-col items-center justify-center shadow-xs">
        <svg viewBox="0 0 24 24" className="w-5.5 h-5.5 fill-white" aria-hidden="true">
          <path d="M13 3L5 14l6-1.5L19 13l-6-10zm-1 10.5L9 21l6-5-3-2.5z" />
        </svg>
        <span className="text-[5.5px] font-bold opacity-95 -mt-0.5">bKash</span>
      </div>
    );
  }
  if (option.brand === 'rocket') {
    return (
      <div className="w-11 h-11 rounded-md bg-[#8C1584] text-white flex flex-col items-center justify-center shadow-xs px-1">
        <span className="text-[7px] font-black tracking-tight leading-none">ROCKET</span>
        <span className="text-[11px] font-extrabold leading-tight mt-0.5">রকেট</span>
      </div>
    );
  }
  if (option.brand === 'upay') {
    return (
      <div className="flex flex-col items-center justify-center">
        <div className="w-8 h-8 rounded-full bg-[#FFE11B] flex items-center justify-center font-black text-lg text-[#0B5AA8] border border-[#0B5AA8]/20">
          u
        </div>
        <span className="text-[10px] font-extrabold text-[#0B5AA8] leading-tight">উপায়</span>
      </div>
    );
  }
  return (
    <div className="w-11 h-11 rounded-full bg-[#26A17B] text-white flex items-center justify-center shadow-xs font-display font-black text-2xl leading-none">
      ₮
    </div>
  );
};

const ProcessGuideStrip: React.FC<{ option: DepositMethodOption; language: Language }> = ({
  option,
  language,
}) => {
  const accent =
    option.brand === 'bkash'
      ? '#E2136E'
      : option.brand === 'rocket'
      ? '#8C1584'
      : option.brand === 'upay'
      ? '#0B5AA8'
      : option.brand === 'usdt'
      ? '#26A17B'
      : '#EA580C';

  const brandNameBn =
    option.brand === 'bkash'
      ? 'বিকাশ (bKash)'
      : option.brand === 'rocket'
      ? 'রকেট (Rocket)'
      : option.brand === 'upay'
      ? 'উপায় (Upay)'
      : option.brand === 'usdt'
      ? 'ইউএসডিটি (USDT)'
      : 'নগদ (Nagad)';

  const stepsBn = [
    `${brandNameBn} অ্যাপ খুলুন এবং PIN দিয়ে লগইন করুন`,
    '“Send Money” নির্বাচন করুন',
    'প্রাপকের নম্বর দিন',
    'টাকার পরিমাণ লিখুন',
    'তথ্য যাচাই করুন এবং PIN দিন',
    'টাকা পাঠাতে বাটনটি হোল্ড করুন',
  ];
  const stepsEn = [
    'Open app & log in with PIN',
    'Tap "Send Money"',
    'Enter wallet number',
    'Type amount',
    'Verify info & PIN',
    'Hold button to send',
  ];

  const steps = language === 'bn' ? stepsBn : stepsEn;

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
      <div className="px-2.5 pt-2.5 pb-1.5 text-center">
        <h3 className="text-[13px] font-extrabold" style={{ color: '#657C16' }}>
          {language === 'bn'
            ? `${brandNameBn} সেন্ড মানি (Send Money) প্রসেস`
            : `${option.label} Process Guide`}
        </h3>
      </div>

      {/* 6 Mini-Phone Steps */}
      <div className="grid grid-cols-6 gap-1 px-1.5 pb-2 relative">
        {steps.map((text, idx) => (
          <div key={idx} className="relative flex flex-col items-center gap-1 min-w-0">
            <span className="w-4 h-4 rounded-full bg-[#4C1D95] text-white text-[9px] font-black flex items-center justify-center shadow-xs">
              {idx + 1}
            </span>
            <p className="text-[6.2px] font-bold text-[#1F2937] text-center leading-[1.18] min-h-[22px] line-clamp-3">
              {text}
            </p>
            {/* Tiny Phone Frame */}
            <div className="relative w-full aspect-[9/16] rounded-[5px] border border-slate-700 bg-white p-0.5 flex flex-col justify-between overflow-hidden">
              <div
                className="w-full h-1.5 rounded-[2px]"
                style={{ backgroundColor: accent, opacity: idx === 1 ? 1 : 0.85 }}
              />
              {idx === 0 && (
                <div className="flex-1 flex flex-col items-center justify-center gap-0.5">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: accent }} />
                  <div className="w-4/5 h-1 rounded border border-amber-400 bg-amber-50" />
                </div>
              )}
              {idx === 1 && (
                <div className="flex-1 grid grid-cols-2 gap-0.5 p-0.5">
                  <div
                    className="rounded-[2px] border"
                    style={{ backgroundColor: `${accent}30`, borderColor: '#2563EB' }}
                  />
                  <div className="rounded-[2px] bg-slate-200" />
                  <div className="rounded-[2px] bg-slate-200" />
                  <div className="rounded-[2px] bg-slate-200" />
                </div>
              )}
              {idx === 2 && (
                <div className="flex-1 flex flex-col justify-center gap-0.5 px-0.5">
                  <div className="w-full h-1.5 rounded-[1px] border border-blue-600 bg-amber-50" />
                  <div className="w-3/4 h-1 bg-slate-200 rounded-full" />
                  <div className="w-1/2 h-1 bg-slate-200 rounded-full" />
                </div>
              )}
              {idx === 3 && (
                <div className="flex-1 flex flex-col items-center justify-center gap-0.5 px-0.5">
                  <div className="w-full h-2 rounded-[1px] border border-amber-400 bg-amber-50 text-[5px] flex items-center justify-center font-bold text-slate-700">
                    ৳
                  </div>
                  <div className="w-2/3 h-1 rounded-full" style={{ backgroundColor: accent }} />
                </div>
              )}
              {idx === 4 && (
                <div className="flex-1 flex flex-col justify-center gap-0.5 px-0.5">
                  <div className="w-full h-1 bg-slate-200 rounded-full" />
                  <div className="w-full h-1.5 rounded-[1px] border border-indigo-600 flex items-center justify-center text-[4px] font-black tracking-widest">
                    ••••
                  </div>
                </div>
              )}
              {idx === 5 && (
                <div className="flex-1 flex flex-col items-center justify-center">
                  <div
                    className="w-4.5 h-4.5 rounded-full border-2 border-blue-500 flex items-center justify-center"
                    style={{ backgroundColor: `${accent}25` }}
                  >
                    <Check className="w-2.5 h-2.5" style={{ color: accent }} />
                  </div>
                </div>
              )}
              <div className="w-1/2 h-[1px] bg-slate-300 mx-auto rounded-full" />
            </div>
            {idx < 5 && (
              <ArrowRight className="w-2.5 h-2.5 text-[#4C1D95] absolute -right-1 top-[56%] z-10 pointer-events-none" />
            )}
          </div>
        ))}
      </div>

      {/* Bottom Important Notes Purple Strip */}
      <div className="bg-[#F5F3FF] border-t border-purple-100 px-2 py-1.5 flex items-center gap-2 text-[7px] font-bold text-[#3B0764] overflow-x-auto no-scrollbar">
        <span className="shrink-0 px-1.5 py-0.5 rounded bg-[#4C1D95] text-white text-[7px]">
          {language === 'bn' ? 'গুরুত্বপূর্ণ বিষয়' : 'Note'}
        </span>
        <span className="shrink-0 flex items-center gap-0.5">
          <User className="w-2.5 h-2.5 text-[#6D28D9]" />
          {language === 'bn' ? 'সঠিক নম্বর দিন' : 'Valid number'}
        </span>
        <span className="shrink-0 flex items-center gap-0.5">
          <Lock className="w-2.5 h-2.5 text-[#6D28D9]" />
          {language === 'bn' ? 'PIN বলবেন না' : 'No PIN share'}
        </span>
        <span className="shrink-0 flex items-center gap-0.5">
          <ShieldCheck className="w-2.5 h-2.5 text-[#6D28D9]" />
          {language === 'bn' ? 'তথ্য যাচাই করুন' : 'Verify info'}
        </span>
        <span className="shrink-0 flex items-center gap-0.5">
          <Wifi className="w-2.5 h-2.5 text-[#6D28D9]" />
          {language === 'bn' ? 'ইন্টারনেট নিশ্চিত করুন' : 'Active net'}
        </span>
      </div>
    </div>
  );
};

const TreasureChestSvg: React.FC = () => (
  <svg viewBox="0 0 80 64" className="w-16 h-13" aria-hidden="true">
    <ellipse cx="40" cy="57" rx="30" ry="5" fill="#FDE68A" opacity="0.7" />
    {/* Coins spilling */}
    <circle cx="17" cy="52" r="5" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1" />
    <circle cx="62" cy="53" r="4.5" fill="#FACC15" stroke="#FFFBEB" strokeWidth="1" />
    <circle cx="54" cy="55" r="4" fill="#EA580C" />
    {/* Chest base */}
    <rect x="18" y="30" width="44" height="25" rx="4" fill="#B91C1C" stroke="#F59E0B" strokeWidth="2.5" />
    {/* Open lid */}
    <path d="M16 30 L22 14 H58 L64 30 Z" fill="#DC2626" stroke="#FBBF24" strokeWidth="2.5" strokeLinejoin="round" />
    {/* Glowing gold inside */}
    <ellipse cx="40" cy="29" rx="18" ry="5" fill="#FDE047" />
    {/* Lock clasp */}
    <rect x="35" y="29" width="10" height="10" rx="2" fill="#FACC15" stroke="#92400E" strokeWidth="1.5" />
  </svg>
);

export const MemberDepositView: React.FC<MemberDepositViewProps> = ({
  mode,
  language,
  session,
  preselectedBonus,
  paymentNumbers = {
    Nagad: '',
    bKash: BKASH_SEND_MONEY_NUMBER,
    Rocket: '',
    Upay: '',
  },
  minDeposit = 100,
  minWithdraw = 100,
  depositRequests = [],
  isFirebaseAuthenticated = true,
  onOpenAuth,
  onModeChange,
  onBack,
  onDepositSuccess,
  onWithdrawSuccess,
}) => {
  const [selectedMethodId, setSelectedMethodId] = useState<DepositMethodId>('send_bkash');
  const [amountInput, setAmountInput] = useState<string>('');
  const [promoChoice, setPromoChoice] = useState<'welcome' | 'none'>(
    preselectedBonus && preselectedBonus !== 'none' ? 'welcome' : 'none'
  );
  const [confirmStepOpen, setConfirmStepOpen] = useState(false);
  const [trxId, setTrxId] = useState('');
  const [senderPhone, setSenderPhone] = useState(session.phone || '');
  const [submittingDeposit, setSubmittingDeposit] = useState(false);
  const [sheetError, setSheetError] = useState<string | null>(null);
  const [withdrawChannel, setWithdrawChannel] = useState<'bKash' | 'Nagad' | 'Rocket' | 'Upay'>(
    'bKash'
  );
  const [withdrawPhone, setWithdrawPhone] = useState<string>(
    session.bankAccount?.number || session.phone || '01700000000'
  );
  const [copiedNum, setCopiedNum] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (preselectedBonus && preselectedBonus !== 'none') {
      setPromoChoice('welcome');
    }
  }, [preselectedBonus]);

  const activeMethod = DEPOSIT_METHODS[0];
  const numericAmount = Math.max(0, Number(amountInput) || 0);
  const isAmountValid = numericAmount >= minDeposit && numericAmount <= 50000;

  const methodBonusRate = activeMethod.bonusText ? 0.015 : 0;
  const promoBonusAmount =
    promoChoice === 'welcome' && isAmountValid ? Math.min(3888, Math.round(numericAmount * 0.5)) : 0;
  const totalBonus = Math.round(numericAmount * methodBonusRate) + promoBonusAmount;

  const officialNumber = paymentNumbers.bKash || BKASH_SEND_MONEY_NUMBER;

  const handleCopyNumber = () => {
    if (!officialNumber) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(officialNumber).catch(() => {});
    }
    setCopiedNum(true);
    window.setTimeout(() => setCopiedNum(false), 1800);
  };

  const handleNextStep = () => {
    setFeedback(null);
    setSheetError(null);
    if (!isAmountValid) {
      setFeedback({
        type: 'err',
        text:
          language === 'bn'
            ? `অনুগ্রহ করে ৳${minDeposit} থেকে ৳৫০,০০০ এর মধ্যে পরিমাণ লিখুন।`
            : `Please enter an amount between ৳${minDeposit} and ৳50,000.`,
      });
      return;
    }
    setConfirmStepOpen(true);
  };

  const handleConfirmDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingDeposit) return;
    setFeedback(null);
    setSheetError(null);

    if (!isFirebaseAuthenticated) {
      setSheetError(
        language === 'bn'
          ? 'ডিপোজিট অনুরোধ পাঠাতে আগে আপনার Google অথবা Gmail অ্যাকাউন্টে লগইন করুন।'
          : 'Please sign in with Google or Gmail before submitting a deposit request.'
      );
      return;
    }

    const validation = validateBkashDepositInput({
      amount: numericAmount,
      bonus: totalBonus,
      trxId,
      minDeposit,
    });
    if (!validation.ok) {
      setSheetError(language === 'bn' ? validation.errorBn : validation.errorEn);
      return;
    }

    setSubmittingDeposit(true);
    try {
      const result = await onDepositSuccess(
        numericAmount,
        validation.bonus,
        'bKash',
        validation.trxId,
        undefined,
        senderPhone.trim()
      );
      if (result && result.ok === false) {
        setSheetError(
          result.error ||
            (language === 'bn'
              ? 'অনুরোধ পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'
              : 'Could not submit request. Please try again.')
        );
        return;
      }
      setTrxId('');
      setConfirmStepOpen(false);
      setAmountInput('');
      setFeedback({
        type: 'ok',
        text:
          language === 'bn'
            ? `বিকাশ সেন্ড মানি (৳${numericAmount.toLocaleString()}) অনুরোধ পেন্ডিং আছে! TrxID: ${validation.trxId}। এডমিন যাচাই করে অনুমোদন দিলে ব্যালেন্স আপনার ওয়ালেটে যুক্ত হবে।`
            : `Your bKash Send Money request (৳${numericAmount.toLocaleString()}, TrxID: ${validation.trxId}) is Pending. Balance will be added after admin approval.`,
      });
    } finally {
      setSubmittingDeposit(false);
    }
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (numericAmount < minWithdraw) {
      setFeedback({
        type: 'err',
        text:
          language === 'bn'
            ? `সর্বনিম্ন উত্তোলন ৳${minWithdraw}।`
            : `Minimum withdrawal is ৳${minWithdraw}.`,
      });
      return;
    }
    if (numericAmount > session.balance) {
      setFeedback({
        type: 'err',
        text:
          language === 'bn'
            ? 'আপনার ব্যালেন্স পর্যাপ্ত নয়।'
            : 'Insufficient wallet balance.',
      });
      return;
    }
    onWithdrawSuccess(numericAmount, withdrawChannel, withdrawPhone.trim());
    setFeedback({
      type: 'ok',
      text:
        language === 'bn'
          ? `${withdrawChannel} (${withdrawPhone.trim()}) নম্বরে ৳${numericAmount.toLocaleString()} উত্তোলন অনুরোধ পাঠানো হয়েছে!`
          : `Withdrawal of ৳${numericAmount.toLocaleString()} submitted!`,
    });
  };

  return (
    <div className="bg-white min-h-screen pb-32 text-[#111827] animate-sul-view-enter">
      {/* Emerald Top Header Bar matching Screenshots 4 & 5 */}
      <header className="sticky top-0 z-30 h-13 bg-[#2E8E67] text-white px-3 flex items-center justify-between shadow-sm">
        <button
          type="button"
          onClick={() => {
            if (confirmStepOpen) {
              setConfirmStepOpen(false);
            } else if (onBack) {
              onBack();
            }
          }}
          aria-label={language === 'bn' ? 'পিছনে যান' : 'Back'}
          className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/15 active:scale-95 transition-all"
        >
          <ChevronLeft className="w-7 h-7 stroke-[2.5]" />
        </button>

        <h1 className="font-bold text-xl tracking-wide">
          {mode === 'deposit'
            ? language === 'bn'
              ? 'জমা দিন'
              : 'Deposit'
            : language === 'bn'
            ? 'উত্তোলন'
            : 'Withdraw'}
        </h1>

        <button
          type="button"
          onClick={() => onModeChange(mode === 'deposit' ? 'withdraw' : 'deposit')}
          aria-label={mode === 'deposit' ? 'Switch to Withdraw' : 'Switch to Deposit'}
          className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/15 active:scale-95 transition-all"
        >
          <ClipboardList className="w-6 h-6" />
        </button>
      </header>

      {mode === 'deposit' ? (
        <div className="max-w-lg mx-auto px-3 pt-3.5 space-y-4">
          {feedback && (
            <div
              className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold flex items-center gap-2 ${
                feedback.type === 'ok'
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border border-rose-200 text-rose-700'
              }`}
            >
              {feedback.type === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Section 1: 4-Column Payment Method Grid */}
          <section className="space-y-2.5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
              <h2 className="text-[15px] font-bold text-[#374151]">
                {language === 'bn' ? 'আমানতের মোড' : 'Deposit Mode'}
              </h2>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {DEPOSIT_METHODS.map((option) => {
                const enabled = isDepositMethodEnabled(option.id);
                const selected = enabled && option.id === selectedMethodId;
                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={!enabled}
                    aria-disabled={!enabled}
                    onClick={() => {
                      if (!enabled) return;
                      setSelectedMethodId(option.id);
                      setFeedback(null);
                    }}
                    className={`relative rounded-xl border bg-white px-1 pt-2.5 pb-2 flex flex-col items-center justify-between min-h-[108px] transition-all overflow-hidden ${
                      !enabled
                        ? 'border-slate-200 bg-slate-50 opacity-55 grayscale cursor-not-allowed'
                        : selected
                        ? 'border-[#F43F5E] shadow-[0_2px_10px_rgba(244,63,94,0.16)]'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {enabled ? (
                      <span className="absolute top-0 left-0 w-4 h-5 bg-gradient-to-b from-[#FB923C] to-[#EA580C] text-white rounded-br-md flex items-center justify-center shadow-xs">
                        <ThumbsUp className="w-2.5 h-2.5 fill-white" />
                      </span>
                    ) : (
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-slate-700 text-white text-[8px] font-bold leading-none">
                        {language === 'bn' ? 'বন্ধ' : 'Closed'}
                      </span>
                    )}

                    <div className="flex-1 flex items-center justify-center mt-0.5">
                      <MethodIconBadge option={option} />
                    </div>

                    <div className="w-full text-center mt-1 leading-tight">
                      <p
                        className={`text-[10.5px] font-bold line-clamp-2 ${
                          !enabled
                            ? 'text-slate-500'
                            : selected
                            ? 'text-[#E11D48]'
                            : 'text-[#1F2937]'
                        }`}
                      >
                        {option.label}
                      </p>
                      {enabled && option.bonusText ? (
                        <p className="text-[10px] font-extrabold text-[#E11D48] mt-0.5">
                          {option.bonusText}
                        </p>
                      ) : !enabled ? (
                        <p className="text-[9px] font-semibold text-slate-500 mt-0.5">
                          {language === 'bn' ? 'আপাতত বন্ধ' : 'Unavailable'}
                        </p>
                      ) : null}
                    </div>

                    {selected && (
                      <span className="absolute bottom-0 right-0 w-0 h-0 border-l-[18px] border-l-transparent border-b-[18px] border-b-[#F43F5E]">
                        <Check className="w-2.5 h-2.5 text-white stroke-[3] absolute -left-3 top-[6px]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Active bKash Send Money Number Card */}
            <div className="rounded-xl bg-[#FDF2F8] border-2 border-[#E2136E]/35 px-3.5 py-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-[#9D174D]">
                  {language === 'bn'
                    ? 'বিকাশ সেন্ড মানি (Send Money) নম্বর'
                    : 'bKash Send Money Number'}
                </p>
                <p className="font-mono font-black text-lg text-[#111827] tracking-wide tabular-nums">
                  {officialNumber}
                </p>
                <p className="text-[10.5px] text-slate-600 mt-0.5">
                  {language === 'bn'
                    ? 'অন্য সব পেমেন্ট অপশন আপাতত বন্ধ আছে। পেমেন্টের পর TrxID জমা দিন।'
                    : 'All other payment channels are currently closed. Submit your TrxID after payment.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyNumber}
                className="px-3 py-2 rounded-lg bg-[#E2136E] hover:bg-[#BE185D] text-white text-xs font-bold flex items-center gap-1.5 shrink-0 shadow-xs"
              >
                {copiedNum ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>
                  {copiedNum
                    ? language === 'bn'
                      ? 'কপি হয়েছে'
                      : 'Copied'
                    : language === 'bn'
                    ? 'কপি করুন'
                    : 'Copy'}
                </span>
              </button>
            </div>
          </section>

          {/* Section 2: 6-Step Visual Process Guide Card */}
          <ProcessGuideStrip option={activeMethod} language={language} />

          {/* Section 3: Blue-Bordered TRX ID Warning Box */}
          <div className="rounded-xl border-2 border-[#38BDF8] bg-[#F8FCFF] px-3.5 py-2.5 text-center text-[13px] font-bold text-[#1F2937] leading-snug">
            {language === 'bn' ? (
              <>
                পেমেন্ট সম্পন্ন করার পর সঠিক{' '}
                <span className="text-[#EA580C] font-extrabold">TRX ID</span> প্রদান করুন। ভুল বা
                ভুয়া <span className="text-[#EA580C] font-extrabold">TRX ID</span> দিলে ডিপোজিট
                বিলম্বিত হতে পারে বা ব্যর্থ হতে পারে।
              </>
            ) : (
              <>
                Submit the exact <span className="text-[#EA580C] font-extrabold">TRX ID</span> after
                payment. Wrong or fake <span className="text-[#EA580C] font-extrabold">TRX ID</span>{' '}
                may delay or fail your deposit.
              </>
            )}
          </div>

          {/* Section 4: Deposit Amount 5-Column Preset Grid + Input */}
          <section className="space-y-3 pt-1">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#FB7185]" />
              <h2 className="text-[15px] font-bold text-[#374151]">
                {language === 'bn' ? 'জমা পরিমাণ' : 'Deposit Amount'}
              </h2>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {DEPOSIT_AMOUNTS.map((amt) => {
                const active = numericAmount === amt;
                return (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setAmountInput(String(amt))}
                    className={`h-10 rounded-lg border text-xs sm:text-[13px] font-display font-bold tabular-nums transition-all ${
                      active
                        ? 'border-[#F43F5E] bg-[#FFF1F2] text-[#E11D48] shadow-xs'
                        : 'border-slate-200 bg-white text-[#1F2937] hover:border-slate-300'
                    }`}
                  >
                    {amt.toLocaleString()}
                  </button>
                );
              })}
            </div>

            <div className="h-12 rounded-xl border border-slate-200 bg-white px-3.5 flex items-center gap-2 focus-within:border-[#2E8E67] transition-colors">
              <span className="text-lg font-bold text-[#374151]">৳</span>
              <input
                type="number"
                min={minDeposit}
                max={50000}
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder={`${minDeposit} - 50,000`}
                aria-label={language === 'bn' ? 'জমা পরিমাণ লিখুন' : 'Enter deposit amount'}
                className="flex-1 bg-transparent text-base font-display font-bold text-[#111827] placeholder:text-slate-400 tabular-nums focus:outline-none"
              />
              {amountInput && (
                <button
                  type="button"
                  onClick={() => setAmountInput('')}
                  aria-label="Clear amount"
                  className="text-slate-400 hover:text-slate-700 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </section>

          {/* Section 5: Activity / Bonus Radio Cards matching Screenshot 5 */}
          <section className="space-y-2.5 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#3B82F6]" />
              <h2 className="text-[15px] font-bold text-[#374151]">
                {language === 'bn' ? 'কার্যক্রম' : 'Activity'}
              </h2>
            </div>

            {/* Option 1: Welcome Bonus */}
            <button
              type="button"
              onClick={() => setPromoChoice('welcome')}
              className={`w-full rounded-xl border px-3.5 py-4 flex items-center justify-between gap-2 text-left transition-all ${
                promoChoice === 'welcome'
                  ? 'border-[#FDA4AF] bg-[#FFF8F8]'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-4.5 h-4.5 rounded-full border-2 shrink-0 flex items-center justify-center ${
                    promoChoice === 'welcome' ? 'border-[#E11D48]' : 'border-slate-300'
                  }`}
                >
                  {promoChoice === 'welcome' && (
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E11D48]" />
                  )}
                </span>
                <span
                  className={`text-sm font-semibold truncate ${
                    promoChoice === 'welcome' ? 'text-[#111827]' : 'text-slate-400'
                  }`}
                >
                  {language === 'bn'
                    ? 'প্রথম ডিপোজিট বোনাস ৳৩,৮৮৮ পর্যন্ত'
                    : 'First Deposit Bonus up to ৳3,888'}
                </span>
              </div>
              <span className="text-xs font-semibold text-slate-400 shrink-0 tabular-nums">
                ≥ ৳ 100.00
              </span>
            </button>

            {/* Option 2: No Promo (default selected) */}
            <button
              type="button"
              onClick={() => setPromoChoice('none')}
              className={`w-full rounded-xl border px-3.5 py-4 flex items-center gap-3 text-left transition-all ${
                promoChoice === 'none'
                  ? 'border-[#FDA4AF] bg-[#FFF8F8]'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <span
                className={`w-4.5 h-4.5 rounded-full border-2 shrink-0 flex items-center justify-center ${
                  promoChoice === 'none' ? 'border-[#E11D48]' : 'border-slate-300'
                }`}
              >
                {promoChoice === 'none' && (
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E11D48]" />
                )}
              </span>
              <span className="text-sm font-bold text-[#111827]">
                {language === 'bn' ? 'কোনও প্রচারে অংশ নেওয়া যায় না' : 'Do not participate in promo'}
              </span>
            </button>

            <div className="pt-2">
              <TreasureChestSvg />
            </div>
          </section>

          {/* Section 6: User's Recent bKash Deposit Requests (Live Status) */}
          {depositRequests.length > 0 && (
            <section className="space-y-2.5 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#2E8E67]" />
                  <h2 className="text-[14px] font-bold text-[#374151]">
                    {language === 'bn'
                      ? 'আপনার সাম্প্রতিক ডিপোজিট অনুরোধ'
                      : 'Your Recent Deposit Requests'}
                  </h2>
                </div>
                <span className="text-[11px] font-semibold text-slate-500">
                  {depositRequests.length}
                </span>
              </div>

              <div className="space-y-2">
                {depositRequests.slice(0, 8).map((req) => (
                  <div
                    key={req.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-[#111827] flex items-center gap-1.5 flex-wrap">
                        <span>bKash Send Money</span>
                        <span className="font-mono text-[11px] text-slate-600">
                          {req.trxId}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                        ৳{req.amount.toLocaleString()}
                        {req.bonus > 0 ? ` (+৳${req.bonus.toLocaleString()} bonus)` : ''}
                        {req.createdAt
                          ? ` · ${req.createdAt.toLocaleString('en-GB', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}`
                          : ''}
                      </div>
                    </div>

                    {req.status === 'pending' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-[10.5px] shrink-0">
                        <Clock className="w-3 h-3" />
                        <span>{language === 'bn' ? 'পেন্ডিং' : 'Pending'}</span>
                      </span>
                    ) : req.status === 'approved' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10.5px] shrink-0">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{language === 'bn' ? 'অনুমোদিত' : 'Approved'}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-rose-100 text-rose-700 font-bold text-[10.5px] shrink-0">
                        <XCircle className="w-3 h-3" />
                        <span>{language === 'bn' ? 'বাতিল' : 'Rejected'}</span>
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Sticky Bottom Full-Width Next ("পরবর্তী") Button */}
          <div className="fixed inset-x-0 bottom-0 z-30 bg-white/95 border-t border-slate-200 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
            <div className="max-w-lg mx-auto">
              <button
                type="button"
                onClick={handleNextStep}
                className={`w-full h-14 font-bold text-lg tracking-wide transition-colors ${
                  isAmountValid
                    ? 'bg-[#2E8E67] hover:bg-[#247353] text-white'
                    : 'bg-[#D6D6D6] text-white/95'
                }`}
              >
                {language === 'bn' ? 'পরবর্তী' : 'Next'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Clean Cohesive Withdraw Tab */
        <form onSubmit={handleWithdrawSubmit} className="max-w-lg mx-auto px-3.5 pt-4 space-y-4">
          <div className="rounded-xl bg-[#EEF6F2] border border-[#2E8E67]/20 p-3.5 flex items-center justify-between">
            <span className="text-sm font-semibold text-[#1E3A2F]">
              {language === 'bn' ? 'প্রধান ওয়ালেট ব্যালেন্স' : 'Main Wallet Balance'}
            </span>
            <span className="font-display font-extrabold text-xl text-[#0E6A47] tabular-nums">
              ৳ {session.balance.toLocaleString()}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {(['bKash', 'Nagad', 'Rocket', 'Upay'] as const).map((ch) => {
              const enabled = isWithdrawChannelEnabled(ch);
              return (
                <button
                  key={ch}
                  type="button"
                  disabled={!enabled}
                  aria-disabled={!enabled}
                  onClick={() => {
                    if (!enabled) return;
                    setWithdrawChannel(ch);
                  }}
                  className={`py-2.5 rounded-xl border text-xs font-bold transition-colors ${
                    !enabled
                      ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                      : withdrawChannel === ch
                      ? 'border-[#F43F5E] bg-[#FFF1F2] text-[#E11D48]'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  <div>{ch}</div>
                  {!enabled && (
                    <div className="text-[9px] font-semibold text-slate-400">
                      {language === 'bn' ? 'বন্ধ' : 'Closed'}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600">
              {language === 'bn' ? `${withdrawChannel} নম্বর` : `${withdrawChannel} Number`}
            </label>
            <input
              type="tel"
              required
              value={withdrawPhone}
              onChange={(e) => setWithdrawPhone(e.target.value)}
              placeholder="017XXXXXXXX"
              className="w-full h-11 rounded-xl border border-slate-200 px-3.5 text-sm font-bold tabular-nums focus:outline-none focus:border-[#2E8E67]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600">
              {language === 'bn' ? 'উত্তোলন পরিমাণ (৳)' : 'Withdraw Amount (৳)'}
            </label>
            <input
              type="number"
              min={minWithdraw}
              max={Math.max(minWithdraw, session.balance)}
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder={`${minWithdraw} - 25,000`}
              className="w-full h-11 rounded-xl border border-slate-200 px-3.5 text-sm font-bold tabular-nums focus:outline-none focus:border-[#2E8E67]"
            />
          </div>

          {feedback && (
            <div
              className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                feedback.type === 'ok'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <button
            type="submit"
            className="w-full h-12 rounded-xl bg-[#2E8E67] hover:bg-[#237150] text-white font-bold text-base shadow-sm"
          >
            {language === 'bn' ? 'উত্তোলন অনুরোধ পাঠান' : 'Submit Withdrawal'}
          </button>
        </form>
      )}

      {/* Step 2 Confirmation Sheet (Number Copy + TrxID Submission) */}
      {confirmStepOpen && (
        <div
          className="fixed inset-0 z-[75] flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={language === 'bn' ? 'পেমেন্ট নিশ্চিত করুন' : 'Confirm Payment'}
        >
          <form
            onSubmit={handleConfirmDeposit}
            className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-lg text-[#111827]">
                {activeMethod.label} — ৳{numericAmount.toLocaleString()}
              </h3>
              <button
                type="button"
                onClick={() => setConfirmStepOpen(false)}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl bg-[#FDF2F8] border border-[#E2136E]/30 px-3.5 py-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[#9D174D]">
                  {language === 'bn'
                    ? 'বিকাশ সেন্ড মানি (Send Money) নম্বর:'
                    : 'bKash Send Money Number:'}
                </p>
                <p className="font-mono font-extrabold text-base text-[#111827] truncate">
                  {officialNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyNumber}
                className="px-3 py-1.5 rounded-lg bg-[#E2136E] text-white text-xs font-bold flex items-center gap-1 shrink-0"
              >
                {copiedNum ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>
                  {copiedNum
                    ? language === 'bn'
                      ? 'কপি'
                      : 'Copied'
                    : language === 'bn'
                    ? 'কপি'
                    : 'Copy'}
                </span>
              </button>
            </div>

            <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11.5px] font-semibold text-amber-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                {language === 'bn'
                  ? 'সাবমিট করার পর স্ট্যাটাস "পেন্ডিং" দেখাবে। এডমিন অ্যাপ্রুভ করলে আপনার ওয়ালেটে ব্যালেন্স যুক্ত হবে।'
                  : 'Status will show as Pending after submission. Balance is added once admin approves.'}
              </span>
            </div>

            {!isFirebaseAuthenticated && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2.5 text-xs text-rose-800 flex items-center justify-between gap-2">
                <span>
                  {language === 'bn'
                    ? 'ডিপোজিট অনুরোধ পাঠাতে লগইন প্রয়োজন।'
                    : 'Sign in required to send request.'}
                </span>
                {onOpenAuth && (
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmStepOpen(false);
                      onOpenAuth();
                    }}
                    className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold shrink-0"
                  >
                    {language === 'bn' ? 'লগইন করুন' : 'Sign In'}
                  </button>
                )}
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">
                {language === 'bn'
                  ? 'সঠিক ট্রানজেকশন আইডি (TRX ID) *'
                  : 'Transaction ID (TRX ID) *'}
              </label>
              <input
                type="text"
                required
                value={trxId}
                onChange={(e) => {
                  setTrxId(e.target.value.toUpperCase());
                  setSheetError(null);
                }}
                placeholder="e.g. C8K9M2P7X1"
                className="w-full h-11 rounded-xl border border-slate-300 px-3.5 font-mono text-sm uppercase focus:outline-none focus:border-[#E2136E]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">
                {language === 'bn'
                  ? 'যে নম্বর থেকে টাকা পাঠিয়েছেন (ঐচ্ছিক)'
                  : 'Sender bKash Number (optional)'}
              </label>
              <input
                type="tel"
                value={senderPhone}
                onChange={(e) => setSenderPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full h-10 rounded-xl border border-slate-300 px-3.5 font-mono text-sm focus:outline-none focus:border-[#2E8E67]"
              />
            </div>

            {sheetError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{sheetError}</span>
              </div>
            )}

            <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs space-y-1 border border-slate-200">
              <div className="flex justify-between text-slate-600">
                <span>{language === 'bn' ? 'জমা পরিমাণ:' : 'Deposit:'}</span>
                <span className="font-bold tabular-nums">৳{numericAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[#E11D48]">
                <span>{language === 'bn' ? 'মোট বোনাস:' : 'Total Bonus:'}</span>
                <span className="font-bold tabular-nums">+৳{totalBonus.toLocaleString()}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submittingDeposit}
              className="w-full h-12 rounded-xl bg-[#2E8E67] hover:bg-[#237150] disabled:opacity-60 text-white font-bold text-base shadow-md flex items-center justify-center gap-2"
            >
              {submittingDeposit && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {submittingDeposit
                  ? language === 'bn'
                    ? 'জমা হচ্ছে...'
                    : 'Submitting...'
                  : language === 'bn'
                  ? 'অনুরোধ সাবমিট করুন (পেন্ডিং)'
                  : 'Submit Request (Pending)'}
              </span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
