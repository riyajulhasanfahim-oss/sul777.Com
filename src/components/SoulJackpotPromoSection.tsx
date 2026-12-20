import React, { useEffect, useState } from 'react';
import { Language } from '../types/jaya9';
import {
  formatWinnerAmount,
  LIVE_WINNERS_FEED,
  nextWinnerSlice,
  splitJackpotDigits,
} from '../utils/soulLobby';

interface SoulJackpotPromoSectionProps {
  language: Language;
  onOpenReferral: () => void;
  onOpenCheckIn: () => void;
  onOpenDeposit: () => void;
}

export const SoulJackpotPromoSection: React.FC<SoulJackpotPromoSectionProps> = ({
  language,
  onOpenReferral,
  onOpenCheckIn,
  onOpenDeposit,
}) => {
  const [jackpotValue, setJackpotValue] = useState(410163314);
  const [winnerOffset, setWinnerOffset] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const digitTimer = window.setInterval(() => {
      setJackpotValue((prev) => prev + Math.floor(7 + Math.random() * 41));
    }, 2200);

    const winnerTimer = window.setInterval(() => {
      setWinnerOffset((prev) => (prev + 1) % LIVE_WINNERS_FEED.length);
    }, 3400);

    return () => {
      window.clearInterval(digitTimer);
      window.clearInterval(winnerTimer);
    };
  }, []);

  const digits = splitJackpotDigits(jackpotValue, 9);
  const visibleWinners = nextWinnerSlice(LIVE_WINNERS_FEED, winnerOffset, 2);

  return (
    <section
      aria-label={language === 'bn' ? 'জ্যাকপট ও প্রমোশন' : 'Jackpot and Promotions'}
      className="max-w-7xl mx-auto px-2 sm:px-4 pt-1 pb-2.5"
    >
      <div className="grid grid-cols-12 gap-2 sm:gap-3 items-stretch">
        {/* Left Column: Jackpot Counter + Live Winner Feed */}
        <div className="col-span-7 md:col-span-7 lg:col-span-7 flex flex-col rounded-xl overflow-hidden shadow-md bg-[#2E8C64] border border-white/30">
          {/* Jackpot Graphic Header */}
          <div className="relative h-[106px] sm:h-[146px] lg:h-[168px] overflow-hidden bg-gradient-to-b from-[#D4F3E0] via-[#8ED5AC] to-[#2E8C64]">
            <img
              src="/src/assets/images/soul_jackpot_bg_1797678608975.jpg"
              alt="Jackpot"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#247B55]/85 via-transparent to-transparent" />
            {/* 3D Gold JACKPOT Overlay Title */}
            <div className="absolute inset-x-0 bottom-0.5 sm:bottom-1.5 flex items-center justify-center pointer-events-none select-none">
              <span
                className="font-display font-black uppercase tracking-wide text-[24px] sm:text-[38px] lg:text-[46px] leading-none bg-gradient-to-b from-[#FFF9C4] via-[#FFD426] to-[#C87D00] bg-clip-text text-transparent"
                style={{
                  filter:
                    'drop-shadow(0 2px 0 #5D3200) drop-shadow(0 4px 6px rgba(0,0,0,0.45))',
                }}
              >
                JACKPOT
              </span>
            </div>
          </div>

          {/* Live 9-Digit Counter Tiles */}
          <div className="px-1.5 sm:px-3 py-2 bg-gradient-to-b from-[#2A855E] to-[#34966C] border-b border-dotted border-white/40">
            <div
              className="grid grid-cols-9 gap-[3px] sm:gap-1.5 max-w-md mx-auto"
              aria-label={`Jackpot amount ${jackpotValue}`}
            >
              {digits.map((digit, idx) => (
                <div
                  key={idx}
                  className="aspect-[3/4] max-h-9 sm:max-h-11 rounded-[5px] sm:rounded-md bg-gradient-to-b from-[#174C36] via-[#1F6347] to-[#113D2B] border border-[#B8E7CC]/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_2px_4px_rgba(0,0,0,0.3)] flex items-center justify-center"
                >
                  <span className="font-display font-extrabold text-white text-sm sm:text-xl leading-none tabular-nums drop-shadow">
                    {digit}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Rotating Live Winner Feed */}
          <div className="flex-1 bg-gradient-to-b from-[#339369] to-[#267853] px-2 sm:px-3 py-2 space-y-1.5 flex flex-col justify-center">
            {visibleWinners.map((winner) => (
              <div
                key={winner.id}
                className="flex items-center justify-between gap-2 bg-[#1D6545]/55 rounded-lg p-1 sm:p-1.5 border border-white/15"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src={winner.image}
                    alt={language === 'bn' ? winner.gameTitleBn : winner.gameTitleEn}
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 sm:w-10 sm:h-10 rounded-md object-cover shrink-0 border border-amber-300/60"
                  />
                  <div className="min-w-0 leading-tight">
                    <p className="text-[10px] sm:text-xs font-semibold text-white truncate tabular-nums">
                      {winner.maskedUser}
                    </p>
                    <p className="text-[10px] sm:text-xs text-[#D5F7E3] truncate">
                      {language === 'bn' ? winner.gameTitleBn : winner.gameTitleEn}
                    </p>
                  </div>
                </div>
                <span className="font-display font-extrabold text-[#FFE14D] text-xs sm:text-base tabular-nums shrink-0 pr-0.5 drop-shadow">
                  {formatWinnerAmount(winner.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: 3 Stacked Mini Promo Cards */}
        <div className="col-span-5 md:col-span-5 lg:col-span-5 flex flex-col gap-2 sm:gap-2.5">
          {/* Card 1: Referral Bonus */}
          <button
            type="button"
            onClick={onOpenReferral}
            className="group relative flex-1 min-h-[68px] sm:min-h-[88px] rounded-xl overflow-hidden border border-[#F8D456]/60 shadow-md text-left active:scale-[0.98] transition-transform"
          >
            <img
              src="/src/assets/images/soul_promo_refer_1797678609500.jpg"
              alt={language === 'bn' ? 'রেফার বোনাস' : 'Refer Bonus'}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-200"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#2E073A]/92 via-[#4A0B5C]/70 to-transparent" />
            <div className="relative z-10 h-full px-2 sm:px-3.5 py-1.5 flex flex-col justify-center">
              <p className="text-[8px] sm:text-[11px] font-semibold text-amber-200 leading-tight line-clamp-1">
                {language === 'bn' ? 'বন্ধুকে রেফার করলেই' : 'Invite a Friend & Get'}
              </p>
              <span className="mt-0.5 inline-block self-start px-1.5 py-[1px] rounded bg-[#FFD21E] text-[#2B0C00] font-display font-black text-[9px] sm:text-xs leading-tight shadow">
                {language === 'bn' ? '১০০০ টাকা বোনাস' : '৳1,000 BONUS'}
              </span>
              <p className="mt-0.5 text-[7px] sm:text-[10px] text-white/90 font-medium line-clamp-1">
                {language === 'bn' ? 'যত বেশি রেফার তত বেশি আয়' : 'More invites, more rewards'}
              </p>
            </div>
          </button>

          {/* Card 2: Daily Check-In */}
          <button
            type="button"
            onClick={onOpenCheckIn}
            className="group relative flex-1 min-h-[68px] sm:min-h-[88px] rounded-xl overflow-hidden border border-[#F8D456]/60 shadow-md text-left active:scale-[0.98] transition-transform"
          >
            <img
              src="/src/assets/images/soul_promo_checkin_1797678608786.jpg"
              alt={language === 'bn' ? 'প্রতিদিন চেক-ইন' : 'Daily Check-In'}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-200"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#061A4D]/92 via-[#0B2D7A]/68 to-transparent" />
            <div className="relative z-10 h-full px-2 sm:px-3.5 py-1.5 flex flex-col justify-center">
              <p className="text-[8px] sm:text-[11px] font-semibold text-sky-200 leading-tight line-clamp-1">
                {language === 'bn' ? 'প্রতিদিন চেক-ইন করুন' : 'Daily Check-In'}
              </p>
              <span className="font-display font-black text-[13px] sm:text-xl leading-tight bg-gradient-to-b from-[#FFF9C4] to-[#FFB300] bg-clip-text text-transparent drop-shadow">
                {language === 'bn' ? 'বিশেষ' : 'SPECIAL'}
              </span>
              <p className="text-[7px] sm:text-[10px] font-bold text-amber-300 line-clamp-1">
                {language === 'bn' ? 'পুরস্কার আনলক করুন' : 'Unlock Daily Rewards'}
              </p>
            </div>
          </button>

          {/* Card 3: First Deposit Bonus */}
          <button
            type="button"
            onClick={onOpenDeposit}
            className="group relative flex-1 min-h-[68px] sm:min-h-[88px] rounded-xl overflow-hidden border border-[#F8D456]/60 shadow-md text-left active:scale-[0.98] transition-transform"
          >
            <img
              src="/src/assets/images/soul_promo_deposit_1797678609887.jpg"
              alt={language === 'bn' ? 'প্রথম ডিপোজিট বোনাস' : 'First Deposit Bonus'}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-200"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#3E0534]/92 via-[#5E0A4F]/68 to-transparent" />
            <div className="relative z-10 h-full px-2 sm:px-3.5 py-1.5 flex flex-col justify-center">
              <p className="text-[8px] sm:text-[11px] font-semibold text-pink-200 leading-tight line-clamp-1">
                {language === 'bn' ? 'প্রথম ডিপোজিট' : 'First Deposit'}
              </p>
              <span className="font-display font-black text-[13px] sm:text-xl leading-tight bg-gradient-to-b from-[#FFF9C4] to-[#FFB300] bg-clip-text text-transparent drop-shadow">
                {language === 'bn' ? 'বোনাস' : 'BONUS'}
              </span>
              <span className="mt-0.5 inline-block self-start px-1.5 py-[1px] rounded bg-[#00A859] text-white font-display font-extrabold text-[8px] sm:text-[10px] leading-tight shadow tabular-nums">
                {language === 'bn' ? '৮৩,৮৮৮ পর্যন্ত' : 'Up to ৳83,888'}
              </span>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
};
