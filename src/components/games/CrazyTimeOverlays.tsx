import React from 'react';
import { CrazySpot, SPOT_META, TopSlotResult } from './crazyTimeEngine';
import { HistoryBadgeIcon } from './CrazyTimeArtwork';

/**
 * Exact Evolution-style dark LOW BALANCE modal matching Screenshot_20261221-104635_b6c6216e.png
 */
export const CrazyTimeLowBalanceModal: React.FC<{
  timestamp: string;
  onResetDemo?: () => void;
  onClose: () => void;
}> = ({ timestamp, onResetDemo, onClose }) => {
  return (
    <div
      data-testid="crazy-time-low-balance"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ct-low-balance-title"
      className="fixed inset-0 z-50 bg-black/62 flex items-center justify-center px-3.5"
    >
      <div className="w-full max-w-[380px] rounded-xl bg-[#191B20]/96 border border-amber-300/25 shadow-[0_18px_46px_rgba(0,0,0,0.85)] px-6 pt-7 pb-5 text-center flex flex-col items-center">
        <h2
          id="ct-low-balance-title"
          className="font-display font-extrabold text-[19px] tracking-[0.06em] uppercase text-[#FDE68A]"
        >
          DEMO CREDITS LOW
        </h2>
        <p className="mt-3 text-[15px] leading-[1.45] text-[#ECEEF2] max-w-[300px]">
          You are out of virtual demo credits. Reset your demo balance to keep playing for free.
        </p>

        <div className="mt-6 flex items-center justify-center gap-3">
          {onResetDemo && (
            <button
              type="button"
              onClick={() => {
                onResetDemo();
                onClose();
              }}
              className="min-w-[140px] h-[44px] px-5 rounded-full bg-amber-400 hover:bg-amber-300 active:scale-95 text-[#231403] font-display font-extrabold text-[14px] tracking-[0.03em] shadow-[0_4px_14px_rgba(245,158,11,0.4)] transition"
            >
              Reset 10,000
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="min-w-[110px] h-[44px] px-6 rounded-full bg-[#ECEEF2] hover:bg-white active:scale-95 text-[#17181B] font-display font-extrabold text-[14px] tracking-[0.04em] uppercase shadow-[0_4px_14px_rgba(0,0,0,0.45)] transition"
          >
            CLOSE
          </button>
        </div>

        <span className="mt-6 text-[11px] font-display text-white/45 tabular-nums">
          Virtual Credits Only · {timestamp}
        </span>
      </div>
    </div>
  );
};

/**
 * Exact Evolution golden double-reel Top Slot marquee rendered above the wheel
 * during the spinning phase (matches Screenshot_20261221-104721_3c30ddd5.png).
 */
export const CrazyTimeTopSlot: React.FC<{
  spinning: boolean;
  topSlot: TopSlotResult;
  matched?: boolean;
}> = ({ spinning, topSlot, matched = false }) => {
  const spotLabel = SPOT_META[topSlot.spot].label;

  return (
    <div
      data-testid="crazy-time-top-slot"
      className={`relative mx-auto w-[194px] sm:w-[216px] h-[68px] rounded-[6px] p-[4px] transition-all duration-300 ${
        matched
          ? 'shadow-[0_0_28px_rgba(253,224,71,0.95)] scale-[1.03]'
          : 'shadow-[0_8px_24px_rgba(0,0,0,0.72)]'
      }`}
      style={{
        background:
          'linear-gradient(180deg, #F3D97E 0%, #9E7221 48%, #63440E 100%)',
        border: '1.5px solid #4A3006',
      }}
    >
      {/* Inner dual reel glass window */}
      <div className="relative w-full h-full grid grid-cols-2 gap-[4px] bg-[#2D210B] p-[2px] rounded-[3px] overflow-hidden">
        {/* Horizontal golden center lock pointers */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 right-0 flex items-center justify-between z-20"
          aria-hidden="true"
        >
          <span className="w-0 h-0 border-t-[6px] border-b-[6px] border-l-[9px] border-t-transparent border-b-transparent border-l-[#D9A72A]" />
          <span className="w-0 h-0 border-t-[6px] border-b-[6px] border-r-[9px] border-t-transparent border-b-transparent border-r-[#D9A72A]" />
        </div>
        {/* Center lock hairline */}
        <div
          className={`pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] z-20 ${
            matched ? 'bg-[#FEF08A] shadow-[0_0_10px_#FACC15]' : 'bg-[#7A5915]/75'
          }`}
          aria-hidden="true"
        />

        {/* LEFT REEL: Spot badge */}
        <div className="relative overflow-hidden bg-gradient-to-b from-[#B9C4CE] via-[#F2F5F8] to-[#98A4B2] flex items-center justify-center">
          {spinning ? (
            <div className="flex flex-col items-center gap-2.5 animate-ct-reel-blur">
              <span className="font-display font-extrabold text-lg text-[#8C6A22]">2</span>
              <span className="font-display font-extrabold text-lg text-[#2F6A7B]">1</span>
              <span className="font-display font-extrabold text-xs text-[#9D174D]">Pachinko</span>
              <span className="font-display font-extrabold text-lg text-[#8E435A]">5</span>
              <span className="font-display font-extrabold text-xs text-[#B91C1C]">CRAZY</span>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-0.5 px-1 scale-[0.92]">
              <HistoryBadgeIcon spot={topSlot.spot} active={matched} />
              <span className="font-display font-extrabold text-[8.5px] text-[#27272A] leading-none uppercase truncate max-w-[90px]">
                {spotLabel}
              </span>
            </div>
          )}
        </div>

        {/* RIGHT REEL: Multiplier */}
        <div className="relative overflow-hidden bg-gradient-to-b from-[#B9C4CE] via-[#F6F8FA] to-[#98A4B2] flex items-center justify-center">
          {spinning ? (
            <div className="flex flex-col items-center gap-2.5 animate-ct-reel-blur" style={{ animationDelay: '0.07s' }}>
              <span className="font-display font-black text-2xl text-[#C89416]">20×</span>
              <span className="font-display font-black text-2xl text-[#B97D10]">5×</span>
              <span className="font-display font-black text-2xl text-[#D9A72A]">50×</span>
              <span className="font-display font-black text-2xl text-[#8C5B0A]">10×</span>
              <span className="font-display font-black text-2xl text-[#C89416]">3×</span>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center">
              <span
                className="font-display font-black text-[32px] leading-none tracking-tight"
                style={{
                  color: matched ? '#D97706' : '#B58316',
                  textShadow: '0 2px 0 rgba(255,255,255,0.85), 0 4px 10px rgba(120,53,15,0.35)',
                }}
              >
                {topSlot.multiplier}×
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Subtle corner screws / bulbs */}
      <span className="absolute top-1 left-1 w-1.5 h-1.5 rounded-full bg-[#FFF7C2]" aria-hidden="true" />
      <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#FFF7C2]" aria-hidden="true" />
      <span className="absolute bottom-1 left-1 w-1.5 h-1.5 rounded-full bg-[#FFF7C2]" aria-hidden="true" />
      <span className="absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full bg-[#FFF7C2]" aria-hidden="true" />
    </div>
  );
};

/**
 * Overhead close-up zoom view showing clearly from above what segment landed
 * directly beneath the golden diamond flapper pointer.
 */
export const CrazyTimeOverheadResultBadge: React.FC<{
  spot: CrazySpot;
  multiplier: number;
  topSlotMatched: boolean;
  topSlotMult: number;
  totalReturn: number;
}> = ({ spot, multiplier, topSlotMatched, topSlotMult, totalReturn }) => {
  const meta = SPOT_META[spot];

  return (
    <div
      data-testid="crazy-time-zoom-badge"
      className="pointer-events-none flex flex-col items-center animate-jaya-win-pop"
    >
      {/* Crisp glowing result pill directly under the zoomed flapper */}
      <div
        className="px-4 py-1.5 rounded-full border-2 border-[#FEF08A] shadow-[0_6px_24px_rgba(0,0,0,0.8),0_0_20px_rgba(250,204,21,0.7)] flex items-center gap-2"
        style={{ backgroundColor: meta.badgeColor }}
      >
        <HistoryBadgeIcon spot={spot} active />
        <div className="leading-tight text-left">
          <div className="font-display font-black text-[15px] text-white tracking-wide">
            {meta.label}{' '}
            <span className="text-[#FEF08A]">{multiplier}×</span>
          </div>
          {topSlotMatched && (
            <div className="text-[9.5px] font-display font-extrabold text-[#FEF08A] tracking-wider uppercase">
              TOP SLOT {topSlotMult}× MATCH!
            </div>
          )}
          {totalReturn > 0 && (
            <div className="text-[11px] font-display font-extrabold text-[#86EFAC] tabular-nums">
              +BDT {Math.round(totalReturn).toLocaleString('en-US')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
