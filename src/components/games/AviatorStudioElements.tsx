import React from 'react';

export interface LivePlayerBet {
  id: string;
  name: string;
  avatarIdx: number;
  bet: number;
  targetCashout: number | null; // null = stays until crash
  cashedOutAt: number | null;
  win: number | null;
  isUser?: boolean;
  joinedAtMs?: number;
}

export interface MyBetRecord {
  id: string;
  time: string;
  bet: number;
  multiplier: number | null;
  win: number;
  crashPoint: number;
}

export interface TopWinRecord {
  id: string;
  name: string;
  avatarIdx: number;
  bet: number;
  multiplier: number;
  win: number;
  roundMax: number;
}

const AVATAR_PALETTES = [
  { bg: '#2C1810', helmet: '#6B3410', skin: '#F1C27D', goggles: '#F59E0B', scarf: '#DC2626' },
  { bg: '#132433', helmet: '#334155', skin: '#E0AC69', goggles: '#38BDF8', scarf: '#EF4444' },
  { bg: '#2A162B', helmet: '#7C2D12', skin: '#FFDBAC', goggles: '#F472B6', scarf: '#F59E0B' },
  { bg: '#16291D', helmet: '#3F6212', skin: '#C68642', goggles: '#A3E635', scarf: '#F97316' },
  { bg: '#291717', helmet: '#7F1D1D', skin: '#F1C27D', goggles: '#FACC15', scarf: '#E11D48' },
  { bg: '#172038', helmet: '#1E3A8A', skin: '#FFDBAC', goggles: '#60A5FA', scarf: '#EC4899' },
  { bg: '#2B2111', helmet: '#78350F', skin: '#E0AC69', goggles: '#FBBF24', scarf: '#10B981' },
  { bg: '#1F1B2E', helmet: '#4C1D95', skin: '#F1C27D', goggles: '#C084FC', scarf: '#EF4444' },
];

export const PilotAvatar: React.FC<{ idx: number; isUser?: boolean }> = React.memo(({ idx, isUser }) => {
  const p = AVATAR_PALETTES[Math.abs(idx) % AVATAR_PALETTES.length];
  return (
    <div
      className={`w-7 h-7 rounded-full overflow-hidden shrink-0 flex items-center justify-center border ${
        isUser ? 'border-amber-400 ring-1 ring-amber-400/50' : 'border-white/15'
      }`}
      style={{ backgroundColor: p.bg }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" className="w-full h-full">
        {/* Shoulders / flight jacket */}
        <path d="M5 32 C6 24 26 24 27 32 Z" fill={p.helmet} />
        {/* Scarf */}
        <path d="M11 24 Q16 27 21 24 L22 27 Q16 29 10 27 Z" fill={p.scarf} />
        {/* Face */}
        <circle cx="16" cy="16" r="6.5" fill={p.skin} />
        {/* Aviator cap */}
        <path d="M9 15 C9 8 23 8 23 15 L22 12 C19 10 13 10 10 12 Z" fill={p.helmet} />
        {/* Goggles strap & lenses */}
        <rect x="9.5" y="10.2" width="13" height="3.2" rx="1.5" fill="#18181B" />
        <circle cx="13.2" cy="11.8" r="2.1" fill={p.goggles} stroke="#D4D4D8" strokeWidth="0.7" />
        <circle cx="18.8" cy="11.8" r="2.1" fill={p.goggles} stroke="#D4D4D8" strokeWidth="0.7" />
        {/* Eyes & slight smile */}
        <circle cx="13.8" cy="16.5" r="0.8" fill="#18181B" />
        <circle cx="18.2" cy="16.5" r="0.8" fill="#18181B" />
        <path d="M14.2 19.3 Q16 20.6 17.8 19.3" stroke="#7C2D12" strokeWidth="0.9" fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
});

export const AviatorScriptWordmark: React.FC<{ className?: string }> = ({ className = 'text-[22px]' }) => (
  <span
    className={`${className} font-serif italic font-black tracking-tight select-none leading-none text-[#D62828]`}
    style={{
      fontFamily: "'Georgia', 'Times New Roman', serif",
      textShadow: '0 1px 10px rgba(220, 38, 38, 0.35)',
    }}
  >
    Aviator
  </span>
);

export const AviatorStudioLogoEmblem: React.FC<{ size?: 'lg' | 'sm' }> = ({ size = 'lg' }) => {
  if (size === 'sm') {
    return (
      <div className="flex flex-col items-center leading-none select-none">
        <AviatorScriptWordmark className="text-[19px]" />
        <span className="text-[7px] font-display font-bold tracking-[0.26em] text-white/85 mt-0.5">
          STUDIO
        </span>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      <svg viewBox="0 0 280 235" className="w-[235px] sm:w-[265px] h-auto drop-shadow-[0_10px_32px_rgba(220,38,38,0.28)]">
        {/* Top Red Circle Arc */}
        <path
          d="M 46 128 A 94 94 0 1 1 234 128"
          fill="none"
          stroke="#C82323"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        {/* Bottom Red Circle Arc */}
        <path
          d="M 74 176 A 94 94 0 0 0 206 176"
          fill="none"
          stroke="#C82323"
          strokeWidth="3.6"
          strokeLinecap="round"
        />

        {/* Vintage Red Aviator Propeller Aircraft matching Screenshot 145659 */}
        <g transform="translate(58, 42) scale(0.95)">
          {/* Upper fuselage & cockpit silhouette */}
          <path
            d="M 14 68 L 22 36 L 31 37 L 43 52 L 82 40 C 95 36 108 38 117 44 L 136 42 L 152 44 L 154 57 L 138 66 L 116 74 L 58 79 L 18 76 Z"
            fill="#C92222"
            stroke="#06090D"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Cockpit glass & pilot canopy detail */}
          <path
            d="M 74 44 C 86 38 100 39 109 45 L 97 48 L 76 50 Z"
            fill="#0A0F16"
          />
          <path d="M 85 41 L 88 47 M 96 41 L 98 47" stroke="#C92222" strokeWidth="1.8" />
          {/* Fuselage black aerodynamic accent stripes */}
          <path
            d="M 28 65 L 122 50 L 122 55 L 30 70 Z"
            fill="#090D12"
          />
          <path
            d="M 38 71 L 112 59 L 110 63 L 39 74 Z"
            fill="#090D12"
          />
          {/* Lower Wing Ribbed Airfoil */}
          <path
            d="M 65 65 L 124 58 L 134 78 C 118 85 95 86 73 82 Z"
            fill="#D42828"
            stroke="#06090D"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M 75 72 L 122 65 M 78 76 L 126 70 M 82 80 L 129 74"
            stroke="#090D12"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Nose radial cowling */}
          <path
            d="M 137 42 C 147 42 154 47 154 54 C 154 61 146 66 137 66 Z"
            fill="#B91C1C"
            stroke="#06090D"
            strokeWidth="2.2"
          />
          <line x1="143" y1="45" x2="143" y2="63" stroke="#090D12" strokeWidth="2" />
          {/* Propeller spinner & tall spinning blades */}
          <ellipse cx="157" cy="53" rx="4.5" ry="6" fill="#D42828" stroke="#06090D" strokeWidth="1.8" />
          <path
            d="M 157 53 L 152 14 C 155 12 158 14 159 24 L 160 53 L 165 86 C 162 88 159 86 158 76 Z"
            fill="#D42828"
            stroke="#06090D"
            strokeWidth="1.6"
          />
          {/* Spinning propeller arc swoosh */}
          <path
            d="M 164 24 A 34 34 0 0 1 169 78"
            fill="none"
            stroke="#C92222"
            strokeWidth="1.8"
            opacity="0.7"
          />
        </g>

        {/* Cursive "Aviator" Script Text */}
        <text
          x="140"
          y="160"
          textAnchor="middle"
          fill="#C92222"
          fontSize="58"
          fontWeight="900"
          fontStyle="italic"
          style={{
            fontFamily: "'Georgia', 'Brush Script MT', serif",
            letterSpacing: '-1.5px',
          }}
        >
          Aviator
        </text>

        {/* Crisp white "STUDIO" caption */}
        <text
          x="140"
          y="186"
          textAnchor="middle"
          fill="#F8FAFC"
          fontSize="15.5"
          fontWeight="700"
          style={{
            fontFamily: "'Outfit', system-ui, sans-serif",
            letterSpacing: '5px',
          }}
        >
          STUDIO
        </text>
      </svg>
    </div>
  );
};

interface AviatorStudioSplashProps {
  progress: number;
  onSkip: () => void;
}

export const AviatorStudioSplash: React.FC<AviatorStudioSplashProps> = ({ progress, onSkip }) => {
  return (
    <div
      onClick={onSkip}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onSkip();
      }}
      className="fixed inset-0 z-50 w-screen h-[100dvh] bg-gradient-to-b from-[#071C2B] via-[#040E17] to-[#000000] flex flex-col items-center justify-center px-6 cursor-pointer select-none overflow-hidden"
    >
      {/* Subtle ambient deep-blue/red glow behind emblem */}
      <div
        className="absolute w-72 h-72 rounded-full pointer-events-none opacity-25 blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(220,38,38,0.65) 0%, rgba(7,28,43,0) 70%)',
        }}
      />

      <div className="relative z-10 flex flex-col items-center animate-jaya-win-pop">
        <AviatorStudioLogoEmblem size="lg" />

        {/* Sleek minimal loading rail */}
        <div className="mt-6 w-44 h-1 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#B91C1C] via-[#EF4444] to-[#FCA5A5] transition-all duration-100"
            style={{ width: `${Math.min(100, Math.max(8, progress))}%` }}
          />
        </div>
      </div>
    </div>
  );
};

// Realistic masked player handles matching Screenshots 3 & 4
const PLAYER_HANDLES = [
  'M****6', 'u****n', 'L****2', 'V****L', 'P****J', 'A****8', '4****T', 'Z****5',
  'g****u', 'k****k', '2****9', 'v****6', '1****r', '3****A', '3****R', 'm****q',
  '0****4', '0****3', 'R****9', 'S****k', 'N****7', 'T****m', 'J****1', 'H****4',
  'f****2', 'd****8', 'K****x', 'b****5', '8****P', '7****w', 'e****9', 'q****3',
  'W****6', 'C****2', 'y****7', 'x****0', '5****D', '9****a', 'B****4', 'G****8',
  'p****1', 'n****5', 't****3', 'r****9', 'c****7', 's****2', 'h****6', 'a****4',
];

const HIGH_ROLLER_STAKES = [
  13498.56, 8450.0, 5200.0, 4049.57, 3250.0, 2699.71, 2632.21, 2497.23, 2429.74, 2362.24,
  1822.31, 1580.0, 1250.0, 980.0, 674.92, 670.0, 658.0, 650.0, 500.0, 420.0, 350.0,
  250.0, 200.0, 150.0, 120.0, 100.0, 80.0, 50.0, 25.0, 10.0,
];

export const generateRoundPlayers = (roundId: number, count = 42): LivePlayerBet[] => {
  const players: LivePlayerBet[] = [];
  for (let i = 0; i < count; i++) {
    const handle = PLAYER_HANDLES[(roundId * 7 + i * 3 + Math.floor(Math.random() * 5)) % PLAYER_HANDLES.length];
    // Top rows have higher BDT bets just like Screenshot 4
    let stake: number;
    if (i < 2) {
      stake = HIGH_ROLLER_STAKES[Math.floor(Math.random() * 4)];
    } else if (i < 8) {
      stake = HIGH_ROLLER_STAKES[3 + Math.floor(Math.random() * 9)];
    } else if (i < 20) {
      stake = HIGH_ROLLER_STAKES[10 + Math.floor(Math.random() * 11)];
    } else {
      stake = HIGH_ROLLER_STAKES[18 + Math.floor(Math.random() * (HIGH_ROLLER_STAKES.length - 18))];
    }

    // 78% of players set a realistic cashout target, 22% ride high and risk busting
    const roll = Math.random();
    let targetCashout: number | null = null;
    if (roll < 0.34) {
      targetCashout = Number((1.12 + Math.random() * 0.65).toFixed(2));
    } else if (roll < 0.62) {
      targetCashout = Number((1.75 + Math.random() * 1.45).toFixed(2));
    } else if (roll < 0.78) {
      targetCashout = Number((3.1 + Math.random() * 4.5).toFixed(2));
    } else if (roll < 0.86) {
      targetCashout = Number((7.5 + Math.random() * 9.0).toFixed(2));
    }

    players.push({
      id: `r${roundId}-p${i}`,
      name: handle,
      avatarIdx: (i * 5 + roundId) % AVATAR_PALETTES.length,
      bet: stake,
      targetCashout,
      cashedOutAt: null,
      win: null,
    });
  }

  // Sort descending by stake like official Aviator Studio All Bets table
  return players.sort((a, b) => b.bet - a.bet);
};

export const TOP_WINS_DATA: TopWinRecord[] = [
  { id: 'tw-1', name: 'M****6', avatarIdx: 0, bet: 10000, multiplier: 48.73, win: 487300, roundMax: 62.4 },
  { id: 'tw-2', name: 'V****L', avatarIdx: 2, bet: 13498.56, multiplier: 24.5, win: 330714.72, roundMax: 31.15 },
  { id: 'tw-3', name: 'u****n', avatarIdx: 1, bet: 5000, multiplier: 52.1, win: 260500, roundMax: 84.2 },
  { id: 'tw-4', name: 'Z****5', avatarIdx: 4, bet: 8000, multiplier: 27.85, win: 222800, roundMax: 41.09 },
  { id: 'tw-5', name: '3****R', avatarIdx: 5, bet: 4049.57, multiplier: 44.2, win: 178990.99, roundMax: 58.3 },
  { id: 'tw-6', name: 'L****2', avatarIdx: 3, bet: 6000, multiplier: 25.4, win: 152400, roundMax: 33.7 },
  { id: 'tw-7', name: 'm****q', avatarIdx: 6, bet: 2699.71, multiplier: 38.6, win: 104208.81, roundMax: 49.9 },
  { id: 'tw-8', name: 'k****k', avatarIdx: 7, bet: 3500, multiplier: 28.15, win: 98525, roundMax: 40.1 },
  { id: 'tw-9', name: 'A****8', avatarIdx: 2, bet: 2000, multiplier: 41.3, win: 82600, roundMax: 55.0 },
  { id: 'tw-10', name: 'P****J', avatarIdx: 1, bet: 1822.31, multiplier: 36.8, win: 67061.01, roundMax: 42.6 },
];

export const LivePlayersRows: React.FC<{ rows: LivePlayerBet[] }> = React.memo(({ rows }) => (
  <div className="divide-y divide-white/[0.04]">
    {rows.map((row) => {
      const hasWon = row.cashedOutAt !== null && row.win !== null;
      return (
        <div
          key={row.id}
          className={`grid grid-cols-12 items-center px-2 py-1.5 text-xs transition-colors duration-200 ${
            hasWon
              ? 'bg-[#173413] border-b border-[#254E1E]/60'
              : row.isUser
                ? 'bg-[#1B2433]'
                : 'bg-[#0C0E12]'
          }`}
        >
          <div className="col-span-4 flex items-center gap-2 min-w-0">
            <PilotAvatar idx={row.avatarIdx} isUser={row.isUser} />
            <span
              className={`truncate font-medium ${
                row.isUser ? 'text-amber-300 font-bold' : 'text-slate-200'
              }`}
            >
              {row.name}
            </span>
          </div>

          <div className="col-span-5 flex items-center justify-center gap-1.5 tabular-nums">
            <span className="text-slate-200 font-medium">
              {row.bet.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
            {hasWon && row.cashedOutAt !== null && (
              <span className="px-2 py-[1px] rounded-full bg-[#3EA609] text-white font-display font-bold text-[10px] leading-tight shrink-0 shadow-xs">
                {row.cashedOutAt.toFixed(2)}x
              </span>
            )}
          </div>

          <div className="col-span-3 text-right font-display font-semibold tabular-nums text-slate-100">
            {hasWon && row.win !== null
              ? row.win.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })
              : ''}
          </div>
        </div>
      );
    })}
  </div>
));

