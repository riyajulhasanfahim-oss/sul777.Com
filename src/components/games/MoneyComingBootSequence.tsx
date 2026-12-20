import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Clock, Info, X } from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';
import { playArcadeSound } from '../../utils/gameEffects';
import { SuperAceTopPullDrawer } from './SuperAceTopPullDrawer';

export const MONEY_COMING_SKIP_BOOT_KEY = 'joya9_money_coming_skip_boot_v1';

export type MoneyComingBootStage = 'jili_splash' | 'loading' | 'play_overlay' | 'event_modal' | 'playing';

/** Reusable stylized crimson-and-gold Money Coming wordmark (100% vector SVG, zero external images) */
export const MoneyComingLogoSvg: React.FC<{ className?: string }> = ({ className = 'w-56' }) => (
  <svg
    viewBox="0 0 360 76"
    className={`drop-shadow-[0_4px_10px_rgba(0,0,0,0.85)] ${className}`}
    aria-label="Money Coming"
  >
    <defs>
      <linearGradient id="mcRedFace" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FF5252" />
        <stop offset="45%" stopColor="#E11D1D" />
        <stop offset="100%" stopColor="#8A0A0A" />
      </linearGradient>
      <linearGradient id="mcGoldStroke" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FFFDE7" />
        <stop offset="45%" stopColor="#FACC15" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
    </defs>
    {/* Deep dark outer shadow stroke */}
    <text
      x="180"
      y="56"
      textAnchor="middle"
      fill="#2B0505"
      stroke="#2B0505"
      strokeWidth="12"
      strokeLinejoin="round"
      paintOrder="stroke"
      fontFamily="Outfit, Impact, sans-serif"
      fontWeight="900"
      fontStyle="italic"
      fontSize="49"
      letterSpacing="-1"
    >
      Money Coming
    </text>
    {/* Bright golden rim */}
    <text
      x="180"
      y="53"
      textAnchor="middle"
      fill="url(#mcRedFace)"
      stroke="url(#mcGoldStroke)"
      strokeWidth="6"
      strokeLinejoin="round"
      paintOrder="stroke"
      fontFamily="Outfit, Impact, sans-serif"
      fontWeight="900"
      fontStyle="italic"
      fontSize="49"
      letterSpacing="-1"
    >
      Money Coming
    </text>
  </svg>
);

const ChiliPepperSvg: React.FC<{ active: boolean }> = ({ active }) => (
  <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] sm:w-5 sm:h-5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
    <path
      d="M17.5 4.2c.6-.7 1.7-.9 2.3-.2-.7.8-1 1.5-1.1 2.2.8.9 1.2 2.4.6 4.4-1.1 3.7-4.9 7.8-10.7 8.8-2 .3-3.6-.1-4.3-.7 1.4-.5 2.7-1.4 3.9-2.8 1.9-2.1 2.9-5 4.2-7.5 1-1.9 2.4-3.3 4.2-3.3.3-.4.6-.7.9-.9z"
      fill={active ? '#EF4444' : '#6A2A22'}
      stroke={active ? '#FEF08A' : '#8A483E'}
      strokeWidth="1.05"
    />
    <path
      d="M16.5 6.8c-.9.3-1.7 1.1-2.4 2.4"
      stroke={active ? '#FEE2E2' : '#9E5B50'}
      strokeWidth="1.2"
      strokeLinecap="round"
      fill="none"
    />
  </svg>
);

interface FeatureSlide {
  caption: string;
}

const MONEY_COMING_SLIDES: FeatureSlide[] = [
  { caption: 'Up Bet to get more rewards' },
  { caption: 'Land SCATTER to spin the Golden Lucky Wheel up to 2,000x!' },
  { caption: 'Special 4th Reel unlocks 2x, 5x & 10x instant multipliers!' },
  { caption: 'Hit ALL RESPIN on Reel 4 for a free bonus re-spin!' },
  { caption: 'Combine digits across 3 Green Reels for massive direct wins!' },
  { caption: 'Bet 5 or higher to unlock the Golden Scatter Wheel!' },
];

interface MoneyComingLoadingScreensProps {
  stage: 'jili_splash' | 'loading';
  language: Language;
  balance: number;
  isFullscreen: boolean;
  topMenuOpen: boolean;
  muted: boolean;
  onTopMenuOpenChange: (open: boolean) => void;
  onToggleFullscreen: () => void;
  onStageDone: (next: 'loading' | 'play_overlay') => void;
  onBack: () => void;
  onOpenDeposit?: () => void;
  onOpenPromotions?: () => void;
  onSelectGame?: (game: GameItem) => void;
}

export const MoneyComingLoadingScreens: React.FC<MoneyComingLoadingScreensProps> = ({
  stage,
  language,
  balance,
  isFullscreen,
  topMenuOpen,
  muted,
  onTopMenuOpenChange,
  onToggleFullscreen,
  onStageDone,
  onBack,
  onOpenDeposit,
  onOpenPromotions,
  onSelectGame,
}) => {
  const [jiliBarPct, setJiliBarPct] = useState(10);
  const [loadPct, setLoadPct] = useState(1);
  const [slideIdx, setSlideIdx] = useState(0);
  const [dontShowNext, setDontShowNext] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(MONEY_COMING_SKIP_BOOT_KEY) === '1';
    } catch {
      return false;
    }
  });
  const swipeStartXRef = useRef<number | null>(null);

  // STAGE 1: Pure Black JILI Splash (Screenshot 150315)
  useEffect(() => {
    if (stage !== 'jili_splash') return;
    let startTs: number | null = null;
    const duration = 1350;
    let raf = 0;
    let nextTimer = 0;

    const tick = (now: number) => {
      if (startTs === null) startTs = now;
      const p = Math.min(1, Math.max(0, (now - startTs) / duration));
      const eased = 1 - Math.pow(1 - p, 2.0);
      setJiliBarPct(Math.round(10 + eased * 90));
      if (p < 1) {
        raf = window.requestAnimationFrame(tick);
      } else {
        nextTimer = window.setTimeout(() => {
          onStageDone('loading');
        }, 160);
      }
    };
    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      if (nextTimer) window.clearTimeout(nextTimer);
    };
  }, [stage, onStageDone]);

  // STAGE 2: Crimson Mosaic Money Coming 10000x / BET UP Loading Screen (Screenshot 150327)
  useEffect(() => {
    if (stage !== 'loading') return;
    let startTs: number | null = null;
    const duration = 2250;
    let raf = 0;
    let nextTimer = 0;

    const tick = (now: number) => {
      if (startTs === null) startTs = now;
      const p = Math.min(1, Math.max(0, (now - startTs) / duration));
      const eased =
        p < 0.3
          ? p * 0.72
          : p < 0.74
            ? 0.216 + ((p - 0.3) / 0.44) * 0.594
            : 0.81 + ((p - 0.74) / 0.26) * 0.19;
      setLoadPct(Math.min(100, Math.max(1, Math.round(eased * 100))));
      if (p < 1) {
        raf = window.requestAnimationFrame(tick);
      } else {
        nextTimer = window.setTimeout(() => {
          onStageDone('play_overlay');
        }, 200);
      }
    };
    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      if (nextTimer) window.clearTimeout(nextTimer);
    };
  }, [stage, onStageDone]);

  const toggleDontShow = () => {
    playArcadeSound('chip', muted);
    setDontShowNext((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(MONEY_COMING_SKIP_BOOT_KEY, next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const prevSlide = () => {
    playArcadeSound('chip', muted);
    setSlideIdx((s) => (s - 1 + MONEY_COMING_SLIDES.length) % MONEY_COMING_SLIDES.length);
  };

  const nextSlide = () => {
    playArcadeSound('chip', muted);
    setSlideIdx((s) => (s + 1) % MONEY_COMING_SLIDES.length);
  };

  // ================= STAGE 1: PURE BLACK JILI SPLASH (15:03:15) =================
  if (stage === 'jili_splash') {
    return (
      <div className="w-full h-[100dvh] sm:w-auto sm:aspect-[45/88] mx-auto relative overflow-hidden bg-black select-none flex flex-col items-center justify-center">
        <SuperAceTopPullDrawer
          language={language}
          balance={balance}
          currentGameId="money-coming"
          isFullscreen={isFullscreen}
          isOpen={topMenuOpen}
          onOpenChange={onTopMenuOpenChange}
          onToggleFullscreen={onToggleFullscreen}
          onBack={onBack}
          onHome={onBack}
          onOpenDeposit={onOpenDeposit}
          onOpenPromotions={onOpenPromotions}
          onSelectGame={onSelectGame}
        />

        <div className="w-full px-10 flex flex-col items-center justify-center gap-4">
          <svg
            viewBox="0 0 280 104"
            className="w-[58%] max-w-[235px] drop-shadow-[0_6px_22px_rgba(234,179,8,0.45)]"
            aria-label="JILI"
          >
            <defs>
              <linearGradient id="mcJiliGoldTop" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFFDE7" />
                <stop offset="28%" stopColor="#FEF08A" />
                <stop offset="55%" stopColor="#FACC15" />
                <stop offset="82%" stopColor="#D97706" />
                <stop offset="100%" stopColor="#92400E" />
              </linearGradient>
              <linearGradient id="mcJiliRim" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#B45309" />
                <stop offset="100%" stopColor="#451A03" />
              </linearGradient>
            </defs>
            <text
              x="140"
              y="81"
              textAnchor="middle"
              fill="#451A03"
              stroke="#7C2D12"
              strokeWidth="7"
              paintOrder="stroke"
              fontFamily="Georgia, Times New Roman, serif"
              fontWeight="900"
              fontSize="86"
              letterSpacing="3"
            >
              JILI
            </text>
            <text
              x="140"
              y="76"
              textAnchor="middle"
              fill="url(#mcJiliGoldTop)"
              stroke="url(#mcJiliRim)"
              strokeWidth="4.5"
              paintOrder="stroke"
              fontFamily="Georgia, Times New Roman, serif"
              fontWeight="900"
              fontSize="86"
              letterSpacing="3"
            >
              JILI
            </text>
          </svg>

          <div className="w-[56%] max-w-[220px] h-2.5 rounded-full bg-[#2A200A] overflow-hidden shadow-[0_0_12px_rgba(234,179,8,0.22)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#CA8A04] via-[#EAB308] to-[#FDE047] transition-[width] duration-75"
              style={{ width: `${jiliBarPct}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  // ================= STAGE 2: CRIMSON MOSAIC MONEY COMING LOADING SCREEN (15:03:27) =================
  return (
    <div
      className="w-full h-[100dvh] sm:w-auto sm:aspect-[45/88] mx-auto relative overflow-hidden select-none flex flex-col justify-between"
      style={{
        backgroundColor: '#3A0603',
        backgroundImage: `
          radial-gradient(circle at 50% 42%, rgba(234, 88, 12, 0.55) 0%, rgba(153, 27, 27, 0.5) 42%, rgba(28, 3, 2, 0.96) 100%),
          repeating-linear-gradient(90deg, rgba(251, 146, 60, 0.14) 0px, rgba(251, 146, 60, 0.14) 7px, rgba(0, 0, 0, 0.28) 7px, rgba(0, 0, 0, 0.28) 10px),
          repeating-linear-gradient(0deg, rgba(253, 186, 116, 0.12) 0px, rgba(253, 186, 116, 0.12) 7px, rgba(0, 0, 0, 0.3) 7px, rgba(0, 0, 0, 0.3) 10px)
        `,
      }}
    >
      {/* Subtle Shimmering Sequin Highlights */}
      <div
        className="absolute inset-0 pointer-events-none opacity-45"
        style={{
          backgroundImage:
            'radial-gradient(circle at 22% 28%, rgba(253,224,71,0.3) 0%, transparent 18%), radial-gradient(circle at 78% 36%, rgba(251,146,60,0.28) 0%, transparent 22%), radial-gradient(circle at 50% 48%, rgba(254,240,138,0.2) 0%, transparent 38%)',
        }}
        aria-hidden="true"
      />

      <SuperAceTopPullDrawer
        language={language}
        balance={balance}
        currentGameId="money-coming"
        isFullscreen={isFullscreen}
        isOpen={topMenuOpen}
        onOpenChange={onTopMenuOpenChange}
        onToggleFullscreen={onToggleFullscreen}
        onBack={onBack}
        onHome={onBack}
        onOpenDeposit={onOpenDeposit}
        onOpenPromotions={onOpenPromotions}
        onSelectGame={onSelectGame}
      />

      {/* TOP: Money Coming Logo + Volatility 2/5 Red Chilis */}
      <div className="relative z-10 pt-[9%] flex flex-col items-center">
        <MoneyComingLogoSvg className="w-[58%] max-w-[245px]" />

        <div className="mt-3 flex items-center gap-1.5">
          <span
            className="text-xs sm:text-sm font-bold text-slate-100 tracking-wide"
            style={{ textShadow: '0 1px 4px rgba(0,0,0,0.85)' }}
          >
            Volatility:
          </span>
          <div className="flex items-center gap-0.5">
            {[0, 1, 2, 3, 4].map((idx) => (
              <ChiliPepperSvg key={idx} active={idx < 2} />
            ))}
          </div>
        </div>
      </div>

      {/* CENTER: Interactive 6-Slide Showcase (Default Slide 1 = Exact BET UP + 10000x + Multiplier/Scatter Emblems) */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-2">
        <div
          onPointerDown={(e) => {
            swipeStartXRef.current = e.clientX;
          }}
          onPointerUp={(e) => {
            if (swipeStartXRef.current === null) return;
            const dx = e.clientX - swipeStartXRef.current;
            swipeStartXRef.current = null;
            if (dx > 36) prevSlide();
            else if (dx < -36) nextSlide();
          }}
          className="w-full relative flex items-center justify-center touch-pan-y"
        >
          {/* Left Gold Chevron */}
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous Feature"
            className="absolute left-0.5 z-20 w-9 h-14 flex items-center justify-center text-[#FACC15] hover:text-white active:scale-90 transition-transform drop-shadow-[0_2px_6px_rgba(0,0,0,0.7)] cursor-pointer"
          >
            <ChevronLeft className="w-8 h-8 stroke-[2.8]" />
          </button>

          {/* Feature Visual Stage */}
          <div className="w-[82%] max-w-[330px] aspect-[16/11] relative flex items-center justify-center">
            {slideIdx === 0 && (
              <div className="relative w-full h-full flex items-center justify-center">
                {/* Radiant cyan-white cosmic burst behind emblems */}
                <div
                  className="absolute inset-x-8 inset-y-4 rounded-full bg-gradient-to-tr from-sky-400/35 via-yellow-200/30 to-rose-400/30 blur-xl pointer-events-none"
                  aria-hidden="true"
                />

                {/* Giant Radiant 10000x Top-Right Display */}
                <svg
                  viewBox="0 0 260 66"
                  className="absolute -top-2 right-0 w-[68%] z-30 drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)]"
                  aria-label="10000x"
                >
                  <defs>
                    <linearGradient id="mc10kxGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#FFFDE7" />
                      <stop offset="45%" stopColor="#FACC15" />
                      <stop offset="100%" stopColor="#EA580C" />
                    </linearGradient>
                  </defs>
                  <text
                    x="130"
                    y="52"
                    textAnchor="middle"
                    fill="url(#mc10kxGrad)"
                    stroke="#7F1D1D"
                    strokeWidth="9"
                    strokeLinejoin="round"
                    paintOrder="stroke"
                    fontFamily="Outfit, Impact, sans-serif"
                    fontWeight="900"
                    fontStyle="italic"
                    fontSize="54"
                  >
                    10000x
                  </text>
                </svg>

                {/* Left Glowing Yellow BET UP Upward Arrow Emblem */}
                <div className="absolute left-0 bottom-2 w-[45%] h-[82%] z-20 flex items-center justify-center drop-shadow-[0_6px_22px_rgba(250,204,21,0.75)]">
                  <svg viewBox="0 0 140 155" className="w-full h-full overflow-visible">
                    <defs>
                      <linearGradient id="betUpArrowFill" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#FFFDE7" />
                        <stop offset="35%" stopColor="#FEF08A" />
                        <stop offset="75%" stopColor="#FACC15" />
                        <stop offset="100%" stopColor="#EA580C" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M70 6 L132 74 L104 74 L104 148 L36 148 L36 74 L8 74 Z"
                      fill="url(#betUpArrowFill)"
                      stroke="#FEF9C3"
                      strokeWidth="5"
                      strokeLinejoin="round"
                    />
                    <text
                      x="70"
                      y="92"
                      textAnchor="middle"
                      fill="#DC2626"
                      stroke="#FEF9C3"
                      strokeWidth="4.5"
                      paintOrder="stroke"
                      fontFamily="Outfit, Impact, sans-serif"
                      fontWeight="900"
                      fontSize="36"
                    >
                      BET
                    </text>
                    <text
                      x="70"
                      y="132"
                      textAnchor="middle"
                      fill="#DC2626"
                      stroke="#FEF9C3"
                      strokeWidth="4.5"
                      paintOrder="stroke"
                      fontFamily="Outfit, Impact, sans-serif"
                      fontWeight="900"
                      fontSize="40"
                    >
                      UP
                    </text>
                  </svg>
                </div>

                {/* Right Clustered Circular Emblem Showcase */}
                <div className="absolute right-0 bottom-0 w-[62%] h-[78%] z-20">
                  {/* 10x WIN (Magenta/Gold) */}
                  <div className="absolute left-[10%] top-[8%] w-[42%] aspect-square rounded-full bg-gradient-to-b from-[#F472B6] via-[#C026D3] to-[#701A75] border-[3px] border-[#FDE047] shadow-[0_0_16px_rgba(232,121,249,0.75)] flex flex-col items-center justify-center leading-none">
                    <span className="font-display font-black text-xl sm:text-2xl text-[#FEF08A] drop-shadow-[0_2px_2px_rgba(0,0,0,0.85)]">
                      10x
                    </span>
                    <span className="font-display font-extrabold text-[9px] text-white tracking-wider -mt-0.5">
                      WIN
                    </span>
                  </div>

                  {/* Red/Gold Luxury SCATTER Wheel (Top Right) */}
                  <div className="absolute right-[2%] top-[2%] w-[46%] aspect-square rounded-full bg-gradient-to-b from-[#EF4444] via-[#B91C1C] to-[#7F1D1D] border-[3px] border-[#FDE047] shadow-[0_0_18px_rgba(245,158,11,0.8)] flex flex-col items-center justify-center overflow-hidden">
                    <div className="w-[82%] h-[82%] rounded-full border-2 border-amber-300/70 bg-[conic-gradient(#DC2626_0_45deg,#FACC15_45deg_90deg,#B91C1C_90deg_135deg,#FDE047_135deg_180deg,#DC2626_180deg_225deg,#FACC15_225deg_270deg,#991B1B_270deg_315deg,#FDE047_315deg_360deg)] flex items-center justify-center">
                      <span className="px-1.5 py-0.5 rounded bg-[#7F1D1D]/90 border border-[#FEF08A] font-display font-black text-[10px] sm:text-[11px] text-[#FEF08A] tracking-tight shadow">
                        SCATTER
                      </span>
                    </div>
                  </div>

                  {/* 5x WIN (Purple/Gold) */}
                  <div className="absolute left-[6%] top-[46%] w-[36%] aspect-square rounded-full bg-gradient-to-b from-[#A855F7] via-[#7E22CE] to-[#3B0764] border-[2.5px] border-[#FDE047] shadow-[0_0_14px_rgba(168,85,247,0.7)] flex flex-col items-center justify-center leading-none">
                    <span className="font-display font-black text-base sm:text-lg text-[#FEF08A] drop-shadow">
                      5x
                    </span>
                    <span className="font-display font-extrabold text-[8px] text-white">WIN</span>
                  </div>

                  {/* Green SCATTER Wheel (Middle Right) */}
                  <div className="absolute right-[10%] top-[44%] w-[40%] aspect-square rounded-full bg-gradient-to-b from-[#22C55E] via-[#15803D] to-[#052E16] border-[2.5px] border-[#FDE047] shadow-[0_0_14px_rgba(34,197,94,0.75)] flex items-center justify-center overflow-hidden">
                    <div className="w-[82%] h-[82%] rounded-full border border-yellow-200/75 bg-[conic-gradient(#16A34A_0_60deg,#FACC15_60deg_120deg,#15803D_120deg_180deg,#FDE047_180deg_240deg,#16A34A_240deg_300deg,#FACC15_300deg_360deg)] flex items-center justify-center">
                      <span className="px-1 py-0.5 rounded bg-[#052E16]/90 border border-[#FEF08A] font-display font-black text-[8.5px] text-[#FEF08A]">
                        SCATTER
                      </span>
                    </div>
                  </div>

                  {/* 2x WIN (Green/Gold Bottom Left) */}
                  <div className="absolute left-[-4%] bottom-[0%] w-[30%] aspect-square rounded-full bg-gradient-to-b from-[#4ADE80] via-[#16A34A] to-[#064E3B] border-2 border-[#FDE047] shadow-md flex flex-col items-center justify-center leading-none">
                    <span className="font-display font-black text-sm text-[#FEF08A]">2x</span>
                    <span className="font-display font-bold text-[7px] text-white">WIN</span>
                  </div>

                  {/* ALL RESPIN (Royal Blue/Gold Bottom Center) */}
                  <div className="absolute left-[26%] bottom-[0%] w-[32%] aspect-square rounded-full bg-gradient-to-b from-[#38BDF8] via-[#1D4ED8] to-[#1E3A8A] border-2 border-[#FDE047] shadow-md flex flex-col items-center justify-center leading-none text-center">
                    <span className="font-display font-black text-[8px] text-[#FEF08A]">ALL</span>
                    <span className="font-display font-extrabold text-[8px] text-white">RESPIN</span>
                  </div>
                </div>
              </div>
            )}

            {slideIdx === 1 && (
              <div className="w-full h-full rounded-xl bg-[#1F0704]/90 border-2 border-amber-400/75 p-3 flex items-center justify-center gap-3 shadow-2xl">
                <div className="w-24 h-24 rounded-full border-4 border-[#FACC15] bg-[conic-gradient(#16A34A_0_45deg,#FDE047_45deg_90deg,#DC2626_90deg_135deg,#FDE047_135deg_180deg,#16A34A_180deg_225deg,#FDE047_225deg_270deg,#15803D_270deg_315deg,#FDE047_315deg_360deg)] flex items-center justify-center shadow-[0_0_24px_rgba(250,204,21,0.65)] shrink-0">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-b from-[#FEF08A] to-[#B45309] border border-white flex items-center justify-center font-display font-black text-lg text-[#451A03]">
                    $
                  </div>
                </div>
                <div className="text-left">
                  <div className="font-display font-black text-xl text-[#FDE047] leading-tight">
                    LUCKY WHEEL
                  </div>
                  <div className="text-xs text-amber-100 mt-1">
                    Win up to <strong className="text-white">2,000×</strong> instant prize!
                  </div>
                </div>
              </div>
            )}

            {slideIdx === 2 && (
              <div className="w-full h-full rounded-xl bg-[#1F0704]/90 border-2 border-amber-400/75 p-3 flex flex-col items-center justify-center gap-2.5 shadow-2xl">
                <span className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                  SPECIAL 4TH REEL
                </span>
                <div className="flex items-center gap-2.5">
                  <span className="w-14 h-14 rounded-full bg-emerald-600 border-2 border-[#FDE047] flex items-center justify-center font-display font-black text-xl text-[#FEF08A] shadow-lg">
                    2x
                  </span>
                  <span className="w-16 h-16 rounded-full bg-purple-700 border-2 border-[#FDE047] flex items-center justify-center font-display font-black text-2xl text-[#FEF08A] shadow-lg">
                    5x
                  </span>
                  <span className="w-16 h-16 rounded-full bg-fuchsia-600 border-2 border-[#FDE047] flex items-center justify-center font-display font-black text-2xl text-[#FEF08A] shadow-lg">
                    10x
                  </span>
                </div>
              </div>
            )}

            {slideIdx === 3 && (
              <div className="w-full h-full rounded-xl bg-[#1F0704]/90 border-2 border-sky-400/75 p-3 flex flex-col items-center justify-center gap-2 shadow-2xl">
                <div className="px-5 py-2 rounded-full bg-gradient-to-b from-sky-400 via-blue-600 to-blue-900 border-2 border-[#FDE047] shadow-[0_0_20px_rgba(56,189,248,0.65)]">
                  <span className="font-display font-black text-xl text-[#FEF08A]">ALL RESPIN</span>
                </div>
                <span className="text-xs font-semibold text-sky-100 text-center">
                  Re-spins all 3 number reels for FREE!
                </span>
              </div>
            )}

            {slideIdx === 4 && (
              <div className="w-full h-full rounded-xl bg-[#1F0704]/90 border-2 border-emerald-400/75 p-3 flex flex-col items-center justify-center gap-2 shadow-2xl">
                <div className="flex items-center gap-2">
                  {['10', '0', '0'].map((d, i) => (
                    <div
                      key={i}
                      className="w-14 h-16 rounded-lg bg-gradient-to-b from-[#064E3B] via-[#10B981] to-[#064E3B] border-2 border-[#FDE047] flex items-center justify-center font-display font-black text-3xl text-[#FEF08A] shadow-inner"
                    >
                      {d}
                    </div>
                  ))}
                </div>
                <span className="text-xs font-bold text-emerald-200">
                  Direct Number Readout = Instant Payout!
                </span>
              </div>
            )}

            {slideIdx === 5 && (
              <div className="w-full h-full rounded-xl bg-[#1F0704]/90 border-2 border-amber-400/75 p-3 flex flex-col items-center justify-center gap-2 shadow-2xl">
                <div className="px-3.5 py-1.5 rounded-lg bg-[#78350F] border border-amber-300 text-xs font-bold text-amber-100">
                  Bet 1 unlock: <span className="text-emerald-300">2x</span> ·{' '}
                  <span className="text-purple-300">5x</span> ·{' '}
                  <span className="text-sky-300">RESPIN</span>
                </div>
                <div className="px-3.5 py-1.5 rounded-lg bg-[#7F1D1D] border border-[#FACC15] text-xs font-bold text-[#FEF08A]">
                  Bet 5+ unlock: <span className="text-emerald-300">SCATTER WHEEL</span> &{' '}
                  <span className="text-fuchsia-300">10x WIN</span>
                </div>
              </div>
            )}
          </div>

          {/* Right Gold Chevron */}
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next Feature"
            className="absolute right-0.5 z-20 w-9 h-14 flex items-center justify-center text-[#FACC15] hover:text-white active:scale-90 transition-transform drop-shadow-[0_2px_6px_rgba(0,0,0,0.7)] cursor-pointer"
          >
            <ChevronRight className="w-8 h-8 stroke-[2.8]" />
          </button>
        </div>

        {/* White Feature Caption */}
        <p
          className="mt-3 px-6 text-center text-[13px] sm:text-sm font-semibold text-white/95 leading-snug min-h-[2.2rem] flex items-center justify-center"
          style={{ textShadow: '0 1px 4px rgba(0,0,0,0.85)' }}
        >
          {MONEY_COMING_SLIDES[slideIdx].caption}
        </p>

        {/* 6 Interactive Pagination Dots */}
        <div className="mt-1.5 flex items-center justify-center gap-2">
          {MONEY_COMING_SLIDES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                playArcadeSound('chip', muted);
                setSlideIdx(idx);
              }}
              aria-label={`Slide ${idx + 1}`}
              className={`w-2 h-2 rounded-full transition-all cursor-pointer ${
                idx === slideIdx
                  ? 'bg-[#FACC15] scale-125 shadow-[0_0_6px_#FEF08A]'
                  : 'bg-[#A15B3E]/80 hover:bg-amber-200/80'
              }`}
            />
          ))}
        </div>
      </div>

      {/* BOTTOM: Cyan Progress Bar + Loading % + Don't show next time + JILI/MGA/ga/Gaming Labs */}
      <div className="relative z-10 pb-5 px-4 flex flex-col items-center">
        <div className="w-full flex flex-col items-center gap-2">
          <div className="w-[54%] max-w-[225px] h-2.5 rounded-full bg-[#240B09]/85 border border-white/25 p-[2px] shadow-inner overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0284C7] via-[#38BDF8] to-[#BAE6FD] shadow-[0_0_10px_rgba(56,189,248,0.95)] transition-[width] duration-75"
              style={{ width: `${Math.max(8, loadPct)}%` }}
            />
          </div>
          <span
            className="text-sm font-semibold text-white tabular-nums tracking-wide"
            style={{ textShadow: '0 1px 4px rgba(0,0,0,0.85)' }}
          >
            Loading... {loadPct}%
          </span>
        </div>

        {/* Interactive "Don't show next time" Checkbox */}
        <button
          type="button"
          onClick={toggleDontShow}
          className="mt-3 flex items-center gap-2 text-white text-sm font-bold cursor-pointer group"
          style={{ textShadow: '0 1px 4px rgba(0,0,0,0.85)' }}
        >
          <span
            className={`w-5 h-5 rounded-[3px] border flex items-center justify-center transition-colors ${
              dontShowNext
                ? 'bg-emerald-500 border-lime-200 text-white shadow'
                : 'bg-black/35 border-white/40 group-hover:border-white/85'
            }`}
          >
            {dontShowNext && <Check className="w-3.5 h-3.5 stroke-[3]" />}
          </span>
          <span>Don&apos;t show next time</span>
        </button>

        {/* JILI / MGA / ga / Gaming Labs Certified RNG Footer */}
        <div className="mt-4 flex items-center justify-center gap-3.5 text-white/95">
          <span
            className="font-serif font-black text-xl tracking-wide bg-gradient-to-b from-[#FEF08A] via-[#FACC15] to-[#B45309] bg-clip-text text-transparent"
            style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.85))' }}
          >
            JILI
          </span>
          <span className="flex items-center gap-1 font-display font-extrabold text-sm tracking-wide">
            <span className="inline-block w-3.5 h-3.5 bg-white [clip-path:polygon(0_0,100%_50%,0_100%)]" />
            MGA
          </span>
          <span className="font-serif italic font-black text-lg leading-none tracking-tighter">
            ga
          </span>
          <div className="flex items-center gap-1 leading-none">
            <span className="w-4 h-4 rounded-[2px] bg-white text-[#2B0505] flex items-center justify-center font-black text-[11px]">
              ✓
            </span>
            <div className="flex flex-col text-[7px] font-bold leading-[1.05] text-left">
              <span>Gaming</span>
              <span>Labs</span>
              <span>Certified</span>
              <span className="text-[6px] opacity-90">RNG</span>
            </div>
          </div>
        </div>

        <p className="mt-2 text-[9px] sm:text-[10px] font-medium text-white/80 tracking-wider">
          JILI.COM 2026 © JILI® ALL RIGHTS RESERVED
        </p>
      </div>
    </div>
  );
};

/** STAGE 3 OVERLAY: Dimmed Money Coming PLAY Gate (matches Screenshot 150338) */
export const MoneyComingPlayOverlay: React.FC<{
  onPlay: () => void;
}> = ({ onPlay }) => (
  <div className="absolute inset-0 z-30 bg-black/58 backdrop-blur-[1px] flex flex-col items-center justify-center px-6">
    <div className="flex flex-col items-center -mt-4 animate-jaya-win-pop">
      <MoneyComingLogoSvg className="w-[235px] sm:w-[255px]" />
      <button
        type="button"
        onClick={onPlay}
        className="mt-2.5 w-[178px] sm:w-[192px] py-2.5 rounded-[7px] bg-gradient-to-b from-[#FEF08A] via-[#F59E0B] to-[#C25E00] border-2 border-[#FEF9C3]/95 shadow-[0_6px_26px_rgba(245,158,11,0.72),inset_0_2px_2px_rgba(255,255,255,0.65)] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
      >
        <span
          className="font-display font-black text-[22px] tracking-[0.14em] text-white"
          style={{ textShadow: '0 2px 4px rgba(120,53,15,0.7)' }}
        >
          PLAY
        </span>
      </button>
    </div>
  </div>
);

/** Reusable 6-Star Golden Prize Card Ticket SVG matching Screenshot 150352 */
const TournamentRewardCardSvg: React.FC = () => (
  <div className="w-11 h-14 sm:w-12 sm:h-[60px] rounded-[4px] bg-gradient-to-b from-[#FEF9C3] via-[#FACC15] to-[#EA580C] border border-[#FEF08A] shadow-[0_3px_10px_rgba(245,158,11,0.45)] p-1 flex flex-col justify-between items-center relative overflow-hidden">
    <div className="grid grid-cols-2 gap-x-0.5 gap-y-0.5 w-full place-items-center mt-0.5">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <svg key={i} viewBox="0 0 20 20" className="w-3.5 h-3.5 drop-shadow-[0_1px_1px_rgba(146,64,14,0.85)]">
          <path
            d="M10 1.5 L12.6 6.8 L18.5 7.6 L14.2 11.7 L15.2 17.5 L10 14.8 L4.8 17.5 L5.8 11.7 L1.5 7.6 L7.4 6.8 Z"
            fill="#FFFBEB"
            stroke="#D97706"
            strokeWidth="1.2"
          />
        </svg>
      ))}
    </div>
    <div className="w-full h-1.5 rounded-sm bg-[#DC2626]/85" />
  </div>
);

/** 3D Golden Trophy with Red Star SVG matching Screenshot 150352 */
const GoldenTrophySvg: React.FC = () => (
  <svg viewBox="0 0 88 86" className="w-16 h-16 sm:w-[70px] sm:h-[70px] drop-shadow-[0_4px_10px_rgba(0,0,0,0.8)] shrink-0">
    <defs>
      <linearGradient id="mcTrophyGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFDE7" />
        <stop offset="40%" stopColor="#FACC15" />
        <stop offset="80%" stopColor="#D97706" />
        <stop offset="100%" stopColor="#78350F" />
      </linearGradient>
    </defs>
    {/* Handles */}
    <path
      d="M24 22 C10 22, 10 42, 26 42"
      fill="none"
      stroke="url(#mcTrophyGold)"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path
      d="M64 22 C78 22, 78 42, 62 42"
      fill="none"
      stroke="url(#mcTrophyGold)"
      strokeWidth="6"
      strokeLinecap="round"
    />
    {/* Cup Body */}
    <path
      d="M22 14 H66 V32 C66 47, 56 56, 44 56 C32 56, 22 47, 22 32 Z"
      fill="url(#mcTrophyGold)"
      stroke="#FEF08A"
      strokeWidth="1.8"
    />
    {/* Rim */}
    <ellipse cx="44" cy="15" rx="22" ry="4.5" fill="#FEF9C3" stroke="#D97706" strokeWidth="1.4" />
    {/* Red Star */}
    <path
      d="M44 24 L46.6 30 L53 30.6 L48 34.8 L49.6 41 L44 37.6 L38.4 41 L40 34.8 L35 30.6 L41.4 30 Z"
      fill="#EF4444"
      stroke="#FEF08A"
      strokeWidth="0.9"
    />
    {/* Stem & Pedestal */}
    <rect x="39" y="55" width="10" height="12" fill="url(#mcTrophyGold)" />
    <path d="M26 67 H62 L66 76 H22 Z" fill="url(#mcTrophyGold)" stroke="#92400E" strokeWidth="1.2" />
    <rect x="19" y="75" width="50" height="6" rx="2" fill="#92400E" stroke="#F59E0B" strokeWidth="1" />
  </svg>
);

/** STAGE 4 OVERLAY: Authentic JILI Event SLOT_Tournament Modal (matches Screenshot 150352) */
export const MoneyComingEventModal: React.FC<{
  language: Language;
  muted: boolean;
  onAccept: () => void;
  onClose: () => void;
}> = ({ language, muted, onAccept, onClose }) => {
  const [showInfo, setShowInfo] = useState(false);

  return (
    <div className="absolute inset-0 z-40 bg-black/72 flex items-center justify-center px-3 py-6">
      <div className="relative w-full max-w-[368px] h-[74%] max-h-[580px] rounded-[6px] bg-gradient-to-b from-[#1B170E] via-[#151109] to-[#110E07] border border-[#745F33]/85 shadow-[0_14px_45px_rgba(0,0,0,0.92)] flex flex-col justify-between overflow-hidden animate-jaya-win-pop">
        {/* Top Header */}
        <div className="relative px-4 py-3 border-b border-[#5F4E29]/60 flex items-center justify-center shrink-0">
          <h2 className="font-display font-bold text-xl tracking-wide text-[#E7C278]">Event</h2>
          <button
            type="button"
            onClick={() => {
              playArcadeSound('chip', muted);
              onClose();
            }}
            aria-label="Close Event"
            className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-[#D8B874] hover:text-white active:scale-90 transition-all cursor-pointer"
          >
            <X className="w-6 h-6 stroke-[2.8]" />
          </button>
        </div>

        {/* Center Inner Tournament Card */}
        <div className="flex-1 flex flex-col items-center justify-center px-2.5">
          <div className="relative w-full rounded-[4px] bg-[#0F0C06]/90 border border-[#67542B]/80 px-3 pt-4 pb-4 shadow-inner">
            {/* Top-Right (i) Info Button */}
            <button
              type="button"
              onClick={() => {
                playArcadeSound('chip', muted);
                setShowInfo((s) => !s);
              }}
              aria-label="Tournament Info"
              className="absolute top-2 right-2 w-6 h-6 rounded-full bg-gradient-to-b from-slate-200 to-slate-500 border border-slate-700 text-[#111] flex items-center justify-center shadow hover:brightness-110 active:scale-95 cursor-pointer"
            >
              <Info className="w-3.5 h-3.5 stroke-[2.6]" />
            </button>

            {/* SLOT_Tournament Golden Ribbon */}
            <div className="mx-auto max-w-[230px] py-0.5 px-3 bg-gradient-to-r from-transparent via-[#5E4A24]/90 to-transparent text-center">
              <span className="font-display font-bold text-sm tracking-wide text-[#F3D28B]">
                SLOT_Tournament
              </span>
            </div>

            {showInfo ? (
              <div className="mt-4 mb-2 rounded bg-black/55 border border-amber-500/35 p-3 text-center text-xs text-amber-100/95 space-y-1.5">
                <p className="font-bold text-[#FACC15]">
                  {language === 'bn' ? 'টুর্নামেন্ট নিয়মাবলী' : 'Tournament Rules'}
                </p>
                <p className="leading-relaxed text-slate-200">
                  {language === 'bn'
                    ? 'সর্বনিম্ন ১ BDT বেটে স্পিন করে লিডারবোর্ডে অংশ নিন। ১ম (x12), ২য় (x9) এবং ৩য় (x7) স্থান অধিকারীরা বোনাস কার্ড পাবেন।'
                    : 'Spin with a minimum bet of 1 to rank on the live leaderboard. Top 3 winners claim x12, x9, and x7 bonus prize cards!'}
                </p>
                <button
                  type="button"
                  onClick={() => setShowInfo(false)}
                  className="mt-1 px-3 py-1 rounded bg-amber-500/25 border border-amber-400/50 text-[11px] font-bold text-amber-200"
                >
                  {language === 'bn' ? 'ফিরে যান' : 'Back'}
                </button>
              </div>
            ) : (
              <>
                {/* Trophy + 1st / 2nd / 3rd Prize Cards Row */}
                <div className="mt-4 flex items-center justify-between gap-2 px-1">
                  <GoldenTrophySvg />

                  <div className="flex items-center gap-3 sm:gap-4 flex-1 justify-end pr-1">
                    {[
                      { rank: '1st', reward: 'x12' },
                      { rank: '2nd', reward: 'x9' },
                      { rank: '3rd', reward: 'x7' },
                    ].map((item) => (
                      <div key={item.rank} className="flex flex-col items-center gap-1">
                        <span className="text-[11px] font-bold text-white leading-none">
                          {item.rank}
                        </span>
                        <TournamentRewardCardSvg />
                        <span className="text-[11px] font-bold text-white leading-none tabular-nums">
                          {item.reward}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* min bet: 1 */}
                <div className="mt-4 text-center text-sm font-bold text-white tracking-wide">
                  min bet: <span className="ml-1.5 tabular-nums">1</span>
                </div>

                {/* Green Clock + Event Time */}
                <div className="mt-1.5 flex items-center justify-center gap-1.5 text-[11px] sm:text-xs font-medium text-[#4ADE80]">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span className="tabular-nums">Event Time: 12/12 11:00 - 12/13 11:00</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Bottom Glossy Green Accept Button */}
        <div className="px-4 pb-5 pt-2 flex justify-center shrink-0">
          <button
            type="button"
            onClick={() => {
              playArcadeSound('win', muted);
              onAccept();
            }}
            className="w-[146px] py-2 rounded-[4px] bg-gradient-to-b from-[#4EE64E] via-[#1CA51C] to-[#0E6A0E] border border-[#BBF7D0]/85 shadow-[0_4px_18px_rgba(34,197,94,0.45),inset_0_2px_0_rgba(255,255,255,0.45)] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          >
            <span
              className="font-display font-bold text-base tracking-wide text-white"
              style={{ textShadow: '0 1px 2px rgba(0,0,0,0.6)' }}
            >
              Accept
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
