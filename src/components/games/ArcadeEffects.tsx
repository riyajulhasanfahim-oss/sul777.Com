import React from 'react';
import { Sparkles, Volume2, VolumeX } from 'lucide-react';

export const MarqueeBulbRing: React.FC<{
  count?: number;
  colorA?: string;
  colorB?: string;
}> = ({ count = 16, colorA = '#FEF08A', colorB = '#F59E0B' }) => {
  return (
    <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => {
        const angle = (idx / count) * 2 * Math.PI - Math.PI / 2;
        const leftPct = 50 + Math.cos(angle) * 48.2;
        const topPct = 50 + Math.sin(angle) * 48.2;
        const isEven = idx % 2 === 0;
        return (
          <span
            key={idx}
            className="absolute w-2 h-2 -ml-1 -mt-1 rounded-full animate-jaya-bulb"
            style={{
              left: `${leftPct}%`,
              top: `${topPct}%`,
              backgroundColor: isEven ? colorA : colorB,
              boxShadow: `0 0 8px ${isEven ? colorA : colorB}`,
              animationDelay: `${isEven ? 0 : 0.55}s`,
            }}
          />
        );
      })}
    </div>
  );
};

export const SoundToggleButton: React.FC<{
  muted: boolean;
  onToggle: () => void;
}> = ({ muted, onToggle }) => (
  <button
    type="button"
    onClick={onToggle}
    aria-label={muted ? 'Unmute sound' : 'Mute sound'}
    className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-amber-200 transition-colors"
  >
    {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
  </button>
);

export const WinBurstBanner: React.FC<{
  amount: number;
  label: string;
}> = ({ amount, label }) => {
  if (amount <= 0) return null;
  return (
    <div className="animate-jaya-win-pop relative overflow-hidden rounded-xl bg-gradient-to-r from-amber-500/95 via-yellow-400/95 to-amber-500/95 text-[#1F0F03] px-3 py-1.5 shadow-[0_0_24px_rgba(250,204,21,0.75)] border border-amber-100 flex items-center justify-between gap-2">
      <div
        className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/55 to-transparent animate-jaya-shimmer pointer-events-none"
        aria-hidden="true"
      />
      <div className="flex items-center gap-1.5 min-w-0 relative z-10">
        <Sparkles className="w-4 h-4 text-[#78350F] shrink-0" />
        <span className="font-display font-extrabold text-xs truncate">{label}</span>
      </div>
      <span className="font-display font-extrabold text-sm tabular-nums relative z-10 shrink-0">
        +৳{amount.toLocaleString()}
      </span>
    </div>
  );
};
