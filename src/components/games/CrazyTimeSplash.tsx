import React, { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface CrazyTimeSplashProps {
  onComplete: () => void;
  onExit: () => void;
}

/**
 * Exact Evolution-style Crazy Time splash screen:
 * deep maroon vertical backdrop, top-center dark pull tab, ornate CRAZY TIME
 * crest emblem (mini 5-wedge wheel, gold bezel, Coin Flip/Pachinko/Cash Hunt peeks,
 * key-integrated CRAZY lettering, curved silver TIME), glowing horizontal spark bar,
 * and "Powered by Evolution" wordmark.
 */
export const CrazyTimeSplash: React.FC<CrazyTimeSplashProps> = ({
  onComplete,
  onExit,
}) => {
  const [progress, setProgress] = useState(14);

  useEffect(() => {
    const start = performance.now();
    const duration = 2250;
    let rafId = 0;
    let doneTimer: number | undefined;

    const tick = (now: number) => {
      const ratio = Math.min(1, (now - start) / duration);
      // Ease smoothly so the traveling spark feels lively like the real Evolution loader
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
          'radial-gradient(ellipse 90% 55% at 50% 45%, #5A0C16 0%, #3F060E 48%, #240208 100%)',
      }}
    >
      {/* Subtle dark top drawer handle (exact match to screenshot top tab) */}
      <button
        type="button"
        onClick={onExit}
        aria-label="Back to lobby"
        className="absolute top-0 left-1/2 -translate-x-1/2 z-20 w-14 h-7 rounded-b-md bg-[#12152E]/90 hover:bg-[#1E2347] border-x border-b border-white/10 flex items-center justify-center text-[#B8C0E0] transition-colors"
      >
        <ChevronDown className="w-4 h-4 fill-current" />
      </button>

      {/* Main clickable center stage (tap anywhere to enter immediately) */}
      <button
        type="button"
        data-start="true"
        onClick={onComplete}
        aria-label="Enter Crazy Time"
        className="relative flex flex-col items-center justify-center px-4 focus:outline-none group"
      >
        {/* Soft warm crimson spotlight behind emblem */}
        <div
          className="pointer-events-none absolute w-[320px] h-[240px] rounded-full opacity-55"
          style={{
            background:
              'radial-gradient(circle, rgba(217,119,6,0.22) 0%, rgba(153,27,27,0.12) 45%, transparent 72%)',
          }}
          aria-hidden="true"
        />

        {/* Ornate CRAZY TIME Crest Emblem */}
        <svg
          viewBox="0 0 360 250"
          className="relative z-10 w-[285px] sm:w-[320px] h-auto drop-shadow-[0_14px_26px_rgba(0,0,0,0.62)] transition-transform duration-300 group-hover:scale-[1.02]"
          role="img"
          aria-label="CRAZY TIME"
        >
          <defs>
            <linearGradient id="ct-gold-rim" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF0A8" />
              <stop offset="32%" stopColor="#E6B23A" />
              <stop offset="70%" stopColor="#B87A18" />
              <stop offset="100%" stopColor="#7C4B0C" />
            </linearGradient>
            <linearGradient id="ct-gold-text" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF7B8" />
              <stop offset="38%" stopColor="#FFD24A" />
              <stop offset="76%" stopColor="#D69219" />
              <stop offset="100%" stopColor="#9B5E08" />
            </linearGradient>
            <linearGradient id="ct-silver-text" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="50%" stopColor="#E6E7EC" />
              <stop offset="100%" stopColor="#9CA3B5" />
            </linearGradient>
            <radialGradient id="ct-crimson-bg" cx="50%" cy="46%" r="58%">
              <stop offset="0%" stopColor="#9B1524" />
              <stop offset="68%" stopColor="#6F0C18" />
              <stop offset="100%" stopColor="#46050D" />
            </radialGradient>
            <clipPath id="ct-shield-clip">
              <path d="M56,96 Q180,68 304,96 Q312,135 288,182 Q245,222 180,224 Q115,222 72,182 Q48,135 56,96 Z" />
            </clipPath>
            <clipPath id="ct-fan-clip">
              <path d="M108,84 A82,66 0 0,1 252,84 L232,96 L128,96 Z" />
            </clipPath>
          </defs>

          {/* Left peeking red Coin Flip disc */}
          <g transform="translate(56, 134)">
            <ellipse cx="0" cy="0" rx="22" ry="30" fill="url(#ct-gold-rim)" />
            <ellipse cx="-2" cy="0" rx="16" ry="23" fill="#B91C1C" stroke="#5F0B0B" strokeWidth="1.5" />
            <ellipse cx="-2" cy="0" rx="10" ry="15" fill="#DC2626" opacity="0.85" />
            <circle cx="-13" cy="-21" r="1.8" fill="#FFF2B2" />
            <circle cx="-13" cy="21" r="1.8" fill="#FFF2B2" />
            <circle cx="-19" cy="0" r="1.8" fill="#FFF2B2" />
          </g>

          {/* Right peeking purple/yellow Pachinko disc */}
          <g transform="translate(304, 134)">
            <ellipse cx="0" cy="0" rx="22" ry="30" fill="url(#ct-gold-rim)" />
            <ellipse cx="2" cy="0" rx="16" ry="23" fill="#7E22CE" stroke="#4C1D95" strokeWidth="1.5" />
            <path d="M2,-22 L12,-10 L2,0 Z" fill="#FACC15" />
            <path d="M2,0 L16,8 L4,22 Z" fill="#FACC15" />
            <path d="M2,0 L-10,16 L-14,0 Z" fill="#FDE047" />
            <circle cx="13" cy="-21" r="1.8" fill="#FFF2B2" />
            <circle cx="13" cy="21" r="1.8" fill="#FFF2B2" />
            <circle cx="19" cy="0" r="1.8" fill="#FFF2B2" />
          </g>

          {/* Bottom peeking Cash Hunt target bullseye */}
          <g transform="translate(180, 214)">
            <circle cx="0" cy="0" r="24" fill="url(#ct-gold-rim)" />
            <circle cx="0" cy="0" r="19" fill="#0B1320" />
            <circle cx="0" cy="0" r="14.5" fill="#F5F3E7" />
            <circle cx="0" cy="0" r="10" fill="#2E7D96" />
            <circle cx="0" cy="0" r="5.5" fill="#F5C542" />
            <circle cx="0" cy="0" r="2.2" fill="#1F2937" />
          </g>

          {/* Top mini 5-wedge wheel crown */}
          <g>
            <path
              d="M99,87 A90,74 0 0,1 261,87 L240,104 L120,104 Z"
              fill="url(#ct-gold-rim)"
              stroke="#5A3405"
              strokeWidth="2.5"
            />
            <g clipPath="url(#ct-fan-clip)">
              {/* Wedge 1: 5 (Plum) */}
              <path d="M180,145 L100,66 L138,40 Z" fill="#7D3E63" stroke="#EAB844" strokeWidth="1.5" />
              {/* Wedge 2: 1 (Teal) */}
              <path d="M180,145 L138,40 L166,24 Z" fill="#3E8C9B" stroke="#EAB844" strokeWidth="1.5" />
              {/* Wedge 3: 2 (Ochre) */}
              <path d="M180,145 L166,24 L194,24 Z" fill="#B58B34" stroke="#EAB844" strokeWidth="1.5" />
              {/* Wedge 4: 5 (Rose) */}
              <path d="M180,145 L194,24 L222,40 Z" fill="#B86D7E" stroke="#EAB844" strokeWidth="1.5" />
              {/* Wedge 5: 10 (Lavender) */}
              <path d="M180,145 L222,40 L260,66 Z" fill="#68669F" stroke="#EAB844" strokeWidth="1.5" />

              {/* Inner mini wedge numerals */}
              <g fontFamily="Georgia, serif" fontWeight="900" fontSize="14" fill="#FFF7E2" textAnchor="middle">
                <text x="131" y="75" transform="rotate(-36 131 75)">5</text>
                <text x="155" y="61" transform="rotate(-17 155 61)">1</text>
                <text x="180" y="57">2</text>
                <text x="206" y="62" transform="rotate(17 206 62)">5</text>
                <text x="229" y="75" transform="rotate(36 229 75)">10</text>
              </g>
            </g>
            {/* Brass dome studs seated right on top gold arch bezel */}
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

          {/* Main ornate scalloped crimson crest */}
          <path
            d="M46,93 Q180,62 314,93 Q323,138 295,187 Q250,231 180,232 Q110,231 65,187 Q37,138 46,93 Z"
            fill="url(#ct-gold-rim)"
            stroke="#593306"
            strokeWidth="3"
          />
          <path
            d="M56,96 Q180,68 304,96 Q312,135 288,182 Q245,222 180,224 Q115,222 72,182 Q48,135 56,96 Z"
            fill="url(#ct-crimson-bg)"
            stroke="#FFF0A8"
            strokeWidth="1.2"
          />

          {/* Radial sunburst rays inside crimson shield */}
          <g clipPath="url(#ct-shield-clip)" opacity="0.22">
            {Array.from({ length: 14 }).map((_, i) => {
              const a1 = (i * 360) / 14;
              const a2 = a1 + 12;
              const rad = (deg: number) => (deg * Math.PI) / 180;
              return (
                <path
                  key={i}
                  d={`M180,145 L${180 + Math.cos(rad(a1)) * 190},${145 + Math.sin(rad(a1)) * 150} L${180 + Math.cos(rad(a2)) * 190},${145 + Math.sin(rad(a2)) * 150} Z`}
                  fill="#FFB8B8"
                />
              );
            })}
          </g>

          {/* Corner gold filigree curls & rivets */}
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

          {/* Gold CRAZY wordmark with dark extrusion */}
          <text
            x="170"
            y="160"
            textAnchor="middle"
            fontFamily="'Playfair Display', Georgia, 'Times New Roman', serif"
            fontWeight="900"
            fontSize="74"
            letterSpacing="-3"
            fill="#3B080A"
            stroke="#3B080A"
            strokeWidth="11"
            strokeLinejoin="round"
            transform="translate(2, 4)"
          >
            CRAZY
          </text>
          <text
            x="170"
            y="160"
            textAnchor="middle"
            fontFamily="'Playfair Display', Georgia, 'Times New Roman', serif"
            fontWeight="900"
            fontSize="74"
            letterSpacing="-3"
            fill="url(#ct-gold-text)"
            stroke="#7A3E04"
            strokeWidth="2.8"
            strokeLinejoin="round"
            style={{ paintOrder: 'stroke fill' }}
          >
            CRAZY
          </text>

          {/* Signature dangling golden skeleton key hanging off Y */}
          <g transform="translate(268, 126) rotate(4)">
            <circle cx="0" cy="0" r="8.5" fill="none" stroke="url(#ct-gold-text)" strokeWidth="4.2" />
            <circle cx="0" cy="0" r="8.5" fill="none" stroke="#6E3905" strokeWidth="0.9" />
            <rect x="-2.2" y="7.5" width="4.4" height="32" rx="2" fill="url(#ct-gold-text)" stroke="#6E3905" strokeWidth="0.9" />
            <path d="M2,27 L9,27 L9,31 L5,31 L5,34 L10,34 L10,38 L2,38 Z" fill="url(#ct-gold-text)" stroke="#6E3905" strokeWidth="0.9" />
          </g>

          {/* Decorative golden swoosh flourishes beside TIME */}
          <path d="M88,186 Q104,173 122,181" fill="none" stroke="url(#ct-gold-rim)" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M272,186 Q256,173 238,181" fill="none" stroke="url(#ct-gold-rim)" strokeWidth="3.5" strokeLinecap="round" />

          {/* Silver curved TIME wordmark */}
          <text
            x="180"
            y="206"
            textAnchor="middle"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontWeight="900"
            fontSize="38"
            letterSpacing="6"
            fill="#2B0408"
            stroke="#2B0408"
            strokeWidth="8"
            strokeLinejoin="round"
            transform="translate(1.5, 2.5)"
          >
            TIME
          </text>
          <text
            x="180"
            y="206"
            textAnchor="middle"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontWeight="900"
            fontSize="38"
            letterSpacing="6"
            fill="url(#ct-silver-text)"
            stroke="#4B5563"
            strokeWidth="1.5"
            strokeLinejoin="round"
            style={{ paintOrder: 'stroke fill' }}
          >
            TIME
          </text>
        </svg>

        {/* Glowing horizontal progress line with traveling starburst spark */}
        <div className="relative z-10 mt-3 w-[236px] h-8 flex items-center justify-center">
          <div
            className="w-full h-[1.5px] rounded-full"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,224,224,0.38) 18%, rgba(255,255,255,0.72) 50%, rgba(255,224,224,0.38) 82%, transparent 100%)',
            }}
          />
          <div
            className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex items-center justify-center transition-all duration-100 ease-linear"
            style={{ left: `${sparkLeftPct}%` }}
            aria-hidden="true"
          >
            {/* Glowing beam core right on the line */}
            <div className="w-12 h-[3px] rounded-full bg-white/85 blur-[0.8px]" />
            {/* Crisp starburst glint centered strictly on the beam (animation owns transform) */}
            <svg
              viewBox="0 0 32 32"
              className="absolute top-1/2 left-1/2 w-8 h-8 animate-ct-spark-spin drop-shadow-[0_0_8px_rgba(255,255,255,0.95)]"
            >
              <path
                d="M16,2 L18,13 L30,16 L18,19 L16,30 L14,19 L2,16 L14,13 Z"
                fill="#FFFFFF"
              />
              <path
                d="M16,8 L17.3,14.7 L24,16 L17.3,17.3 L16,24 L14.7,17.3 L8,16 L14.7,14.7 Z"
                fill="#FFF7C2"
                transform="rotate(45 16 16)"
              />
            </svg>
          </div>
        </div>

        {/* Powered by Evolution footer lockup */}
        <div className="relative z-10 mt-1 flex flex-col items-center">
          <span className="text-[11px] font-medium tracking-wide text-[#C4A6AA]">
            Powered by
          </span>
          <div className="mt-1 flex items-center gap-1.5 text-white">
            {/* Iconic Evolution wing mark */}
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white" aria-hidden="true">
              <path d="M5,4 C11,4 16,7.2 16,12 C16,16.8 11,20 5,20 C8.2,17.5 10.2,14.9 10.2,12 C10.2,9.1 8.2,6.5 5,4 Z" />
              <path d="M10.5,8 C13.8,8.5 16.5,10 18.5,12 C16.5,14 13.8,15.5 10.5,16 C12.4,14.7 13.4,13.4 13.4,12 C13.4,10.6 12.4,9.3 10.5,8 Z" opacity="0.92" />
            </svg>
            <span className="font-display font-bold text-[19px] tracking-[-0.02em] leading-none">
              Evolution
            </span>
          </div>
        </div>
      </button>
    </div>
  );
};
