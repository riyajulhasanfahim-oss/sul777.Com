import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  playMoneyComingCoinTick,
  playMoneyComingWinCelebration,
} from '../../utils/moneyComingAudio';

export type MoneyComingWinTier = 'big' | 'mega' | 'super';

interface MoneyComingWinCelebrationProps {
  amount: number;
  bet: number;
  onComplete: () => void;
}

interface CoinParticle {
  id: number;
  leftPct: number;
  topPct: number;
  size: number;
  dx: number;
  peakY: number;
  endY: number;
  delay: number;
  duration: number;
}

function formatWinNumber(val: number): string {
  return val.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** 3D Spinning Metallic Gold "$" Coin SVG matching Screenshots 083630 & 083647 */
const GoldDollarCoinSvg: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" className="drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)]">
    <defs>
      <radialGradient id="mcCoinFace" cx="35%" cy="30%" r="72%">
        <stop offset="0%" stopColor="#FFFDE7" />
        <stop offset="32%" stopColor="#FDE047" />
        <stop offset="72%" stopColor="#EAB308" />
        <stop offset="100%" stopColor="#92400E" />
      </radialGradient>
      <linearGradient id="mcCoinRim" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="45%" stopColor="#FACC15" />
        <stop offset="100%" stopColor="#78350F" />
      </linearGradient>
    </defs>
    {/* Thick 3D Coin Edge */}
    <ellipse cx="33" cy="34" rx="27" ry="27" fill="#92400E" />
    <circle cx="31" cy="31" r="27" fill="url(#mcCoinRim)" stroke="#78350F" strokeWidth="2" />
    <circle cx="31" cy="31" r="21.5" fill="url(#mcCoinFace)" stroke="#FEF9C3" strokeWidth="1.8" />
    {/* Embossed White-Gold "$" */}
    <text
      x="31"
      y="42"
      textAnchor="middle"
      fontFamily="Outfit, sans-serif"
      fontWeight="900"
      fontSize="31"
      fill="#FFFBEB"
      stroke="#92400E"
      strokeWidth="2"
      paintOrder="stroke"
    >
      $
    </text>
  </svg>
);

/**
 * Full-Screen BIG WIN / MEGA WIN / SUPER WIN Celebration Overlay
 * Faithfully modeled after Screenshots 083630 (Emerald BIG WIN) & 083647 (Royal Blue MEGA WIN):
 * - Purple-gold dimmed backdrop with spinning sunburst + sweeping spotlights
 * - Giant 3D beveled serif lettering that dynamically escalates BIG -> MEGA -> SUPER
 * - Full-width dark-emerald & gold-trimmed ticker bar with 60fps rolling metallic gold digits
 * - Explosive fountain & rain of spinning 3D "$" golden coins
 */
export const MoneyComingWinCelebration: React.FC<MoneyComingWinCelebrationProps> = ({
  amount,
  onComplete,
}) => {
  const megaThreshold = 1250;
  const superThreshold = 3000;

  const [displayAmount, setDisplayAmount] = useState(0);
  const [tier, setTier] = useState<MoneyComingWinTier>('big');
  const [countFinished, setCountFinished] = useState(false);

  const tierRef = useRef<MoneyComingWinTier>('big');
  const finishedRef = useRef(false);
  const rafRef = useRef<number>(0);
  const dismissTimerRef = useRef<number | null>(null);
  const lastTickTsRef = useRef<number>(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Pre-seeded deterministic 3D coin fountain particles (zero jitter)
  const coins = useMemo<CoinParticle[]>(() => {
    const arr: CoinParticle[] = [];
    for (let i = 0; i < 28; i++) {
      const spread = ((i % 7) - 3) * 58 + ((i * 19) % 35) - 17;
      arr.push({
        id: i,
        leftPct: 12 + ((i * 31) % 76),
        topPct: 36 + ((i * 13) % 24),
        size: 32 + ((i * 7) % 24),
        dx: spread,
        peakY: -110 - ((i * 23) % 130),
        endY: 270 + ((i * 29) % 160),
        delay: (i % 10) * 0.14,
        duration: 1.35 + (i % 5) * 0.22,
      });
    }
    return arr;
  }, []);

  useEffect(() => {
    finishedRef.current = false;
    tierRef.current = 'big';
    setTier('big');
    setDisplayAmount(0);
    setCountFinished(false);

    playMoneyComingWinCelebration('big');

    const totalDurationMs =
      amount >= superThreshold ? 3400 : amount >= megaThreshold ? 2750 : 2100;
    let startTs: number | null = null;

    const tick = (now: number) => {
      if (finishedRef.current) return;
      if (startTs === null) startTs = now;
      const elapsed = now - startTs;
      const progress = Math.min(1, elapsed / totalDurationMs);
      // Ease-out curve so digits whip upward fast then settle crisply
      const eased = 1 - Math.pow(1 - progress, 2.35);
      const currentVal = amount * eased;
      setDisplayAmount(currentVal);

      // Periodic crisp metallic coin ticks during roll-up
      if (now - lastTickTsRef.current >= 78 && progress < 0.98) {
        lastTickTsRef.current = now;
        playMoneyComingCoinTick(progress);
      }

      // Escalate BIG WIN -> MEGA WIN -> SUPER WIN with fresh slam & fanfare!
      if (currentVal >= superThreshold && tierRef.current !== 'super') {
        tierRef.current = 'super';
        setTier('super');
        playMoneyComingWinCelebration('super');
      } else if (
        currentVal >= megaThreshold &&
        currentVal < superThreshold &&
        tierRef.current === 'big'
      ) {
        tierRef.current = 'mega';
        setTier('mega');
        playMoneyComingWinCelebration('mega');
      }

      if (progress < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        finishedRef.current = true;
        setDisplayAmount(amount);
        setCountFinished(true);
        dismissTimerRef.current = window.setTimeout(() => {
          onCompleteRef.current();
        }, 1950);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafRef.current);
      if (dismissTimerRef.current) window.clearTimeout(dismissTimerRef.current);
    };
  }, [amount, megaThreshold, superThreshold]);

  const handleTapOverlay = () => {
    if (!finishedRef.current) {
      // First tap fast-finishes the rolling number & jumps to final tier
      window.cancelAnimationFrame(rafRef.current);
      finishedRef.current = true;
      const finalTier: MoneyComingWinTier =
        amount >= superThreshold ? 'super' : amount >= megaThreshold ? 'mega' : 'big';
      if (finalTier !== tierRef.current) {
        tierRef.current = finalTier;
        setTier(finalTier);
        playMoneyComingWinCelebration(finalTier);
      }
      setDisplayAmount(amount);
      setCountFinished(true);
      if (dismissTimerRef.current) window.clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = window.setTimeout(() => {
        onComplete();
      }, 1450);
    } else {
      // Second tap collects & dismisses immediately
      if (dismissTimerRef.current) window.clearTimeout(dismissTimerRef.current);
      onComplete();
    }
  };

  // Tier-specific visual palette matching Screenshots 083630 (Emerald) & 083647 (Royal Blue)
  const palette =
    tier === 'super'
      ? {
          wordTop: 'SUPER',
          gradTop: '#FECACA',
          gradMid: '#EF4444',
          gradBot: '#7F1D1D',
          outline: '#FEF08A',
          glow: 'rgba(239, 68, 68, 0.92)',
          barBg: 'linear-gradient(90deg, rgba(25,4,4,0.92) 0%, rgba(127,29,29,0.94) 50%, rgba(25,4,4,0.92) 100%)',
        }
      : tier === 'mega'
      ? {
          wordTop: 'MEGA',
          gradTop: '#93C5FD',
          gradMid: '#1D4ED8',
          gradBot: '#172554',
          outline: '#FEF08A',
          glow: 'rgba(59, 130, 246, 0.92)',
          barBg: 'linear-gradient(90deg, rgba(7,24,14,0.94) 0%, rgba(20,83,45,0.92) 50%, rgba(7,24,14,0.94) 100%)',
        }
      : {
          wordTop: 'BIG',
          gradTop: '#86EFAC',
          gradMid: '#16A34A',
          gradBot: '#052E16',
          outline: '#FEF08A',
          glow: 'rgba(250, 204, 21, 0.95)',
          barBg: 'linear-gradient(90deg, rgba(6,24,12,0.94) 0%, rgba(20,83,45,0.94) 50%, rgba(6,24,12,0.94) 100%)',
        };

  return (
    <div
      role="dialog"
      aria-label={`${palette.wordTop} WIN ${formatWinNumber(displayAmount)}`}
      onClick={handleTapOverlay}
      className="absolute inset-0 z-[45] flex flex-col items-center justify-center overflow-hidden cursor-pointer select-none"
      style={{
        background:
          'radial-gradient(circle at 50% 44%, rgba(88, 28, 135, 0.52) 0%, rgba(28, 7, 46, 0.82) 62%, rgba(10, 3, 20, 0.92) 100%)',
      }}
    >
      {/* Spinning Radiant Golden Starburst Behind Title */}
      <div
        className="pointer-events-none absolute top-[20%] left-1/2 -translate-x-1/2 w-[420px] h-[420px] opacity-90 animate-sa-sunburst"
        style={{
          background:
            'repeating-conic-gradient(from 0deg, rgba(254,240,138,0.68) 0deg 8deg, transparent 8deg 20deg)',
          maskImage: 'radial-gradient(circle, black 18%, transparent 68%)',
          WebkitMaskImage: 'radial-gradient(circle, black 18%, transparent 68%)',
        }}
        aria-hidden="true"
      />

      {/* Sweeping Concert Spotlights Left & Right */}
      <div
        className="pointer-events-none absolute -top-10 left-[4%] w-36 h-[120%] origin-top animate-mc-beam-left"
        style={{
          background:
            'linear-gradient(180deg, rgba(254,249,195,0.8) 0%, rgba(250,204,21,0.28) 55%, transparent 100%)',
          clipPath: 'polygon(40% 0%, 60% 0%, 100% 100%, 0% 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-10 right-[4%] w-36 h-[120%] origin-top animate-mc-beam-right"
        style={{
          background:
            'linear-gradient(180deg, rgba(254,249,195,0.8) 0%, rgba(74,222,128,0.28) 55%, transparent 100%)',
          clipPath: 'polygon(40% 0%, 60% 0%, 100% 100%, 0% 100%)',
        }}
        aria-hidden="true"
      />

      {/* Central Golden Radial Flare */}
      <div
        className="pointer-events-none absolute top-[30%] left-1/2 -translate-x-1/2 w-[310px] h-[240px] rounded-full blur-2xl"
        style={{
          background: `radial-gradient(circle, rgba(254,240,138,0.75) 0%, ${palette.glow} 42%, transparent 75%)`,
        }}
        aria-hidden="true"
      />

      {/* GIANT 3D METALLIC BIG WIN / MEGA WIN / SUPER WIN SVG TITLE */}
      <div
        key={`title-${tier}`}
        className="relative z-20 -mt-10 mb-2 w-[92%] max-w-[360px] animate-mc-win-slam"
        style={{
          filter: `drop-shadow(0 8px 18px rgba(0,0,0,0.85)) drop-shadow(0 0 26px ${palette.glow})`,
        }}
      >
        <svg viewBox="0 0 360 175" className="w-full h-auto overflow-visible">
          <defs>
            <linearGradient id={`mcWinFill-${tier}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={palette.gradTop} />
              <stop offset="48%" stopColor={palette.gradMid} />
              <stop offset="100%" stopColor={palette.gradBot} />
            </linearGradient>
            <linearGradient id="mcWinGoldRim" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="35%" stopColor="#FEF08A" />
              <stop offset="75%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#78350F" />
            </linearGradient>
          </defs>

          {/* Deep 3D Shadow Extrusion */}
          <text
            x="180"
            y="84"
            textAnchor="middle"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontWeight="900"
            fontSize={tier === 'big' ? '86' : '78'}
            letterSpacing="2"
            fill="#1A0B02"
            stroke="#1A0B02"
            strokeWidth="16"
            strokeLinejoin="round"
            transform="translate(0, 7)"
          >
            {palette.wordTop}
          </text>
          <text
            x="180"
            y="156"
            textAnchor="middle"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontWeight="900"
            fontSize="84"
            letterSpacing="3"
            fill="#1A0B02"
            stroke="#1A0B02"
            strokeWidth="16"
            strokeLinejoin="round"
            transform="translate(0, 7)"
          >
            WIN
          </text>

          {/* Thick Gleaming Gold Bevel Stroke */}
          <text
            x="180"
            y="84"
            textAnchor="middle"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontWeight="900"
            fontSize={tier === 'big' ? '86' : '78'}
            letterSpacing="2"
            fill={`url(#mcWinFill-${tier})`}
            stroke="url(#mcWinGoldRim)"
            strokeWidth="11"
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            {palette.wordTop}
          </text>
          <text
            x="180"
            y="156"
            textAnchor="middle"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontWeight="900"
            fontSize="84"
            letterSpacing="3"
            fill={`url(#mcWinFill-${tier})`}
            stroke="url(#mcWinGoldRim)"
            strokeWidth="11"
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            WIN
          </text>

          {/* Crisp Inner White-Gold Highlight Outline */}
          <text
            x="180"
            y="84"
            textAnchor="middle"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontWeight="900"
            fontSize={tier === 'big' ? '86' : '78'}
            letterSpacing="2"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            opacity="0.72"
          >
            {palette.wordTop}
          </text>
          <text
            x="180"
            y="156"
            textAnchor="middle"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontWeight="900"
            fontSize="84"
            letterSpacing="3"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            opacity="0.72"
          >
            WIN
          </text>
        </svg>
      </div>

      {/* FULL-WIDTH DARK EMERALD & GOLD-BORDERED JACKPOT COUNTER RIBBON (EXACT MATCH TO 083630 & 083647) */}
      <div
        className="relative z-30 w-full py-2.5 sm:py-3 border-y-[3px] border-[#FEF08A] shadow-[0_0_32px_rgba(250,204,21,0.55),0_12px_28px_rgba(0,0,0,0.9)] flex items-center justify-center overflow-hidden"
        style={{ background: palette.barBg }}
      >
        {/* Moving Specular Shimmer Across Ribbon */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-amber-200/30 to-transparent animate-jaya-shimmer"
          aria-hidden="true"
        />
        <span
          className="relative z-10 font-display font-black text-[48px] sm:text-[56px] leading-none tracking-tight tabular-nums bg-gradient-to-b from-[#FFFFFF] via-[#FEF08A] to-[#D97706] bg-clip-text text-transparent"
          style={{
            WebkitTextStroke: '1.5px #78350F',
            filter: 'drop-shadow(0 4px 0 #451A03) drop-shadow(0 0 18px rgba(250,204,21,0.85))',
          }}
        >
          {formatWinNumber(displayAmount)}
        </span>
      </div>

      {/* Subtle Tap-to-Collect Prompt Once Rolling Finishes */}
      <div
        className={`relative z-30 mt-5 px-4 py-1 rounded-full bg-black/55 border border-[#FEF08A]/60 text-[11px] font-display font-bold tracking-widest uppercase text-[#FEF9C3] transition-opacity duration-300 ${
          countFinished ? 'opacity-100' : 'opacity-65'
        }`}
      >
        {countFinished ? 'Tap to Collect' : 'Tap to Skip'}
      </div>

      {/* EXPLOSIVE 3D SPINNING GOLD "$" COIN FOUNTAIN & SHOWER */}
      <div className="pointer-events-none absolute inset-0 z-[25] overflow-hidden" aria-hidden="true">
        {coins.map((c) => (
          <div
            key={c.id}
            className="absolute animate-mc-coin-fountain"
            style={
              {
                left: `${c.leftPct}%`,
                top: `${c.topPct}%`,
                animationDelay: `${c.delay}s`,
                '--mc-dx': `${c.dx}px`,
                '--mc-peak-y': `${c.peakY}px`,
                '--mc-end-y': `${c.endY}px`,
                '--mc-dur': `${c.duration}s`,
              } as React.CSSProperties
            }
          >
            <GoldDollarCoinSvg size={c.size} />
          </div>
        ))}
      </div>
    </div>
  );
};
