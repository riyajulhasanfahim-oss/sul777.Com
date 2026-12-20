import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';
import { playSuperAceSfx, preloadSuperAceAudio } from '../../utils/superAceAudio';
import { SuperAceTopPullDrawer } from './SuperAceTopPullDrawer';

const SUPER_ACE_SPRITE = '/assets/aistudio/Screenshot_20261212-095022_0c43604e.png';

export const SUPER_ACE_SKIP_BOOT_KEY = 'joya9_super_ace_skip_boot_v2';

type BootStage = 'jili_splash' | 'loading' | 'ready';

interface SuperAceBootSequenceProps {
  language: Language;
  balance: number;
  isFullscreen: boolean;
  topMenuOpen: boolean;
  onTopMenuOpenChange: (open: boolean) => void;
  onToggleFullscreen: () => void;
  onContinue: () => void;
  onBack: () => void;
  onOpenDeposit?: () => void;
  onOpenPromotions?: () => void;
  onSelectGame?: (game: GameItem) => void;
}

const MINI_CARD_POS: Record<
  'ace' | 'king' | 'king_golden' | 'queen' | 'jack' | 'spade',
  { x: number; y: number }
> = {
  ace: { x: 14, y: 677 },
  king_golden: { x: 155, y: 504 },
  king: { x: 155, y: 677 },
  queen: { x: 296, y: 677 },
  jack: { x: 436, y: 677 },
  spade: { x: 577, y: 677 },
};

function getMiniCardBg(
  key: 'ace' | 'king' | 'king_golden' | 'queen' | 'jack' | 'spade'
): React.CSSProperties {
  const { x, y } = MINI_CARD_POS[key];
  return {
    backgroundImage: `url("${SUPER_ACE_SPRITE}")`,
    backgroundSize: `${(720 / 128) * 100}% ${(1600 / 147) * 100}%`,
    backgroundPosition: `${(x / (720 - 128)) * 100}% ${(y / (1600 - 147)) * 100}%`,
    backgroundRepeat: 'no-repeat',
  };
}

const WildCrownCard: React.FC<{ large?: boolean; className?: string }> = ({
  large = false,
  className = 'w-full h-full',
}) => (
  <div
    className={`${className} relative rounded-[4px] border-2 border-[#FEF08A] bg-gradient-to-b from-[#FEF9C3] via-[#FACC15] to-[#D97706] shadow-[0_0_20px_rgba(254,240,138,0.95)] flex flex-col items-center justify-between overflow-hidden ${
      large ? 'p-1.5 border-[3px] shadow-[0_8px_28px_rgba(0,0,0,0.65),0_0_24px_rgba(254,240,138,0.95)]' : 'p-0.5'
    }`}
  >
    {/* Corner red gems */}
    <span className="absolute top-0.5 left-0.5 w-1.5 h-1.5 rounded-full bg-red-600/90" />
    <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-red-600/90" />

    <svg viewBox="0 0 64 50" className="w-[88%] h-[68%] drop-shadow-[0_2px_2px_rgba(120,53,15,0.6)]">
      <defs>
        <linearGradient id="saBootCrownGold" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="48%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>
      <path
        d="M8 42 L4 12 L20 25 L32 6 L44 25 L60 12 L56 42 Z"
        fill="#DC2626"
        stroke="url(#saBootCrownGold)"
        strokeWidth="3.6"
        strokeLinejoin="round"
      />
      <path d="M14 42 L22 19 L32 33 L42 19 L50 42 Z" fill="url(#saBootCrownGold)" />
      <circle cx="4" cy="10" r="3.8" fill="#FEF08A" />
      <circle cx="32" cy="5" r="4.3" fill="#FEF08A" />
      <circle cx="60" cy="10" r="3.8" fill="#FEF08A" />
    </svg>
    <span
      className={`font-display font-black leading-none tracking-tight text-[#FFFBEB] ${
        large ? 'text-[17px] sm:text-[19px]' : 'text-[9px] sm:text-[10px]'
      }`}
      style={{
        textShadow:
          '0 1.5px 0 #991B1B, 1.5px 0 0 #991B1B, -1.5px 0 0 #991B1B, 0 -1.5px 0 #991B1B',
      }}
    >
      WILD
    </span>
  </div>
);

const ChiliIcon: React.FC<{ active: boolean }> = ({ active }) => (
  <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] sm:w-5 sm:h-5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
    <path
      d="M17.5 4.2c.6-.7 1.7-.9 2.3-.2-.7.8-1 1.5-1.1 2.2.8.9 1.2 2.4.6 4.4-1.1 3.7-4.9 7.8-10.7 8.8-2 .3-3.6-.1-4.3-.7 1.4-.5 2.7-1.4 3.9-2.8 1.9-2.1 2.9-5 4.2-7.5 1-1.9 2.4-3.3 4.2-3.3.3-.4.6-.7.9-.9z"
      fill={active ? '#DC2626' : '#A9B96A'}
      stroke={active ? '#7F1D1D' : '#7E8F4B'}
      strokeWidth="1.2"
    />
    <path
      d="M16.5 6.8c-.9.3-1.7 1.1-2.4 2.4"
      stroke={active ? '#FCA5A5' : '#DBE7A4'}
      strokeWidth="1.35"
      strokeLinecap="round"
      fill="none"
    />
  </svg>
);

const Coin3D: React.FC<{ className?: string; blurred?: boolean }> = ({
  className = '',
  blurred = false,
}) => (
  <div
    className={`pointer-events-none select-none rounded-full bg-gradient-to-br from-[#FFFBEB] via-[#FACC15] to-[#92400E] border-[4px] border-[#FEF08A] shadow-[0_12px_28px_rgba(69,26,3,0.5),inset_0_-4px_8px_rgba(146,64,14,0.65)] flex items-center justify-center ${
      blurred ? 'blur-[0.7px]' : ''
    } ${className}`}
    aria-hidden="true"
  >
    <div className="w-[74%] h-[74%] rounded-full border-2 border-[#B45309]/80 bg-gradient-to-tr from-[#CA8A04] via-[#FACC15] to-[#FEF9C3] flex items-center justify-center shadow-inner">
      <span
        className="font-display font-black text-[#FFFBEB] text-4xl sm:text-5xl leading-none"
        style={{ textShadow: '0 2px 3px rgba(146,64,14,0.85)' }}
      >
        $
      </span>
    </div>
  </div>
);

interface CarouselSlide {
  caption: string;
}

const FEATURE_SLIDES: CarouselSlide[] = [
  {
    caption: 'After the Golden poker wins,\nit will turn into wild in the same place.',
  },
  {
    caption: 'Consecutive wins climb the multiplier bar\nfrom ×1 up to ×5 — and ×10 in Free Game!',
  },
  {
    caption: 'Collect 3 or more Golden $ SCATTER coins\nto trigger 10 Free Spins with double multipliers!',
  },
  {
    caption: 'Big Joker WILD expands and clones itself\nonto 1 to 4 random positions across the reels!',
  },
  {
    caption: '1024 Ways to Win! Match cards across\nconsecutive reels from left to right.',
  },
  {
    caption: 'Tap BUY BONUS anytime to jump directly\ninto Free Game with boosted rewards!',
  },
];

export const SuperAceBootSequence: React.FC<SuperAceBootSequenceProps> = ({
  language,
  balance,
  isFullscreen,
  topMenuOpen,
  onTopMenuOpenChange,
  onToggleFullscreen,
  onContinue,
  onBack,
  onOpenDeposit,
  onOpenPromotions,
  onSelectGame,
}) => {
  const [stage, setStage] = useState<BootStage>('jili_splash');
  const [jiliBarPct, setJiliBarPct] = useState(8);
  const [loadPct, setLoadPct] = useState(0);
  const [slideIdx, setSlideIdx] = useState(0);
  const [dontShowNext, setDontShowNext] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(SUPER_ACE_SKIP_BOOT_KEY) === '1';
    } catch {
      return false;
    }
  });

  const swipeStartXRef = useRef<number | null>(null);

  // Preload Super Ace WAV music & SFX buffers during boot so entering game has zero latency
  useEffect(() => {
    preloadSuperAceAudio();
  }, []);

  // STAGE 1: Pure Black JILI Splash with animated gold pill bar (exact match to Screenshot 111648)
  useEffect(() => {
    if (stage !== 'jili_splash') return;
    const start = performance.now();
    const duration = 1450;
    let raf = 0;
    let nextTimer = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 2.1);
      setJiliBarPct(Math.round(8 + eased * 92));
      if (p < 1) {
        raf = window.requestAnimationFrame(tick);
      } else {
        nextTimer = window.setTimeout(() => setStage('loading'), 180);
      }
    };
    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      if (nextTimer) window.clearTimeout(nextTimer);
    };
  }, [stage]);

  // STAGE 2: Green-Gold Sunburst Super Ace Loading 0% -> 100% (Screenshot 111652) -> STAGE 3 Continue (Screenshot 111626)
  useEffect(() => {
    if (stage !== 'loading') return;
    const start = performance.now();
    const duration = 2200;
    let raf = 0;
    let readyTimer = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      // Natural asset loading pacing (smooth progression through 8% -> 45% -> 82% -> 100%)
      const eased = p < 0.25 ? p * 0.6 : p < 0.72 ? 0.15 + ((p - 0.25) / 0.47) * 0.67 : 0.82 + ((p - 0.72) / 0.28) * 0.18;
      const pct = Math.min(100, Math.max(1, Math.round(eased * 100)));
      setLoadPct(pct);
      if (p < 1) {
        raf = window.requestAnimationFrame(tick);
      } else {
        readyTimer = window.setTimeout(() => setStage('ready'), 200);
      }
    };
    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      if (readyTimer) window.clearTimeout(readyTimer);
    };
  }, [stage]);

  const toggleDontShow = () => {
    playSuperAceSfx('button');
    setDontShowNext((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SUPER_ACE_SKIP_BOOT_KEY, next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const prevSlide = () => {
    playSuperAceSfx('button');
    setSlideIdx((s) => (s - 1 + FEATURE_SLIDES.length) % FEATURE_SLIDES.length);
  };

  const nextSlide = () => {
    playSuperAceSfx('button');
    setSlideIdx((s) => (s + 1) % FEATURE_SLIDES.length);
  };

  const handleStageSwipeStart = (e: React.PointerEvent<HTMLDivElement>) => {
    swipeStartXRef.current = e.clientX;
  };

  const handleStageSwipeEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (swipeStartXRef.current === null) return;
    const dx = e.clientX - swipeStartXRef.current;
    swipeStartXRef.current = null;
    if (dx > 36) prevSlide();
    else if (dx < -36) nextSlide();
  };

  // ================= SCREEN 1: JILI BLACK SPLASH (Screenshot 111648) =================
  if (stage === 'jili_splash') {
    return (
      <div className="w-full h-[100dvh] sm:h-[100dvh] sm:w-auto sm:aspect-[45/88] mx-auto relative overflow-hidden bg-black select-none flex flex-col items-center justify-center">
        {/* Live Top-Center ▼ Pull-Down Bar */}
        <SuperAceTopPullDrawer
          language={language}
          balance={balance}
          currentGameId="super-ace"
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

        {/* Center Metallic 3D Gold JILI Logo + Animated Gold Bar */}
        <div className="w-full px-10 flex flex-col items-center justify-center gap-4">
          <svg
            viewBox="0 0 280 104"
            className="w-[58%] max-w-[235px] drop-shadow-[0_6px_22px_rgba(234,179,8,0.45)]"
            aria-label="JILI"
          >
            <defs>
              <linearGradient id="jiliSplashGoldTop" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFFDE7" />
                <stop offset="28%" stopColor="#FEF08A" />
                <stop offset="55%" stopColor="#FACC15" />
                <stop offset="82%" stopColor="#D97706" />
                <stop offset="100%" stopColor="#92400E" />
              </linearGradient>
              <linearGradient id="jiliSplashRim" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#B45309" />
                <stop offset="100%" stopColor="#451A03" />
              </linearGradient>
            </defs>
            {/* 3D Extruded Back Layer */}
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
            {/* Main Metallic Gold Layer */}
            <text
              x="140"
              y="76"
              textAnchor="middle"
              fill="url(#jiliSplashGoldTop)"
              stroke="url(#jiliSplashRim)"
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

          {/* Sleek Golden Progress Bar (matching Screenshot 111648) */}
          <div className="w-[56%] max-w-[220px] h-2.5 rounded-full bg-[#2A200A] overflow-hidden shadow-[0_0_12px_rgba(234,179,8,0.2)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#CA8A04] via-[#EAB308] to-[#FDE047] transition-[width] duration-75"
              style={{ width: `${jiliBarPct}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  // ================= SCREEN 2 (Loading 0%->100%, Screenshot 111652) & SCREEN 3 (Continue, Screenshot 111626) =================
  return (
    <div
      className="w-full h-[100dvh] sm:h-[100dvh] sm:w-auto sm:aspect-[45/88] mx-auto relative overflow-hidden select-none flex flex-col justify-between"
      style={{
        background:
          'radial-gradient(circle at 50% 42%, #FEFCE8 0%, #ECFCCB 18%, #A3E635 44%, #3F9E1E 74%, #063814 100%)',
      }}
    >
      {/* Rotating Bright Sunburst Light Rays */}
      <div
        className="absolute left-1/2 top-[43%] -translate-x-1/2 -translate-y-1/2 w-[185%] aspect-square pointer-events-none opacity-55 animate-sa-sunburst"
        style={{
          background:
            'repeating-conic-gradient(from 0deg, rgba(255,255,255,0.52) 0deg 7deg, transparent 7deg 18deg)',
          maskImage: 'radial-gradient(circle, black 20%, transparent 74%)',
          WebkitMaskImage: 'radial-gradient(circle, black 20%, transparent 74%)',
        }}
        aria-hidden="true"
      />

      {/* Soft Glowing Bokeh Particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {[
          { left: '14%', top: '26%', size: 8, delay: '0s' },
          { left: '84%', top: '31%', size: 10, delay: '0.6s' },
          { left: '22%', top: '64%', size: 7, delay: '1.1s' },
          { left: '78%', top: '68%', size: 9, delay: '0.3s' },
          { left: '52%', top: '22%', size: 6, delay: '0.9s' },
        ].map((dot, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-yellow-100/80 blur-[1px] animate-sa-sparkle"
            style={{
              left: dot.left,
              top: dot.top,
              width: `${dot.size}px`,
              height: `${dot.size}px`,
              animationDelay: dot.delay,
            }}
          />
        ))}
      </div>

      {/* 5 Floating 3D Gold Coins Matching Exact Corner/Edge Positions of 111652 & 111626 */}
      <Coin3D className="absolute -top-9 left-[2%] w-[88px] h-[88px] -rotate-12 opacity-95" />
      <Coin3D className="absolute top-[1.5%] -right-8 w-[104px] h-[104px] rotate-[28deg] opacity-95" />
      <Coin3D className="absolute bottom-[27%] -left-7 w-[92px] h-[92px] rotate-[22deg] opacity-80" blurred />
      <Coin3D className="absolute bottom-[21%] -right-8 w-[104px] h-[104px] -rotate-[22deg] opacity-92" />
      <Coin3D className="absolute -bottom-9 -right-6 w-[84px] h-[84px] rotate-[30deg] opacity-90" />

      {/* Live Top-Center ▼ Pull-Down Bar */}
      <SuperAceTopPullDrawer
        language={language}
        balance={balance}
        currentGameId="super-ace"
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

      {/* UPPER HEADER: SuperAce Logo + Volatility 2/5 Red Chilis */}
      <div className="relative z-10 pt-[8.5%] flex flex-col items-center">
        <svg
          viewBox="0 0 320 68"
          className="w-[56%] max-w-[235px] drop-shadow-[0_4px_10px_rgba(0,0,0,0.48)]"
          aria-label="SuperAce"
        >
          <defs>
            <linearGradient id="saBootLogoGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFDE7" />
              <stop offset="42%" stopColor="#FDE047" />
              <stop offset="82%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <text
            x="160"
            y="50"
            textAnchor="middle"
            fill="url(#saBootLogoGrad)"
            stroke="#1C0A02"
            strokeWidth="7.5"
            paintOrder="stroke"
            strokeLinejoin="round"
            fontFamily="Outfit, sans-serif"
            fontWeight="900"
            fontSize="48"
            letterSpacing="-0.5"
          >
            SuperAce
          </text>
        </svg>

        <div className="mt-2.5 flex items-center gap-1.5">
          <span
            className="text-xs sm:text-sm font-bold text-white tracking-wide"
            style={{ textShadow: '0 1px 4px rgba(0,0,0,0.65)' }}
          >
            Volatility:
          </span>
          <div className="flex items-center gap-0.5">
            {[0, 1, 2, 3, 4].map((idx) => (
              <ChiliIcon key={idx} active={idx < 2} />
            ))}
          </div>
        </div>
      </div>

      {/* CENTER INTERACTIVE 6-SLIDE FEATURE CAROUSEL (Click < / >, Click Dots, or Swipe) */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-2.5 -mt-1">
        <div
          onPointerDown={handleStageSwipeStart}
          onPointerUp={handleStageSwipeEnd}
          className="w-full relative flex items-center justify-center touch-pan-y"
        >
          {/* Left Golden Chevron Arrow */}
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous Feature"
            className="absolute left-0 z-20 w-9 h-14 flex items-center justify-center text-[#FDE047] hover:text-white active:scale-90 transition-transform drop-shadow-[0_2px_5px_rgba(0,0,0,0.55)] cursor-pointer"
          >
            <ChevronLeft className="w-8 h-8 stroke-[2.8]" />
          </button>

          {/* Feature Visual Stage */}
          <div className="w-[76%] max-w-[300px] aspect-[5/3.55] relative flex items-center justify-center">
            {slideIdx === 0 && (
              <div className="w-full h-full relative rounded-[5px] bg-[#0B3C47]/95 p-1 shadow-[0_12px_30px_rgba(0,0,0,0.58)] border border-cyan-100/40">
                {/* Glowing Starbursts Behind Transformed WILD Cards */}
                <div
                  className="pointer-events-none absolute -top-5 right-[15%] w-20 h-20 rounded-full bg-[#FEF08A]/55 blur-md"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute -bottom-4 -right-4 w-24 h-24 rounded-full bg-[#FEF08A]/60 blur-md"
                  aria-hidden="true"
                />

                {/* 5x3 Super Ace Showcase Board matching Screenshot 111652 & 111626 */}
                <div className="relative z-10 grid grid-cols-5 grid-rows-3 gap-1 w-full h-full">
                  <div className="rounded-[2px] overflow-hidden" style={getMiniCardBg('king_golden')} />
                  <div className="rounded-[2px] overflow-hidden" style={getMiniCardBg('ace')} />
                  <div className="rounded-[2px] overflow-hidden" style={getMiniCardBg('king')} />
                  <div className="scale-[1.08] rotate-3 z-10">
                    <WildCrownCard />
                  </div>
                  <div className="rounded-[2px] bg-[#E2E8F0] flex items-center justify-center text-[#DC2626] text-2xl font-bold">
                    ♦
                  </div>

                  <div className="rounded-[2px] overflow-hidden" style={getMiniCardBg('ace')} />
                  <div className="rounded-[2px] overflow-hidden" style={getMiniCardBg('king')} />
                  <div className="rounded-[2px] overflow-hidden" style={getMiniCardBg('queen')} />
                  <div className="rounded-[2px] overflow-hidden" style={getMiniCardBg('ace')} />
                  <div className="rounded-[2px] bg-[#E2E8F0] flex items-center justify-center text-[#B91C1C] text-2xl font-bold">
                    ♥
                  </div>

                  <div className="rounded-[2px] overflow-hidden" style={getMiniCardBg('king')} />
                  <div className="rounded-[2px] overflow-hidden" style={getMiniCardBg('king')} />
                  <div className="scale-[1.06] z-10">
                    <WildCrownCard />
                  </div>
                  <div className="rounded-[2px] overflow-hidden" style={getMiniCardBg('queen')} />
                  <div className="scale-[1.08] z-10">
                    <WildCrownCard />
                  </div>
                </div>

                {/* Glowing Curved Orange-Red Transformation Arrows */}
                <svg
                  viewBox="0 0 240 165"
                  className="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-visible drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]"
                  aria-hidden="true"
                >
                  <defs>
                    <marker
                      id="bootWildArrow"
                      markerWidth="6.5"
                      markerHeight="6.5"
                      refX="3.5"
                      refY="3.2"
                      orient="auto"
                    >
                      <path d="M0,0 L6.5,3.2 L0,6.5 Z" fill="#EF4444" stroke="#FEF08A" strokeWidth="0.6" />
                    </marker>
                  </defs>
                  <path
                    d="M 88 52 Q 114 8 156 26"
                    fill="none"
                    stroke="#F97316"
                    strokeWidth="6"
                    strokeLinecap="round"
                    markerEnd="url(#bootWildArrow)"
                  />
                  <path
                    d="M 86 92 Q 112 114 128 128"
                    fill="none"
                    stroke="#F97316"
                    strokeWidth="6"
                    strokeLinecap="round"
                    markerEnd="url(#bootWildArrow)"
                  />
                  <path
                    d="M 94 76 Q 148 94 192 122"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="6"
                    strokeLinecap="round"
                    markerEnd="url(#bootWildArrow)"
                  />
                </svg>

                {/* Enlarged Hero Pop-Out Golden WILD Card */}
                <div className="absolute left-[11%] top-[13%] w-[36%] h-[70%] -rotate-[6deg] z-30 animate-jaya-win-pop">
                  <WildCrownCard large />
                </div>
              </div>
            )}

            {slideIdx === 1 && (
              <div className="w-full h-full rounded-xl bg-gradient-to-b from-[#2A1407]/95 to-[#160A03]/95 border-2 border-amber-300/85 p-3 flex flex-col items-center justify-center gap-3 shadow-2xl">
                <span className="text-[11px] font-bold uppercase tracking-widest text-amber-200">
                  COMBO MULTIPLIER
                </span>
                <div className="w-full rounded-full bg-gradient-to-b from-[#F5CF6B] via-[#D49F34] to-[#9E6E16] px-4 py-2 flex items-center justify-between shadow-inner">
                  {['×1', '×2', '×3', '×5'].map((m, i) => (
                    <span
                      key={m}
                      className={`font-display font-black text-lg ${
                        i === 3 ? 'text-[#FFFDE7] scale-125' : 'text-[#241003]'
                      }`}
                      style={i === 3 ? { textShadow: '0 0 10px #DC2626' } : undefined}
                    >
                      {m}
                    </span>
                  ))}
                </div>
                <div className="w-full rounded-full bg-gradient-to-b from-[#FDE047] via-[#F59E0B] to-[#B45309] px-4 py-1.5 flex items-center justify-between border border-yellow-200">
                  {['×2', '×4', '×6', '×10'].map((m, i) => (
                    <span
                      key={m}
                      className={`font-display font-black text-base ${
                        i === 3 ? 'text-white scale-115' : 'text-[#241003]'
                      }`}
                      style={i === 3 ? { textShadow: '0 0 10px #DC2626' } : undefined}
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {slideIdx === 2 && (
              <div className="w-full h-full rounded-xl bg-[#0A323B]/95 border-2 border-yellow-300/85 p-3 flex flex-col items-center justify-center gap-2 shadow-2xl">
                <div className="flex items-center justify-center gap-2">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className={`w-16 h-16 rounded-full bg-gradient-to-br from-[#FFFBEB] via-[#FACC15] to-[#B45309] border-2 border-yellow-100 shadow-[0_0_18px_rgba(250,204,21,0.85)] flex items-center justify-center ${
                        i === 1 ? 'scale-110 -translate-y-1' : ''
                      }`}
                    >
                      <span className="font-display font-black text-2xl text-[#FFFBEB] drop-shadow">
                        $
                      </span>
                    </div>
                  ))}
                </div>
                <span
                  className="font-display font-black text-lg tracking-wider text-[#FDE047]"
                  style={{ textShadow: '0 2px 0 #991B1B, 0 0 12px #F59E0B' }}
                >
                  SCATTER × 3 = 10 FREE SPINS
                </span>
              </div>
            )}

            {slideIdx === 3 && (
              <div className="w-full h-full rounded-xl bg-gradient-to-b from-[#4C1D95]/95 to-[#1E1B4B]/95 border-2 border-amber-300/85 p-3 flex items-center justify-center gap-3 shadow-2xl">
                <div className="w-20 h-24 -rotate-6">
                  <WildCrownCard large />
                </div>
                <div className="flex flex-col text-left">
                  <span className="font-display font-black text-lg text-yellow-300 leading-tight">
                    BIG JOKER WILD
                  </span>
                  <span className="text-[11px] text-purple-100 mt-1">
                    Clones up to 4 WILD cards across reels 2–5!
                  </span>
                </div>
              </div>
            )}

            {slideIdx === 4 && (
              <div className="w-full h-full rounded-xl bg-[#0D3C46]/95 border-2 border-emerald-300/85 p-3 flex flex-col items-center justify-center gap-2 shadow-2xl">
                <span className="font-display font-black text-3xl text-[#FDE047] drop-shadow">
                  1024 WAYS
                </span>
                <div className="grid grid-cols-5 gap-1.5 w-[86%] h-14">
                  {(['ace', 'ace', 'ace', 'ace', 'ace'] as const).map((sym, idx) => (
                    <div
                      key={idx}
                      className="rounded-[3px] ring-2 ring-yellow-300 shadow-[0_0_12px_rgba(250,204,21,0.8)]"
                      style={getMiniCardBg(sym)}
                    />
                  ))}
                </div>
              </div>
            )}

            {slideIdx === 5 && (
              <div className="w-full h-full rounded-xl bg-gradient-to-b from-[#450A0A]/95 to-[#1C0707]/95 border-2 border-amber-300/85 p-3 flex flex-col items-center justify-center gap-2 shadow-2xl">
                <div className="px-5 py-2 rounded-full bg-gradient-to-b from-red-500 via-red-600 to-red-900 border-2 border-yellow-300 shadow-[0_0_24px_rgba(239,68,68,0.85)]">
                  <span className="font-display font-black text-xl text-yellow-200 tracking-wide">
                    BUY BONUS
                  </span>
                </div>
                <span className="text-xs font-bold text-amber-100">
                  Instant 10 Free Spins · ×2 → ×4 → ×6 → ×10
                </span>
              </div>
            )}
          </div>

          {/* Right Golden Chevron Arrow */}
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next Feature"
            className="absolute right-0 z-20 w-9 h-14 flex items-center justify-center text-[#FDE047] hover:text-white active:scale-90 transition-transform drop-shadow-[0_2px_5px_rgba(0,0,0,0.55)] cursor-pointer"
          >
            <ChevronRight className="w-8 h-8 stroke-[2.8]" />
          </button>
        </div>

        {/* Exact White Caption Text (matching 111652 & 111626) */}
        <p
          className="mt-3 px-5 text-center text-[13px] sm:text-sm font-semibold text-white leading-snug whitespace-pre-line min-h-[2.6rem] flex items-center justify-center"
          style={{ textShadow: '0 1px 4px rgba(0,0,0,0.72)' }}
        >
          {FEATURE_SLIDES[slideIdx].caption}
        </p>

        {/* 6 Interactive Pagination Dots */}
        <div className="mt-1.5 flex items-center justify-center gap-2">
          {FEATURE_SLIDES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                playSuperAceSfx('button');
                setSlideIdx(idx);
              }}
              aria-label={`Feature ${idx + 1}`}
              className={`w-2 h-2 rounded-full transition-all cursor-pointer ${
                idx === slideIdx
                  ? 'bg-[#FACC15] scale-125 shadow-[0_0_6px_#FEF08A]'
                  : 'bg-[#A9B96A]/75 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      </div>

      {/* LOWER ACTION AREA: Loading Bar (Screen 2) OR Continue Button (Screen 3) + Checkbox + JILI Certified Footer */}
      <div className="relative z-10 pb-5 px-4 flex flex-col items-center">
        {/* Fixed-height slot so transitioning from Loading... to Continue never shifts layout */}
        <div className="w-full h-[66px] flex flex-col items-center justify-center">
          {stage === 'loading' ? (
            <div className="w-full flex flex-col items-center gap-2">
              <div className="w-[54%] max-w-[225px] h-2.5 rounded-full bg-[#1C2A14]/75 border border-white/25 p-[2px] shadow-inner overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#0284C7] via-[#38BDF8] to-[#E0F2FE] shadow-[0_0_10px_rgba(56,189,248,0.95)] transition-[width] duration-75"
                  style={{ width: `${Math.max(8, loadPct)}%` }}
                />
              </div>
              <span
                className="text-sm font-semibold text-white tabular-nums tracking-wide"
                style={{ textShadow: '0 1px 4px rgba(0,0,0,0.75)' }}
              >
                Loading... {loadPct}%
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                playSuperAceSfx('button');
                onContinue();
              }}
              className="w-[46%] max-w-[196px] py-2 rounded-[5px] bg-gradient-to-b from-[#55D658] via-[#20992D] to-[#13611C] border border-[#BBF7D0]/90 text-white font-display font-bold text-xl tracking-wide shadow-[0_4px_20px_rgba(22,163,74,0.68),inset_0_2px_0_rgba(255,255,255,0.45)] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
              style={{ textShadow: '0 1px 3px rgba(0,0,0,0.55)' }}
            >
              Continue
            </button>
          )}
        </div>

        {/* Working "Don't show next time" Checkbox */}
        <button
          type="button"
          onClick={toggleDontShow}
          className="mt-2.5 flex items-center gap-2 text-white text-sm font-bold cursor-pointer group"
          style={{ textShadow: '0 1px 4px rgba(0,0,0,0.85)' }}
        >
          <span
            className={`w-5 h-5 rounded-[3px] border flex items-center justify-center transition-colors ${
              dontShowNext
                ? 'bg-emerald-500 border-lime-200 text-white shadow'
                : 'bg-black/30 border-white/40 group-hover:border-white/85'
            }`}
          >
            {dontShowNext && <Check className="w-3.5 h-3.5 stroke-[3]" />}
          </span>
          <span>Don&apos;t show next time</span>
        </button>

        {/* JILI / MGA / ga / Gaming Labs Certified RNG Brand Footer */}
        <div className="mt-4 flex items-center justify-center gap-3.5 text-white/95">
          <span
            className="font-serif font-black text-xl tracking-wide bg-gradient-to-b from-[#FEF08A] via-[#FACC15] to-[#B45309] bg-clip-text text-transparent"
            style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.8))' }}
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
            <span className="w-4 h-4 rounded-[2px] bg-white text-[#052E16] flex items-center justify-center font-black text-[11px]">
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

        <p className="mt-2 text-[9px] sm:text-[10px] font-medium text-white/85 tracking-wider">
          JILI.COM 2026 © JILI® ALL RIGHTS RESERVED
        </p>
      </div>
    </div>
  );
};
