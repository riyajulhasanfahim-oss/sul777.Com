import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  Mail,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  TrendingUp,
  User,
} from 'lucide-react';
import { CompanySharePurchase, Language, UserSession } from '../types/jaya9';
import { J9AppIcon } from './JayaIcons';
import { BkashLogoSvg, NagadLogoSvg } from './MemberPaymentBadges';
import { ShareholderDashboardPanel } from './ShareholderDashboardPanel';

interface CompanyShareViewProps {
  language: Language;
  session: UserSession | null;
  shares: CompanySharePurchase[];
  paymentNumbers?: { bKash: string; Nagad: string };
  nagadEnabled?: boolean;
  pricePerPercent?: number;
  monthlyProfitPerPercent?: number;
  minWithdraw?: number;
  autoApproveShares?: boolean;
  onPurchaseShare: (purchase: CompanySharePurchase) => void;
  onWithdrawProfit: (
    shareId: string,
    amount: number,
    method: 'bKash' | 'Nagad',
    accountPhone: string
  ) => void;
  onOpenChat: () => void;
  onBack: () => void;
}

const SHARE_PRESETS = [
  { pct: 1, labelBn: '১% শেয়ার', labelEn: '1% Share' },
  { pct: 2, labelBn: '২% শেয়ার', labelEn: '2% Share' },
  { pct: 5, labelBn: '৫% শেয়ার', labelEn: '5% Share' },
  { pct: 10, labelBn: '১০% শেয়ার', labelEn: '10% Share' },
  { pct: 20, labelBn: '২০% শেয়ার', labelEn: '20% Share' },
  { pct: 50, labelBn: '৫০% শেয়ার', labelEn: '50% Share' },
];

const STORAGE_SHAREHOLDER_KEY = 'joya9_shareholder_info';

export const CompanyShareView: React.FC<CompanyShareViewProps> = ({
  language,
  session,
  shares,
  paymentNumbers = { bKash: '01884267928', Nagad: '' },
  nagadEnabled = false,
  pricePerPercent = 10000,
  monthlyProfitPerPercent = 5000,
  minWithdraw = 100,
  autoApproveShares = false,
  onPurchaseShare,
  onWithdrawProfit,
  onOpenChat,
  onBack,
}) => {
  const PRICE_PER_PERCENT = pricePerPercent;
  const MONTHLY_PROFIT_PER_PERCENT = monthlyProfitPerPercent;
  const PAYMENT_NUMBERS = paymentNumbers;
  const savedInfo = useMemo(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SHAREHOLDER_KEY);
      return raw ? (JSON.parse(raw) as { name?: string; phone?: string; email?: string }) : null;
    } catch {
      return null;
    }
  }, []);

  // Step 1: Shareholder Info Form ('details') -> Confirm -> Step 2: Buy Share Page ('buy')
  const [step, setStep] = useState<'details' | 'buy'>('details');
  const [buyingMore, setBuyingMore] = useState(false);
  const [holderName, setHolderName] = useState<string>(
    savedInfo?.name || session?.username || ''
  );
  const [senderPhone, setSenderPhone] = useState<string>(
    savedInfo?.phone || session?.phone || ''
  );
  const [holderEmail, setHolderEmail] = useState<string>(savedInfo?.email || '');
  const [detailsError, setDetailsError] = useState<string>('');

  const approvedShares = useMemo(
    () => shares.filter((item) => item.status === 'approved'),
    [shares]
  );
  const pendingShares = useMemo(
    () => shares.filter((item) => item.status === 'pending'),
    [shares]
  );
  const activeShares = useMemo(
    () => shares.filter((item) => item.status !== 'rejected'),
    [shares]
  );
  const ownedPercent = useMemo(
    () => activeShares.reduce((sum, item) => sum + item.percent, 0),
    [activeShares]
  );
  const ownedTotalAmount = useMemo(
    () => activeShares.reduce((sum, item) => sum + item.amount, 0),
    [activeShares]
  );
  const ownedMonthlyProfit = ownedPercent * MONTHLY_PROFIT_PER_PERCENT;
  const remainingPercent = Math.max(0, 100 - ownedPercent);

  const [percent, setPercent] = useState<number>(Math.min(1, Math.max(1, remainingPercent)));
  const [method, setMethod] = useState<'bKash' | 'Nagad'>('bKash');
  const [trxId, setTrxId] = useState<string>('');
  const [copiedNum, setCopiedNum] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const safePercent = Math.max(1, Math.min(remainingPercent || 1, Math.floor(percent) || 1));
  const totalPayable = safePercent * PRICE_PER_PERCENT;
  const estMonthlyDividend = safePercent * MONTHLY_PROFIT_PER_PERCENT;

  const handleConfirmDetails = (e: React.FormEvent) => {
    e.preventDefault();
    setDetailsError('');

    if (holderName.trim().length < 2) {
      setDetailsError(
        language === 'bn'
          ? 'অনুগ্রহ করে শেয়ারহোল্ডারের সঠিক নাম লিখুন।'
          : 'Please enter the shareholder full name.'
      );
      return;
    }
    const cleanPhone = senderPhone.replace(/\s+/g, '');
    if (cleanPhone.length < 11) {
      setDetailsError(
        language === 'bn'
          ? 'অনুগ্রহ করে সঠিক ১১ সংখ্যার মোবাইল নম্বর লিখুন।'
          : 'Please enter a valid 11-digit mobile number.'
      );
      return;
    }
    if (!holderEmail.includes('@') || !holderEmail.includes('.')) {
      setDetailsError(
        language === 'bn'
          ? 'অনুগ্রহ করে সঠিক ইমেইল ঠিকানা লিখুন।'
          : 'Please enter a valid email address.'
      );
      return;
    }

    try {
      localStorage.setItem(
        STORAGE_SHAREHOLDER_KEY,
        JSON.stringify({
          name: holderName.trim(),
          phone: cleanPhone,
          email: holderEmail.trim(),
        })
      );
    } catch {
      // ignore storage errors
    }

    setSenderPhone(cleanPhone);
    setStep('buy');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyNumber = () => {
    const num = PAYMENT_NUMBERS[method];
    if (navigator.clipboard) {
      navigator.clipboard.writeText(num).catch(() => {});
    }
    setCopiedNum(true);
    window.setTimeout(() => setCopiedNum(false), 1800);
  };

  const handleBuySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (remainingPercent <= 0) {
      setFeedback({
        type: 'err',
        text:
          language === 'bn'
            ? 'কোম্পানির ১০০% শেয়ারই আপনার মালিকানাধীন হয়ে গেছে।'
            : 'All 100% of available company shares are already owned.',
      });
      return;
    }

    if (safePercent < 1 || safePercent > remainingPercent) {
      setFeedback({
        type: 'err',
        text:
          language === 'bn'
            ? `অনুগ্রহ করে ১% থেকে ${remainingPercent}% এর মধ্যে শেয়ার নির্বাচন করুন।`
            : `Please select between 1% and ${remainingPercent}% share.`,
      });
      return;
    }

    if (trxId.trim().length < 4) {
      setFeedback({
        type: 'err',
        text:
          language === 'bn'
            ? 'পেমেন্টের সঠিক ট্রানজেকশন আইডি (TrxID) দিন।'
            : 'Enter the payment Transaction ID (TrxID).',
      });
      return;
    }

    const newShare: CompanySharePurchase = {
      id: `share-${Date.now()}`,
      certificateNo: `J9-EQ-${Math.floor(100000 + Math.random() * 899999)}`,
      holderName: holderName.trim(),
      holderEmail: holderEmail.trim(),
      percent: safePercent,
      amount: totalPayable,
      method,
      senderPhone: senderPhone.trim(),
      trxId: trxId.trim().toUpperCase(),
      status: autoApproveShares ? 'approved' : 'pending',
      createdAt: new Date().toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    onPurchaseShare(newShare);
    setTrxId('');
    setPercent(1);
    setBuyingMore(false);
    setFeedback({
      type: 'ok',
      text: autoApproveShares
        ? language === 'bn'
          ? `অভিনন্দন! ${method} পেমেন্টের মাধ্যমে Joya9 কোম্পানির ${safePercent}% শেয়ার (৳${totalPayable.toLocaleString()}) আপনার নামে নিবন্ধিত হয়েছে!`
          : `Congratulations! ${safePercent}% Joya9 equity share (৳${totalPayable.toLocaleString()}) registered via ${method}!`
        : language === 'bn'
        ? `আপনার ${safePercent}% শেয়ার আবেদন (৳${totalPayable.toLocaleString()}) এডমিন যাচাইয়ের জন্য পাঠানো হয়েছে!`
        : `Your ${safePercent}% share request (৳${totalPayable.toLocaleString()}) was submitted for admin approval!`,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showDashboard = approvedShares.length > 0 && !buyingMore;
  const showPendingGate =
    !showDashboard && pendingShares.length > 0 && approvedShares.length === 0 && !buyingMore;
  const latestPending = pendingShares[0];

  return (
    <main className="flex-1 bg-[#F4F5F7] min-h-[calc(100vh-110px)] pb-24 text-[#1E2235]">
      {/* Dedicated Top Bar */}
      <div className="bg-[#18237D] text-white sticky top-12 md:top-14 z-20 border-b border-white/10 shadow-sm">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (buyingMore && (approvedShares.length > 0 || pendingShares.length > 0)) {
                  setBuyingMore(false);
                } else if (!showDashboard && !showPendingGate && step === 'buy') {
                  setStep('details');
                } else {
                  onBack();
                }
              }}
              className="px-3 py-1.5 rounded-lg bg-white/12 hover:bg-white/20 text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{language === 'bn' ? 'ফিরে যান' : 'Back'}</span>
            </button>
            <J9AppIcon className="w-8 h-8 hidden sm:block" />
            <div className="min-w-0">
              <h1 className="font-display font-bold text-sm sm:text-base leading-tight truncate">
                {showDashboard
                  ? language === 'bn'
                    ? 'Joya9 শেয়ারহোল্ডার ড্যাশবোর্ড'
                    : 'Joya9 Shareholder Dashboard'
                  : language === 'bn'
                  ? 'Joya9 কোম্পানি শেয়ার ও অংশীদারিত্ব'
                  : 'Joya9 Company Share & Equity'}
              </h1>
              <p className="text-[11px] text-amber-300 leading-tight truncate">
                {language === 'bn'
                  ? `প্রতি ১% শেয়ার = ৳${PRICE_PER_PERCENT.toLocaleString()} • মাসিক প্রফিট ৳${MONTHLY_PROFIT_PER_PERCENT.toLocaleString()} / ১%`
                  : `1% Equity = ৳${PRICE_PER_PERCENT.toLocaleString()} • Monthly Profit ৳${MONTHLY_PROFIT_PER_PERCENT.toLocaleString()} / 1%`}
              </p>
            </div>
          </div>

          <span className="text-xs font-display font-bold text-amber-300 shrink-0 tabular-nums">
            {ownedPercent}% {language === 'bn' ? 'মালিকানা' : 'Owned'}
          </span>
        </div>
      </div>

      {/* VIEW 1: APPROVED EXECUTIVE SHAREHOLDER DASHBOARD */}
      {showDashboard ? (
        <ShareholderDashboardPanel
          language={language}
          shares={approvedShares}
          pendingShares={pendingShares}
          holderName={holderName}
          holderPhone={senderPhone}
          holderEmail={holderEmail}
          monthlyProfitPerPercent={MONTHLY_PROFIT_PER_PERCENT}
          minWithdraw={minWithdraw}
          nagadEnabled={nagadEnabled}
          onBuyMoreShares={() => {
            setBuyingMore(true);
            if (holderName && senderPhone && holderEmail) {
              setStep('buy');
            } else {
              setStep('details');
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onWithdrawProfit={onWithdrawProfit}
        />
      ) : showPendingGate && latestPending ? (
        /* VIEW 2: PENDING ADMIN APPROVAL GATE */
        <div className="max-w-xl mx-auto px-3.5 sm:px-5 pt-8">
          <div className="rounded-xl bg-white border border-amber-300 p-6 space-y-5 text-center">
            <div className="w-14 h-14 rounded-full bg-amber-100 text-[#ED6E0A] mx-auto flex items-center justify-center">
              <Clock className="w-7 h-7" />
            </div>

            <div className="space-y-1.5">
              <h2 className="font-display font-bold text-lg sm:text-xl text-[#0F172A]">
                {language === 'bn'
                  ? 'এডমিন অনুমোদনের অপেক্ষায় রয়েছে'
                  : 'Waiting for Admin Approval'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
                {language === 'bn'
                  ? `আপনার ${latestPending.percent}% কোম্পানি শেয়ার পেমেন্ট (৳${latestPending.amount.toLocaleString()}) সফলভাবে জমা হয়েছে। এডমিন প্যানেল থেকে একসেপ্ট করার সাথে সাথেই আপনাকে সরাসরি শেয়ারহোল্ডার ড্যাশবোর্ডে নিয়ে যাওয়া হবে।`
                  : `Your ${latestPending.percent}% company share payment (৳${latestPending.amount.toLocaleString()}) has been submitted. Once Admin approves, you will enter your Executive Shareholder Dashboard automatically.`}
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-left text-xs space-y-2.5">
              <div className="flex justify-between">
                <span className="text-slate-500">
                  {language === 'bn' ? 'সার্টিফিকেট নম্বর' : 'Certificate ID'}
                </span>
                <strong className="font-mono text-[#18237D]">{latestPending.certificateNo}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">
                  {language === 'bn' ? 'শেয়ারহোল্ডারের নাম' : 'Shareholder'}
                </span>
                <strong className="text-[#0F172A]">{latestPending.holderName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">
                  {language === 'bn' ? 'শেয়ার ও মাসিক প্রফিট' : 'Share & Monthly Profit'}
                </span>
                <strong className="font-mono text-emerald-700 tabular-nums">
                  {latestPending.percent}% · ৳
                  {(latestPending.percent * MONTHLY_PROFIT_PER_PERCENT).toLocaleString()}/
                  {language === 'bn' ? 'মাস' : 'mo'}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">
                  {language === 'bn' ? 'পেমেন্ট ও TrxID' : 'Payment'}
                </span>
                <strong className="font-mono text-[#0F172A] flex items-center gap-1.5">
                  {latestPending.method === 'bKash' ? (
                    <BkashLogoSvg className="w-4 h-4" />
                  ) : (
                    <NagadLogoSvg className="w-4 h-4" />
                  )}
                  <span>
                    {latestPending.method} · ৳{latestPending.amount.toLocaleString()} ·{' '}
                    {latestPending.trxId}
                  </span>
                </strong>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200">
                <span className="text-slate-500">
                  {language === 'bn' ? 'বর্তমান অবস্থা' : 'Status'}
                </span>
                <strong className="text-amber-700">
                  {language === 'bn' ? 'এডমিন অনুমোদন অপেক্ষমান' : 'Pending Admin Approval'}
                </strong>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              <button
                type="button"
                onClick={onOpenChat}
                className="py-2.5 rounded-lg bg-[#ED6E0A] hover:bg-[#d96207] text-white font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{language === 'bn' ? 'সাপোর্ট চ্যাট' : 'Live Support'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setBuyingMore(true);
                  setStep('buy');
                }}
                className="py-2.5 rounded-lg bg-[#18237D] hover:bg-[#10185a] text-white font-bold text-xs"
              >
                {language === 'bn' ? '+ আরও শেয়ার কিনুন' : '+ Buy More Shares'}
              </button>
              <button
                type="button"
                onClick={onBack}
                className="py-2.5 rounded-lg border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50"
              >
                {language === 'bn' ? 'লবিতে ফিরুন' : 'Back to Lobby'}
              </button>
            </div>
          </div>
        </div>
      ) : /* VIEW 3: STEP 1 DETAILS OR STEP 2 BUY FORM */ step === 'details' ? (
        <div className="max-w-lg mx-auto px-3.5 sm:px-5 pt-6 space-y-4">
          <div className="rounded-2xl bg-gradient-to-br from-[#141D6B] via-[#202B8A] to-[#0F172A] text-white p-5 shadow-md border border-indigo-400/25 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-amber-400/20 border border-amber-300/45 flex items-center justify-center text-amber-300 shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base sm:text-lg">
                {language === 'bn'
                  ? 'শেয়ারহোল্ডার তথ্য নিবন্ধন'
                  : 'Shareholder Details'}
              </h2>
              <p className="text-xs text-white/80 leading-relaxed mt-0.5">
                {language === 'bn'
                  ? 'শেয়ার কেনার পেজে যাওয়ার আগে আপনার নাম, মোবাইল নম্বর এবং ইমেইল দিয়ে কনফার্ম করুন।'
                  : 'Please enter your Name, Phone Number, and Email before proceeding to buy Joya9 shares.'}
              </p>
            </div>
          </div>

          <form
            onSubmit={handleConfirmDetails}
            className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4"
          >
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'bn' ? 'শেয়ারহোল্ডারের নাম' : 'Shareholder Full Name'}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={holderName}
                  onChange={(e) => setHolderName(e.target.value)}
                  placeholder={language === 'bn' ? 'আপনার পূর্ণ নাম লিখুন' : 'Enter your full name'}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#18237D]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'bn' ? 'মোবাইল নম্বর' : 'Mobile Number'}
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="tel"
                  required
                  value={senderPhone}
                  onChange={(e) => setSenderPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm font-display tabular-nums focus:outline-none focus:border-[#18237D]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'bn' ? 'ইমেইল ঠিকানা' : 'Email Address'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={holderEmail}
                  onChange={(e) => setHolderEmail(e.target.value)}
                  placeholder="example@gmail.com"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#18237D]"
                />
              </div>
            </div>

            {detailsError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{detailsError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#ED6E0A] to-[#D95D00] hover:brightness-105 text-white font-bold text-sm sm:text-base shadow-md transition-all"
            >
              {language === 'bn' ? 'কনফার্ম করুন ও শেয়ার কিনুন' : 'Confirm & Continue to Shares'}
            </button>
          </form>
        </div>
      ) : (
        /* STEP 2: Full Share Purchase, Profit Box, bKash/Nagad & Certificates */
        <div className="max-w-3xl mx-auto px-3 sm:px-5 pt-4 space-y-5">
          {/* Verified Shareholder Strip */}
          <div className="rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs shadow-2xs">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="font-bold text-[#18237D] flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>{holderName}</span>
              </span>
              <span className="text-slate-600 tabular-nums">{senderPhone}</span>
              <span className="text-slate-500">{holderEmail}</span>
            </div>
            <button
              type="button"
              onClick={() => setStep('details')}
              className="text-xs font-bold text-[#ED6E0A] hover:underline flex items-center gap-1"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'তথ্য পরিবর্তন' : 'Edit Info'}</span>
            </button>
          </div>

          {/* Equity Pool & Portfolio Banner */}
          <section className="rounded-2xl bg-gradient-to-br from-[#141D6B] via-[#202B8A] to-[#0F172A] text-white p-4 sm:p-5 shadow-md border border-indigo-400/25 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center text-amber-300">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-base sm:text-lg text-white">
                    {language === 'bn' ? 'Joya9 প্রফিট-শেয়ারিং শেয়ারহোল্ডার প্রোগ্রাম' : 'Joya9 Profit-Sharing Equity Program'}
                  </h2>
                  <p className="text-xs text-white/75">
                    {language === 'bn'
                      ? '১% থেকে ১০০% — আপনার পছন্দমতো যেকোনো পরিমাণ শেয়ার কিনুন'
                      : 'Buy any share percentage from 1% up to 100% at a fixed ৳10,000 per 1% rate'}
                  </p>
                </div>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-[#ED6E0A] text-white font-display font-extrabold text-xs sm:text-sm shadow">
                1% = ৳10,000
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-white/10 border border-white/15 p-3">
                <div className="text-[11px] text-white/75">
                  {language === 'bn' ? 'আপনার শেয়ার' : 'Your Equity'}
                </div>
                <div className="font-display font-extrabold text-lg sm:text-xl text-amber-300 tabular-nums">
                  {ownedPercent}%
                </div>
              </div>
              <div className="rounded-xl bg-white/10 border border-white/15 p-3">
                <div className="text-[11px] text-white/75">
                  {language === 'bn' ? 'মোট বিনিয়োগ' : 'Total Invested'}
                </div>
                <div className="font-display font-extrabold text-lg sm:text-xl text-white tabular-nums">
                  ৳{ownedTotalAmount.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl bg-white/10 border border-white/15 p-3">
                <div className="text-[11px] text-white/75">
                  {language === 'bn' ? 'অবশিষ্ট পুল' : 'Remaining Pool'}
                </div>
                <div className="font-display font-extrabold text-lg sm:text-xl text-emerald-300 tabular-nums">
                  {remainingPercent}%
                </div>
              </div>
            </div>
          </section>

          {/* Dedicated Monthly Profit Box (Empty until 1%+ Share is Purchased) */}
          <section className="rounded-2xl bg-white border-2 border-emerald-200 p-4 sm:p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  <h3 className="font-bold text-sm sm:text-base text-[#1E2235]">
                    {language === 'bn' ? 'মাসিক প্রফিট বক্স' : 'Monthly Profit Box'}
                  </h3>
                  <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700">
                    {language === 'bn' ? '১% = ৳৫,০০০ / মাস' : '1% = ৳5,000 / mo'}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {language === 'bn'
                    ? '১% শেয়ার কিনলে প্রতি মাসে ৳৫,০০০ করে প্রফিট এই ঘরে যুক্ত হবে।'
                    : 'Buying 1% share credits ৳5,000 monthly profit into this box.'}
                </p>
              </div>

              <div
                className={`min-w-[170px] rounded-xl px-4 py-2.5 text-right border-2 transition-colors ${
                  ownedPercent > 0
                    ? 'bg-emerald-50 border-emerald-400'
                    : 'bg-slate-50 border-dashed border-slate-300'
                }`}
              >
                <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  {language === 'bn' ? 'প্রতি মাসের প্রফিট' : 'Monthly Profit'}
                </div>
                <div
                  className={`font-display font-black text-xl sm:text-2xl tabular-nums ${
                    ownedPercent > 0 ? 'text-emerald-700' : 'text-slate-400'
                  }`}
                >
                  {ownedPercent > 0 ? `৳${ownedMonthlyProfit.toLocaleString()}` : '৳ —'}
                </div>
                <div className="text-[10px] text-slate-500">
                  {ownedPercent > 0
                    ? language === 'bn'
                      ? `${ownedPercent}% শেয়ার × ৳৫,০০০ / মাস`
                      : `${ownedPercent}% share × ৳5,000 / mo`
                    : language === 'bn'
                    ? 'শেয়ার কিনলে এখানে প্রফিট দেখাবে'
                    : 'Empty — buy share to activate'}
                </div>
              </div>
            </div>
          </section>

          {/* Interactive Share Purchase Card */}
          <form
            onSubmit={handleBuySubmit}
            className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-xs space-y-5"
          >
            {/* Step 1: Select Share % */}
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-[#1E2235]">
                    {language === 'bn' ? '১. শেয়ারের পরিমাণ নির্বাচন করুন (%)' : '1. Select Share Percentage (%)'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {language === 'bn'
                      ? '১% = ৳১০,০০০ | ২% = ৳২০,০০০ | যত পারসেন্ট ইচ্ছা নির্বাচন করুন'
                      : '1% = ৳10,000 | 2% = ৳20,000 | Choose any custom percentage'}
                  </p>
                </div>
                <span className="font-display font-extrabold text-sm sm:text-base text-[#ED6E0A] tabular-nums">
                  {safePercent}% = ৳{totalPayable.toLocaleString()}
                </span>
              </div>

              {/* Quick Presets */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {SHARE_PRESETS.map((preset) => {
                  const disabled = preset.pct > remainingPercent;
                  const active = safePercent === preset.pct && !disabled;
                  return (
                    <button
                      key={preset.pct}
                      type="button"
                      disabled={disabled}
                      onClick={() => setPercent(preset.pct)}
                      className={`rounded-xl py-2 px-2 border text-center transition-all ${
                        disabled
                          ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                          : active
                          ? 'bg-[#18237D] border-[#18237D] text-white shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-[#1E2235] hover:border-[#ED6E0A]'
                      }`}
                    >
                      <div className="font-display font-extrabold text-sm">{preset.pct}%</div>
                      <div className={`text-[10px] tabular-nums ${active ? 'text-amber-300' : 'text-slate-500'}`}>
                        ৳{(preset.pct * PRICE_PER_PERCENT).toLocaleString()}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Custom Percentage Stepper + Slider */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-slate-600">
                    {language === 'bn' ? 'কাস্টম শেয়ার (%) লিখুন:' : 'Custom Share (%):'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPercent(Math.max(1, safePercent - 1))}
                      className="w-8 h-8 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center text-slate-700"
                      aria-label="Decrease percentage"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <div className="relative">
                      <input
                        type="number"
                        min={1}
                        max={Math.max(1, remainingPercent)}
                        value={safePercent}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          if (!Number.isNaN(val)) {
                            setPercent(Math.max(1, Math.min(Math.max(1, remainingPercent), Math.floor(val))));
                          }
                        }}
                        className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-center font-display font-extrabold text-sm text-[#18237D] tabular-nums focus:outline-none focus:border-[#18237D]"
                      />
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                        %
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setPercent(Math.min(Math.max(1, remainingPercent), safePercent + 1))
                      }
                      className="w-8 h-8 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center text-slate-700"
                      aria-label="Increase percentage"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <input
                  type="range"
                  min={1}
                  max={Math.max(1, remainingPercent)}
                  value={safePercent}
                  onChange={(e) => setPercent(Number(e.target.value))}
                  className="w-full accent-[#ED6E0A]"
                />

                <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                  <div className="rounded-lg bg-white border border-slate-200 px-3 py-2 flex items-center justify-between">
                    <span className="text-slate-500">
                      {language === 'bn' ? 'মোট পরিশোধ:' : 'Total Payable:'}
                    </span>
                    <strong className="font-display text-sm text-[#18237D] tabular-nums">
                      ৳{totalPayable.toLocaleString()}
                    </strong>
                  </div>
                  <div className="rounded-lg bg-white border border-slate-200 px-3 py-2 flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{language === 'bn' ? 'প্রতি মাসে প্রফিট:' : 'Monthly Profit:'}</span>
                    </span>
                    <strong className="font-display text-sm text-emerald-600 tabular-nums">
                      ৳{estMonthlyDividend.toLocaleString()} / {language === 'bn' ? 'মাস' : 'mo'}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2: Payment Method (bKash or Nagad) */}
            <div className="space-y-3">
              <div className="border-b border-slate-100 pb-2">
                <h3 className="font-bold text-sm sm:text-base text-[#1E2235]">
                  {nagadEnabled
                    ? language === 'bn'
                      ? '২. পেমেন্ট মাধ্যম (বিকাশ / নগদ)'
                      : '2. Payment Method (bKash / Nagad)'
                    : language === 'bn'
                    ? '২. পেমেন্ট মাধ্যম (বিকাশ)'
                    : '2. Payment Method (bKash)'}
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMethod('bKash')}
                  className={`rounded-xl p-3 border-2 flex items-center justify-center gap-3 transition-all ${
                    method === 'bKash'
                      ? 'bg-[#E2136E]/8 border-[#E2136E] text-[#1E2235] shadow-xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <BkashLogoSvg className="w-9 h-9" />
                  <div className="text-left">
                    <div className="font-display font-bold text-sm">bKash</div>
                    <div className="text-[11px] text-slate-500">
                      {language === 'bn' ? 'বিকাশ পেমেন্ট' : 'bKash Send Money'}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  disabled={!nagadEnabled}
                  onClick={() => {
                    if (nagadEnabled) setMethod('Nagad');
                  }}
                  className={`rounded-xl p-3 border-2 flex items-center justify-center gap-3 transition-all ${
                    !nagadEnabled
                      ? 'bg-slate-100 border-slate-200 text-slate-400 opacity-65 cursor-not-allowed'
                      : method === 'Nagad'
                      ? 'bg-[#ED6E0A]/10 border-[#ED6E0A] text-[#1E2235] shadow-xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <NagadLogoSvg className={`w-9 h-9 ${!nagadEnabled ? 'grayscale' : ''}`} />
                  <div className="text-left">
                    <div className="font-display font-bold text-sm">Nagad</div>
                    <div className={`text-[11px] ${!nagadEnabled ? 'text-rose-600 font-semibold' : 'text-slate-500'}`}>
                      {nagadEnabled
                        ? language === 'bn'
                          ? 'নগদ পেমেন্ট'
                          : 'Nagad Send Money'
                        : language === 'bn'
                        ? 'আপাতত বন্ধ'
                        : 'Temporarily Closed'}
                    </div>
                  </div>
                </button>
              </div>

              {/* Official Merchant Number Box */}
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2.5">
                  {method === 'bKash' ? (
                    <BkashLogoSvg className="w-8 h-8" />
                  ) : (
                    <NagadLogoSvg className="w-8 h-8" />
                  )}
                  <div>
                    <div className="text-amber-900 font-medium">
                      {language === 'bn'
                        ? `নিচের অফিসিয়াল ${method === 'bKash' ? 'বিকাশ' : 'নগদ'} নম্বরে ৳${totalPayable.toLocaleString()} পাঠান:`
                        : `Send ৳${totalPayable.toLocaleString()} to official ${method} number:`}
                    </div>
                    <div className="font-display font-extrabold text-base text-[#18237D] tabular-nums mt-0.5">
                      {PAYMENT_NUMBERS[method]}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyNumber}
                  className="px-3 py-1.5 rounded-lg bg-[#18237D] hover:bg-[#10185a] text-white font-bold flex items-center gap-1.5"
                >
                  {copiedNum ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>
                    {copiedNum
                      ? language === 'bn'
                        ? 'কপি হয়েছে'
                        : 'Copied'
                      : language === 'bn'
                      ? 'নম্বর কপি'
                      : 'Copy Number'}
                  </span>
                </button>
              </div>

              {/* Transaction ID input */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {language === 'bn' ? 'পেমেন্ট ট্রানজেকশন আইডি (TrxID)' : 'Payment Transaction ID (TrxID)'}
                </label>
                <input
                  type="text"
                  required
                  value={trxId}
                  onChange={(e) => setTrxId(e.target.value)}
                  placeholder="e.g. BH8K4M92PX"
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm font-mono uppercase focus:outline-none focus:border-[#18237D]"
                />
              </div>
            </div>

            {feedback && (
              <div
                className={`rounded-xl px-3.5 py-2.5 text-xs flex items-center gap-2 ${
                  feedback.type === 'ok'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border border-rose-200 text-rose-800'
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

            <button
              type="submit"
              disabled={remainingPercent <= 0}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#ED6E0A] to-[#D95D00] hover:brightness-105 disabled:opacity-50 text-white font-bold text-sm sm:text-base shadow-md transition-all"
            >
              {language === 'bn'
                ? `${method === 'bKash' ? 'বিকাশ' : 'নগদ'} দিয়ে ${safePercent}% শেয়ার কিনুন (৳${totalPayable.toLocaleString()})`
                : `Buy ${safePercent}% Share via ${method} (৳${totalPayable.toLocaleString()})`}
            </button>
          </form>

          {/* Purchased Share Certificates Section */}
          <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <h3 className="font-bold text-sm sm:text-base text-[#1E2235] flex items-center gap-2">
                <Award className="w-4 h-4 text-[#ED6E0A]" />
                <span>
                  {language === 'bn' ? 'আমার কেনা শেয়ার সার্টিফিকেট' : 'My Share Certificates'}
                </span>
              </h3>
              <span className="text-xs font-semibold text-slate-500">
                {shares.length} {language === 'bn' ? 'টি সার্টিফিকেট' : 'certificates'}
              </span>
            </div>

            {shares.length === 0 ? (
              <p className="text-center text-xs sm:text-sm text-slate-500 py-6">
                {language === 'bn'
                  ? 'এখনো কোনো কোম্পানি শেয়ার কেনা হয়নি। উপরের ফর্ম থেকে বিকাশ বা নগদের মাধ্যমে ১% থেকে ১০০% শেয়ার কিনুন।'
                  : 'No company shares purchased yet. Buy 1% to 100% equity above using bKash or Nagad.'}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {shares.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border-2 border-amber-300/80 bg-gradient-to-br from-[#FFFBEB] via-white to-[#FEF3C7]/45 p-3.5 space-y-2 shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#18237D] text-amber-300 font-mono font-bold text-[10px]">
                        {item.certificateNo}
                      </span>
                      {item.status === 'pending' ? (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-amber-700">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>{language === 'bn' ? 'অপেক্ষমান' : 'Pending'}</span>
                        </span>
                      ) : item.status === 'rejected' ? (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-rose-600">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>{language === 'bn' ? 'বাতিল' : 'Rejected'}</span>
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>{language === 'bn' ? 'যাচাইকৃত' : 'Verified'}</span>
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline justify-between">
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-[#1E2235] truncate">
                          {item.holderName}
                        </div>
                        {item.holderEmail && (
                          <div className="text-[10px] text-slate-500 truncate">
                            {item.holderEmail} • {item.senderPhone}
                          </div>
                        )}
                      </div>
                      <div className="font-display font-black text-xl text-[#ED6E0A] tabular-nums shrink-0">
                        {item.percent}%
                      </div>
                    </div>
                    <div className="text-xs text-slate-600 flex items-center justify-between pt-1 border-t border-amber-200/70">
                      <span>
                        {item.method} • <span className="font-mono">{item.trxId}</span>
                      </span>
                      <strong className="font-display text-[#18237D] tabular-nums">
                        ৳{item.amount.toLocaleString()}
                      </strong>
                    </div>
                    <div className="flex items-center justify-between text-[11px] pt-0.5">
                      <span className="font-semibold text-emerald-700">
                        {language === 'bn' ? 'মাসিক প্রফিট:' : 'Monthly Profit:'}{' '}
                        +৳{(item.percent * MONTHLY_PROFIT_PER_PERCENT).toLocaleString()}
                      </span>
                      <span className="text-[10px] text-slate-400">{item.createdAt}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
};
