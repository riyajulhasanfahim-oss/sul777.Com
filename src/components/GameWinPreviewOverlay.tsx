import React from 'react';

export interface WinPreviewProfile {
  label: string;
  secondaryLabel?: string;
  amount: string;
  theme: 'mega' | 'winner' | 'big' | 'jackpot';
  durationSec: number;
  delaySec: number;
  kenBurnsDurationSec: number;
  kenBurnsDelaySec: number;
}

const WIN_PREVIEW_POOL: Omit<WinPreviewProfile, 'durationSec' | 'delaySec' | 'kenBurnsDurationSec' | 'kenBurnsDelaySec'>[] = [
  { label: 'MEGA', secondaryLabel: 'WIN', amount: '9,116.36', theme: 'mega' },
  { label: 'WINNER', amount: '24,489.38', theme: 'winner' },
  { label: '×1000', secondaryLabel: 'WIN', amount: '54,820.00', theme: 'jackpot' },
  { label: 'SUPER', secondaryLabel: 'WIN', amount: '18,640.50', theme: 'mega' },
  { label: 'BIG WIN', amount: '9,937.53', theme: 'big' },
  { label: 'WINNER', amount: '3,611.20', theme: 'winner' },
  { label: 'MEGA', secondaryLabel: 'WIN', amount: '1,005,411.13', theme: 'jackpot' },
  { label: 'MEGA', secondaryLabel: 'WIN', amount: '324,800.00', theme: 'mega' },
  { label: 'JACKPOT', amount: '142,890.00', theme: 'jackpot' },
  { label: 'BIG WIN', amount: '74,258.40', theme: 'big' },
  { label: 'WINNER', amount: '88,500.00', theme: 'winner' },
  { label: 'SUPER', secondaryLabel: 'WIN', amount: '215,340.75', theme: 'mega' },
];

// Curated starting phases so at initial paint ~40% of visible tiles are mid-highlight
// while the rest reveal vivid zooming game artwork and sweep seamlessly into their turn.
const PHASE_FRACTIONS = [
  0.56, // Row 1 Col 1: MEGA WIN 9,116.36 visible immediately
  0.60, // Row 1 Col 2: WINNER 24,489.38 visible immediately
  0.08, // Row 1 Col 3: clean artwork zooming in
  0.16, // Row 2 Col 1: clean artwork sweeping
  0.54, // Row 2 Col 2: BIG WIN 9,937.53 visible immediately
  0.12, // Row 2 Col 3: clean artwork zooming in
  0.62, // Row 3 Col 1: MEGA WIN 1,005,411.13 visible immediately
  0.58, // Row 3 Col 2: MEGA WIN 324,800.00 visible immediately
  0.05, // Row 3 Col 3: clean artwork zooming in
  0.52,
  0.18,
  0.64,
];

export const getGameWinPreview = (index: number): WinPreviewProfile => {
  const base = WIN_PREVIEW_POOL[index % WIN_PREVIEW_POOL.length];
  const durationSec = 7.6 + (index % 4) * 0.9;
  const phase = PHASE_FRACTIONS[index % PHASE_FRACTIONS.length];
  const delaySec = -(phase * durationSec);
  const kenBurnsDurationSec = 9 + (index % 5) * 1.4;
  const kenBurnsDelaySec = -((index * 1.7) % kenBurnsDurationSec);

  return {
    ...base,
    durationSec,
    delaySec,
    kenBurnsDurationSec,
    kenBurnsDelaySec,
  };
};

const SunburstBackdrop: React.FC<{ theme: WinPreviewProfile['theme'] }> = ({ theme }) => {
  const rayColor =
    theme === 'jackpot'
      ? 'rgba(255, 196, 36, 0.58)'
      : theme === 'winner'
        ? 'rgba(255, 232, 92, 0.56)'
        : theme === 'big'
          ? 'rgba(255, 180, 48, 0.52)'
          : 'rgba(255, 214, 52, 0.62)';

  const radialBg =
    theme === 'jackpot'
      ? 'radial-gradient(circle, rgba(255,214,64,0.68) 0%, rgba(190,24,45,0.42) 55%, rgba(0,0,0,0.28) 100%)'
      : theme === 'winner'
        ? 'radial-gradient(circle, rgba(255,244,148,0.62) 0%, rgba(180,105,0,0.34) 58%, rgba(0,0,0,0.22) 100%)'
        : theme === 'big'
          ? 'radial-gradient(circle, rgba(255,204,77,0.58) 0%, rgba(120,58,0,0.38) 58%, rgba(0,0,0,0.26) 100%)'
          : 'radial-gradient(circle, rgba(255,232,74,0.72) 0%, rgba(217,119,6,0.42) 56%, rgba(0,0,0,0.18) 100%)';

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{ background: radialBg }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 120 120"
        className="w-[155%] h-[155%] -left-[27.5%] -top-[27.5%] absolute animate-sul-win-sunburst opacity-85"
      >
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle) => (
          <polygon
            key={angle}
            points="60,60 52,0 68,0"
            fill={rayColor}
            transform={`rotate(${angle} 60 60)`}
          />
        ))}
      </svg>
    </div>
  );
};

export const GameWinPreviewOverlay: React.FC<{
  profile: WinPreviewProfile;
}> = React.memo(({ profile }) => {
  const titleClass =
    profile.theme === 'jackpot'
      ? 'sul-win-title-jackpot'
      : profile.theme === 'winner'
        ? 'sul-win-title-winner'
        : 'sul-win-title-mega';

  const isLongAmount = profile.amount.length >= 11;
  const timingStyle: React.CSSProperties = {
    animationDuration: `${profile.durationSec}s`,
    animationDelay: `${profile.delaySec}s`,
  };

  return (
    <div
      className="sul-win-preview-layer pointer-events-none absolute inset-0 z-[6] overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle diagonal glint sweep across artwork even between win pops */}
      <div
        className="absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/28 to-transparent animate-sul-light-sweep"
        style={{
          animationDuration: `${(profile.durationSec * 0.72).toFixed(2)}s`,
          animationDelay: `${profile.delaySec}s`,
        }}
      />

      {/* Glowing golden backdrop sunburst during the win highlight phase */}
      <div
        className="absolute inset-0 animate-sul-win-backdrop"
        style={timingStyle}
      >
        <SunburstBackdrop theme={profile.theme} />
      </div>

      {/* Shooting golden coins & sparks during highlight peak */}
      <span
        className="absolute left-1/2 top-1/2 w-2.5 h-2.5 rounded-full bg-gradient-to-b from-[#FFF7B0] to-[#F59E0B] border border-[#FFFBE0] shadow-[0_0_6px_rgba(255,214,0,0.9)] animate-sul-win-coin-a"
        style={timingStyle}
      />
      <span
        className="absolute left-1/2 top-1/2 w-2 h-2 rounded-full bg-gradient-to-b from-[#FFF9C4] to-[#EAB308] border border-white shadow-[0_0_6px_rgba(255,232,102,0.9)] animate-sul-win-coin-b"
        style={timingStyle}
      />
      <span
        className="absolute left-1/2 top-1/2 w-2.5 h-2.5 rounded-full bg-gradient-to-b from-[#FFE66D] to-[#D97706] border border-[#FFF3B0] shadow-[0_0_5px_rgba(251,191,36,0.9)] animate-sul-win-coin-c"
        style={timingStyle}
      />

      {/* Hero metallic win title + shimmering payout number */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center px-1 pt-2 animate-sul-win-reel"
        style={timingStyle}
      >
        <div className="flex flex-col items-center leading-[0.88] tracking-tight font-display font-black uppercase select-none">
          <span
            className={`${titleClass} ${
              profile.secondaryLabel
                ? 'text-[19px] sm:text-[22px]'
                : profile.label.length >= 7
                  ? 'text-[15px] sm:text-[18px]'
                  : 'text-[17px] sm:text-[20px]'
            }`}
          >
            {profile.label}
          </span>
          {profile.secondaryLabel && (
            <span className={`${titleClass} text-[19px] sm:text-[22px]`}>
              {profile.secondaryLabel}
            </span>
          )}
        </div>

        <span
          className={`mt-1 font-display font-black tabular-nums leading-none text-[#FFF6A8] sul-win-num-shadow animate-sul-win-amount-pop ${
            isLongAmount
              ? 'text-[12px] sm:text-[13px] tracking-tight'
              : 'text-[14px] sm:text-[16px]'
          }`}
          style={timingStyle}
        >
          {profile.amount}
        </span>
      </div>
    </div>
  );
});

GameWinPreviewOverlay.displayName = 'GameWinPreviewOverlay';
