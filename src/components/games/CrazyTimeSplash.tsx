import React, { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface CrazyTimeSplashProps {
  onComplete: () => void;
  onExit: () => void;
}

/**
 * Original copyright-safe Royal Spin live-studio splash screen:
 * deep emerald-burgundy spotlight backdrop, ornate gold/crimson crown-wheel emblem,
 * traveling starburst spark loader, and Demo Credits disclaimer.
 */
export const CrazyTimeSplash: React.FC<CrazyTimeSplashProps> = ({
  onComplete,
  onExit,
}) => {
  const [progress, setProgress] = useState(14);

  useEffect(() => {
    const start = performance.now();
    const duration = 1850;
    let rafId = 0;
    let doneTimer: number | undefined;

    const tick = (now: number) => {
      const ratio = Math.min(1, (now - start) / duration);
      const eased = 0.08 + 0.92 * (1 - Math.pow(1 - ratio, 2.2));
      setProgress(Math.round(eased * 100));
      if (ratio < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        doneTimer = window.setTimeout(onComplete, 180);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (doneTimer) window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onComplete();
      } else if (e.key === 'Escape') {
        onExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onComplete, onExit]);

  const sparkLeftPct = Math.max(12, Math.min(88, 12 + progress * 0.76));

  return (
    <div
      data-testid="crazy-time-splash"
      className="relative w-full h-[100dvh] flex flex-col items-center justify-center overflow-hidden select-none"
      style={{
        background:
          'radial-gradient(ellipse 80% 60% at 50% 45%, #4A1026 0%, #240A1E 50%, #0D1B18 100%)',
      }}
    >
      {/* Top-center compact return handle */}
      <button
        type="button"
        onClick={onExit}
        aria-label="Back to main site"
        className="absolute top-0 left-1/2 -translate-x-1/2 z-20 w-14 h-7 rounded-b-md bg-[#12162A]/90 hover:bg-[#1E2547] border-x border-b border-white/15 flex items-center justify-center text-[#D7E0F6] transition-colors"
      >
        <ChevronDown className="w-4 h-4 fill-current" />
      </button>

      {/* Center clickable emblem */}
      <button
        type="button"
        data-start="true"
        onClick={onComplete}
        aria-label="Enter Royal Spin Demo Studio"
        className="relative flex flex-col items-center justify-center px-6 focus:outline-none group"
      >
        {/* Warm emerald-gold spotlight halo */}
        <div
          className="pointer-events-none absolute w-[360px] h-[280px] rounded-full opacity-65"
          style={{
            background:
              'radial-gradient(circle, rgba(234,179,8,0.26) 0%, rgba(16,185,129,0.14) 44%, transparent 74%)',
          }}
          aria-hidden="true"
        />

        {/* Bespoke Original ROYAL SPIN Crest Emblem */}
        <svg
          viewBox="0 0 360 250"
          className="relative z-10 w-[290px] sm:w-[340px] h-auto drop-shadow-[0_16px_30px_rgba(0,0,0,0.68)] transition-transform duration-300 group-hover:scale-[1.03]"
          role="img"
          aria-label="ROYAL SPIN"
        >
          <defs>
            <linearGradient id="rs-gold-rim" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF5BD" />
              <stop offset="32%" stopColor="#EBB83D" />
              <stop offset="70%" stopColor="#B87A18" />
              <stop offset="100%" stopColor="#6E4108" />
            </linearGradient>
            <linearGradient id="rs-gold-text" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF9C4" />
              <stop offset="40%" stopColor="#FFD24A" />
              <stop offset="78%" stopColor="#D68E16" />
              <stop offset="100%" stopColor="#8A5207" />
            </linearGradient>
            <linearGradient id="rs-ivory-text" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#F0E9D6" />
              <stop offset="100%" stopColor="#B5A47C" />
            </linearGradient>
            <radialGradient id="rs-royal-bg" cx="50%" cy="44%" r="60%">
              <stop offset="0%" stopColor="#7A1D3D" />
              <stop offset="58%" stopColor="#490E27" />
              <stop offset="100%" stopColor="#1B0A18" />
            </radialGradient>
            <clipPath id="rs-shield-clip">
              <path d="M56,96 Q180,68 304,96 Q312,135 288,182 Q245,222 180,224 Q115,222 72,182 Q48,135 56,96 Z" />
            </clipPath>
            <clipPath id="rs-fan-clip">
              <path d="M108,84 A82,66 0 0,1 252,84 L232,96 L128,96 Z" />
            </clipPath>
          </defs>

          {/* Left emerald coin accent */}
          <g transform="translate(56, 134)">
            <ellipse cx="0" cy="0" rx="22" ry="30" fill="url(#rs-gold-rim)" />
            <ellipse cx="-2" cy="0" rx="16" ry="23" fill="#0F766E" stroke="#064E3B" strokeWidth="1.5" />
            <ellipse cx="-2" cy="0" rx="9" ry="14" fill="#14B8A6" opacity="0.7" />
            <circle cx="-13" cy="-21" r="1.8" fill="#FFF2B2" />
            <circle cx="-13" cy="21" r="1.8" fill="#FFF2B2" />
          </g>

          {/* Right violet/gold star accent */}
          <g transform="translate(304, 134)">
            <ellipse cx="0" cy="0" rx="22" ry="30" fill="url(#rs-gold-rim)" />
            <ellipse cx="2" cy="0" rx="16" ry="23" fill="#6B21A8" stroke="#3B0764" strokeWidth="1.5" />
            <path d="M2,-15 L5,-4 L14,0 L5,4 L2,15 L-1,4 L-10,0 L-1,-4 Z" fill="#FDE047" />
            <circle cx="13" cy="-21" r="1.8" fill="#FFF2B2" />
            <circle cx="13" cy="21" r="1.8" fill="#FFF2B2" />
          </g>

          {/* Top mini 5-wedge color fan crown */}
          <g>
            <path
              d="M99,87 A90,74 0 0,1 261,87 L240,104 L120,104 Z"
              fill="url(#rs-gold-rim)"
              stroke="#5A3405"
              strokeWidth="2.5"
            />
            <g clipPath="url(#rs-fan-clip)">
              <path d="M180,145 L100,66 L138,40 Z" fill="#7E22CE" stroke="#EAB844" strokeWidth="1.4" />
              <path d="M180,145 L138,40 L166,24 Z" fill="#0F766E" stroke="#EAB844" strokeWidth="1.4" />
              <path d="M180,145 L166,24 L194,24 Z" fill="#CA8A04" stroke="#EAB844" strokeWidth="1.4" />
              <path d="M180,145 L194,24 L222,40 Z" fill="#BE123C" stroke="#EAB844" strokeWidth="1.4" />
              <path d="M180,145 L222,40 L260,66 Z" fill="#1D4ED8" stroke="#EAB844" strokeWidth="1.4" />
              <g fontFamily="Georgia, serif" fontWeight="900" fontSize="13.5" fill="#FFF7E2" textAnchor="middle">
                <text x="131" y="75" transform="rotate(-36 131 75)">5</text>
                <text x="155" y="61" transform="rotate(-17 155 61)">1</text>
                <text x="180" y="57">2</text>
                <text x="206" y="62" transform="rotate(17 206 62)">5</text>
                <text x="229" y="75" transform="rotate(36 229 75)">10</text>
              </g>
            </g>
            {[
              [111, 80],
              [127, 63],
              [151, 49],
              [180, 44],
              [209, 49],
              [233, 63],
              [249, 80],
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r="2.7" fill="#FFF2AC" stroke="#7A4908" strokeWidth="0.7" />
            ))}
          </g>

          {/* Diamond pointer crown gem */}
          <path
            d="M180,22 L191,34 L180,47 L169,34 Z"
            fill="#DC2626"
            stroke="#FFF2B2"
            strokeWidth="2.2"
          />

          {/* Main ornate scalloped royal crest */}
          <path
            d="M46,93 Q180,62 314,93 Q323,138 295,187 Q250,231 180,232 Q110,231 65,187 Q37,138 46,93 Z"
            fill="url(#rs-gold-rim)"
            stroke="#4A2904"
            strokeWidth="3"
          />
          <path
            d="M56,96 Q180,68 304,96 Q312,135 288,182 Q245,222 180,224 Q115,222 72,182 Q48,135 56,96 Z"
            fill="url(#rs-royal-bg)"
            stroke="#FFF0A8"
            strokeWidth="1.2"
          />

          {/* Radial sunburst rays inside crest */}
          <g clipPath="url(#rs-shield-clip)" opacity="0.24">
            {Array.from({ length: 14 }).map((_, i) => {
              const a1 = (i * 360) / 14;
              const a2 = a1 + 12;
              const rad = (deg: number) => (deg * Math.PI) / 180;
              return (
                <path
                  key={i}
                  d={`M180,145 L${180 + Math.cos(rad(a1)) * 190},${145 + Math.sin(rad(a1)) * 150} L${180 + Math.cos(rad(a2)) * 190},${145 + Math.sin(rad(a2)) * 150} Z`}
                  fill="#FDE68A"
                />
              );
            })}
          </g>

          {/* Brass corner studs */}
          {[
            [62, 108],
            [298, 108],
            [70, 174],
            [290, 174],
            [115, 211],
            [245, 211],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="2.8" fill="#FFF3B0" stroke="#7A4908" strokeWidth="0.7" />
          ))}

          {/* Gold ROYAL wordmark */}
          <text
            x="180"
            y="160"
            textAnchor="middle"
            fontFamily="'Playfair Display', Georgia, 'Times New Roman', serif"
            fontWeight="900"
            fontSize="68"
            letterSpacing="2"
            fill="#2B0712"
            stroke="#2B0712"
            strokeWidth="10"
            strokeLinejoin="round"
            transform="translate(2, 4)"
          >
            ROYAL
          </text>
          <text
            x="180"
            y="160"
            textAnchor="middle"
            fontFamily="'Playfair Display', Georgia, 'Times New Roman', serif"
            fontWeight="900"
            fontSize="68"
            letterSpacing="2"
            fill="url(#rs-gold-text)"
            stroke="#713F12"
            strokeWidth="2.5"
            strokeLinejoin="round"
            style={{ paintOrder: 'stroke fill' }}
          >
            ROYAL
          </text>

          {/* Ivory SPIN wordmark */}
          <path d="M84,187 Q102,175 120,183" fill="none" stroke="url(#rs-gold-rim)" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M276,187 Q258,175 240,183" fill="none" stroke="url(#rs-gold-rim)" strokeWidth="3.2" strokeLinecap="round" />

          <text
            x="180"
            y="206"
            textAnchor="middle"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontWeight="900"
            fontSize="36"
            letterSpacing="8"
            fill="#1E040C"
            stroke="#1E040C"
            strokeWidth="7"
            strokeLinejoin="round"
            transform="translate(1.5, 2.5)"
          >
            SPIN
          </text>
          <text
            x="180"
            y="206"
            textAnchor="middle"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontWeight="900"
            fontSize="36"
            letterSpacing="8"
            fill="url(#rs-ivory-text)"
            stroke="#4B3B1E"
            strokeWidth="1.4"
            strokeLinejoin="round"
            style={{ paintOrder: 'stroke fill' }}
          >
            SPIN
          </text>
        </svg>

        {/* Glowing horizontal progress line with traveling spark */}
        <div className="relative z-10 mt-3 w-[240px] h-8 flex items-center justify-center">
          <div
            className="w-full h-[1.5px] rounded-full"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(254,240,138,0.4) 20%, rgba(255,255,255,0.8) 50%, rgba(254,240,138,0.4) 80%, transparent 100%)',
            }}
          />
          <div
            className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex items-center justify-center transition-all duration-100 ease-linear"
            style={{ left: `${sparkLeftPct}%` }}
            aria-hidden="true"
          >
            <div className="w-12 h-[3px] rounded-full bg-white/90 blur-[0.8px]" />
            <svg
              viewBox="0 0 32 32"
              className="absolute top-1/2 left-1/2 w-8 h-8 animate-ct-spark-spin drop-shadow-[0_0_8px_rgba(255,247,194,0.95)]"
            >
              <path
                d="M16,2 L18,13 L30,16 L18,19 L16,30 L14,19 L2,16 L14,13 Z"
                fill="#FFFFFF"
              />
              <path
                d="M16,8 L17.3,14.7 L24,16 L17.3,17.3 L16,24 L14.7,17.3 L8,16 L14.7,14.7 Z"
                fill="#FEF08A"
                transform="rotate(45 16 16)"
              />
            </svg>
          </div>
        </div>

        {/* Clean original studio attribution */}
        <div className="relative z-10 mt-1 flex flex-col items-center gap-0.5">
          <span className="font-display font-bold text-[15px] tracking-[0.14em] text-[#FDE68A]">
            SUL777 LIVE STUDIO
          </span>
          <span className="text-[11px] font-medium tracking-wide text-white/65">
            Virtual Demo Credits Only
          </span>
        </div>
      </button>
    </div>
  );
};
