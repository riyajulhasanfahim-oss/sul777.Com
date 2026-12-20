import React from 'react';
import { CohCell, CohSymbolId } from './callOfHonorEngine';

export const COH_ASSET_PATHS = {
  battlefieldBg: '/src/assets/images/coh_battlefield_bg_1797592600950.jpg',
  commander: '/src/assets/images/coh_char_commander_1797592601242.jpg',
  specialist: '/src/assets/images/coh_char_specialist_1797592601342.jpg',
  trooper: '/src/assets/images/coh_char_trooper_1797592601950.jpg',
  carbine: '/src/assets/images/coh_weapon_carbine_1797592602417.jpg',
  crate: '/src/assets/images/coh_supply_crate_1797592602230.jpg',
} as const;

const RANK_SVG_STYLE: Record<
  'A' | 'K' | 'Q' | 'J',
  { topColor: string; midColor: string; botColor: string; stroke: string; shadow: string }
> = {
  A: {
    topColor: '#FFE099',
    midColor: '#F48A2C',
    botColor: '#9E380B',
    stroke: '#4B1603',
    shadow: 'rgba(249,115,22,0.45)',
  },
  K: {
    topColor: '#FFF3AE',
    midColor: '#F5B82E',
    botColor: '#995807',
    stroke: '#452302',
    shadow: 'rgba(245,158,11,0.45)',
  },
  Q: {
    topColor: '#F2F9B3',
    midColor: '#BAC536',
    botColor: '#566411',
    stroke: '#252B06',
    shadow: 'rgba(163,230,53,0.35)',
  },
  J: {
    topColor: '#DCEEFF',
    midColor: '#69A4D8',
    botColor: '#254C73',
    stroke: '#0E2236',
    shadow: 'rgba(56,189,248,0.38)',
  },
};

export const CohRankEmblem: React.FC<{ rank: 'A' | 'K' | 'Q' | 'J'; compact?: boolean }> = ({
  rank,
  compact = false,
}) => {
  const palette = RANK_SVG_STYLE[rank];
  const gradId = `coh-rank-grad-${rank}-${compact ? 'c' : 'f'}`;
  const bevelId = `coh-rank-bevel-${rank}-${compact ? 'c' : 'f'}`;

  return (
    <svg
      viewBox="0 0 100 100"
      className="w-[82%] h-[82%] drop-shadow-[0_3px_5px_rgba(0,0,0,0.8)] select-none"
      aria-label={rank}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.topColor} />
          <stop offset="48%" stopColor={palette.midColor} />
          <stop offset="100%" stopColor={palette.botColor} />
        </linearGradient>
        <linearGradient id={bevelId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      {/* Military stencil corner brackets */}
      <path
        d="M12 24 L12 12 L24 12 M76 12 L88 12 L88 24 M12 76 L12 88 L24 88 M76 88 L88 88 L88 76"
        fill="none"
        stroke={palette.topColor}
        strokeOpacity="0.28"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <text
        x="50"
        y="72"
        textAnchor="middle"
        fontFamily="Impact, 'Arial Black', sans-serif"
        fontWeight="900"
        fontSize="68"
        fill={palette.stroke}
        stroke={palette.stroke}
        strokeWidth="10"
        strokeLinejoin="round"
        transform="translate(0,3)"
      >
        {rank}
      </text>
      <text
        x="50"
        y="72"
        textAnchor="middle"
        fontFamily="Impact, 'Arial Black', sans-serif"
        fontWeight="900"
        fontSize="68"
        fill={`url(#${gradId})`}
        stroke={palette.topColor}
        strokeWidth="1.6"
        strokeLinejoin="round"
      >
        {rank}
      </text>
      <text
        x="50"
        y="72"
        textAnchor="middle"
        fontFamily="Impact, 'Arial Black', sans-serif"
        fontWeight="900"
        fontSize="68"
        fill={`url(#${bevelId})`}
        opacity="0.45"
      >
        {rank}
      </text>
    </svg>
  );
};

export const CohScatterEmblem: React.FC = () => (
  <div className="relative w-full h-full flex items-center justify-center rounded-md overflow-hidden bg-gradient-to-b from-[#692205] via-[#B44B09] to-[#4A1202] border border-amber-400/80 shadow-[inset_0_0_12px_rgba(253,186,116,0.7)]">
    {/* Fiery sunburst radial backdrop */}
    <div
      className="absolute inset-0 opacity-75"
      style={{
        background:
          'radial-gradient(circle at 50% 42%, #FEF08A 0%, #F97316 42%, #7C2D12 85%)',
      }}
    />
    {/* Tactical bomber / cargo jet SVG */}
    <svg
      viewBox="0 0 120 96"
      className="relative z-10 w-[92%] h-[78%] -mt-2 drop-shadow-[0_3px_4px_rgba(0,0,0,0.85)]"
      aria-label="Scatter Bomber"
    >
      <defs>
        <linearGradient id="coh-jet-fuselage" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFE082" />
          <stop offset="45%" stopColor="#C27824" />
          <stop offset="100%" stopColor="#4A270B" />
        </linearGradient>
        <linearGradient id="coh-jet-wing" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#5B2F0C" />
        </linearGradient>
      </defs>
      {/* Flame trails */}
      <path d="M16 48 L3 42 L10 50 L2 55 L18 54 Z" fill="#FDE047" opacity="0.9" />
      {/* Tail fin */}
      <path
        d="M22 39 L14 19 L29 21 L38 39 Z"
        fill="url(#coh-jet-wing)"
        stroke="#2C1303"
        strokeWidth="2"
      />
      {/* Back wing */}
      <path
        d="M46 37 L30 14 L51 15 L69 36 Z"
        fill="url(#coh-jet-wing)"
        stroke="#2C1303"
        strokeWidth="2"
      />
      {/* Main fuselage */}
      <path
        d="M17 44 C32 34, 68 33, 94 40 L108 47 C99 54, 70 58, 25 53 Z"
        fill="url(#coh-jet-fuselage)"
        stroke="#271103"
        strokeWidth="2.2"
      />
      {/* Cockpit glass */}
      <path
        d="M78 39 L94 42 L89 47 L75 45 Z"
        fill="#1E293B"
        stroke="#FDE68A"
        strokeWidth="1.2"
      />
      {/* Front sweeping wing */}
      <path
        d="M44 48 L22 72 L47 73 L74 51 Z"
        fill="url(#coh-jet-wing)"
        stroke="#2C1303"
        strokeWidth="2.2"
      />
      {/* Propellers / turbine rings */}
      <ellipse cx="42" cy="61" rx="4.5" ry="9" fill="#FEF08A" opacity="0.65" />
      <ellipse cx="59" cy="56" rx="4" ry="8" fill="#FEF08A" opacity="0.55" />
    </svg>
    {/* Glowing SCATTER plaque */}
    <div className="absolute bottom-0 inset-x-0 z-20 bg-gradient-to-b from-[#FFE680] via-[#E59217] to-[#7D3204] border-t border-yellow-200/80 py-[1px] text-center shadow-[0_-2px_6px_rgba(0,0,0,0.6)]">
      <span className="block font-display font-black tracking-wider text-[9px] sm:text-[10px] leading-none text-[#2A0E01] drop-shadow-[0_1px_0_rgba(255,244,180,0.75)]">
        SCATTER
      </span>
    </div>
  </div>
);

export const CohTacticalRifleRailSvg: React.FC = () => (
  <svg
    viewBox="0 0 220 96"
    className="w-full h-full drop-shadow-[0_6px_10px_rgba(0,0,0,0.85)] pointer-events-none select-none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="coh-gun-metal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#64748B" />
        <stop offset="32%" stopColor="#334155" />
        <stop offset="70%" stopColor="#1E293B" />
        <stop offset="100%" stopColor="#090D16" />
      </linearGradient>
      <linearGradient id="coh-gun-accent" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#94A3B8" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
    </defs>
    {/* Muzzle & Barrel */}
    <rect x="6" y="34" width="38" height="7" rx="1.5" fill="url(#coh-gun-metal)" />
    <rect x="2" y="32" width="12" height="11" rx="2" fill="#1E293B" stroke="#475569" strokeWidth="1" />
    {/* Handguard / Picatinny rail */}
    <path
      d="M42 26 L124 22 L128 45 L42 45 Z"
      fill="url(#coh-gun-metal)"
      stroke="#0F172A"
      strokeWidth="1.5"
    />
    <rect x="48" y="21" width="76" height="4" rx="1" fill="url(#coh-gun-accent)" />
    {/* Iron sight & Optic mount */}
    <path d="M56 21 L62 10 L70 10 L72 21 Z" fill="#1E293B" stroke="#64748B" strokeWidth="1" />
    <rect x="128" y="13" width="38" height="13" rx="2" fill="#1E293B" stroke="#94A3B8" strokeWidth="1" />
    {/* Upper & Lower receiver */}
    <path
      d="M118 24 L216 20 L216 58 L178 60 L166 88 L142 88 L146 60 L114 55 Z"
      fill="url(#coh-gun-metal)"
      stroke="#090D16"
      strokeWidth="1.5"
    />
    {/* Magazine */}
    <path
      d="M90 45 L114 45 L106 86 L82 82 Z"
      fill="#1E293B"
      stroke="#475569"
      strokeWidth="1.2"
    />
    {/* Metallic bolts / tactical grooves */}
    <circle cx="136" cy="40" r="3" fill="#94A3B8" />
    <circle cx="164" cy="41" r="2.5" fill="#94A3B8" />
    <line x1="54" y1="31" x2="110" y2="30" stroke="#94A3B8" strokeWidth="1.2" strokeOpacity="0.55" />
    <line x1="54" y1="37" x2="110" y2="36" stroke="#0F172A" strokeWidth="2" />
  </svg>
);

interface CohSymbolTileProps {
  cell: CohCell;
  isWinning?: boolean;
  isScatterHighlight?: boolean;
  isShotHit?: boolean;
  hasBulletMark?: boolean;
  compact?: boolean;
}

const IMAGE_SYMBOL_MAP: Partial<Record<CohSymbolId, { src: string; gradient: string }>> = {
  WILD: {
    src: COH_ASSET_PATHS.commander,
    gradient: 'from-[#5B3C0C] via-[#9E6B19] to-[#2B1B05]',
  },
  COMMANDER: {
    src: COH_ASSET_PATHS.commander,
    gradient: 'from-[#533D1E] via-[#7A592C] to-[#241A0C]',
  },
  TROOPER: {
    src: COH_ASSET_PATHS.trooper,
    gradient: 'from-[#36402B] via-[#4D5A3E] to-[#1A2014]',
  },
  SPECIALIST: {
    src: COH_ASSET_PATHS.specialist,
    gradient: 'from-[#423A2E] via-[#665845] to-[#1F1B15]',
  },
  CARBINE: {
    src: COH_ASSET_PATHS.carbine,
    gradient: 'from-[#28312A] via-[#3A463B] to-[#141A15]',
  },
  CRATE: {
    src: COH_ASSET_PATHS.crate,
    gradient: 'from-[#334155] via-[#4B5563] to-[#1E293B]',
  },
};

export const CohSymbolTile: React.FC<CohSymbolTileProps> = ({
  cell,
  isWinning = false,
  isScatterHighlight = false,
  isShotHit = false,
  hasBulletMark = false,
  compact = false,
}) => {
  const imgConfig = IMAGE_SYMBOL_MAP[cell.symbol];
  const isSpecialActive = isWinning || isScatterHighlight;

  return (
    <div
      className={[
        'relative w-full h-full rounded-[6px] overflow-hidden flex items-center justify-center transition-transform duration-150 select-none',
        cell.isGoldFramed
          ? 'bg-gradient-to-b from-[#FFF3AE] via-[#D99B26] to-[#7D4B09] p-[2.5px] shadow-[0_0_10px_rgba(251,191,36,0.6),inset_0_1px_2px_rgba(255,255,255,0.85)]'
          : 'bg-[#1D2419]/85 border border-[#49553B]/65 p-[1.5px]',
        isSpecialActive ? 'animate-coh-win-pulse z-20 ring-2 ring-[#FDE047]' : '',
        cell.justTransformedWild ? 'animate-coh-wild-flash z-20' : '',
        cell.isNewDrop ? 'animate-coh-reel-land' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Inner tile container */}
      <div className="relative w-full h-full rounded-[4px] overflow-hidden flex items-center justify-center bg-[#181E15]">
        {cell.symbol === 'SCATTER' ? (
          <CohScatterEmblem />
        ) : imgConfig ? (
          <div className={`relative w-full h-full bg-gradient-to-b ${imgConfig.gradient}`}>
            <img
              src={imgConfig.src}
              alt={cell.symbol}
              referrerPolicy="no-referrer"
              loading="eager"
              draggable={false}
              className="w-full h-full object-cover object-top"
            />
            {cell.symbol === 'WILD' && (
              <>
                <div className="absolute inset-0 bg-gradient-to-t from-amber-500/35 via-transparent to-yellow-300/20 pointer-events-none" />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-b from-[#FFF29C] via-[#EFA41D] to-[#8C4305] border-t border-yellow-100/90 py-[1px] text-center shadow-[0_-2px_6px_rgba(0,0,0,0.75)]">
                  <span className="block font-display font-black tracking-[0.12em] text-[9px] sm:text-[11px] leading-none text-[#2B1002] drop-shadow-[0_1px_0_rgba(255,250,205,0.75)]">
                    WILD
                  </span>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-[#2A3324]/95 via-[#1C2318]/95 to-[#11150F]">
            <CohRankEmblem rank={cell.symbol as 'A' | 'K' | 'Q' | 'J'} compact={compact} />
          </div>
        )}

        {/* Gold plated subtle metallic shimmer corner indicator */}
        {cell.isGoldFramed && (
          <div className="absolute inset-0 pointer-events-none rounded-[4px] ring-1 ring-inset ring-yellow-200/75" />
        )}

        {/* Persistent tactical bullet crater mark for hit targets on current board */}
        {hasBulletMark && (
          <svg
            viewBox="0 0 40 40"
            className="absolute inset-0 m-auto w-7 h-7 pointer-events-none opacity-80"
            aria-hidden="true"
          >
            <circle cx="20" cy="20" r="5" fill="#0A0D09" stroke="#F59E0B" strokeWidth="1.2" />
            <path
              d="M20 8 L20 13 M20 27 L20 32 M8 20 L13 20 M27 20 L32 20 M12 12 L15 15 M25 25 L28 28 M28 12 L25 15 M15 25 L12 28"
              stroke="#FDE68A"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </svg>
        )}

        {/* Active gunshot spark flash */}
        {isShotHit && (
          <div className="animate-coh-bullet-impact absolute inset-0 pointer-events-none flex items-center justify-center z-30">
            <svg viewBox="0 0 64 64" className="w-[90%] h-[90%]" aria-hidden="true">
              <circle cx="32" cy="32" r="10" fill="#FEF08A" opacity="0.95" />
              <path
                d="M32 4 L36 22 L54 14 L40 28 L60 32 L40 36 L54 50 L36 42 L32 60 L28 42 L10 50 L24 36 L4 32 L24 28 L10 14 L28 22 Z"
                fill="#F97316"
                opacity="0.9"
              />
              <circle cx="32" cy="32" r="5" fill="#FFFFFF" />
            </svg>
          </div>
        )}

        {/* Winning glow overlay */}
        {isSpecialActive && (
          <div
            className="absolute inset-0 pointer-events-none rounded-[4px]"
            style={{
              boxShadow: 'inset 0 0 14px rgba(253, 224, 71, 0.85)',
              background:
                'radial-gradient(circle at 50% 50%, rgba(254,240,138,0.22) 0%, transparent 72%)',
            }}
          />
        )}
      </div>
    </div>
  );
};
