import React, { useState } from 'react';
import { ArrowLeft, RefreshCw, Sparkles, X } from 'lucide-react';
import royalWheelThumb from '../../assets/images/thumb_royal_wheel_1797877253453.jpg';
import coinFlipThumb from '../../assets/images/thumb_coin_flip_arena_1797877252812.jpg';
import targetHuntThumb from '../../assets/images/thumb_target_hunt_1797877255310.jpg';
import pegDropThumb from '../../assets/images/thumb_peg_drop_1797877255227.jpg';

export type CoinFlipBonusKey = 'COIN_FLIP' | 'CASH_HUNT' | 'PACHINKO' | 'CRAZY_TIME';

interface CoinFlipPreviewStageProps {
  initialBonus: CoinFlipBonusKey;
  onClose: () => void;
}

const BONUS_CONTENT: Record<
  CoinFlipBonusKey,
  {
    title: string;
    subtitle: string;
    image: string;
    accentColor: string;
    maxLabel: string;
    sampleA: string;
    sampleB: string;
  }
> = {
  COIN_FLIP: {
    title: 'Coin Flip Arena',
    subtitle: 'Red and Blue sides roll random multipliers before the cabinet flips the winning coin.',
    image: coinFlipThumb,
    accentColor: '#1E57BE',
    maxLabel: 'Up to 5,000×',
    sampleA: '20×',
    sampleB: '4×',
  },
  CASH_HUNT: {
    title: 'Cash Hunt Wall',
    subtitle: 'Aim the golden crosshair at any hidden carnival target to uncover your demo multiplier.',
    image: targetHuntThumb,
    accentColor: '#2FA148',
    maxLabel: 'Up to 25,000×',
    sampleA: '15×',
    sampleB: '100×',
  },
  PACHINKO: {
    title: 'Pachinko Peg Wall',
    subtitle: 'Watch the glowing magenta puck bounce past golden pegs toward prize pockets below.',
    image: pegDropThumb,
    accentColor: '#9333EA',
    maxLabel: 'Up to 10,000×',
    sampleA: '50×',
    sampleB: 'DOUBLE',
  },
  CRAZY_TIME: {
    title: 'Crazy Time Bonus Wheel',
    subtitle: 'Pick between three colorful top pointers as the colossal bonus wheel spins for multipliers.',
    image: royalWheelThumb,
    accentColor: '#C8222B',
    maxLabel: 'Up to 20,000×',
    sampleA: '100×',
    sampleB: '500×',
  },
};

export const CoinFlipPreviewStage: React.FC<CoinFlipPreviewStageProps> = ({
  initialBonus,
  onClose,
}) => {
  const [active, setActive] = useState<CoinFlipBonusKey>(initialBonus);
  const [flipState, setFlipState] = useState<'idle' | 'flipping' | 'result'>('idle');
  const [resultSide, setResultSide] = useState<'red' | 'blue'>('blue');
  const [mults, setMults] = useState<[number, number]>([20, 4]);

  const info = BONUS_CONTENT[active];

  const handleDemoFlip = () => {
    setFlipState('flipping');
    const redPool = [5, 8, 12, 15, 20, 25, 50];
    const bluePool = [2, 3, 4, 5, 7, 10, 15];
    const nextRed = redPool[Math.floor(Math.random() * redPool.length)];
    const nextBlue = bluePool[Math.floor(Math.random() * bluePool.length)];
    const side: 'red' | 'blue' = Math.random() > 0.5 ? 'red' : 'blue';

    window.setTimeout(() => {
      setMults([nextRed, nextBlue]);
      setResultSide(side);
      setFlipState('result');
    }, 650);
  };

  return (
    <div
      data-testid="bonus-preview-stage"
      role="dialog"
      aria-modal="true"
      aria-label={`${info.title} Preview`}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-3 sm:p-6"
    >
      <div className="relative w-full max-w-2xl rounded-2xl overflow-hidden bg-gradient-to-b from-[#171B26] to-[#0E1118] border border-amber-300/35 shadow-2xl text-white flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back to wheel table"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 transition"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h2 className="font-display font-extrabold text-base sm:text-lg text-[#FDE68A] truncate">
                {info.title}
              </h2>
              <div className="text-[11px] text-white/60">
                {info.maxLabel} · Visual Demo Preview
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Bonus Switcher Tabs */}
        <div className="flex items-center gap-1.5 px-4 pt-3 overflow-x-auto no-scrollbar">
          {(Object.keys(BONUS_CONTENT) as CoinFlipBonusKey[]).map((key) => {
            const selected = key === active;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setActive(key);
                  setFlipState('idle');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition ${
                  selected
                    ? 'bg-amber-400 text-[#231403]'
                    : 'bg-white/8 text-white/75 hover:text-white'
                }`}
              >
                {BONUS_CONTENT[key].title.replace(' Arena', '').replace(' Wall', '').replace(' Peg', '').replace(' Bonus Wheel', '')}
              </button>
            );
          })}
        </div>

        {/* Stage Visual Area */}
        <div className="p-4 overflow-y-auto space-y-4">
          <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-amber-300/25 bg-[#12151E]">
            <img
              src={info.image}
              alt={info.title}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover transition-transform duration-500 ${
                flipState === 'flipping' ? 'scale-105 brightness-110' : 'scale-100'
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />

            {/* Live Coin Flip Interactive Overlay */}
            {active === 'COIN_FLIP' && (
              <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-6">
                <div
                  className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-[#FDE68A] bg-gradient-to-b from-[#DC2626] to-[#7F1D1D] flex flex-col items-center justify-center shadow-[0_8px_24px_rgba(220,38,38,0.65)] transition-transform duration-300 ${
                    flipState === 'flipping'
                      ? 'animate-spin'
                      : flipState === 'result' && resultSide === 'red'
                        ? 'scale-115 ring-4 ring-white'
                        : 'opacity-90'
                  }`}
                >
                  <span className="text-[10px] font-bold text-[#FEF08A] tracking-wider">RED</span>
                  <span className="font-display font-black text-2xl text-white tabular-nums">
                    {mults[0]}×
                  </span>
                </div>

                <div
                  className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-[#FDE68A] bg-gradient-to-b from-[#2563EB] to-[#1E3A8A] flex flex-col items-center justify-center shadow-[0_8px_24px_rgba(37,99,235,0.65)] transition-transform duration-300 ${
                    flipState === 'flipping'
                      ? 'animate-spin'
                      : flipState === 'result' && resultSide === 'blue'
                        ? 'scale-115 ring-4 ring-white'
                        : 'opacity-90'
                  }`}
                >
                  <span className="text-[10px] font-bold text-[#FEF08A] tracking-wider">BLUE</span>
                  <span className="font-display font-black text-2xl text-white tabular-nums">
                    {mults[1]}×
                  </span>
                </div>
              </div>
            )}

            {/* Simple Preview Multiplier Highlight for other arenas */}
            {active !== 'COIN_FLIP' && (
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                <div className="px-3 py-1.5 rounded-lg bg-black/70 border border-amber-300/40 text-xs font-display font-bold text-[#FEF08A]">
                  {info.sampleA} · {info.sampleB}
                </div>
                <span className="text-[11px] font-medium text-white/85">
                  Visual Stage Preview
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-white/75 leading-relaxed max-w-md">
              {info.subtitle}
            </p>

            {active === 'COIN_FLIP' ? (
              <button
                type="button"
                onClick={handleDemoFlip}
                disabled={flipState === 'flipping'}
                className="shrink-0 px-4 py-2.5 rounded-lg bg-gradient-to-r from-red-600 via-amber-500 to-blue-600 hover:brightness-110 font-display font-extrabold text-sm text-white flex items-center justify-center gap-2 transition disabled:opacity-60"
              >
                <RefreshCw className={`w-4 h-4 ${flipState === 'flipping' ? 'animate-spin' : ''}`} />
                <span>{flipState === 'result' ? 'Flip Again' : 'Demo Flip'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="shrink-0 px-4 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 font-display font-extrabold text-sm text-[#231403] flex items-center justify-center gap-2 transition"
              >
                <Sparkles className="w-4 h-4" />
                <span>Back to Wheel</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
