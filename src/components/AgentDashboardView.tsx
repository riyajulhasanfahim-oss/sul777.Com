import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Link2,
  Mail,
  MessageCircle,
  Phone,
  PlusCircle,
  ShieldCheck,
  TrendingUp,
  User,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { AgentApplication, Language, UserSession } from '../types/jaya9';
import { J9AppIcon } from './JayaIcons';
import { BkashLogoSvg, NagadLogoSvg } from './MemberPaymentBadges';

interface AgentPlayerEntry {
  id: string;
  playerName: string;
  phone: string;
  depositAmount: number;
  commissionEarned: number;
  createdAt: string;
}

interface AgentDashboardViewProps {
  language: Language;
  session: UserSession | null;
  currentAgent: AgentApplication | null;
  agentFee: number;
  minWithdraw: number;
  paymentNumbers: { bKash: string; Nagad: string };
  nagadEnabled?: boolean;
  onSubmitApplication: (data: {
    applicantName: string;
    phone: string;
    email: string;
    method: 'bKash' | 'Nagad';
    trxId: string;
  }) => void;
  onAgentAddPlayerDeposit: (
    agentId: string,
    playerName: string,
    playerPhone: string,
    depositAmount: number
  ) => number;
  onAgentWithdrawCommission: (
    agentId: string,
    amount: number,
    method: 'bKash' | 'Nagad',
    accountPhone: string
  ) => void;
  onOpenChat: () => void;
  onBack: () => void;
}

const STORAGE_AGENT_PLAYERS_KEY = 'joya9_agent_players_map';

export const AgentDashboardView: React.FC<AgentDashboardViewProps> = ({
  language,
  session,
  currentAgent,
  agentFee,
  minWithdraw,
  paymentNumbers,
  nagadEnabled = false,
  onSubmitApplication,
  onAgentAddPlayerDeposit,
  onAgentWithdrawCommission,
  onOpenChat,
  onBack,
}) => {
  // Application form state
  const [applicantName, setApplicantName] = useState(
    currentAgent?.applicantName || session?.username || ''
  );
  const [phone, setPhone] = useState(currentAgent?.phone || session?.phone || '');
  const [email, setEmail] = useState(currentAgent?.email || '');
  const [method, setMethod] = useState<'bKash' | 'Nagad'>('bKash');
  const [trxId, setTrxId] = useState('');
  const [copiedNum, setCopiedNum] = useState(false);
  const [formError, setFormError] = useState('');
  const [reapplyMode, setReapplyMode] = useState(false);

  // Approved dashboard states
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [playerPhone, setPlayerPhone] = useState('017');
  const [playerDeposit, setPlayerDeposit] = useState('500');
  const [playerFeedback, setPlayerFeedback] = useState('');

  const [withdrawAmt, setWithdrawAmt] = useState(String(minWithdraw));
  const [withdrawMethod, setWithdrawMethod] = useState<'bKash' | 'Nagad'>('bKash');
  const [withdrawPhone, setWithdrawPhone] = useState(currentAgent?.phone || '');
  const [withdrawFeedback, setWithdrawFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  const [playersMap, setPlayersMap] = useState<Record<string, AgentPlayerEntry[]>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_AGENT_PLAYERS_KEY);
      return raw ? (JSON.parse(raw) as Record<string, AgentPlayerEntry[]>) : {};
    } catch {
      return {};
    }
  });

  const agentPlayers = useMemo(() => {
    if (!currentAgent) return [];
    return playersMap[currentAgent.id] || [];
  }, [playersMap, currentAgent]);

  const handleCopyAgentPaymentNum = () => {
    const num = paymentNumbers[method];
    if (navigator.clipboard) {
      navigator.clipboard.writeText(num).catch(() => {});
    }
    setCopiedNum(true);
    window.setTimeout(() => setCopiedNum(false), 1800);
  };

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (applicantName.trim().length < 2) {
      setFormError(
        language === 'bn'
          ? 'অনুগ্রহ করে এজেন্টের সম্পূর্ণ নাম লিখুন।'
          : 'Please enter your full name.'
      );
      return;
    }
    const cleanPhone = phone.replace(/\s+/g, '');
    if (cleanPhone.length < 11) {
      setFormError(
        language === 'bn'
          ? 'সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন।'
          : 'Please enter a valid 11-digit mobile number.'
      );
      return;
    }
    if (!email.includes('@') || !email.includes('.')) {
      setFormError(
        language === 'bn'
          ? 'অনুগ্রহ করে সঠিক ইমেইল ঠিকানা লিখুন।'
          : 'Please enter a valid email address.'
      );
      return;
    }
    if (trxId.trim().length < 4) {
      setFormError(
        language === 'bn'
          ? `৳${agentFee.toLocaleString()} পেমেন্টের সঠিক ট্রানজেকশন আইডি (TrxID) লিখুন।`
          : `Enter the valid TrxID for your ৳${agentFee.toLocaleString()} payment.`
      );
      return;
    }

    onSubmitApplication({
      applicantName: applicantName.trim(),
      phone: cleanPhone,
      email: email.trim(),
      method,
      trxId: trxId.trim().toUpperCase(),
    });
    setTrxId('');
    setReapplyMode(false);
  };

  const handleCopyInviteLink = () => {
    if (!currentAgent) return;
    const link = `https://joya9.app/?ref=${currentAgent.agentCode}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(link).catch(() => {});
    }
    setCopiedInvite(true);
    window.setTimeout(() => setCopiedInvite(false), 1800);
  };

  const handleAddPlayerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentAgent) return;
    const amt = Math.max(100, Number(playerDeposit) || 0);
    if (!playerName.trim() || playerPhone.trim().length < 11) return;

    const commissionEarned = onAgentAddPlayerDeposit(
      currentAgent.id,
      playerName.trim(),
      playerPhone.trim(),
      amt
    );

    const newEntry: AgentPlayerEntry = {
      id: `ap-${Date.now()}`,
      playerName: playerName.trim(),
      phone: playerPhone.trim(),
      depositAmount: amt,
      commissionEarned,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setPlayersMap((prev) => {
      const next = {
        ...prev,
        [currentAgent.id]: [newEntry, ...(prev[currentAgent.id] || [])],
      };
      try {
        localStorage.setItem(STORAGE_AGENT_PLAYERS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });

    setPlayerName('');
    setPlayerPhone('017');
    setPlayerFeedback(
      language === 'bn'
        ? `${newEntry.playerName} নিবন্ধিত হয়েছে এবং আপনার কমিশনে +৳${commissionEarned.toLocaleString()} যুক্ত হয়েছে!`
        : `${newEntry.playerName} onboarded! +৳${commissionEarned.toLocaleString()} added to your commission.`
    );
    window.setTimeout(() => setPlayerFeedback(''), 3500);
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentAgent) return;
    setWithdrawFeedback(null);
    const amt = Number(withdrawAmt) || 0;
    if (amt < minWithdraw) {
      setWithdrawFeedback({
        type: 'err',
        text:
          language === 'bn'
            ? `সর্বনিম্ন উত্তোলন ${minWithdraw} টাকা।`
            : `Minimum withdrawal is ৳${minWithdraw}.`,
      });
      return;
    }
    if (amt > currentAgent.commissionBalance) {
      setWithdrawFeedback({
        type: 'err',
        text:
          language === 'bn'
            ? 'আপনার কমিশন ওয়ালেটে পর্যাপ্ত ব্যালেন্স নেই।'
            : 'Insufficient commission balance.',
      });
      return;
    }
    if ((withdrawPhone || currentAgent.phone).trim().length < 11) {
      setWithdrawFeedback({
        type: 'err',
        text:
          language === 'bn'
            ? 'সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন।'
            : 'Enter a valid 11-digit number.',
      });
      return;
    }

    onAgentWithdrawCommission(
      currentAgent.id,
      amt,
      withdrawMethod,
      (withdrawPhone || currentAgent.phone).trim()
    );
    setWithdrawFeedback({
      type: 'ok',
      text:
        language === 'bn'
          ? `${withdrawMethod} নম্বরে ৳${amt.toLocaleString()} কমিশন উত্তোলন সফল হয়েছে!`
          : `Commission withdrawal of ৳${amt.toLocaleString()} via ${withdrawMethod} submitted!`,
    });
  };

  const showApplyForm =
    !currentAgent || (currentAgent.status === 'rejected' && reapplyMode);

  return (
    <main className="flex-1 bg-[#F4F5F7] min-h-[calc(100vh-110px)] pb-24 text-[#1E2235]">
      {/* Top Bar */}
      <div className="bg-[#18237D] text-white sticky top-12 md:top-14 z-20 border-b border-white/10 shadow-sm">
        <div className="max-w-4xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="px-3 py-1.5 rounded-lg bg-white/12 hover:bg-white/20 text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{language === 'bn' ? 'ফিরে যান' : 'Back'}</span>
            </button>
            <J9AppIcon className="w-8 h-8 hidden sm:block" />
            <div className="min-w-0">
              <h1 className="font-display font-bold text-sm sm:text-base leading-tight truncate">
                {language === 'bn' ? 'Joya9 সুপার এজেন্ট পোর্টাল' : 'Joya9 Super Agent Portal'}
              </h1>
              <p className="text-[11px] text-amber-300 leading-tight truncate">
                {currentAgent?.status === 'approved'
                  ? `${currentAgent.agentCode} · ${language === 'bn' ? 'অনুমোদিত এজেন্ট' : 'Verified Agent'}`
                  : language === 'bn'
                  ? `মাত্র ৳${agentFee.toLocaleString()} ফি • এডমিন এপ্রুভ হলে ড্যাশবোর্ড খুলবে`
                  : `Only ৳${agentFee.toLocaleString()} Fee • Unlocks on Admin Approval`}
              </p>
            </div>
          </div>

          {currentAgent && (
            <span className="text-xs font-mono font-bold text-amber-300 shrink-0 tabular-nums">
              {currentAgent.agentCode}
            </span>
          )}
        </div>
      </div>

      {/* STATE 1: AGENT APPLICATION + ৳1,000 FEE PAYMENT */}
      {showApplyForm ? (
        <div className="max-w-2xl mx-auto px-3 sm:px-5 pt-6 space-y-5">
          {/* Hero Offer Banner */}
          <section className="rounded-xl bg-[#0F172A] text-white p-5 sm:p-6 border border-slate-800 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5 max-w-md">
                <div className="text-xs font-semibold text-[#ED6E0A]">
                  {language === 'bn' ? 'Joya9 অফিসিয়াল এজেন্ট পার্টনারশিপ' : 'Joya9 Official Agent Program'}
                </div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl leading-tight">
                  {language === 'bn'
                    ? 'মাত্র ৳১,০০০ টাকায় খুলুন আপনার নিজের এজেন্ট ড্যাশবোর্ড'
                    : `Activate Your Agent Dashboard for ৳${agentFee.toLocaleString()}`}
                </h2>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {language === 'bn'
                    ? 'নিচের ফর্ম পূরণ করে বিকাশ বা নগদে ৳১,০০০ টাকা পেমেন্ট করুন। এডমিন আপনার আবেদন এপ্রুভ করলেই আপনার পূর্ণাঙ্গ এজেন্ট ড্যাশবোর্ড চালু হয়ে যাবে।'
                    : `Pay ৳${agentFee.toLocaleString()} via bKash or Nagad below. Once approved by Admin, your complete Agent Dashboard unlocks automatically.`}
                </p>
              </div>

              <div className="rounded-lg bg-white/10 border border-white/15 px-4 py-3 text-right shrink-0">
                <div className="text-[11px] text-slate-300">
                  {language === 'bn' ? 'এজেন্ট অ্যাক্টিভেশন ফি' : 'One-Time Agent Fee'}
                </div>
                <div className="font-display font-black text-2xl text-amber-300 tabular-nums">
                  ৳{agentFee.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-white/10 text-xs">
              <div>
                <div className="text-slate-400">{language === 'bn' ? 'প্রতি আমন্ত্রণে' : 'Per Invite'}</div>
                <div className="font-display font-bold text-amber-300 text-sm tabular-nums">৳229</div>
              </div>
              <div>
                <div className="text-slate-400">{language === 'bn' ? 'ডিপোজিট কমিশন' : 'Deposit Comm.'}</div>
                <div className="font-display font-bold text-amber-300 text-sm tabular-nums">0.77%</div>
              </div>
              <div>
                <div className="text-slate-400">{language === 'bn' ? 'বেটিং রিবেট' : 'Betting Rebate'}</div>
                <div className="font-display font-bold text-amber-300 text-sm tabular-nums">0.77%</div>
              </div>
              <div>
                <div className="text-slate-400">{language === 'bn' ? 'এডমিন ভেরিফিকেশন' : 'Verification'}</div>
                <div className="font-display font-bold text-emerald-400 text-sm">
                  {language === 'bn' ? 'দ্রুত এপ্রুভাল' : 'Fast Approval'}
                </div>
              </div>
            </div>
          </section>

          {/* Application & Payment Form */}
          <form
            onSubmit={handleApplySubmit}
            className="rounded-xl bg-white border border-slate-200 p-5 sm:p-6 space-y-5 shadow-xs"
          >
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-[#0F172A]">
                {language === 'bn'
                  ? 'এজেন্ট আবেদন ও ৳১,০০০ পেমেন্ট ফর্ম'
                  : `Agent Application & ৳${agentFee.toLocaleString()} Payment`}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {language === 'bn'
                  ? 'পেমেন্ট পাঠিয়ে নিচে TrxID দিয়ে আবেদন জমা দিন — এডমিন এপ্রুভ করলেই ড্যাশবোর্ড দেখতে পাবেন।'
                  : 'Submit your details and TrxID below to request Admin approval.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'bn' ? 'এজেন্টের সম্পূর্ণ নাম *' : 'Agent Full Name *'}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder={language === 'bn' ? 'আপনার নাম লিখুন' : 'Enter full name'}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#18237D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'bn' ? 'মোবাইল নম্বর *' : 'Mobile Number *'}
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 text-sm font-mono tabular-nums focus:outline-none focus:border-[#18237D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'bn' ? 'ইমেইল ঠিকানা *' : 'Email Address *'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="agent@example.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#18237D]"
                  />
                </div>
              </div>
            </div>

            {/* bKash / Nagad Selection */}
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-slate-700">
                {language === 'bn'
                  ? `পেমেন্ট মাধ্যম (৳${agentFee.toLocaleString()} সেন্ড মানি)`
                  : `Payment Method (Send Money ৳${agentFee.toLocaleString()})`}
              </label>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMethod('bKash')}
                  className={`rounded-xl p-3 border-2 flex items-center justify-center gap-3 transition-all ${
                    method === 'bKash'
                      ? 'bg-[#E2136E]/8 border-[#E2136E] text-[#1E2235]'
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
                      ? 'bg-[#ED6E0A]/10 border-[#ED6E0A] text-[#1E2235]'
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
                        : 'Closed'}
                    </div>
                  </div>
                </button>
              </div>

              <div className="rounded-lg bg-amber-50 border border-amber-200 px-3.5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2.5">
                  {method === 'bKash' ? (
                    <BkashLogoSvg className="w-8 h-8" />
                  ) : (
                    <NagadLogoSvg className="w-8 h-8" />
                  )}
                  <div>
                    <div className="text-amber-900 font-medium">
                      {language === 'bn'
                        ? `নিচের ${method === 'bKash' ? 'বিকাশ' : 'নগদ'} নম্বরে ৳${agentFee.toLocaleString()} পাঠান:`
                        : `Send ৳${agentFee.toLocaleString()} to official ${method} number:`}
                    </div>
                    <div className="font-display font-extrabold text-base text-[#18237D] tabular-nums">
                      {paymentNumbers[method]}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyAgentPaymentNum}
                  className="px-3 py-1.5 rounded-lg bg-[#18237D] text-white font-semibold flex items-center gap-1.5"
                >
                  {copiedNum ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>
                    {copiedNum
                      ? language === 'bn'
                        ? 'কপি হয়েছে'
                        : 'Copied'
                      : language === 'bn'
                      ? 'কপি'
                      : 'Copy'}
                  </span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'bn'
                    ? 'পেমেন্ট ট্রানজেকশন আইডি (TrxID) *'
                    : 'Payment Transaction ID (TrxID) *'}
                </label>
                <input
                  type="text"
                  required
                  value={trxId}
                  onChange={(e) => setTrxId(e.target.value)}
                  placeholder="e.g. AG9K4M72PX"
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm font-mono uppercase focus:outline-none focus:border-[#18237D]"
                />
              </div>
            </div>

            {formError && (
              <div className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#ED6E0A] to-[#D95D00] hover:brightness-105 text-white font-bold text-sm sm:text-base shadow-md transition-all"
            >
              {language === 'bn'
                ? `৳${agentFee.toLocaleString()} পেমেন্ট করে এজেন্ট আবেদন করুন`
                : `Pay ৳${agentFee.toLocaleString()} & Apply for Agent Dashboard`}
            </button>
          </form>
        </div>
      ) : currentAgent.status === 'pending' ? (
        /* STATE 2: PENDING ADMIN APPROVAL GATE */
        <div className="max-w-xl mx-auto px-3 sm:px-5 pt-8">
          <div className="rounded-xl bg-white border border-amber-300 p-6 space-y-5 shadow-xs text-center">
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
                  ? `আপনার ৳${currentAgent.feeAmount.toLocaleString()} এজেন্ট ফি পেমেন্ট ও আবেদন সফলভাবে জমা হয়েছে। এডমিন প্যানেল থেকে এপ্রুভ করার সাথে সাথেই আপনার এজেন্ট ড্যাশবোর্ড আনলক হয়ে যাবে।`
                  : `Your ৳${currentAgent.feeAmount.toLocaleString()} agent activation request is under review. Your Agent Dashboard will unlock immediately once approved by Admin.`}
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-left text-xs space-y-2.5">
              <div className="flex justify-between">
                <span className="text-slate-500">{language === 'bn' ? 'এজেন্ট কোড' : 'Agent Code'}</span>
                <strong className="font-mono text-[#18237D]">{currentAgent.agentCode}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{language === 'bn' ? 'আবেদনকারীর নাম' : 'Applicant'}</span>
                <strong className="text-[#0F172A]">{currentAgent.applicantName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{language === 'bn' ? 'পেমেন্ট ও TrxID' : 'Payment'}</span>
                <strong className="font-mono text-[#0F172A] flex items-center gap-1.5">
                  {currentAgent.method === 'bKash' ? (
                    <BkashLogoSvg className="w-4 h-4" />
                  ) : (
                    <NagadLogoSvg className="w-4 h-4" />
                  )}
                  <span>
                    {currentAgent.method} · ৳{currentAgent.feeAmount.toLocaleString()} ·{' '}
                    {currentAgent.trxId}
                  </span>
                </strong>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200">
                <span className="text-slate-500">{language === 'bn' ? 'বর্তমান অবস্থা' : 'Status'}</span>
                <strong className="text-amber-700">
                  {language === 'bn' ? 'অপেক্ষমান (Pending Approval)' : 'Pending Admin Approval'}
                </strong>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={onOpenChat}
                className="py-2.5 rounded-lg bg-[#ED6E0A] hover:bg-[#d96207] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{language === 'bn' ? 'সাপোর্টে কথা বলুন' : 'Contact Support'}</span>
              </button>
              <button
                type="button"
                onClick={onBack}
                className="py-2.5 rounded-lg border border-slate-300 text-slate-700 font-semibold text-xs sm:text-sm hover:bg-slate-50"
              >
                {language === 'bn' ? 'লবিতে ফিরুন' : 'Back to Lobby'}
              </button>
            </div>
          </div>
        </div>
      ) : currentAgent.status === 'rejected' ? (
        /* STATE 3: REJECTED NOTICE WITH REAPPLY */
        <div className="max-w-xl mx-auto px-3 sm:px-5 pt-8">
          <div className="rounded-xl bg-white border border-rose-300 p-6 space-y-4 text-center shadow-xs">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 mx-auto flex items-center justify-center">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h2 className="font-bold text-lg text-[#0F172A]">
              {language === 'bn' ? 'এজেন্ট আবেদন বাতিল হয়েছে' : 'Agent Application Rejected'}
            </h2>
            <p className="text-xs text-slate-600">
              {language === 'bn'
                ? 'পেমেন্ট TrxID যাচাই না হওয়ায় এডমিন আপনার আবেদনটি বাতিল করেছেন। সঠিক তথ্য দিয়ে পুনরায় আবেদন করুন।'
                : 'Your application could not be verified by Admin. You may resubmit with a valid TrxID.'}
            </p>
            <button
              type="button"
              onClick={() => setReapplyMode(true)}
              className="px-5 py-2.5 rounded-lg bg-[#18237D] text-white font-bold text-xs sm:text-sm"
            >
              {language === 'bn' ? 'পুনরায় আবেদন করুন' : 'Reapply Now'}
            </button>
          </div>
        </div>
      ) : (
        /* STATE 4: UNLOCKED & APPROVED SUPER AGENT DASHBOARD */
        <div className="max-w-5xl mx-auto px-3 sm:px-5 pt-5 space-y-5">
          {/* Verified Agent Banner + Invite Link */}
          <section className="rounded-xl bg-[#0F172A] text-white p-5 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {language === 'bn'
                    ? 'এডমিন অনুমোদিত সুপার এজেন্ট ড্যাশবোর্ড'
                    : 'Admin Approved Super Agent Dashboard'}
                </span>
              </div>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl">
                {currentAgent.applicantName}
              </h2>
              <div className="text-xs text-slate-300 font-mono tabular-nums">
                {currentAgent.agentCode} · {currentAgent.phone} · {currentAgent.email}
              </div>
            </div>

            <div className="bg-white/10 border border-white/15 rounded-lg p-3 space-y-1.5 min-w-[240px]">
              <div className="text-[11px] text-slate-300 flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-amber-300" />
                <span>{language === 'bn' ? 'আপনার এজেন্ট রেফারেল লিংক' : 'Agent Referral Link'}</span>
              </div>
              <div className="flex items-center gap-2">
                <code className="text-xs font-mono text-amber-200 truncate max-w-[190px]">
                  https://joya9.app/?ref={currentAgent.agentCode}
                </code>
                <button
                  type="button"
                  onClick={handleCopyInviteLink}
                  className="px-2.5 py-1 rounded bg-[#ED6E0A] hover:bg-[#d96207] text-white text-xs font-bold flex items-center gap-1 shrink-0"
                >
                  {copiedInvite ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedInvite ? (language === 'bn' ? 'কপি' : 'Copied') : (language === 'bn' ? 'কপি' : 'Copy')}</span>
                </button>
              </div>
            </div>
          </section>

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-1">
              <div className="text-xs text-slate-500 flex items-center justify-between">
                <span>{language === 'bn' ? 'কমিশন ব্যালেন্স' : 'Commission Wallet'}</span>
                <Wallet className="w-4 h-4 text-[#ED6E0A]" />
              </div>
              <div className="font-display font-bold text-xl sm:text-2xl text-emerald-700 tabular-nums">
                ৳{currentAgent.commissionBalance.toLocaleString()}
              </div>
              <div className="text-[11px] text-slate-500">
                {language === 'bn' ? 'উত্তোলনযোগ্য আয়' : 'Available to withdraw'}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-1">
              <div className="text-xs text-slate-500 flex items-center justify-between">
                <span>{language === 'bn' ? 'মোট টিম প্লেয়ার' : 'Team Players'}</span>
                <Users className="w-4 h-4 text-[#18237D]" />
              </div>
              <div className="font-display font-bold text-xl sm:text-2xl text-[#0F172A] tabular-nums">
                {currentAgent.invitedCount}
              </div>
              <div className="text-[11px] text-slate-500">
                {language === 'bn' ? '৳২২৯ / সক্রিয় আমন্ত্রণ' : '৳229 per active invite'}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-1">
              <div className="text-xs text-slate-500 flex items-center justify-between">
                <span>{language === 'bn' ? 'টিম ডিপোজিট ভলিউম' : 'Team Deposit Volume'}</span>
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="font-display font-bold text-xl sm:text-2xl text-[#18237D] tabular-nums">
                ৳{currentAgent.teamVolume.toLocaleString()}
              </div>
              <div className="text-[11px] text-slate-500">
                {language === 'bn' ? '০.৭৭% ডিপোজিট কমিশন' : '0.77% deposit rebate'}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-1">
              <div className="text-xs text-slate-500 flex items-center justify-between">
                <span>{language === 'bn' ? 'মোট উত্তোলিত কমিশন' : 'Total Withdrawn'}</span>
                <Award className="w-4 h-4 text-amber-600" />
              </div>
              <div className="font-display font-bold text-xl sm:text-2xl text-[#0F172A] tabular-nums">
                ৳{currentAgent.totalWithdrawn.toLocaleString()}
              </div>
              <div className="text-[11px] text-slate-500">
                {language === 'bn' ? 'বিকাশ / নগদ পেআউট' : 'bKash / Nagad payouts'}
              </div>
            </div>
          </div>

          {/* 2-Column Workspace Tools: Onboard Player Desk & Commission Withdrawal */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
            {/* Register Player & Deposit Desk */}
            <form
              onSubmit={handleAddPlayerSubmit}
              className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 space-y-3.5"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <h3 className="font-bold text-sm text-[#0F172A] flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-[#ED6E0A]" />
                  <span>
                    {language === 'bn'
                      ? 'নতুন প্লেয়ার নিবন্ধন ও ডিপোজিট ডেস্ক'
                      : 'Player Onboarding & Cash-In Desk'}
                  </span>
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    {language === 'bn' ? 'প্লেয়ারের নাম' : 'Player Username'}
                  </label>
                  <input
                    type="text"
                    required
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="e.g. ShakibBD"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    {language === 'bn' ? 'মোবাইল নম্বর' : 'Player Mobile'}
                  </label>
                  <input
                    type="tel"
                    required
                    value={playerPhone}
                    onChange={(e) => setPlayerPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label className="block font-semibold text-slate-600 mb-1">
                  {language === 'bn' ? 'প্লেয়ারের প্রাথমিক ডিপোজিট (৳)' : 'Initial Deposit Amount (৳)'}
                </label>
                <input
                  type="number"
                  min={100}
                  required
                  value={playerDeposit}
                  onChange={(e) => setPlayerDeposit(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono font-bold tabular-nums"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  {language === 'bn'
                    ? 'প্রতি নতুন প্লেয়ারে ৳২২৯ আমন্ত্রণ বোনাস + ০.৭৭% ডিপোজিট কমিশন পাবেন।'
                    : 'Earn ৳229 invite bonus + 0.77% deposit commission per new player.'}
                </p>
              </div>

              {playerFeedback && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{playerFeedback}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#18237D] hover:bg-[#10185a] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5"
              >
                <PlusCircle className="w-4 h-4" />
                <span>
                  {language === 'bn' ? 'প্লেয়ার যোগ করুন ও কমিশন নিন' : 'Add Player & Earn Commission'}
                </span>
              </button>
            </form>

            {/* Withdraw Commission Form */}
            <form
              onSubmit={handleWithdrawSubmit}
              className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 space-y-3.5"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <h3 className="font-bold text-sm text-[#0F172A] flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-emerald-600" />
                  <span>{language === 'bn' ? 'এজেন্ট কমিশন উত্তোলন' : 'Withdraw Agent Commission'}</span>
                </h3>
                <span className="text-xs font-mono font-bold text-emerald-700 tabular-nums">
                  ৳{currentAgent.commissionBalance.toLocaleString()}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setWithdrawMethod('bKash')}
                  className={`py-2 px-3 rounded-lg border font-bold text-xs flex items-center justify-center gap-2 ${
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
                  className={`py-2 px-3 rounded-lg border font-bold text-xs flex items-center justify-center gap-2 ${
                    !nagadEnabled
                      ? 'bg-slate-100 border-slate-200 text-slate-400 opacity-65 cursor-not-allowed'
                      : withdrawMethod === 'Nagad'
                      ? 'bg-[#ED6E0A]/10 border-[#ED6E0A] text-[#1E2235]'
                      : 'border-slate-200 text-slate-700'
                  }`}
                >
                  <NagadLogoSvg className={`w-6 h-6 ${!nagadEnabled ? 'grayscale' : ''}`} />
                  <span>
                    {nagadEnabled
                      ? 'Nagad'
                      : language === 'bn'
                      ? 'Nagad (বন্ধ)'
                      : 'Nagad (Closed)'}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    {language === 'bn' ? 'রিসিভার নম্বর' : 'Receiver Number'}
                  </label>
                  <input
                    type="tel"
                    required
                    value={withdrawPhone}
                    onChange={(e) => setWithdrawPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    {language === 'bn' ? `পরিমাণ (সর্বনিম্ন ৳${minWithdraw})` : `Amount (Min ৳${minWithdraw})`}
                  </label>
                  <input
                    type="number"
                    min={minWithdraw}
                    required
                    value={withdrawAmt}
                    onChange={(e) => setWithdrawAmt(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono font-bold tabular-nums"
                  />
                </div>
              </div>

              {withdrawFeedback && (
                <div
                  className={`rounded-lg px-3 py-2 text-xs flex items-center gap-2 ${
                    withdrawFeedback.type === 'ok'
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                      : 'bg-rose-50 border border-rose-200 text-rose-700'
                  }`}
                >
                  {withdrawFeedback.type === 'ok' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span>{withdrawFeedback.text}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#ED6E0A] hover:bg-[#d96207] text-white font-bold text-xs sm:text-sm"
              >
                {language === 'bn' ? 'কমিশন উত্তোলন নিশ্চিত করুন' : 'Withdraw Commission'}
              </button>
            </form>
          </div>

          {/* Agent Team Players Table */}
          <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#0F172A]">
                {language === 'bn' ? 'আমার এজেন্ট টিম ও কমিশন তালিকা' : 'My Agent Team & Commissions'}
              </h3>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {agentPlayers.length} {language === 'bn' ? 'জন প্লেয়ার' : 'players'}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">{language === 'bn' ? 'প্লেয়ার' : 'Player'}</th>
                    <th className="px-4 py-2.5 font-semibold">{language === 'bn' ? 'মোবাইল' : 'Phone'}</th>
                    <th className="px-4 py-2.5 font-semibold text-right">{language === 'bn' ? 'ডিপোজিট' : 'Deposit'}</th>
                    <th className="px-4 py-2.5 font-semibold text-right">{language === 'bn' ? 'অর্জিত কমিশন' : 'Commission'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {agentPlayers.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                        {language === 'bn'
                          ? 'এখনো কোনো প্লেয়ার যোগ করা হয়নি। উপরের ডেস্ক থেকে প্লেয়ার যোগ করে ৳২২৯ + ০.৭৭% কমিশন আয় শুরু করুন!'
                          : 'No team players yet. Use the Player Onboarding Desk above to register players and earn commission.'}
                      </td>
                    </tr>
                  ) : (
                    agentPlayers.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-2.5">
                          <div className="font-bold text-[#0F172A]">{p.playerName}</div>
                          <div className="text-[11px] text-slate-500">{p.createdAt}</div>
                        </td>
                        <td className="px-4 py-2.5 font-mono tabular-nums text-slate-700">
                          {p.phone}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono font-bold tabular-nums text-[#18237D]">
                          ৳{p.depositAmount.toLocaleString()}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono font-bold tabular-nums text-emerald-700">
                          +৳{p.commissionEarned.toLocaleString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </main>
  );
};
