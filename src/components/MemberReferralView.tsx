import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  Copy,
  Forward,
  MessageSquare,
  Wallet,
} from 'lucide-react';
import { Language, UserSession, WalletTransaction } from '../types/jaya9';

interface MemberReferralViewProps {
  language: Language;
  session: UserSession;
  transactions: WalletTransaction[];
  onBack?: () => void;
  onClaimCommission?: (amount: number, label: string) => void;
}

/* Deterministic crisp QR matrix derived from referral code string */
const ReferralQrSvg: React.FC<{ seed: string }> = ({ seed }) => {
  const size = 21;
  const cells = useMemo(() => {
    const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

    const drawFinder = (ox: number, oy: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const isOuter = r === 0 || r === 6 || c === 0 || c === 6;
          const isInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[oy + r][ox + c] = isOuter || isInner;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(size - 7, 0);
    drawFinder(0, size - 7);

    // Deterministic hash for inner modules
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inTopLeft = r < 8 && c < 8;
        const inTopRight = r < 8 && c >= size - 8;
        const inBottomLeft = r >= size - 8 && c < 8;
        if (inTopLeft || inTopRight || inBottomLeft) continue;
        h ^= r * 31 + c * 17;
        h = Math.imul(h, 16777619);
        grid[r][c] = (Math.abs(h) % 10) < 5;
      }
    }
    return grid;
  }, [seed]);

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full block bg-white" aria-hidden="true">
      {cells.map((row, r) =>
        row.map((filled, c) =>
          filled ? <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#111827" /> : null
        )
      )}
    </svg>
  );
};

/* Illustration 1: Hand holding glowing golden star (আমন্ত্রণ পুরস্কার) */
const HandStarRewardSvg: React.FC = () => (
  <svg viewBox="0 0 88 80" className="w-18 h-16 sm:w-20 sm:h-18 shrink-0" aria-hidden="true">
    <defs>
      <linearGradient id="sulStarGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFF59D" />
        <stop offset="55%" stopColor="#FACC15" />
        <stop offset="100%" stopColor="#F59E0B" />
      </linearGradient>
      <linearGradient id="sulPalm" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#FBD3B3" />
        <stop offset="100%" stopColor="#F6B48F" />
      </linearGradient>
    </defs>
    {/* Soft glow behind star */}
    <circle cx="48" cy="28" r="22" fill="#FEF08A" opacity="0.45" />
    {/* 3D Gold Star */}
    <path
      d="M48 6 L54.5 21 L71 22.5 L58.5 33.5 L62.2 49.5 L48 41 L33.8 49.5 L37.5 33.5 L25 22.5 L41.5 21 Z"
      fill="url(#sulStarGold)"
      stroke="#F59E0B"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    {/* Blue Sleeve Cuff */}
    <rect x="6" y="48" width="12" height="24" rx="4" fill="#3B82F6" />
    <rect x="6" y="48" width="5" height="24" rx="3" fill="#60A5FA" />
    {/* Soft Open Hand */}
    <path
      d="M18 54 C24 49, 34 49, 41 53 C49 52, 57 50, 65 52 C68 53, 68 57, 63 59 L46 65 C38 68, 28 69, 18 67 Z"
      fill="url(#sulPalm)"
    />
  </svg>
);

/* Illustration 2: Green Money Bag + Gold Coins (জমা ছাড়া) */
const MoneyBagRewardSvg: React.FC = () => (
  <svg viewBox="0 0 88 80" className="w-18 h-16 sm:w-20 sm:h-18 shrink-0" aria-hidden="true">
    {/* Bar chart background */}
    <rect x="52" y="34" width="6" height="34" rx="2" fill="#93C5FD" opacity="0.7" />
    <rect x="60" y="26" width="6" height="42" rx="2" fill="#818CF8" opacity="0.65" />
    <rect x="68" y="18" width="6" height="50" rx="2" fill="#A5B4FC" opacity="0.65" />
    {/* Green pouch body */}
    <path
      d="M27 22 C24 14, 34 10, 40 16 C46 10, 56 14, 53 22 L47 28 C58 34, 62 50, 56 62 C52 69, 28 69, 24 62 C18 50, 22 34, 33 28 Z"
      fill="#22C55E"
    />
    <ellipse cx="40" cy="27" rx="9" ry="3.5" fill="#15803D" />
    <path d="M31 27 Q40 31 49 27" stroke="#FACC15" strokeWidth="2.5" fill="none" />
    {/* Stacked Gold Coins */}
    <ellipse cx="60" cy="64" rx="9" ry="3.5" fill="#EA580C" />
    <ellipse cx="60" cy="59" rx="9" ry="3.5" fill="#F59E0B" />
    <ellipse cx="60" cy="54" rx="9" ry="3.5" fill="#FACC15" />
    <ellipse cx="60" cy="49" rx="9" ry="3.5" fill="#FDE047" />
    {/* Small floating gold coin */}
    <circle cx="20" cy="58" r="8" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.5" />
    <text x="20" y="61" textAnchor="middle" fill="#7C2D12" fontSize="9" fontWeight="900">
      ৳
    </text>
  </svg>
);

/* Illustration 3: Soccer Ball + Green Cash + Coins (বেটিং রিবেট) */
const BettingRebateRewardSvg: React.FC = () => (
  <svg viewBox="0 0 88 80" className="w-18 h-16 sm:w-20 sm:h-18 shrink-0" aria-hidden="true">
    {/* Soccer ball */}
    <circle cx="50" cy="34" r="20" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5" />
    <polygon points="50,22 58,28 55,38 45,38 42,28" fill="#94A3B8" />
    <path
      d="M50 14V22M58 28L69 25M55 38L62 49M45 38L38 49M42 28L31 25"
      stroke="#94A3B8"
      strokeWidth="1.5"
    />
    {/* Stacked coins on left */}
    <ellipse cx="20" cy="64" rx="9" ry="3.5" fill="#D97706" />
    <ellipse cx="20" cy="58" rx="9" ry="3.5" fill="#F59E0B" />
    <ellipse cx="20" cy="52" rx="9" ry="3.5" fill="#FBBF24" />
    <ellipse cx="20" cy="46" rx="9" ry="3.5" fill="#FDE047" />
    {/* Green Cash Bills */}
    <rect x="26" y="42" width="44" height="24" rx="4" fill="#22C55E" stroke="#BBF7D0" strokeWidth="2" />
    <circle cx="48" cy="54" r="7" fill="#FACC15" />
    <text x="48" y="57.5" textAnchor="middle" fill="#14532D" fontSize="11" fontWeight="900">
      $
    </text>
    {/* Sparkles */}
    <path d="M18 18 L20 23 L25 25 L20 27 L18 32 L16 27 L11 25 L16 23 Z" fill="#FACC15" />
    <path d="M72 14 L73.5 17.5 L77 19 L73.5 20.5 L72 24 L70.5 20.5 L67 19 L70.5 17.5 Z" fill="#FACC15" />
  </svg>
);

export const MemberReferralView: React.FC<MemberReferralViewProps> = ({
  language,
  session,
  transactions,
  onBack,
  onClaimCommission,
}) => {
  const [copiedType, setCopiedType] = useState<'code' | 'link' | null>(null);
  const [claimedStarter, setClaimedStarter] = useState(false);
  const [feedback, setFeedback] = useState<string>('');

  const referralCode = session.referralCode || 'SUL777VIP';
  const referralLink = `https://www.sul777.club/?ref=${referralCode}`;

  const totalDeposit = useMemo(
    () =>
      transactions
        .filter((t) => t.type === 'deposit')
        .reduce((sum, t) => sum + t.amount, 0),
    [transactions]
  );

  const todayEarn = totalDeposit > 0 ? Number((totalDeposit * 0.0077).toFixed(2)) : 0;

  const copyValue = (text: string, type: 'code' | 'link') => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedType(type);
    setFeedback(
      type === 'code'
        ? language === 'bn'
          ? `রেফারেল কোড (${referralCode}) সংরক্ষণ ও কপি হয়েছে!`
          : `Referral code (${referralCode}) copied!`
        : language === 'bn'
        ? 'রেফারেল লিংক সফলভাবে কপি হয়েছে!'
        : 'Referral link copied!'
    );
    window.setTimeout(() => setCopiedType(null), 2200);
  };

  const handleSocialShare = (platform: string) => {
    copyValue(referralLink, 'link');
    setFeedback(
      language === 'bn'
        ? `${platform}-এ শেয়ার করার জন্য রেফারেল লিংক কপি করা হয়েছে!`
        : `Referral link copied for sharing on ${platform}!`
    );
  };

  const handleClaimStarter = () => {
    if (claimedStarter || !onClaimCommission) return;
    setClaimedStarter(true);
    onClaimCommission(229, 'Referral Starter Bonus');
    setFeedback(
      language === 'bn'
        ? 'অভিনন্দন! ৳২২৯ রেফারেল বোনাস আপনার ওয়ালেটে যোগ হয়েছে!'
        : 'Congrats! ৳229 referral bonus added to your wallet!'
    );
  };

  const socialButtons = [
    {
      id: 'facebook',
      bg: '#4267B2',
      label: 'Facebook',
      icon: <span className="font-extrabold text-lg leading-none">f</span>,
    },
    {
      id: 'x',
      bg: '#111827',
      label: 'X',
      icon: <span className="font-bold text-base leading-none">𝕏</span>,
    },
    {
      id: 'telegram',
      bg: '#26A5E4',
      label: 'Telegram',
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="#FFFFFF" aria-hidden="true">
          <path d="M21.9 4.5 18.7 19.6c-.24 1.08-.88 1.35-1.78.84l-4.92-3.63-2.37 2.28c-.26.26-.48.48-.99.48l.35-5.01 9.12-8.24c.4-.35-.09-.55-.62-.2L5.22 13.28l-4.85-1.52c-1.05-.33-1.07-1.05.22-1.56l18.96-7.3c.88-.32 1.65.2 1.35 1.6z" />
        </svg>
      ),
    },
    {
      id: 'whatsapp',
      bg: '#25D366',
      label: 'WhatsApp',
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="#FFFFFF" aria-hidden="true">
          <path d="M12.04 2a9.9 9.9 0 0 0-8.46 15.05L2.5 21.5l4.6-1.05A9.9 9.9 0 1 0 12.04 2zm5.5 13.85c-.23.65-1.36 1.24-1.88 1.32-.48.07-1.09.1-1.76-.11-.41-.13-.93-.3-1.6-.59-2.8-1.2-4.63-4.02-4.77-4.2-.14-.19-1.14-1.51-1.14-2.88 0-1.37.72-2.04.97-2.32.26-.28.56-.35.75-.35h.54c.17 0 .4-.06.63.48.23.56.79 1.92.86 2.06.07.14.11.3.02.48-.1.19-.14.3-.28.46-.14.16-.3.36-.42.48-.14.14-.29.29-.12.57.16.28.73 1.2 1.56 1.95 1.07.96 1.98 1.25 2.26 1.39.28.14.44.12.6-.07.16-.19.7-.81.89-1.09.19-.28.37-.23.63-.14.26.09 1.63.77 1.91.91.28.14.46.21.53.33.07.12.07.68-.16 1.33z" />
        </svg>
      ),
    },
    {
      id: 'sms',
      bg: '#4CA756',
      label: 'Message',
      icon: <MessageSquare className="w-4.5 h-4.5 fill-white text-white" />,
    },
    {
      id: 'line',
      bg: '#06C755',
      label: 'LINE',
      icon: <span className="font-black text-[10px] tracking-tight">LINE</span>,
    },
    {
      id: 'share',
      bg: '#4F5BD5',
      label: 'Share',
      icon: <Forward className="w-4.5 h-4.5" />,
    },
  ];

  return (
    <div className="bg-white min-h-[calc(100vh-110px)] pb-28 text-[#1E2468]">
      {/* Emerald Top Back Header Bar matching Screenshot 3 */}
      <header className="sticky top-0 z-30 h-13 bg-[#2E8E67] text-white px-3 flex items-center justify-between shadow-sm">
        <button
          type="button"
          onClick={onBack}
          aria-label={language === 'bn' ? 'পিছনে যান' : 'Back'}
          className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/15 active:scale-95 transition-all"
        >
          <ChevronLeft className="w-7 h-7 stroke-[2.5]" />
        </button>
        <h1 className="font-bold text-lg sm:text-xl tracking-tight">
          {language === 'bn' ? 'বন্ধুদের আমন্ত্রণ জানান' : 'Invite Friends'}
        </h1>
        <div className="w-9 h-9" aria-hidden="true" />
      </header>

      <div className="max-w-lg mx-auto px-3 pt-3 space-y-4">
        {/* Top Soft Lavender Share Card matching Screenshot 3 */}
        <section className="rounded-xl bg-[#EDF1F7] border border-slate-200/70 p-3 shadow-xs space-y-2.5">
          <h2 className="text-sm font-bold text-[#2D2075]">
            {language === 'bn' ? 'আপনার বন্ধুদের সাথে ভাগ করুন' : 'Share with your friends'}
          </h2>

          <div className="flex items-start gap-2.5">
            {/* Left QR Code + Purple Save Code Button */}
            <div className="w-[82px] shrink-0 rounded-md overflow-hidden border border-slate-200 bg-white shadow-xs">
              <div className="p-1.5 aspect-square">
                <ReferralQrSvg seed={referralCode} />
              </div>
              <button
                type="button"
                onClick={() => copyValue(referralCode, 'code')}
                className="w-full py-1.5 bg-[#46258F] hover:bg-[#381C74] text-white text-[10px] font-bold transition-colors leading-none"
              >
                {copiedType === 'code'
                  ? language === 'bn'
                    ? 'কপি হয়েছে'
                    : 'Saved!'
                  : language === 'bn'
                  ? 'কোড সংরক্ষণ'
                  : 'Save Code'}
              </button>
            </div>

            {/* Right Referral Link + Social Icons Row */}
            <div className="flex-1 min-w-0 space-y-2.5 pt-1">
              <div className="flex items-center bg-white rounded-full border border-slate-200 shadow-xs pl-3 pr-1 h-9">
                <span className="flex-1 text-xs font-medium text-[#1F2937] truncate">
                  {referralLink}
                </span>
                <button
                  type="button"
                  onClick={() => copyValue(referralLink, 'link')}
                  aria-label={language === 'bn' ? 'লিংক কপি করুন' : 'Copy link'}
                  className="w-7 h-7 rounded-full bg-[#46258F] hover:bg-[#381C74] text-white flex items-center justify-center shrink-0 active:scale-90 transition-transform"
                >
                  {copiedType === 'link' ? (
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              {/* Colorful Square Social Share Buttons */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                {socialButtons.map((btn) => (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => handleSocialShare(btn.label)}
                    aria-label={btn.label}
                    style={{ backgroundColor: btn.bg }}
                    className="w-9 h-9 rounded-lg text-white flex items-center justify-center shrink-0 shadow-xs hover:brightness-105 active:scale-90 transition-transform"
                  >
                    {btn.icon}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {feedback && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-medium text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {/* 2x2 Pastel Gradient Stat Cards matching Screenshot 3 */}
        <section className="grid grid-cols-2 gap-2.5">
          <div className="rounded-lg bg-gradient-to-b from-[#9AD7FC] to-[#41A8F7] text-white px-3 py-3 text-center shadow-xs">
            <p className="text-xs sm:text-sm font-semibold opacity-95">
              {language === 'bn' ? 'আজকের আয়' : "Today's Income"}
            </p>
            <p className="mt-1 font-display font-extrabold text-xl tracking-wide tabular-nums">
              {todayEarn > 0 ? `৳${todayEarn.toFixed(2)}` : '--'}
            </p>
          </div>

          <div className="rounded-lg bg-gradient-to-b from-[#D7A6FB] to-[#8C59ED] text-white px-3 py-3 text-center shadow-xs">
            <p className="text-xs sm:text-sm font-semibold opacity-95">
              {language === 'bn' ? 'গতকালের আয়' : "Yesterday's Income"}
            </p>
            <p className="mt-1 font-display font-extrabold text-xl tracking-wide tabular-nums">--</p>
          </div>

          <div className="rounded-lg bg-gradient-to-b from-[#D7A6FB] to-[#8C59ED] text-white px-3 py-3 text-center shadow-xs">
            <p className="text-xs sm:text-sm font-semibold opacity-95">
              {language === 'bn' ? 'সূচিপত্রধারী' : 'Subordinates'}
            </p>
            <p className="mt-1 font-display font-extrabold text-xl tracking-wide tabular-nums">--</p>
          </div>

          <div className="rounded-lg bg-gradient-to-b from-[#9AD7FC] to-[#41A8F7] text-white px-3 py-3 text-center shadow-xs">
            <p className="text-xs sm:text-sm font-semibold opacity-95">
              {language === 'bn' ? 'যোগ্য পরিচায়করা' : 'Valid Referrals'}
            </p>
            <p className="mt-1 font-display font-extrabold text-xl tracking-wide tabular-nums">--</p>
          </div>
        </section>

        {/* Centered Dark Navy Section Title */}
        <h2 className="text-center font-extrabold text-xl text-[#1D1B56] pt-1">
          {language === 'bn' ? 'প্রাপ্ত পুরস্কার' : 'Rewards Received'}
        </h2>

        {/* 3 Light Slate Reward Cards matching Screenshot 3 */}
        <section className="space-y-3">
          <div className="rounded-xl bg-[#EFF3F8] border border-slate-200/60 px-4 py-3.5 flex items-center gap-4">
            <HandStarRewardSvg />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#5C647B]">
                {language === 'bn' ? 'আমন্ত্রণ পুরস্কার' : 'Invitation Rewards'}
              </p>
              <p className="font-display font-extrabold text-2xl sm:text-[26px] text-[#281C6E] tabular-nums leading-tight mt-0.5">
                ৳ 21,870,520.00
              </p>
              <p className="text-xs font-medium text-[#6C7388] tabular-nums mt-0.5">
                459080 {language === 'bn' ? 'দাবিত' : 'claimed'}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#EFF3F8] border border-slate-200/60 px-4 py-3.5 flex items-center gap-4">
            <MoneyBagRewardSvg />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#5C647B]">
                {language === 'bn' ? 'জমা ছাড়া' : 'Deposit Rebate'}
              </p>
              <p className="font-display font-extrabold text-2xl sm:text-[26px] text-[#281C6E] tabular-nums leading-tight mt-0.5">
                ৳ 39,137,599.05
              </p>
              <p className="text-xs font-medium text-[#6C7388] tabular-nums mt-0.5">
                268030 {language === 'bn' ? 'দাবিত' : 'claimed'}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#EFF3F8] border border-slate-200/60 px-4 py-3.5 flex items-center gap-4">
            <BettingRebateRewardSvg />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#5C647B]">
                {language === 'bn' ? 'বেটিং রিবেট' : 'Betting Rebate'}
              </p>
              <p className="font-display font-extrabold text-2xl sm:text-[26px] text-[#281C6E] tabular-nums leading-tight mt-0.5">
                ৳ 143,096,611.41
              </p>
              <p className="text-xs font-medium text-[#6C7388] tabular-nums mt-0.5">
                243810 {language === 'bn' ? 'দাবিত' : 'claimed'}
              </p>
            </div>
          </div>
        </section>

        {/* Compact Action Strip to Claim Starter Referral Bonus (keeps existing functionality) */}
        {onClaimCommission && (
          <div className="pt-1">
            <button
              type="button"
              disabled={claimedStarter}
              onClick={handleClaimStarter}
              className={`w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-sm ${
                claimedStarter
                  ? 'bg-emerald-100 text-emerald-700 cursor-default'
                  : 'bg-[#2E8E67] hover:bg-[#247353] text-white active:scale-[0.98]'
              }`}
            >
              <Wallet className="w-4 h-4" />
              <span>
                {claimedStarter
                  ? language === 'bn'
                    ? '৳২২৯ রেফারেল বোনাস সংগ্রহ করা হয়েছে'
                    : '৳229 Referral Bonus Claimed'
                  : language === 'bn'
                  ? 'এজেন্ট অ্যাক্টিভেশন বোনাস ৳২২৯ সংগ্রহ করুন'
                  : 'Claim ৳229 Agent Starter Bonus'}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
