import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  FileCheck2,
  Plus,
  ShieldCheck,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import { CompanySharePurchase, Language } from '../types/jaya9';
import { BkashLogoSvg, NagadLogoSvg } from './MemberPaymentBadges';

interface ShareholderDashboardPanelProps {
  language: Language;
  shares: CompanySharePurchase[];
  pendingShares: CompanySharePurchase[];
  holderName: string;
  holderPhone: string;
  holderEmail: string;
  monthlyProfitPerPercent: number;
  minWithdraw: number;
  nagadEnabled: boolean;
  onBuyMoreShares: () => void;
  onWithdrawProfit: (
    shareId: string,
    amount: number,
    method: 'bKash' | 'Nagad',
    accountPhone: string
  ) => void;
}

export const ShareholderDashboardPanel: React.FC<ShareholderDashboardPanelProps> = ({
  language,
  shares,
  pendingShares,
  holderName,
  holderPhone,
  holderEmail,
  monthlyProfitPerPercent,
  minWithdraw,
  nagadEnabled,
  onBuyMoreShares,
  onWithdrawProfit,
}) => {
  const [activeMonthIdx, setActiveMonthIdx] = useState(5);
  const [withdrawMethod, setWithdrawMethod] = useState<'bKash' | 'Nagad'>('bKash');
  const [withdrawPhone, setWithdrawPhone] = useState(holderPhone || '');
  const [withdrawAmt, setWithdrawAmt] = useState('');
  const [withdrawMsg, setWithdrawMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [selectedCert, setSelectedCert] = useState<CompanySharePurchase | null>(null);

  const totalOwnedPercent = useMemo(
    () => shares.reduce((sum, s) => sum + s.percent, 0),
    [shares]
  );
  const totalInvested = useMemo(
    () => shares.reduce((sum, s) => sum + s.amount, 0),
    [shares]
  );
  const monthlyDividend = totalOwnedPercent * monthlyProfitPerPercent;
  const totalPaidDividend = useMemo(
    () => shares.reduce((sum, s) => sum + (s.dividendPaid || 0), 0),
    [shares]
  );
  const totalWithdrawnDividend = useMemo(
    () => shares.reduce((sum, s) => sum + (s.dividendWithdrawn || 0), 0),
    [shares]
  );
  const availableProfit = Math.max(0, totalPaidDividend - totalWithdrawnDividend);

  const primaryHolderName = shares[0]?.holderName || holderName;
  const primaryHolderEmail = shares[0]?.holderEmail || holderEmail;
  const primaryHolderPhone = shares[0]?.senderPhone || holderPhone;

  // 6-Month cumulative profit projection
  const monthProjections = useMemo(() => {
    const monthsBn = ['১ম মাস', '২য় মাস', '৩য় মাস', '৪র্থ মাস', '৫ম মাস', '৬ষ্ঠ মাস'];
    const monthsEn = ['Month 1', 'Month 2', 'Month 3', 'Month 4', 'Month 5', 'Month 6'];
    return Array.from({ length: 6 }, (_, idx) => {
      const m = idx + 1;
      return {
        label: language === 'bn' ? monthsBn[idx] : monthsEn[idx],
        monthly: monthlyDividend,
        cumulative: monthlyDividend * m,
      };
    });
  }, [language, monthlyDividend]);

  const maxCumulative = Math.max(1, monthProjections[5]?.cumulative || 1);

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setWithdrawMsg(null);
    const amt = Math.floor(Number(withdrawAmt) || 0);
    if (amt < minWithdraw) {
      setWithdrawMsg({
        type: 'err',
        text:
          language === 'bn'
            ? `সর্বনিম্ন প্রফিট উত্তোলন ৳${minWithdraw}।`
            : `Minimum profit withdrawal is ৳${minWithdraw}.`,
      });
      return;
    }
    if (amt > availableProfit) {
      setWithdrawMsg({
        type: 'err',
        text:
          language === 'bn'
            ? 'আপনার উত্তোলনযোগ্য প্রফিট ব্যালেন্স পর্যাপ্ত নয়। এডমিন প্রফিট ক্রেডিট করলে উত্তোলন করতে পারবেন।'
            : 'Insufficient available dividend balance. Wait for admin profit payout.',
      });
      return;
    }
    const cleanNum = withdrawPhone.replace(/\s+/g, '');
    if (cleanNum.length < 11) {
      setWithdrawMsg({
        type: 'err',
        text:
          language === 'bn'
            ? 'সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন।'
            : 'Enter a valid 11-digit mobile number.',
      });
      return;
    }

    const targetShare =
      shares.find((s) => (s.dividendPaid || 0) - (s.dividendWithdrawn || 0) >= amt) || shares[0];
    if (!targetShare) return;

    onWithdrawProfit(targetShare.id, amt, withdrawMethod, cleanNum);
    setWithdrawAmt('');
    setWithdrawMsg({
      type: 'ok',
      text:
        language === 'bn'
          ? `${withdrawMethod} (${cleanNum}) নম্বরে ৳${amt.toLocaleString()} প্রফিট উত্তোলন অনুরোধ সফল হয়েছে!`
          : `Dividend payout of ৳${amt.toLocaleString()} to ${withdrawMethod} (${cleanNum}) submitted!`,
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-3.5 sm:px-6 pt-5 space-y-6">
      {/* Executive Shareholder Hero Header (Single Focal Anchor) */}
      <section className="rounded-xl bg-[#0F172A] text-white border border-slate-800 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <span className="text-emerald-400 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>
                {language === 'bn' ? 'এডমিন অনুমোদিত শেয়ারহোল্ডার' : 'Admin Verified Shareholder'}
              </span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{shares[0]?.certificateNo || 'J9-EQ'}</span>
            {primaryHolderEmail && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate">{primaryHolderEmail}</span>
              </>
            )}
          </div>
          <h2 className="font-display font-extrabold text-xl sm:text-2xl tracking-tight text-white">
            {primaryHolderName} —{' '}
            {language === 'bn' ? 'শেয়ারহোল্ডার ড্যাশবোর্ড' : 'Shareholder Dashboard'}
          </h2>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            {language === 'bn'
              ? `আপনি Joya9 এক্সচেঞ্জের ${totalOwnedPercent}% অংশীদারিত্বের মালিক। প্রতি ১% শেয়ারে মাসিক ৳${monthlyProfitPerPercent.toLocaleString()} হারে আপনার মাসিক নির্ধারিত প্রফিট ৳${monthlyDividend.toLocaleString()}।`
              : `You hold ${totalOwnedPercent}% equity in Joya9 Exchange, generating ৳${monthlyDividend.toLocaleString()} monthly dividend at ৳${monthlyProfitPerPercent.toLocaleString()} per 1%.`}
          </p>
        </div>

        <button
          type="button"
          onClick={onBuyMoreShares}
          className="px-4 py-2.5 rounded-lg bg-[#ED6E0A] hover:bg-[#d96207] text-white font-bold text-xs sm:text-sm flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>{language === 'bn' ? 'আরও শেয়ার কিনুন' : 'Buy More Shares'}</span>
        </button>
      </section>

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>{language === 'bn' ? 'মোট মালিকানা শেয়ার' : 'Total Ownership'}</span>
            <Building2 className="w-4 h-4 text-[#18237D]" />
          </div>
          <div className="font-display font-extrabold text-2xl text-[#18237D] tabular-nums">
            {totalOwnedPercent}%
          </div>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#ED6E0A] rounded-full transition-all"
              style={{ width: `${Math.min(100, totalOwnedPercent)}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-500 tabular-nums">
            {language === 'bn'
              ? `মোট ১০০% পুলের ${totalOwnedPercent}%`
              : `${totalOwnedPercent}% of 100% Company Pool`}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>{language === 'bn' ? 'মোট বিনিয়োগকৃত মূলধন' : 'Capital Invested'}</span>
            <Award className="w-4 h-4 text-[#ED6E0A]" />
          </div>
          <div className="font-display font-extrabold text-2xl text-[#0F172A] tabular-nums">
            ৳{totalInvested.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 tabular-nums">
            {shares.length}{' '}
            {language === 'bn' ? 'টি অনুমোদিত সার্টিফিকেট' : 'approved certificates'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>{language === 'bn' ? 'মাসিক নির্ধারিত প্রফিট' : 'Monthly Profit Rate'}</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="font-display font-extrabold text-2xl text-emerald-700 tabular-nums">
            ৳{monthlyDividend.toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-700 font-medium tabular-nums">
            {totalOwnedPercent}% × ৳{monthlyProfitPerPercent.toLocaleString()} /{' '}
            {language === 'bn' ? 'মাস' : 'mo'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>{language === 'bn' ? 'উত্তোলনযোগ্য প্রফিট' : 'Available Dividend'}</span>
            <Wallet className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="font-display font-extrabold text-2xl text-[#0F172A] tabular-nums">
            ৳{availableProfit.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 tabular-nums">
            {language === 'bn'
              ? `মোট প্রদত্ত: ৳${totalPaidDividend.toLocaleString()}`
              : `Total Credited: ৳${totalPaidDividend.toLocaleString()}`}
          </div>
        </div>
      </section>

      {/* Main 2-Column Workspace: Profit Chart & Payout Desk + Portfolio & Certificates */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 7 Columns: 6-Month ROI Projection & Profit Withdraw */}
        <div className="lg:col-span-7 space-y-5">
          {/* Interactive 6-Month Profit Projection Chart */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-sm sm:text-base text-[#0F172A]">
                  {language === 'bn'
                    ? '৬ মাসের প্রফিট প্রজেকশন ও রিটার্ন বিশ্লেষণ'
                    : '6-Month Profit & Return Projection'}
                </h3>
                <p className="text-xs text-slate-500">
                  {language === 'bn'
                    ? 'প্রতি মাসে প্রফিট হিসেবে ২ মাসেই বিনিয়োগ উঠে পরবর্তী সব মাস নিট লাভ'
                    : 'Capital breaks even in 2 months at 50% monthly yield'}
                </p>
              </div>
              <div className="text-right tabular-nums">
                <div className="text-[11px] text-slate-500">
                  {monthProjections[activeMonthIdx]?.label}
                </div>
                <div className="font-display font-extrabold text-base text-emerald-700">
                  ৳{monthProjections[activeMonthIdx]?.cumulative.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-6 gap-2.5 items-end h-44 pt-4">
              {monthProjections.map((item, idx) => {
                const heightPct = Math.max(16, Math.round((item.cumulative / maxCumulative) * 100));
                const isSelected = activeMonthIdx === idx;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setActiveMonthIdx(idx)}
                    className="h-full flex flex-col items-center justify-end gap-2 group text-center focus:outline-none"
                  >
                    <span
                      className={`text-[10px] font-mono tabular-nums transition-colors ${
                        isSelected ? 'font-bold text-[#18237D]' : 'text-slate-500'
                      }`}
                    >
                      ৳{(item.cumulative / 1000).toFixed(0)}k
                    </span>
                    <div className="w-full flex-1 flex items-end justify-center px-1">
                      <div
                        className={`w-full max-w-[44px] rounded-t-md transition-all ${
                          isSelected
                            ? 'bg-[#18237D]'
                            : 'bg-emerald-500/80 group-hover:bg-[#ED6E0A]'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span
                      className={`text-[11px] whitespace-nowrap ${
                        isSelected ? 'font-bold text-[#0F172A]' : 'text-slate-500'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Profit Withdrawal Desk */}
          <form
            onSubmit={handleWithdrawSubmit}
            className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-sm sm:text-base text-[#0F172A]">
                  {language === 'bn' ? 'প্রফিট / ডিভিডেন্ড উত্তোলন' : 'Withdraw Share Dividend'}
                </h3>
                <p className="text-xs text-slate-500">
                  {language === 'bn'
                    ? 'এডমিন কর্তৃক প্রফিট ক্রেডিট হলে আপনার বিকাশ নম্বরে উত্তোলন করুন'
                    : 'Withdraw credited monthly profits directly to your mobile wallet'}
                </p>
              </div>
              <div className="text-right tabular-nums">
                <div className="text-[11px] text-slate-500">
                  {language === 'bn' ? 'উত্তোলনযোগ্য' : 'Available'}
                </div>
                <div className="font-display font-bold text-base text-emerald-700">
                  ৳{availableProfit.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setWithdrawMethod('bKash')}
                className={`py-2.5 px-3 rounded-lg border font-bold text-xs flex items-center justify-center gap-2 ${
                  withdrawMethod === 'bKash'
                    ? 'bg-[#E2136E]/10 border-[#E2136E] text-[#1E2235]'
                    : 'border-slate-200 text-slate-700'
                }`}
              >
                <BkashLogoSvg className="w-6 h-6" />
                <span>bKash</span>
              </button>
              <button
                type="button"
                disabled={!nagadEnabled}
                onClick={() => {
                  if (nagadEnabled) setWithdrawMethod('Nagad');
                }}
                className={`py-2.5 px-3 rounded-lg border font-bold text-xs flex items-center justify-center gap-2 ${
                  !nagadEnabled
                    ? 'bg-slate-100 border-slate-200 text-slate-400 opacity-65 cursor-not-allowed'
                    : withdrawMethod === 'Nagad'
                    ? 'bg-[#ED6E0A]/10 border-[#ED6E0A] text-[#1E2235]'
                    : 'border-slate-200 text-slate-700'
                }`}
              >
                <NagadLogoSvg className={`w-6 h-6 ${!nagadEnabled ? 'grayscale' : ''}`} />
                <span>
                  {nagadEnabled ? 'Nagad' : language === 'bn' ? 'Nagad (বন্ধ)' : 'Nagad (Closed)'}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  {language === 'bn' ? 'রিসিভার বিকাশ নম্বর' : 'Receiver Mobile Number'}
                </label>
                <input
                  type="tel"
                  required
                  value={withdrawPhone}
                  onChange={(e) => setWithdrawPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono tabular-nums focus:outline-none focus:border-[#18237D]"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  {language === 'bn'
                    ? `উত্তোলনের পরিমাণ (সর্বনিম্ন ৳${minWithdraw})`
                    : `Amount (Min ৳${minWithdraw})`}
                </label>
                <input
                  type="number"
                  min={minWithdraw}
                  required
                  value={withdrawAmt}
                  onChange={(e) => setWithdrawAmt(e.target.value)}
                  placeholder={availableProfit > 0 ? String(availableProfit) : String(minWithdraw)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono font-bold tabular-nums focus:outline-none focus:border-[#18237D]"
                />
              </div>
            </div>

            {withdrawMsg && (
              <div
                className={`rounded-lg px-3 py-2.5 text-xs flex items-center gap-2 ${
                  withdrawMsg.type === 'ok'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border border-rose-200 text-rose-700'
                }`}
              >
                {withdrawMsg.type === 'ok' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
                <span>{withdrawMsg.text}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#18237D] hover:bg-[#10185a] text-white font-bold text-xs sm:text-sm transition-colors"
            >
              {language === 'bn' ? 'প্রফিট উত্তোলন অনুরোধ পাঠান' : 'Request Dividend Payout'}
            </button>
          </form>
        </div>

        {/* Right 5 Columns: Shareholder Profile + Verified Certificates + Pending Items */}
        <div className="lg:col-span-5 space-y-5">
          {/* Verified Shareholder Profile Card */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h3 className="font-bold text-sm text-[#0F172A] border-b border-slate-100 pb-2.5">
              {language === 'bn' ? 'শেয়ারহোল্ডার প্রোফাইল তথ্য' : 'Shareholder Account Details'}
            </h3>
            <dl className="space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">{language === 'bn' ? 'নাম' : 'Full Name'}</dt>
                <dd className="font-semibold text-[#0F172A] text-right">{primaryHolderName}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">{language === 'bn' ? 'মোবাইল' : 'Mobile'}</dt>
                <dd className="font-mono tabular-nums text-[#0F172A]">{primaryHolderPhone}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">{language === 'bn' ? 'ইমেইল' : 'Email'}</dt>
                <dd className="text-[#0F172A] truncate">{primaryHolderEmail || '—'}</dd>
              </div>
              <div className="flex justify-between gap-2 pt-2 border-t border-slate-100">
                <dt className="text-slate-500">
                  {language === 'bn' ? 'অ্যাকাউন্ট স্ট্যাটাস' : 'Account Status'}
                </dt>
                <dd className="font-semibold text-emerald-700">
                  {language === 'bn' ? 'এডমিন ভেরিফাইড' : 'Admin Verified'}
                </dd>
              </div>
            </dl>
          </section>

          {/* Pending New Share Orders (if user bought more shares awaiting approval) */}
          {pendingShares.length > 0 && (
            <section className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                <Clock className="w-4 h-4 text-[#ED6E0A]" />
                <span>
                  {language === 'bn'
                    ? `অপেক্ষমান অতিরিক্ত শেয়ার অর্ডার (${pendingShares.length})`
                    : `Pending Share Orders (${pendingShares.length})`}
                </span>
              </div>
              <div className="space-y-2">
                {pendingShares.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border border-amber-200 rounded-lg px-3 py-2 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-[#0F172A]">
                        +{item.percent}% · ৳{item.amount.toLocaleString()}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500">
                        {item.method} · {item.trxId}
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-amber-700">
                      {language === 'bn' ? 'এডমিন রিভিউ' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Approved Certificates List */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#0F172A] flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-[#18237D]" />
                <span>
                  {language === 'bn' ? 'অনুমোদিত শেয়ার সার্টিফিকেট' : 'Verified Equity Certificates'}
                </span>
              </h3>
              <span className="text-xs font-mono text-slate-500 tabular-nums">{shares.length}</span>
            </div>

            <div className="divide-y divide-slate-100">
              {shares.map((item) => (
                <div key={item.id} className="p-4 space-y-2 hover:bg-slate-50/70 transition-colors">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-bold text-[#18237D]">{item.certificateNo}</span>
                    <span className="text-slate-500">{item.approvedAt || item.createdAt}</span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <div>
                      <div className="font-display font-extrabold text-lg text-[#ED6E0A] tabular-nums">
                        {item.percent}% {language === 'bn' ? 'শেয়ার' : 'Equity'}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {item.method} · {item.trxId}
                      </div>
                    </div>
                    <div className="text-right tabular-nums">
                      <div className="font-bold text-sm text-[#0F172A]">
                        ৳{item.amount.toLocaleString()}
                      </div>
                      <div className="text-[11px] font-semibold text-emerald-700">
                        +৳{(item.percent * monthlyProfitPerPercent).toLocaleString()} /{' '}
                        {language === 'bn' ? 'মাস' : 'mo'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCert(item)}
                    className="w-full py-1.5 rounded-lg border border-slate-200 hover:border-[#18237D] text-xs font-semibold text-[#18237D] flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>
                      {language === 'bn' ? 'ডিজিটাল সার্টিফিকেট দেখুন' : 'View Equity Certificate'}
                    </span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Digital Equity Certificate Modal */}
      {selectedCert && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden">
            <div className="bg-[#0F172A] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-300" />
                <span className="font-display font-bold text-sm">
                  {language === 'bn' ? 'Joya9 অফিসিয়াল শেয়ার সার্টিফিকেট' : 'Joya9 Official Equity Certificate'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                className="text-white/75 hover:text-white p-1"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 bg-gradient-to-b from-amber-50/40 to-white">
              <div className="border-2 border-amber-300/70 rounded-xl p-5 space-y-4 text-center">
                <div className="text-xs font-mono font-bold text-[#18237D]">
                  CERTIFICATE NO: {selectedCert.certificateNo}
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">
                    {language === 'bn' ? 'এই মর্মে প্রত্যয়ন করা যাচ্ছে যে' : 'This certifies that'}
                  </div>
                  <div className="font-display font-extrabold text-xl text-[#0F172A] mt-0.5">
                    {selectedCert.holderName}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {selectedCert.senderPhone}
                    {selectedCert.holderEmail ? ` · ${selectedCert.holderEmail}` : ''}
                  </div>
                </div>

                <div className="py-3 border-y border-amber-200/80 grid grid-cols-3 gap-2 text-xs tabular-nums">
                  <div>
                    <div className="text-slate-500">{language === 'bn' ? 'শেয়ার' : 'Equity'}</div>
                    <div className="font-display font-extrabold text-lg text-[#ED6E0A]">
                      {selectedCert.percent}%
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">{language === 'bn' ? 'মূল্য' : 'Capital'}</div>
                    <div className="font-display font-bold text-base text-[#0F172A]">
                      ৳{selectedCert.amount.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">{language === 'bn' ? 'মাসিক আয়' : 'Monthly'}</div>
                    <div className="font-display font-bold text-base text-emerald-700">
                      ৳{(selectedCert.percent * monthlyProfitPerPercent).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-700">
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    {language === 'bn'
                      ? 'Joya9 এডমিন প্যানেল কর্তৃক অনুমোদিত ও নিবন্ধিত'
                      : 'Verified & Approved by Joya9 Executive Board'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                className="w-full py-2.5 rounded-lg bg-[#18237D] text-white font-bold text-xs"
              >
                {language === 'bn' ? 'বন্ধ করুন' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
