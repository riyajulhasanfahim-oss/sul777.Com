import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  RefreshCw,
  ThumbsUp,
  X,
} from 'lucide-react';
import { Language, UserSession, WalletTransaction } from '../types/jaya9';
import { MemberNoticeType } from './MemberNoticesModal';
import {
  BkashLogoSvg,
  MemberFooterTrustRow,
  NagadLogoSvg,
  TakaChannelLogoSvg,
} from './MemberPaymentBadges';

interface MemberDepositViewProps {
  mode: 'deposit' | 'withdraw';
  language: Language;
  session: UserSession;
  preselectedBonus?: string;
  paymentNumbers?: { Nagad: string; bKash: string };
  nagadEnabled?: boolean;
  minDeposit?: number;
  minWithdraw?: number;
  nagadBonusPercent?: number;
  reloadBonusPercent?: number;
  onModeChange: (mode: 'deposit' | 'withdraw') => void;
  onOpenNotice: (type: MemberNoticeType) => void;
  onOpenChat: () => void;
  onDepositSuccess: (
    amount: number,
    bonus: number,
    channel: WalletTransaction['channel'],
    trxId: string,
    subChannel?: WalletTransaction['subChannel']
  ) => void;
  onWithdrawSuccess: (
    amount: number,
    channel: WalletTransaction['channel'],
    accountNo: string
  ) => void;
}

const DEPOSIT_PRESETS = [100, 300, 500, 1000, 5000, 10000];

export const MemberDepositView: React.FC<MemberDepositViewProps> = ({
  mode,
  language,
  session,
  preselectedBonus,
  paymentNumbers = { Nagad: '', bKash: '01884267928' },
  nagadEnabled = false,
  minDeposit = 100,
  minWithdraw = 100,
  nagadBonusPercent = 3,
  reloadBonusPercent = 9,
  onModeChange,
  onOpenNotice,
  onOpenChat,
  onDepositSuccess,
  onWithdrawSuccess,
}) => {
  const AGENT_NUMBERS = paymentNumbers;
  const [method, setMethod] = useState<'Nagad' | 'bKash'>(
    nagadEnabled && session.bankAccount?.method === 'Nagad' ? 'Nagad' : 'bKash'
  );
  const [channel, setChannel] = useState<'PAYBANGLA (CASHOUT)' | 'BAJIPAY (CASHOUT)'>(
    'PAYBANGLA (CASHOUT)'
  );
  const [amountInput, setAmountInput] = useState<string>(String(minDeposit));
  const [selectedBonus, setSelectedBonus] = useState<string>(preselectedBonus || 'none');
  const [trxId, setTrxId] = useState('');
  const [withdrawPhone, setWithdrawPhone] = useState<string>(
    session.bankAccount?.number || session.phone || '01700000000'
  );
  const [copiedAgent, setCopiedAgent] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  useEffect(() => {
    if (preselectedBonus) {
      setSelectedBonus(preselectedBonus);
    }
  }, [preselectedBonus]);

  useEffect(() => {
    if (!nagadEnabled && method === 'Nagad') {
      setMethod('bKash');
    }
  }, [nagadEnabled, method]);

  const numericAmount = Math.max(0, Number(amountInput) || 0);
  const nagadRate = nagadBonusPercent / 100;
  const dailyRate = (nagadBonusPercent + reloadBonusPercent) / 100;

  const bonusRate =
    selectedBonus === 'welcome350'
      ? 3.5
      : selectedBonus === 'daily12'
      ? dailyRate
      : selectedBonus === 'slot9'
      ? reloadBonusPercent / 100
      : method === 'Nagad' || channel === 'PAYBANGLA (CASHOUT)' || channel === 'BAJIPAY (CASHOUT)'
      ? nagadRate
      : 0;

  const bonusAmount =
    selectedBonus === 'none'
      ? method === 'Nagad'
        ? Math.round(numericAmount * nagadRate)
        : 0
      : Math.round(numericAmount * bonusRate);

  const handleRefreshWallet = () => {
    setIsRefreshing(true);
    window.setTimeout(() => setIsRefreshing(false), 600);
  };

  const handleCopyAgent = () => {
    const num = AGENT_NUMBERS[method];
    if (navigator.clipboard) {
      navigator.clipboard.writeText(num).catch(() => {});
    }
    setCopiedAgent(true);
    window.setTimeout(() => setCopiedAgent(false), 1800);
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (numericAmount < minDeposit) {
      setFeedback({
        type: 'err',
        text:
          language === 'bn'
            ? `সর্বনিম্ন আমানত ${minDeposit} টাকা।`
            : `Minimum deposit amount is ৳${minDeposit}.`,
      });
      return;
    }
    const finalTrx =
      trxId.trim() || `PB${Math.floor(1000000 + Math.random() * 8999999)}`;
    onDepositSuccess(numericAmount, bonusAmount, method, finalTrx, channel);
    setTrxId('');
    setFeedback({
      type: 'ok',
      text:
        language === 'bn'
          ? `${method} (${channel}) মাধ্যমে ৳${numericAmount.toLocaleString()} + ৳${bonusAmount.toLocaleString()} বোনাস জমা অনুরোধ সম্পন্ন হয়েছে!`
          : `৳${numericAmount.toLocaleString()} + ৳${bonusAmount.toLocaleString()} deposit submitted via ${method}!`,
    });
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (numericAmount < minWithdraw) {
      setFeedback({
        type: 'err',
        text:
          language === 'bn'
            ? `সর্বনিম্ন উত্তোলন ${minWithdraw} টাকা।`
            : `Minimum withdrawal is ৳${minWithdraw}.`,
      });
      return;
    }
    if (numericAmount > session.balance) {
      setFeedback({
        type: 'err',
        text:
          language === 'bn'
            ? 'আপনার প্রধান ওয়ালেটে পর্যাপ্ত ব্যালেন্স নেই।'
            : 'Insufficient Main Wallet balance.',
      });
      return;
    }
    if (!withdrawPhone.trim() || withdrawPhone.trim().length < 11) {
      setFeedback({
        type: 'err',
        text:
          language === 'bn'
            ? 'সঠিক ১১ সংখ্যার মোবাইল নম্বর লিখুন।'
            : 'Enter a valid 11-digit mobile number.',
      });
      return;
    }
    onWithdrawSuccess(numericAmount, method, withdrawPhone.trim());
    setFeedback({
      type: 'ok',
      text:
        language === 'bn'
          ? `${method} (${withdrawPhone.trim()}) নম্বরে ৳${numericAmount.toLocaleString()} উত্তোলন সফল হয়েছে!`
          : `Withdrawal of ৳${numericAmount.toLocaleString()} to ${method} submitted!`,
    });
  };

  return (
    <div className="bg-[#F4F5F7] min-h-[calc(100vh-140px)] pb-20">
      {/* Top Indigo Wallet Header Block matching Screenshot 1 & 4 */}
      <div className="bg-[#18237D] text-white px-3 pt-2.5 pb-4 shadow-md">
        <div className="max-w-xl mx-auto space-y-3">
          {/* Deposit / Withdraw Segmented Bar */}
          <div className="grid grid-cols-2 rounded-sm overflow-hidden shadow-xs">
            <button
              type="button"
              onClick={() => {
                onModeChange('deposit');
                setFeedback(null);
              }}
              className={`py-2.5 font-bold text-sm transition-colors ${
                mode === 'deposit'
                  ? 'bg-[#ED6E0A] text-white'
                  : 'bg-[#483E9E] text-white/90 hover:bg-[#5248b0]'
              }`}
            >
              {language === 'bn' ? 'আমানত' : 'Deposit'}
            </button>
            <button
              type="button"
              onClick={() => {
                onModeChange('withdraw');
                setFeedback(null);
              }}
              className={`py-2.5 font-bold text-sm transition-colors ${
                mode === 'withdraw'
                  ? 'bg-[#ED6E0A] text-white'
                  : 'bg-[#483E9E] text-white/90 hover:bg-[#5248b0]'
              }`}
            >
              {language === 'bn' ? 'উত্তোলন' : 'Withdraw'}
            </button>
          </div>

          {/* Main Wallet Row */}
          <div className="pt-1 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-white/95">
                {language === 'bn' ? 'প্রধান ওয়ালেট' : 'Main Wallet'}
              </span>
              <button
                type="button"
                onClick={handleRefreshWallet}
                aria-label="Refresh wallet"
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#F97316] hover:bg-white/10 transition-colors"
              >
                <RefreshCw
                  className={`w-4 h-4 stroke-[2.5] ${isRefreshing ? 'animate-spin' : ''}`}
                />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenNotice('important')}
                className="px-2 py-1 rounded bg-white/12 hover:bg-white/20 text-[11px] font-semibold flex items-center gap-1 text-amber-200"
              >
                <AlertCircle className="w-3 h-3" />
                <span>{language === 'bn' ? 'নোটিশ' : 'Notice'}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenNotice('schedule')}
                className="px-2 py-1 rounded bg-white/12 hover:bg-white/20 text-[11px] font-semibold flex items-center gap-1 text-sky-200"
              >
                <Clock className="w-3 h-3" />
                <span>{language === 'bn' ? 'সময়সূচী' : 'Schedule'}</span>
              </button>
            </div>
          </div>

          <div className="text-right font-display font-bold text-2xl sm:text-3xl tracking-tight tabular-nums">
            ৳ {session.balance.toFixed(2)}
          </div>
        </div>
      </div>

      {/* White Form Card Body matching Screenshot 1 & 4 */}
      <form
        onSubmit={mode === 'deposit' ? handleDepositSubmit : handleWithdrawSubmit}
        className="max-w-xl mx-auto bg-white px-3.5 sm:px-5 pt-4 pb-6 space-y-5 shadow-xs"
      >
        {/* Payment Method */}
        <div>
          <div className="border-l-4 border-[#18237D] pl-2.5 pb-1.5 mb-3 border-b border-slate-300/80">
            <h2 className="text-[15px] font-medium text-[#1E2235]">
              {mode === 'deposit'
                ? language === 'bn'
                  ? 'মূল্য পরিশোধ পদ্ধতি'
                  : 'Payment Method'
                : language === 'bn'
                ? 'উত্তোলন পদ্ধতি'
                : 'Withdraw Method'}
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {/* NAGAD Card */}
            <button
              type="button"
              disabled={!nagadEnabled}
              onClick={() => {
                if (nagadEnabled) setMethod('Nagad');
              }}
              className={`relative rounded-md px-2 py-3 flex flex-col items-center justify-center gap-1 transition-all border ${
                !nagadEnabled
                  ? 'bg-slate-100 text-slate-400 border-slate-200 opacity-65 cursor-not-allowed'
                  : method === 'Nagad'
                  ? 'bg-[#16227A] text-white border-[#16227A] shadow-sm'
                  : 'bg-[#E5E7EB] text-[#1F2937] border-slate-300 hover:bg-slate-200'
              }`}
            >
              {nagadEnabled ? (
                <>
                  <span className="absolute -top-1.5 -left-1 w-5 h-5 rounded bg-[#ED6E0A] text-white flex items-center justify-center shadow-xs">
                    <ThumbsUp className="w-3 h-3 fill-white" />
                  </span>
                  <span className="absolute -top-2 right-0.5 px-1.5 py-[1px] rounded bg-[#ED6E0A] text-white font-display font-bold text-[10px]">
                    + 3.0 %
                  </span>
                </>
              ) : (
                <span className="absolute -top-2 right-0.5 px-1.5 py-[1px] rounded bg-slate-600 text-white font-bold text-[9px]">
                  {language === 'bn' ? 'আপাতত বন্ধ' : 'Closed'}
                </span>
              )}
              <NagadLogoSvg className={`w-8 h-8 ${!nagadEnabled ? 'grayscale' : ''}`} />
              <span className={`text-[11px] font-bold leading-none ${!nagadEnabled ? 'text-slate-400' : 'text-[#F97316]'}`}>
                নগদ
              </span>
              <span className="text-xs font-display font-bold tracking-wide">NAGAD</span>
            </button>

            {/* BKASH Card */}
            <button
              type="button"
              onClick={() => setMethod('bKash')}
              className={`relative rounded-md px-2 py-3 flex flex-col items-center justify-center gap-1 transition-all border ${
                method === 'bKash'
                  ? 'bg-[#16227A] text-white border-[#16227A] shadow-sm'
                  : 'bg-[#E5E7EB] text-[#1F2937] border-slate-300 hover:bg-slate-200'
              }`}
            >
              <span className="absolute -top-1.5 -left-1 w-5 h-5 rounded bg-[#ED6E0A] text-white flex items-center justify-center shadow-xs">
                <ThumbsUp className="w-3 h-3 fill-white" />
              </span>
              <BkashLogoSvg className="w-8 h-8" />
              <span
                className={`text-[11px] font-semibold leading-none ${
                  method === 'bKash' ? 'text-pink-300' : 'text-[#374151]'
                }`}
              >
                bKash
              </span>
              <span className="text-xs font-display font-bold tracking-wide">BKASH</span>
            </button>
          </div>
        </div>

        {/* Deposit / Withdraw Channel */}
        <div>
          <div className="border-l-4 border-[#18237D] pl-2.5 pb-1.5 mb-3 border-b border-slate-300/80">
            <h2 className="text-[15px] font-medium text-[#1E2235]">
              {mode === 'deposit'
                ? language === 'bn'
                  ? 'আমানত চ্যানেল'
                  : 'Deposit Channel'
                : language === 'bn'
                ? 'উত্তোলন চ্যানেল'
                : 'Withdraw Channel'}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 max-w-md">
            {(['PAYBANGLA (CASHOUT)', 'BAJIPAY (CASHOUT)'] as const).map((ch) => {
              const active = channel === ch;
              const shortLabel = ch.replace(' (CASHOUT)', '');
              return (
                <button
                  key={ch}
                  type="button"
                  onClick={() => setChannel(ch)}
                  className={`relative rounded-md px-2.5 py-2.5 flex items-center gap-2 transition-all border text-left ${
                    active
                      ? 'bg-[#16227A] text-white border-[#16227A] shadow-sm'
                      : 'bg-[#E5E7EB] text-[#1F2937] border-slate-300 hover:bg-slate-200'
                  }`}
                >
                  <span className="absolute -top-1.5 -left-1 w-5 h-5 rounded bg-[#ED6E0A] text-white flex items-center justify-center shadow-xs">
                    <ThumbsUp className="w-3 h-3 fill-white" />
                  </span>
                  <span className="absolute -top-2 right-0.5 px-1.5 py-[1px] rounded bg-[#ED6E0A] text-white font-display font-bold text-[10px]">
                    + 3.0 %
                  </span>
                  <TakaChannelLogoSvg className="w-7 h-7" />
                  <div className="leading-tight min-w-0">
                    <div className="text-[11px] font-display font-bold truncate">
                      {shortLabel}
                    </div>
                    <div className="text-[10px] font-medium opacity-90">(CASHOUT)</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Agent Number Verification Strip for Deposit OR Receiver Input for Withdraw */}
        {mode === 'deposit' ? (
          <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2.5">
              {method === 'Nagad' ? (
                <NagadLogoSvg className="w-8 h-8" />
              ) : (
                <BkashLogoSvg className="w-8 h-8" />
              )}
              <div>
                <span className="text-slate-500">
                  {method} ({channel.split(' ')[0]}){' '}
                  {language === 'bn' ? 'অফিসিয়াল নম্বর:' : 'Official Number:'}
                </span>
                <div className="font-display font-bold text-sm text-[#16227A] tabular-nums">
                  {AGENT_NUMBERS[method]}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyAgent}
                className="px-2.5 py-1.5 rounded bg-[#16227A] text-white font-semibold flex items-center gap-1"
              >
                {copiedAgent ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedAgent ? (language === 'bn' ? 'কপি হয়েছে' : 'Copied') : (language === 'bn' ? 'কপি' : 'Copy')}</span>
              </button>
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {language === 'bn'
                ? `${method} ব্যক্তিগত নম্বর (উত্তোলন)`
                : `${method} Personal Number`}
            </label>
            <input
              type="tel"
              value={withdrawPhone}
              onChange={(e) => setWithdrawPhone(e.target.value)}
              placeholder="017XXXXXXXX"
              className="w-full px-3 py-2.5 rounded border border-slate-300 text-sm font-display font-bold tabular-nums focus:outline-none focus:border-[#16227A]"
            />
          </div>
        )}

        {/* Amount Section */}
        <div>
          <div className="border-l-4 border-[#18237D] pl-2.5 pb-1.5 mb-3 border-b border-slate-300/80 flex items-center justify-between">
            <h2 className="text-[15px] font-medium text-[#1E2235]">
              {language === 'bn' ? 'পরিমাণ' : 'Amount'}
            </h2>
            <span className="text-[11px] text-slate-500">
              ৳ {mode === 'deposit' ? minDeposit : minWithdraw} - ৳ 25,000
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 mb-3">
            {DEPOSIT_PRESETS.map((amt) => {
              const isSelected = numericAmount === amt;
              return (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setAmountInput(String(amt))}
                  className={`py-2.5 rounded text-sm font-display font-bold tabular-nums transition-colors ${
                    isSelected
                      ? 'bg-[#16227A] text-white shadow-xs'
                      : 'bg-[#E5E7EB] text-[#1F2937] hover:bg-slate-300'
                  }`}
                >
                  {amt}
                </button>
              );
            })}
          </div>

          {/* Underlined Amount Input with Clear X */}
          <div className="flex items-center border-b border-slate-400 py-2 gap-2">
            <span className="text-emerald-600 font-bold text-base">৳</span>
            <input
              type="number"
              min={mode === 'deposit' ? minDeposit : minWithdraw}
              max={50000}
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              className="flex-1 bg-transparent text-base font-display font-bold text-[#1E2235] tabular-nums focus:outline-none"
            />
            {amountInput && (
              <button
                type="button"
                onClick={() => setAmountInput('')}
                aria-label="Clear amount"
                className="p-1 text-slate-500 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* TrxID input for Deposit */}
        {mode === 'deposit' && (
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              {language === 'bn'
                ? 'ট্রানজেকশন আইডি / POT (ঐচ্ছিক)'
                : 'Transaction ID / POT (Optional)'}
            </label>
            <input
              type="text"
              value={trxId}
              onChange={(e) => setTrxId(e.target.value)}
              placeholder={language === 'bn' ? 'যেমন: 9K4X7M2P' : 'e.g. 9K4X7M2P'}
              className="w-full px-3 py-2 rounded border border-slate-300 text-xs font-mono focus:outline-none focus:border-[#16227A]"
            />
          </div>
        )}

        {/* Deposit Bonus Dropdown matching Screenshot 4 */}
        {mode === 'deposit' && (
          <div>
            <div className="border-l-4 border-[#18237D] pl-2.5 pb-1.5 mb-2.5 border-b border-slate-300/80">
              <h2 className="text-[15px] font-medium text-[#1E2235]">
                {language === 'bn' ? 'আমানত বোনাস' : 'Deposit Bonus'}
              </h2>
            </div>

            <select
              value={selectedBonus}
              onChange={(e) => setSelectedBonus(e.target.value)}
              className="w-full px-3 py-2.5 rounded border border-slate-300 bg-white text-sm font-bold text-[#1E2235] focus:outline-none focus:border-[#16227A]"
            >
              <option value="none">No Bonus (+3.0% Nagad Cashback)</option>
              <option value="welcome350">
                {language === 'bn'
                  ? 'সুপার লিমিটেড অফার ৩৫০% স্বাগতম বোনাস'
                  : 'Super Limited Offer 350% Welcome Bonus'}
              </option>
              <option value="daily12">
                {language === 'bn'
                  ? 'প্রতি জমা ১২% বোনাস (৩% + ৯% = ১২%)'
                  : 'Daily 12% Deposit Bonus (3% + 9%)'}
              </option>
              <option value="slot9">
                {language === 'bn'
                  ? 'স্পেশাল ৯% স্লট আনলিমিটেড ডিপোজিট'
                  : 'Special 9% Slot Unlimited Deposit'}
              </option>
            </select>

            {bonusAmount > 0 && (
              <div className="mt-2 rounded bg-amber-50 border border-amber-200 px-3 py-2 text-xs flex items-center justify-between text-amber-900">
                <span>{language === 'bn' ? 'বোনাস + মোট ক্রেডিট:' : 'Bonus + Total Credit:'}</span>
                <strong className="font-display tabular-nums">
                  +৳{bonusAmount.toLocaleString()} = ৳
                  {(numericAmount + bonusAmount).toLocaleString()}
                </strong>
              </div>
            )}
          </div>
        )}

        {feedback && (
          <div
            className={`rounded-lg px-3.5 py-2.5 text-xs flex items-center gap-2 ${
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

        {/* Submit Button matching Screenshot 4 */}
        <button
          type="submit"
          className="w-full py-3 rounded bg-[#16227A] hover:bg-[#101a63] text-white font-bold text-sm shadow-md transition-colors"
        >
          {mode === 'deposit'
            ? language === 'bn'
              ? 'আমানত'
              : 'Deposit'
            : language === 'bn'
            ? 'উত্তোলন'
            : 'Withdraw'}
        </button>

        <MemberFooterTrustRow language={language} onOpenChat={onOpenChat} />
      </form>
    </div>
  );
};
