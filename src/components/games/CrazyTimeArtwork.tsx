import React from 'react';
import { CrazySpot, WHEEL_SEGMENTS } from './crazyTimeEngine';

/**
 * Compact iconic result history badge rendered in the ribbon between the studio stage
 * and the betting grid (chamfered shields for 1/2/5/10, Coin Flip disc, Pachinko swirl,
 * Cash Hunt bullseye, tilted golden skeleton key for Crazy Time).
 */
export const HistoryBadgeIcon: React.FC<{ spot: CrazySpot; active?: boolean }> = ({
  spot,
  active = false,
}) => {
  const glow = active ? 'drop-shadow-[0_0_8px_rgba(254,240,138,0.95)] scale-110' : '';

  if (spot === '1' || spot === '2' || spot === '5' || spot === '10') {
    const palette: Record<'1' | '2' | '5' | '10', { fill: string; border: string; inner: string }> = {
      '1': { fill: '#4A9395', border: '#B9E7E5', inner: '#397375' },
      '2': { fill: '#8B6B29', border: '#EDD58F', inner: '#6D531E' },
      '5': { fill: '#9E5E70', border: '#E7B9C6', inner: '#7A4655' },
      '10': { fill: '#685D9C', border: '#CEC8F0', inner: '#50467A' },
    };
    const c = palette[spot];
    return (
      <svg viewBox="0 0 38 38" className={`w-8 h-8 shrink-0 transition-transform ${glow}`} aria-label={spot}>
        <path
          d="M9,5 H29 L33,10 V24 L19,34 L5,24 V10 Z"
          fill={c.border}
          stroke="#2E2208"
          strokeWidth="1.3"
        />
        <path d="M10.5,7.5 H27.5 L30.5,11.2 V22.8 L19,31 L7.5,22.8 V11.2 Z" fill={c.fill} />
        <path
          d="M12,9 H26 L28.5,12 V22 L19,28.8 L9.5,22 V12 Z"
          fill={c.inner}
          opacity="0.45"
        />
        <text
          x="19"
          y="23"
          textAnchor="middle"
          fontFamily="Georgia, serif"
          fontWeight="900"
          fontSize={spot === '10' ? '13.5' : '16'}
          fill="#FFFFFF"
        >
          {spot}
        </text>
      </svg>
    );
  }

  if (spot === 'COIN_FLIP') {
    return (
      <svg viewBox="0 0 38 38" className={`w-8 h-8 shrink-0 ${glow}`} aria-label="Coin Flip">
        <circle cx="19" cy="19" r="15" fill="#FDE68A" stroke="#1E3A8A" strokeWidth="1.5" />
        <circle cx="19" cy="19" r="12" fill="#2563EB" />
        <circle cx="19" cy="19" r="7.2" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.4" />
      </svg>
    );
  }

  if (spot === 'PACHINKO') {
    return (
      <svg viewBox="0 0 38 38" className={`w-8 h-8 shrink-0 ${glow}`} aria-label="Pachinko">
        <circle cx="19" cy="19" r="15" fill="#FDE047" stroke="#6B21A8" strokeWidth="1.5" />
        <circle cx="19" cy="19" r="12.5" fill="#9333EA" />
        <path d="M19,6.5 L29,13 L19,19 Z" fill="#FACC15" />
        <path d="M19,19 L31.5,21 L23,31 Z" fill="#FDE047" />
        <path d="M19,19 L11,29 L6.5,19 Z" fill="#FACC15" />
        <circle cx="19" cy="19" r="3" fill="#FFF7C2" />
      </svg>
    );
  }

  if (spot === 'CASH_HUNT') {
    return (
      <svg viewBox="0 0 38 38" className={`w-8 h-8 shrink-0 ${glow}`} aria-label="Cash Hunt">
        <circle cx="19" cy="19" r="15" fill="#1F2937" stroke="#86EFAC" strokeWidth="1.5" />
        <circle cx="19" cy="19" r="11.5" fill="#F8FAFC" />
        <circle cx="19" cy="19" r="8" fill="#0EA5E9" />
        <circle cx="19" cy="19" r="4.5" fill="#F43F5E" />
        <circle cx="19" cy="19" r="1.8" fill="#FEF08A" />
      </svg>
    );
  }

  // CRAZY_TIME tilted golden skeleton key
  return (
    <svg
      viewBox="0 0 38 38"
      className={`w-8 h-8 shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)] ${glow}`}
      aria-label="Crazy Time"
    >
      <defs>
        <linearGradient id="hist-key-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF7B8" />
          <stop offset="48%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>
      <g transform="rotate(42 19 19)">
        <circle cx="19" cy="10" r="6" fill="none" stroke="url(#hist-key-g)" strokeWidth="3.2" />
        <circle cx="19" cy="10" r="6" fill="none" stroke="#713F12" strokeWidth="0.7" />
        <rect x="17.2" y="15.5" width="3.6" height="17" rx="1.6" fill="url(#hist-key-g)" stroke="#713F12" strokeWidth="0.6" />
        <path d="M20.5,25 L26,25 L26,28 L23,28 L23,30 L26,30 L26,32.5 L20.5,32.5 Z" fill="url(#hist-key-g)" stroke="#713F12" strokeWidth="0.6" />
      </g>
    </svg>
  );
};

/**
 * Exact Evolution-style number card art (1, 2, 5, 10) with chamfered inner border,
 * corner stars, dark crest shield, bold serif numeral, and "PAYS XX" pill strip.
 */
export const NumberBetCardArt: React.FC<{
  spot: '1' | '2' | '5' | '10';
  paysLabel: string;
}> = ({ spot, paysLabel }) => {
  const styles: Record<
    '1' | '2' | '5' | '10',
    { frame: string; bg: string; inner: string; shield: string; star: string }
  > = {
    '1': {
      frame: '#B5DFD9',
      bg: '#6C9892',
      inner: '#89B4AE',
      shield: '#3B5C5A',
      star: '#C9ECE7',
    },
    '2': {
      frame: '#EFE0A9',
      bg: '#A99153',
      inner: '#C2AC6E',
      shield: '#6E5A28',
      star: '#F7ECBF',
    },
    '5': {
      frame: '#EBC8CF',
      bg: '#A9848B',
      inner: '#C29EA5',
      shield: '#6E4C53',
      star: '#F4DAE0',
    },
    '10': {
      frame: '#CFCBEB',
      bg: '#86809F',
      inner: '#A19BBA',
      shield: '#534F6D',
      star: '#DEDBF4',
    },
  };
  const s = styles[spot];

  return (
    <div
      className="relative w-full h-full rounded-[3px] overflow-hidden"
      style={{
        backgroundColor: s.bg,
        boxShadow: `inset 0 0 0 4px ${s.frame}, 0 2px 6px rgba(0,0,0,0.28)`,
      }}
    >
      {/* Subtle diagonal satin shine */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(145deg, rgba(255,255,255,0.18) 0%, transparent 45%, rgba(0,0,0,0.12) 100%)',
        }}
      />

      {/* Chamfered inner SVG border + 4-point sparkles + dark shield crest */}
      <svg viewBox="0 0 200 112" className="w-full h-full" preserveAspectRatio="none">
        <path
          d="M16,12 H184 Q188,18 192,22 V90 Q188,94 184,100 H16 Q12,94 8,90 V22 Q12,18 16,12 Z"
          fill="none"
          stroke={s.inner}
          strokeWidth="2.5"
        />
        {/* Left & Right 4-point diamond stars */}
        <path d="M36,48 L39,55 L46,58 L39,61 L36,68 L33,61 L26,58 L33,55 Z" fill={s.star} opacity="0.88" />
        <path d="M164,48 L167,55 L174,58 L167,61 L164,68 L161,61 L154,58 L161,55 Z" fill={s.star} opacity="0.88" />
      </svg>

      {/* Center dark crest shield with bold white serif numeral */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center pb-1.5">
        <svg viewBox="0 0 92 104" className="h-[80%] w-auto drop-shadow-[0_2px_3px_rgba(0,0,0,0.35)]">
          <path
            d="M12,14 Q46,4 80,14 L84,26 V64 Q80,82 46,98 Q12,82 8,64 V26 Z"
            fill={s.frame}
            opacity="0.92"
          />
          <path
            d="M16,19 Q46,10 76,19 L79,28 V62 Q75,78 46,92 Q17,78 13,62 V28 Z"
            fill={s.shield}
          />
          <text
            x="46"
            y="66"
            textAnchor="middle"
            fontFamily="'Playfair Display', Georgia, 'Times New Roman', serif"
            fontWeight="900"
            fontSize={spot === '10' ? '40' : '48'}
            letterSpacing={spot === '10' ? '-2' : '0'}
            fill="#FFFFFF"
          >
            {spot}
          </text>
        </svg>
      </div>

      {/* Bottom centered dark "PAYS XX" label bar */}
      <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 px-2.5 py-[1px] bg-[#3E3219]/90 text-[#F7E8BD] text-[9px] sm:text-[10px] font-display font-bold tracking-[0.06em] whitespace-nowrap rounded-t-[2px]">
        {paysLabel}
      </div>
    </div>
  );
};

/**
 * Exact Evolution-style carnival admission ticket art for Bonus Games:
 * left perforated stub + mini emblem + sunburst ticket body + notch + BONUS GAME pill.
 */
export const BonusTicketCardArt: React.FC<{
  spot: 'COIN_FLIP' | 'PACHINKO' | 'CASH_HUNT' | 'CRAZY_TIME';
}> = ({ spot }) => {
  const cfg = {
    COIN_FLIP: {
      base: '#3E7193',
      ray: '#5089AE',
      border: '#D6D9B2',
      shape: 'dot',
    },
    PACHINKO: {
      base: '#8D3E84',
      ray: '#A6529D',
      border: '#E9C878',
      shape: 'tri',
    },
    CASH_HUNT: {
      base: '#4C7A3E',
      ray: '#62934E',
      border: '#E4D88B',
      shape: 'star',
    },
    CRAZY_TIME: {
      base: '#A0363F',
      ray: '#B94A54',
      border: '#EFD089',
      shape: 'diamond',
    },
  }[spot];

  return (
    <div
      className="relative w-full h-full rounded-[3px] overflow-hidden"
      style={{
        backgroundColor: cfg.base,
        boxShadow: '0 2px 6px rgba(0,0,0,0.32)',
      }}
    >
      {/* Sunburst stripes */}
      <svg viewBox="0 0 220 112" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
        <g opacity="0.65">
          {Array.from({ length: 16 }).map((_, i) => {
            const a1 = (i * 360) / 16;
            const a2 = a1 + 11.5;
            const rad = (d: number) => (d * Math.PI) / 180;
            return (
              <path
                key={i}
                d={`M124,56 L${124 + Math.cos(rad(a1)) * 180},${56 + Math.sin(rad(a1)) * 140} L${124 + Math.cos(rad(a2)) * 180},${56 + Math.sin(rad(a2)) * 140} Z`}
                fill={cfg.ray}
              />
            );
          })}
        </g>

        {/* Outer ticket golden frame */}
        <rect x="4" y="4" width="212" height="104" fill="none" stroke={cfg.border} strokeWidth="2.5" rx="2" />
        <rect x="8" y="8" width="204" height="96" fill="none" stroke={cfg.border} strokeWidth="1" opacity="0.7" />

        {/* Left stub divider & dotted perforation line */}
        <line x1="42" y1="4" x2="42" y2="108" stroke={cfg.border} strokeWidth="2" />
        <line
          x1="46"
          y1="7"
          x2="46"
          y2="105"
          stroke={cfg.border}
          strokeWidth="2.2"
          strokeDasharray="2.5 5"
          strokeLinecap="round"
        />
        {/* Semi-circular ticket cut notches */}
        <circle cx="218" cy="56" r="10" fill="#9E8225" />
        <circle cx="218" cy="56" r="10" fill="none" stroke={cfg.border} strokeWidth="1.5" />
      </svg>

      {/* Left stub mini icon & corner ornaments */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-[20%] flex flex-col items-center justify-between py-2">
        <span className="w-2.5 h-2.5 rounded-full bg-[#F5DE93]/90 inline-block" />
        <div className="w-7 h-7 flex items-center justify-center">
          <HistoryBadgeIcon spot={spot} />
        </div>
        <span className="w-2.5 h-2.5 rounded-full bg-[#F5DE93]/90 inline-block" />
      </div>

      {/* Main right logo art */}
      <div className="pointer-events-none absolute inset-y-0 left-[21%] right-[4%] flex items-center justify-center pb-2">
        {spot === 'COIN_FLIP' && (
          <svg viewBox="0 0 140 72" className="w-[88%] h-auto drop-shadow-[0_2px_3px_rgba(0,0,0,0.5)]">
            <text
              x="70"
              y="33"
              textAnchor="middle"
              fontFamily="Georgia, serif"
              fontWeight="900"
              fontSize="29"
              letterSpacing="1"
              fill="#FACC15"
              stroke="#451A03"
              strokeWidth="2.8"
              style={{ paintOrder: 'stroke fill' }}
            >
              COIN
            </text>
            <circle cx="62.5" cy="23" r="6.8" fill="#DC2626" stroke="#FEF08A" strokeWidth="1.9" />
            <text
              x="70"
              y="62"
              textAnchor="middle"
              fontFamily="Georgia, serif"
              fontWeight="900"
              fontSize="29"
              letterSpacing="1"
              fill="#FACC15"
              stroke="#451A03"
              strokeWidth="2.8"
              style={{ paintOrder: 'stroke fill' }}
            >
              FLIP
            </text>
          </svg>
        )}

        {spot === 'PACHINKO' && (
          <svg viewBox="0 0 150 68" className="w-[96%] h-auto drop-shadow-[0_2px_3px_rgba(0,0,0,0.5)]">
            <circle cx="88" cy="18" r="7.5" fill="#A855F7" stroke="#FEF08A" strokeWidth="1.8" />
            <path d="M88,10.5 L95,16 L88,18 Z" fill="#FACC15" />
            <path d="M88,18 L92,24 L83,23 Z" fill="#FDE047" />
            <text
              x="75"
              y="48"
              textAnchor="middle"
              fontFamily="'Brush Script MT', Georgia, serif"
              fontStyle="italic"
              fontWeight="900"
              fontSize="35"
              fill="#FDE047"
              stroke="#581C87"
              strokeWidth="3.5"
              style={{ paintOrder: 'stroke fill' }}
            >
              Pachinko
            </text>
          </svg>
        )}

        {spot === 'CASH_HUNT' && (
          <svg viewBox="0 0 144 72" className="w-[90%] h-auto drop-shadow-[0_2px_3px_rgba(0,0,0,0.55)]">
            <text
              x="72"
              y="32"
              textAnchor="middle"
              fontFamily="Impact, 'Outfit', sans-serif"
              fontWeight="900"
              fontSize="29"
              letterSpacing="1.5"
              fill="#FACC15"
              stroke="#1A2E05"
              strokeWidth="3"
              style={{ paintOrder: 'stroke fill' }}
            >
              CASH
            </text>
            <text
              x="72"
              y="62"
              textAnchor="middle"
              fontFamily="Impact, 'Outfit', sans-serif"
              fontWeight="900"
              fontSize="29"
              letterSpacing="2.5"
              fill="#FACC15"
              stroke="#1A2E05"
              strokeWidth="3"
              style={{ paintOrder: 'stroke fill' }}
            >
              HUNT
            </text>
            <circle cx="67.5" cy="51.5" r="8.4" fill="#1F2937" stroke="#FFFFFF" strokeWidth="1.5" />
            <circle cx="67.5" cy="51.5" r="5.5" fill="#0EA5E9" />
            <circle cx="67.5" cy="51.5" r="2.5" fill="#EF4444" />
          </svg>
        )}

        {spot === 'CRAZY_TIME' && (
          <svg viewBox="0 0 154 78" className="w-[92%] h-auto drop-shadow-[0_2px_4px_rgba(0,0,0,0.58)]">
            <path d="M40,26 A40,24 0 0,1 114,26 Z" fill="#FACC15" stroke="#5C1317" strokeWidth="1.8" />
            <path d="M77,26 L44,24 L60,12 Z" fill="#2E7D96" />
            <path d="M77,26 L60,12 L94,12 Z" fill="#B58B34" />
            <path d="M77,26 L94,12 L110,24 Z" fill="#9E5E70" />
            <text
              x="72"
              y="50"
              textAnchor="middle"
              fontFamily="Georgia, serif"
              fontWeight="900"
              fontSize="31"
              fill="#FFE366"
              stroke="#450A0A"
              strokeWidth="3.5"
              style={{ paintOrder: 'stroke fill' }}
            >
              CRAZY
            </text>
            <text
              x="77"
              y="70"
              textAnchor="middle"
              fontFamily="Georgia, serif"
              fontWeight="900"
              fontSize="19"
              letterSpacing="3"
              fill="#FFFFFF"
              stroke="#450A0A"
              strokeWidth="2.5"
              style={{ paintOrder: 'stroke fill' }}
            >
              TIME
            </text>
          </svg>
        )}
      </div>

      {/* Bottom centered "BONUS GAME" pill bar */}
      <div className="pointer-events-none absolute bottom-0 left-[55%] -translate-x-1/2 px-2.5 py-[1px] bg-[#3E3219]/92 text-[#F7E8BD] text-[8.5px] sm:text-[9.5px] font-display font-bold tracking-[0.06em] whitespace-nowrap rounded-t-[2px]">
        BONUS GAME
      </div>
    </div>
  );
};

/**
 * Floating circular multi-bet chip orb placed at the intersection of the 4 number cards
 * and at the intersection of the 4 bonus game tickets (exact Evolution quick-bet UX).
 */
export const MultiBetOrb: React.FC<{
  variant: 'numbers' | 'bonus';
  onClick: () => void;
  disabled?: boolean;
  label: string;
}> = ({ variant, onClick, disabled, label }) => {
  const outerGlow =
    variant === 'numbers'
      ? 'from-[#F4A4C0] via-[#F2D56C] to-[#74B9BA]'
      : 'from-[#A5D376] via-[#E5B85B] to-[#C87AC0]';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`group absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-[52px] h-[52px] rounded-full p-[4px] bg-gradient-to-tr ${outerGlow} shadow-[0_0_0_3px_rgba(255,255,255,0.22),0_4px_14px_rgba(0,0,0,0.45)] active:scale-90 transition-transform disabled:opacity-60`}
    >
      <div className="relative w-full h-full rounded-full bg-gradient-to-b from-[#66786A] via-[#4C5C50] to-[#3B493E] border-2 border-[#FDF5DC]/85 flex items-center justify-center overflow-hidden">
        {/* 4 directional corner triangles */}
        <span className="absolute top-1 left-1 w-0 h-0 border-t-[4px] border-r-[4px] border-t-[#FEF08A] border-r-transparent opacity-80" />
        <span className="absolute top-1 right-1 w-0 h-0 border-t-[4px] border-l-[4px] border-t-[#FEF08A] border-l-transparent opacity-80" />
        <span className="absolute bottom-1 left-1 w-0 h-0 border-b-[4px] border-r-[4px] border-b-[#FEF08A] border-r-transparent opacity-80" />
        <span className="absolute bottom-1 right-1 w-0 h-0 border-b-[4px] border-l-[4px] border-b-[#FEF08A] border-l-transparent opacity-80" />

        {/* Inner white casino chip mark */}
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow group-hover:scale-110 transition-transform">
          <circle cx="12" cy="12" r="9.5" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1" />
          <circle cx="12" cy="12" r="6" fill="none" stroke="#475569" strokeWidth="1.6" strokeDasharray="3 2.2" />
          <circle cx="12" cy="12" r="2.6" fill="#475569" />
        </svg>
      </div>
    </button>
  );
};

/**
 * Exact 54-segment spinning Evolution Crazy Time wheel with golden rim, brass pegs,
 * authentic slice order, and the real photo CRAZY TIME red/gold center hub locked upright.
 * Memoized so betting timer/chat updates never re-render the 54 wedges.
 */
export const CrazyTimeStudioWheel = React.memo<{
  rotation: number;
  spinning: boolean;
  wheelSvgRef?: React.RefObject<SVGSVGElement | null>;
  flapperRef?: React.RefObject<HTMLDivElement | null>;
  onClick?: () => void;
}>(({ rotation, spinning, wheelSvgRef, flapperRef, onClick }) => {
  const total = WHEEL_SEGMENTS.length;
  const sliceDeg = 360 / total;
  const rOuter = 192;
  const cx = 200;
  const cy = 200;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Spin Crazy Time wheel"
      className="relative w-full h-full flex items-center justify-center focus:outline-none select-none"
    >
      {/* Outer golden shadow halo */}
      <div
        className="relative w-full h-full rounded-full p-[3.2%]"
        style={{
          background:
            'radial-gradient(circle, #3F2103 60%, #D99B26 78%, #FFE88A 90%, #8C550A 100%)',
          boxShadow: '0 8px 28px rgba(0,0,0,0.65), 0 0 24px rgba(251,191,36,0.38)',
        }}
      >
        <svg
          ref={wheelSvgRef}
          viewBox="0 0 400 400"
          className="w-full h-full rounded-full will-change-transform transform-gpu"
          style={{
            transform: `rotate(${rotation}deg)`,
          }}
        >
          {/* Outer dark rim line */}
          <circle cx={cx} cy={cy} r={rOuter + 5} fill="#2A1702" />
          <circle cx={cx} cy={cy} r={rOuter + 1} fill="#E6B23A" />

          {/* 54 crisp segments */}
          {WHEEL_SEGMENTS.map((seg) => {
            const startRad = ((seg.index * sliceDeg - 90) * Math.PI) / 180;
            const endRad = (((seg.index + 1) * sliceDeg - 90) * Math.PI) / 180;
            const x1 = cx + rOuter * Math.cos(startRad);
            const y1 = cy + rOuter * Math.sin(startRad);
            const x2 = cx + rOuter * Math.cos(endRad);
            const y2 = cy + rOuter * Math.sin(endRad);
            const midDeg = seg.index * sliceDeg + sliceDeg / 2;

            const isBonus =
              seg.spot === 'COIN_FLIP' ||
              seg.spot === 'PACHINKO' ||
              seg.spot === 'CASH_HUNT' ||
              seg.spot === 'CRAZY_TIME';

            return (
              <g key={seg.index}>
                <path
                  d={`M${cx},${cy} L${x1.toFixed(2)},${y1.toFixed(2)} A${rOuter},${rOuter} 0 0,1 ${x2.toFixed(2)},${y2.toFixed(2)} Z`}
                  fill={seg.wedgeColor}
                  stroke="#F7E39B"
                  strokeWidth="0.9"
                />
                <g transform={`rotate(${midDeg} ${cx} ${cy})`}>
                  {!isBonus ? (
                    <>
                      <rect
                        x={cx - 8.5}
                        y={cy - rOuter + 10}
                        width="17"
                        height="21"
                        rx="3.5"
                        fill={seg.badgeColor}
                        stroke="#FFF5C2"
                        strokeWidth="1.2"
                      />
                      <text
                        x={cx}
                        y={cy - rOuter + 24.5}
                        textAnchor="middle"
                        fontFamily="Georgia, serif"
                        fontWeight="900"
                        fontSize={seg.spot === '10' ? '9.5' : '12'}
                        fill="#FFFFFF"
                      >
                        {seg.spot}
                      </text>
                    </>
                  ) : (
                    <>
                      {/* Outer dot/icon for bonus slice */}
                      <circle
                        cx={cx}
                        cy={cy - rOuter + 18}
                        r="6.2"
                        fill={
                          seg.spot === 'COIN_FLIP'
                            ? '#DC2626'
                            : seg.spot === 'PACHINKO'
                              ? '#FACC15'
                              : seg.spot === 'CASH_HUNT'
                                ? '#F8FAFC'
                                : '#FFE66D'
                        }
                        stroke="#FFFBEB"
                        strokeWidth="1.4"
                      />
                      <text
                        x={cx}
                        y={cy - rOuter + 58}
                        textAnchor="middle"
                        fontFamily="Outfit, sans-serif"
                        fontWeight="900"
                        fontSize="7.4"
                        letterSpacing="0.3"
                        fill="#FFEFA6"
                        stroke="#1E1B18"
                        strokeWidth="1.4"
                        style={{ paintOrder: 'stroke fill' }}
                        transform={`rotate(-90 ${cx} ${cy - rOuter + 58})`}
                      >
                        {seg.spot === 'COIN_FLIP'
                          ? 'COIN FLIP'
                          : seg.spot === 'CASH_HUNT'
                            ? 'CASH HUNT'
                            : seg.spot === 'PACHINKO'
                              ? 'PACHINKO'
                              : 'CRAZY TIME'}
                      </text>
                    </>
                  )}
                </g>
              </g>
            );
          })}

          {/* 54 golden separator pegs */}
          {WHEEL_SEGMENTS.map((seg) => {
            const pegRad = ((seg.index * sliceDeg - 90) * Math.PI) / 180;
            const px = cx + (rOuter + 0.5) * Math.cos(pegRad);
            const py = cy + (rOuter + 0.5) * Math.sin(pegRad);
            return (
              <circle
                key={`peg-${seg.index}`}
                cx={px.toFixed(2)}
                cy={py.toFixed(2)}
                r="2.6"
                fill="#FFF4AE"
                stroke="#7A4908"
                strokeWidth="0.7"
              />
            );
          })}
        </svg>

        {/* Original photo-grade crimson/emerald/gold ROYAL SPIN center medallion hub */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <svg
            viewBox="0 0 140 140"
            className="w-[34%] h-[34%] drop-shadow-[0_5px_12px_rgba(0,0,0,0.75)]"
            role="img"
            aria-label="Royal Spin center emblem"
          >
            <defs>
              <linearGradient id="hub-gold-bezel" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFF7C2" />
                <stop offset="40%" stopColor="#E6B23A" />
                <stop offset="78%" stopColor="#A16207" />
                <stop offset="100%" stopColor="#FDE047" />
              </linearGradient>
              <radialGradient id="hub-enamel" cx="50%" cy="42%" r="60%">
                <stop offset="0%" stopColor="#B91C1C" />
                <stop offset="62%" stopColor="#7F1D1D" />
                <stop offset="100%" stopColor="#3B0718" />
              </radialGradient>
            </defs>
            <circle cx="70" cy="70" r="66" fill="url(#hub-gold-bezel)" stroke="#451A03" strokeWidth="3.5" />
            <circle cx="70" cy="70" r="56" fill="url(#hub-enamel)" stroke="#FEF08A" strokeWidth="1.5" />
            <circle cx="70" cy="70" r="49" fill="none" stroke="#FACC15" strokeWidth="0.9" strokeDasharray="3 4" opacity="0.7" />
            {/* Tiny diamond stud rivets around bezel */}
            {Array.from({ length: 12 }).map((_, i) => {
              const rad = ((i * 30 - 90) * Math.PI) / 180;
              return (
                <circle
                  key={i}
                  cx={70 + 61 * Math.cos(rad)}
                  cy={70 + 61 * Math.sin(rad)}
                  r="2.2"
                  fill="#FFFBEB"
                />
              );
            })}
            {/* Crown gem icon */}
            <path d="M56,42 L61,32 L70,38 L79,32 L84,42 Z" fill="#FDE047" stroke="#713F12" strokeWidth="1" />
            <text
              x="70"
              y="72"
              textAnchor="middle"
              fontFamily="'Playfair Display', Georgia, serif"
              fontWeight="900"
              fontSize="26"
              letterSpacing="1"
              fill="#FEF08A"
              stroke="#450A0A"
              strokeWidth="2.8"
              style={{ paintOrder: 'stroke fill' }}
            >
              ROYAL
            </text>
            <text
              x="70"
              y="98"
              textAnchor="middle"
              fontFamily="Georgia, serif"
              fontWeight="900"
              fontSize="20"
              letterSpacing="3.5"
              fill="#FFFFFF"
              stroke="#450A0A"
              strokeWidth="2.2"
              style={{ paintOrder: 'stroke fill' }}
            >
              SPIN
            </text>
          </svg>
        </div>
      </div>

      {/* Top golden diamond flapper pointer (physically deflected by every passing peg!) */}
      <div
        ref={flapperRef}
        className={`pointer-events-none absolute -top-2.5 left-1/2 z-20 origin-[50%_18%] will-change-transform ${
          spinning && !flapperRef ? 'animate-ct-flapper-tick' : ''
        }`}
        style={{ transform: 'translateX(-50%) rotate(0deg)' }}
      >
        <svg viewBox="0 0 36 32" className="w-7 h-6 lg:w-10 lg:h-9 drop-shadow-[0_4px_7px_rgba(0,0,0,0.8)]">
          <path
            d="M18,2 L32,8 L18,30 L4,8 Z"
            fill="#FDE047"
            stroke="#78350F"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M18,6 L26,10 L18,24 L10,10 Z" fill="#DC2626" />
        </svg>
      </div>
    </button>
  );
});

CrazyTimeStudioWheel.displayName = 'CrazyTimeStudioWheel';
