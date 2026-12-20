import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  ChevronLeft,
  Copy,
  Crown,
  Gift,
  Share2,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { Language, UserSession, WalletTransaction } from '../types/jaya9';

type ReferralSubTab = 'overview' | 'rewards' | 'earnings' | 'records' | 'invited';

interface MemberReferralViewProps {
  language: Language;
  session: UserSession;
  transactions: WalletTransaction[];
  onBack?: () => void;
  onClaimCommission?: (amount: number, label: string) => void;
}

const LEADERBOARD_ROWS = [
  { rank: 1, user: 'riy***88', invites: 1420, total: 2489500 },
  { rank: 2, user: 'sak***07', invites: 1185, total: 1924300 },
  { rank: 3, user: 'tan***24', invites: 964, total: 1480250 },
  { rank: 4, user: 'mah***19', invites: 712, total: 985400 },
  { rank: 5, user: 'nad***65', invites: 540, total: 742100 },
];

const MILESTONE_TIERS = [
  { id: 'tier-1', friends: 1, reward: 229, labelBn: '১ম বন্ধু আমন্ত্রণ', labelEn: '1st Valid Invite' },
  { id: 'tier-5', friends: 5, reward: 1200, labelBn: '৫ জন সক্রিয় বন্ধু', labelEn: '5 Active Friends' },
  { id: 'tier-20', friends: 20, reward: 5500, labelBn: '২০ জন সক্রিয় বন্ধু', labelEn: '20 Active Friends' },
  { id: 'tier-100', friends: 100, reward: 35000, labelBn: '১০০ জন এজেন্ট লেভেল', labelEn: '100 Agent Level' },
  { id: 'tier-max', friends: 5000, reward: 19999999, labelBn: 'সর্বোচ্চ অর্জন বোনাস', labelEn: 'Max Achievement Bonus' },
];

const InvitationCoinsIcon: React.FC = () => (
  <svg viewBox="0 0 64 56" className="w-14 h-12 shrink-0" aria-hidden="true">
    <defs>
      <linearGradient id="coinGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#EA580C" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="16" fill="url(#coinGold)" stroke="#FFFBEB" strokeWidth="2" />
    <text x="24" y="29" textAnchor="middle" fill="#7C2D12" fontSize="16" fontWeight="900">
      ৳
    </text>
    <ellipse cx="42" cy="40" rx="12" ry="5" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.5" />
    <ellipse cx="42" cy="34" rx="12" ry="5" fill="#FBBF24" stroke="#FEF08A" strokeWidth="1.5" />
    <ellipse cx="42" cy="28" rx="12" ry="5" fill="#FDE047" stroke="#FFFBEB" strokeWidth="1.5" />
    <path d="M51 12L53 16L57 17L53 19L51 23L49 19L45 17L49 16Z" fill="#FACC15" />
  </svg>
);

const BettingRebateIcon: React.FC = () => (
  <svg viewBox="0 0 64 56" className="w-14 h-12 shrink-0" aria-hidden="true">
    {/* Soccer ball */}
    <circle cx="38" cy="24" r="15" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
    <polygon points="38,16 43,20 41,26 35,26 33,20" fill="#64748B" />
    <path d="M38 9V16M43 20L50 18M41 26L46 33M35 26L30 33M33 20L26 18" stroke="#94A3B8" strokeWidth="1.2" />
    {/* Gold coin stack */}
    <ellipse cx="16" cy="44" rx="8" ry="3.5" fill="#D97706" />
    <ellipse cx="16" cy="39" rx="8" ry="3.5" fill="#F59E0B" />
    <ellipse cx="16" cy="34" rx="8" ry="3.5" fill="#FBBF24" />
    <ellipse cx="16" cy="29" rx="8" ry="3.5" fill="#FDE047" />
    {/* Green cash bill */}
    <rect x="20" y="31" width="30" height="17" rx="3" fill="#22C55E" stroke="#BBF7D0" strokeWidth="1.5" />
    <circle cx="35" cy="39.5" r="4.5" fill="#FACC15" />
    <text x="35" y="42.5" textAnchor="middle" fill="#14532D" fontSize="8" fontWeight="900">
      $
    </text>
    <path d="M16 11L17.5 14L20.5 15L17.5 16.5L16 19.5L14.5 16.5L11.5 15L14.5 14Z" fill="#FACC15" />
    <path d="M52 10L53 12L55 13L53 14L52 16L51 14L49 13L51 12Z" fill="#FACC15" />
  </svg>
);

export const MemberReferralView: React.FC<MemberReferralViewProps> = ({
  language,
  session,
  transactions,
  onBack,
  onClaimCommission,
}) => {
  const [activeTab, setActiveTab] = useState<ReferralSubTab>('overview');
  const [copiedType, setCopiedType] = useState<'code' | 'link' | null>(null);
  const [claimedStarter, setClaimedStarter] = useState(false);
  const [claimedCommissionTotal, setClaimedCommissionTotal] = useState(0);
  const [feedback, setFeedback] = useState<string>('');

  const referralCode = session.referralCode || 'GM45UR32984';
  const referralLink = `https://joya9.com/?ref=${referralCode}`;

  const totalDeposit = useMemo(
    () =>
      transactions
        .filter((t) => t.type === 'deposit')
        .reduce((sum, t) => sum + t.amount, 0),
    [transactions]
  );

  const turnoverDone = session.turnoverCompleted ?? 0;
  // Live agent rebates preview calculated cleanly from member activity (0.77%)
  const depositRebate = Number((totalDeposit * 0.0077).toFixed(2));
  const betCommission = Number((turnoverDone * 0.0077).toFixed(2));
  const pendingCollect = Math.max(
    0,
    Number((depositRebate + betCommission - claimedCommissionTotal).toFixed(2))
  );

  const copyValue = (text: string, type: 'code' | 'link') => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedType(type);
    window.setTimeout(() => setCopiedType(null), 2000);
  };

  const handleClaimStarter = () => {
    if (claimedStarter) return;
    setClaimedStarter(true);
    if (onClaimCommission) {
      onClaimCommission(229, 'Agent Starter Commission');
    }
    setFeedback(
      language === 'bn'
        ? 'অভিনন্দন! আপনার ৳২২৯ এজেন্ট অ্যাক্টিভেশন বোনাস ওয়ালেটে যোগ হয়েছে!'
        : 'Congrats! ৳229 Agent Activation Reward credited to your wallet!'
    );
  };

  const handleCollectRebate = () => {
    if (pendingCollect < 1) {
      setFeedback(
        language === 'bn'
          ? 'কমিশন সংগ্রহ করতে কমপক্ষে ৳১ থাকতে হবে (ডিপোজিট ও গেম খেললে ০.৭৭% জমা হবে)।'
          : 'Minimum ৳1 commission required to collect (earn 0.77% on deposits & bets).'
      );
      return;
    }
    const amt = Math.round(pendingCollect);
    setClaimedCommissionTotal((prev) => prev + pendingCollect);
    if (onClaimCommission) {
      onClaimCommission(amt, '0.77% Agent Rebate');
    }
    setFeedback(
      language === 'bn'
        ? `৳${amt} এজেন্ট কমিশন সফলভাবে আপনার প্রধান ওয়ালেটে যুক্ত হয়েছে!`
        : `৳${amt} agent commission transferred to your Main Wallet!`
    );
  };

  const tabs: Array<{ id: ReferralSubTab; labelEn: string; labelBn: string }> = [
    { id: 'overview', labelEn: 'Overview', labelBn: 'ওভারভিউ' },
    { id: 'rewards', labelEn: 'Rewards', labelBn: 'পুরস্কার' },
    { id: 'earnings', labelEn: 'Earnings', labelBn: 'আয়' },
    { id: 'records', labelEn: 'Records', labelBn: 'রেকর্ড' },
    { id: 'invited', labelEn: 'Invited', labelBn: 'আমন্ত্রিত' },
  ];

  const bonusRecords = transactions.filter(
    (t) => t.type === 'bonus' || t.channel === 'Bonus' || t.channel === 'Voucher'
  );

  return (
    <div className="bg-white min-h-[calc(100vh-110px)] pb-24 flex flex-col text-[#1E2235]">
      {/* Top Clean Invite Friends Bar matching Screenshot */}
      <div className="bg-white sticky top-12 md:top-14 z-20 border-b border-slate-200">
        <div className="max-w-xl mx-auto px-3 h-12 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="w-9 h-9 -ml-1 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-700"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="font-display font-semibold text-base sm:text-lg text-[#1E2235]">
            {language === 'bn' ? 'বন্ধুদের আমন্ত্রণ' : 'Invite Friends'}
          </h1>
          <button
            type="button"
            onClick={() => copyValue(referralLink, 'link')}
            className="text-xs font-bold text-[#0EA5E9] hover:text-[#0284C7] flex items-center gap-1"
          >
            <Share2 className="w-4 h-4" />
            <span>{language === 'bn' ? 'শেয়ার' : 'Share'}</span>
          </button>
        </div>

        {/* 5-Tab Horizontal Sub-Nav matching Screenshot */}
        <div className="max-w-xl mx-auto grid grid-cols-5 text-center border-t border-slate-100">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setFeedback('');
                }}
                className={`py-2.5 text-xs sm:text-sm font-medium relative transition-colors whitespace-nowrap ${
                  active ? 'text-[#0284C7] font-semibold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{language === 'bn' ? tab.labelBn : tab.labelEn}</span>
                {active && (
                  <span className="absolute bottom-0 left-2 right-2 h-[2.5px] rounded-full bg-[#0EA5E9]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-xl w-full mx-auto px-3.5 pt-3.5 space-y-4">
        {feedback && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {/* Quick Referral Copy Strip (always handy across Overview & Invited) */}
        <div className="rounded-xl bg-gradient-to-r from-[#18237D] to-[#2D328C] text-white p-3.5 shadow-sm space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-amber-200 font-semibold">
              {language === 'bn' ? 'আপনার এজেন্ট রেফারেল কোড ও লিংক' : 'Your Agent Referral Code & Link'}
            </span>
            <span className="px-2 py-0.5 rounded bg-white/15 font-mono font-bold text-[11px] text-white">
              {referralCode}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-black/25 border border-white/15 rounded-lg px-3 py-2 text-xs font-mono text-white/95 truncate">
              {referralLink}
            </div>
            <button
              type="button"
              onClick={() => copyValue(referralLink, 'link')}
              className="px-3 py-2 rounded-lg bg-[#ED6E0A] hover:bg-[#d96207] text-white text-xs font-bold flex items-center gap-1 shrink-0 transition-colors"
            >
              {copiedType === 'link' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>
                {copiedType === 'link'
                  ? language === 'bn'
                    ? 'কপি হয়েছে'
                    : 'Copied'
                  : language === 'bn'
                  ? 'কপি লিংক'
                  : 'Copy Link'}
              </span>
            </button>
          </div>
        </div>

        {activeTab === 'overview' && (
          <>
            {/* Top 2 Ice-Blue Stat Cards matching Screenshot */}
            <div className="space-y-2.5">
              <div className="rounded-xl bg-[#EEF2F8] border border-slate-200/70 px-4 py-3.5 flex items-center gap-4">
                <InvitationCoinsIcon />
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm text-slate-600 font-medium">
                    {language === 'bn' ? 'আমন্ত্রণ পুরস্কার (প্রতি আমন্ত্রণ ৳২২৯)' : 'Invitation Rewards'}
                  </div>
                  <div className="font-display font-bold text-xl sm:text-2xl text-[#172554] tabular-nums leading-tight mt-0.5">
                    ৳ 138,815,220.00
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    606180 claimed
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-[#EEF2F8] border border-slate-200/70 px-4 py-3.5 flex items-center gap-4">
                <BettingRebateIcon />
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm text-slate-600 font-medium">
                    {language === 'bn' ? 'বাজি রিবেট' : 'Betting Rebate'}
                  </div>
                  <div className="font-display font-bold text-xl sm:text-2xl text-[#172554] tabular-nums leading-tight mt-0.5">
                    ৳ 916,521,820.50
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    1028760 claimed
                  </div>
                </div>
              </div>
            </div>

            {/* Section Heading matching Screenshot */}
            <h2 className="text-center font-bold text-base sm:text-lg text-[#172554] pt-1">
              এজেন্ট ৪ সুপার কমিশন
            </h2>

            {/* Gold & Dark Starlit Agent Poster Card matching Screenshot */}
            <div
              className="rounded-xl overflow-hidden relative px-4 pt-5 pb-12 text-center shadow-lg border border-amber-400/50"
              style={{
                background:
                  'radial-gradient(circle at 50% 25%, #3B2810 0%, #1C1308 55%, #0D0904 100%)',
              }}
            >
              {/* Star dust texture */}
              <div
                className="absolute inset-0 opacity-30 pointer-events-none"
                style={{
                  backgroundImage:
                    'radial-gradient(circle, #FDE047 1px, transparent 1px), radial-gradient(circle, #ffffff 1px, transparent 1px)',
                  backgroundSize: '42px 42px, 29px 29px',
                  backgroundPosition: '0 0, 14px 18px',
                }}
              />

              <div className="relative z-10 space-y-1 mb-4">
                <h3 className="font-display font-extrabold text-lg sm:text-xl text-[#FACC15] drop-shadow">
                  Joya9 এর নতুন রেফারেল প্রোগ্রাম
                </h3>
                <p className="text-sm sm:text-base font-bold text-white">
                  এজেন্টের ৪টি সুপার কমিশন উপভোগ করুন
                </p>
              </div>

              {/* 4 Gold-Bordered Super Commission Tier Rows */}
              <div className="relative z-10 space-y-2.5 max-w-md mx-auto">
                {[
                  { num: '1', label: 'প্রতিটি আমন্ত্রণে', value: '৳২২৯' },
                  { num: '2', label: 'প্রতিটি ডিপোজিটে', value: '০.৭৭%' },
                  { num: '3', label: 'বাজি কমিশন', value: '০.৭৭%' },
                  { num: '4', label: 'অর্জন বোনাস', value: '৳১৯,৯৯৯,৯৯৯' },
                ].map((tier) => (
                  <div
                    key={tier.num}
                    className="rounded-lg border-2 border-[#EAB308]/85 bg-[#1A1309]/85 px-3.5 py-2.5 flex items-center gap-3 shadow-[0_0_12px_rgba(234,179,8,0.18)]"
                  >
                    {/* Gold Bookmark Number Badge */}
                    <div className="relative w-8 h-9 shrink-0 flex items-center justify-center">
                      <svg viewBox="0 0 32 38" className="w-8 h-9" aria-hidden="true">
                        <path
                          d="M4 2H28V35L16 28L4 35V2Z"
                          fill="#EAB308"
                          stroke="#FEF08A"
                          strokeWidth="1.5"
                        />
                      </svg>
                      <span className="absolute top-1.5 font-display font-black text-base text-white drop-shadow">
                        {tier.num}
                      </span>
                    </div>

                    <div className="flex-1 flex items-center justify-center gap-2 text-center">
                      <span className="text-sm sm:text-base font-medium text-white">
                        {tier.label}
                      </span>
                      <span className="font-display font-extrabold text-xl sm:text-2xl text-[#F59E0B] drop-shadow-[0_1px_4px_rgba(245,158,11,0.5)]">
                        {tier.value}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Bottom Tagline matching Screenshot */}
              <div className="relative z-10 mt-5 text-white font-semibold text-sm sm:text-base leading-relaxed drop-shadow">
                <p>যে কোন সময় যে কোন জায়গায় আমন্ত্রণ জানান</p>
                <p>এবং সব জয় করুন</p>
              </div>

              {/* Bottom Gold Coins Pile Illustration */}
              <div className="absolute inset-x-0 bottom-0 h-10 pointer-events-none flex items-end justify-between px-2 opacity-90">
                <div className="flex -space-x-1.5">
                  {Array.from({ length: 7 }).map((_, i) => (
                    <span
                      key={i}
                      className="w-6 h-6 rounded-full bg-gradient-to-br from-yellow-300 to-amber-600 border border-yellow-100 text-[10px] font-black text-amber-950 flex items-center justify-center shadow"
                    >
                      $
                    </span>
                  ))}
                </div>
                <div className="flex -space-x-1.5">
                  {Array.from({ length: 7 }).map((_, i) => (
                    <span
                      key={i}
                      className="w-6 h-6 rounded-full bg-gradient-to-br from-yellow-300 to-amber-600 border border-yellow-100 text-[10px] font-black text-amber-950 flex items-center justify-center shadow"
                    >
                      $
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Leaderboard Section matching Screenshot */}
            <div className="pt-2 space-y-2.5">
              <h2 className="text-center font-display font-bold text-lg sm:text-xl text-[#172554]">
                Leaderboard
              </h2>

              <div className="rounded-xl border border-slate-200 overflow-hidden bg-[#F8FAFC]">
                <div className="grid grid-cols-[44px_1fr_76px_110px] bg-[#18237D] text-white text-[11px] font-bold px-3 py-2">
                  <span>#</span>
                  <span>{language === 'bn' ? 'এজেন্ট' : 'Agent'}</span>
                  <span className="text-right">{language === 'bn' ? 'আমন্ত্রণ' : 'Invites'}</span>
                  <span className="text-right">{language === 'bn' ? 'মোট আয়' : 'Earned'}</span>
                </div>
                {LEADERBOARD_ROWS.map((row) => (
                  <div
                    key={row.rank}
                    className="grid grid-cols-[44px_1fr_76px_110px] items-center px-3 py-2.5 text-xs border-b border-slate-200/70 last:border-b-0 bg-white"
                  >
                    <span className="flex items-center gap-1 font-display font-bold">
                      {row.rank === 1 ? (
                        <Crown className="w-4 h-4 text-amber-500 fill-amber-400" />
                      ) : row.rank === 2 ? (
                        <Crown className="w-4 h-4 text-slate-400 fill-slate-300" />
                      ) : row.rank === 3 ? (
                        <Crown className="w-4 h-4 text-orange-500 fill-orange-400" />
                      ) : (
                        <span className="text-slate-500 pl-1">{row.rank}</span>
                      )}
                    </span>
                    <span className="font-mono font-semibold text-slate-800">{row.user}</span>
                    <span className="text-right tabular-nums text-slate-600">{row.invites}</span>
                    <span className="text-right font-display font-bold text-[#172554] tabular-nums">
                      ৳{row.total.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {activeTab === 'rewards' && (
          <div className="space-y-3">
            {/* Starter Agent Bonus Card */}
            <div className="rounded-xl bg-gradient-to-r from-[#261B0D] to-[#110C06] text-white p-4 border border-amber-400/50 flex items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-amber-300 font-bold text-xs">
                  <Gift className="w-4 h-4" />
                  <span>{language === 'bn' ? 'প্রতি আমন্ত্রণে ৳২২৯' : '৳229 Per Valid Invite'}</span>
                </div>
                <div className="font-display font-bold text-base">
                  {language === 'bn' ? 'এজেন্ট অ্যাক্টিভেশন বোনাস' : 'Agent Starter Reward'}
                </div>
                <p className="text-[11px] text-white/75">
                  {language === 'bn'
                    ? 'আপনার রেফারেল এজেন্ট প্রোফাইল চালু করতে ৳২২৯ স্বাগতম রিওয়ার্ড সংগ্রহ করুন।'
                    : 'Claim your ৳229 starter reward for activating your Joya9 Agent profile.'}
                </p>
              </div>
              <button
                type="button"
                disabled={claimedStarter}
                onClick={handleClaimStarter}
                className={`px-3.5 py-2 rounded-lg font-bold text-xs shrink-0 transition-colors ${
                  claimedStarter
                    ? 'bg-emerald-600/40 text-emerald-200 cursor-default'
                    : 'bg-[#EAB308] hover:bg-[#CA8A04] text-slate-950 shadow'
                }`}
              >
                {claimedStarter
                  ? language === 'bn'
                    ? 'সংগৃহীত'
                    : 'Claimed'
                  : language === 'bn'
                  ? '৳২২৯ নিন'
                  : 'Claim ৳229'}
              </button>
            </div>

            {/* Milestone Chest Ladder */}
            <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
              <div className="px-4 py-3 flex items-center justify-between bg-slate-50">
                <span className="font-bold text-sm text-[#172554] flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#ED6E0A]" />
                  {language === 'bn' ? 'অর্জন বোনাস (৳১৯,৯৯৯,৯৯৯ পর্যন্ত)' : 'Achievement Bonus Ladder'}
                </span>
                <span className="text-xs font-semibold text-slate-500">0 Invited</span>
              </div>
              {MILESTONE_TIERS.map((tier) => (
                <div key={tier.id} className="px-4 py-3 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-[#1E2235]">
                      {language === 'bn' ? tier.labelBn : tier.labelEn}
                    </div>
                    <div className="text-xs text-slate-500">
                      {language === 'bn'
                        ? `টার্গেট: ${tier.friends} জন বন্ধু`
                        : `Target: ${tier.friends} active referrals`}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-display font-bold text-sm text-[#ED6E0A] tabular-nums">
                      ৳{tier.reward.toLocaleString()}
                    </div>
                    <span className="inline-block mt-0.5 px-2 py-0.5 rounded bg-slate-100 text-[10px] font-semibold text-slate-500">
                      {language === 'bn' ? 'অপেক্ষমাণ' : 'In Progress'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'earnings' && (
          <div className="space-y-3">
            <div className="rounded-xl bg-[#18237D] text-white p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-white/75">
                    {language === 'bn' ? 'সংগ্রহযোগ্য কমিশন' : 'Available Commission'}
                  </div>
                  <div className="font-display font-bold text-2xl text-amber-300 tabular-nums">
                    ৳ {pendingCollect.toFixed(2)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCollectRebate}
                  className="px-4 py-2 rounded-lg bg-[#ED6E0A] hover:bg-[#d96207] text-white font-bold text-xs flex items-center gap-1.5 shadow"
                >
                  <Wallet className="w-4 h-4" />
                  <span>{language === 'bn' ? 'ওয়ালেটে নিন' : 'Collect'}</span>
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/15 text-center text-xs">
                <div className="bg-white/10 rounded-lg p-2">
                  <div className="text-white/70 text-[11px]">
                    {language === 'bn' ? 'আমন্ত্রণ/বন্ধু' : 'Per Invite'}
                  </div>
                  <div className="font-display font-bold text-amber-300">৳229</div>
                </div>
                <div className="bg-white/10 rounded-lg p-2">
                  <div className="text-white/70 text-[11px]">
                    {language === 'bn' ? 'ডিপোজিট রিবেট' : 'Deposit 0.77%'}
                  </div>
                  <div className="font-display font-bold tabular-nums">৳{depositRebate.toFixed(2)}</div>
                </div>
                <div className="bg-white/10 rounded-lg p-2">
                  <div className="text-white/70 text-[11px]">
                    {language === 'bn' ? 'বাজি কমিশন' : 'Bet 0.77%'}
                  </div>
                  <div className="font-display font-bold tabular-nums">৳{betCommission.toFixed(2)}</div>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-[#EEF2F8] border border-slate-200 p-4 text-xs space-y-2 text-slate-700">
              <div className="font-bold text-sm text-[#172554] flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-[#0284C7]" />
                <span>{language === 'bn' ? 'কিভাবে কমিশন হিসাব হয়' : 'How Agent Commission Works'}</span>
              </div>
              <p>
                {language === 'bn'
                  ? 'আপনার রেফারেল লিংকে প্রতিটি নতুন ডিপোজিটকারী বন্ধুর জন্য তাৎক্ষণিক ৳২২৯, প্রতিটি ডিপোজিটে ০.৭৭% এবং প্রতিটি গেম বাজিতে ০.৭৭% লাইভ কমিশন যুক্ত হয়।'
                  : 'Earn ৳229 for each qualified friend, plus 0.77% on every deposit and 0.77% on every bet turnover automatically.'}
              </p>
            </div>
          </div>
        )}

        {activeTab === 'records' && (
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs font-bold text-[#172554]">
              <span>{language === 'bn' ? 'কমিশন ও বোনাস রেকর্ড' : 'Commission & Bonus Records'}</span>
              <span>{bonusRecords.length} {language === 'bn' ? 'টি' : 'items'}</span>
            </div>
            {bonusRecords.length === 0 ? (
              <p className="text-center text-xs text-slate-500 py-10 px-4">
                {language === 'bn'
                  ? 'এখনো কোনো রেফারেল কমিশন রেকর্ড নেই। পুরস্কার ট্যাব থেকে বোনাস দাবি করুন অথবা বন্ধুদের আমন্ত্রণ জানান!'
                  : 'No referral reward records yet. Claim your starter bonus in Rewards or invite friends!'}
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {bonusRecords.map((tx) => (
                  <div key={tx.id} className="px-4 py-3 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-[#1E2235]">{tx.trxId}</div>
                      <div className="text-slate-500 text-[11px]">{tx.createdAt}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-display font-bold text-emerald-600 tabular-nums">
                        +৳{(tx.amount + tx.bonus).toLocaleString()}
                      </div>
                      <div className="text-[10px] text-emerald-700 font-semibold">
                        {language === 'bn' ? 'সফল' : 'Credited'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'invited' && (
          <div className="space-y-3">
            <div className="rounded-xl bg-[#EEF2F8] border border-slate-200 p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#18237D] text-white flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-500">
                    {language === 'bn' ? 'মোট আমন্ত্রিত বন্ধু' : 'Total Invited Friends'}
                  </div>
                  <div className="font-display font-bold text-lg text-[#172554]">0</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => copyValue(referralLink, 'link')}
                className="px-3.5 py-2 rounded-lg bg-[#ED6E0A] hover:bg-[#d96207] text-white font-bold text-xs flex items-center gap-1.5"
              >
                <UserPlus className="w-4 h-4" />
                <span>{language === 'bn' ? 'আমন্ত্রণ পাঠান' : 'Invite Now'}</span>
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white px-4 py-10 text-center space-y-2">
              <p className="text-xs sm:text-sm font-medium text-slate-600">
                {language === 'bn'
                  ? 'আপনার কোড দিয়ে এখনো কোনো বন্ধু যোগ দেয়নি।'
                  : 'No invited friends have registered with your code yet.'}
              </p>
              <p className="text-[11px] text-slate-400">
                {language === 'bn'
                  ? 'প্রতিটি বন্ধু ডিপোজিট করলেই ৳২২৯ + ০.৭৭% কমিশন পাবেন!'
                  : 'Share your link above to earn ৳229 per invite + 0.77% lifetime rebate!'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
