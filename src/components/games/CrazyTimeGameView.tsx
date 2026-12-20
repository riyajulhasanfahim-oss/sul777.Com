import React, { useState } from 'react';
import { RotateCcw, Sparkles, X } from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';
import { playArcadeSound } from '../../utils/gameEffects';
import { MarqueeBulbRing, SoundToggleButton, WinBurstBanner } from './ArcadeEffects';

interface CrazyTimeGameViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onClose: () => void;
}

type CrazySpot = '1' | '2' | '5' | '10' | 'COIN_FLIP' | 'PACHINKO' | 'CASH_HUNT' | 'CRAZY_TIME';

const WHEEL_SLICES: Array<{ id: CrazySpot; label: string; color: string; mult: number }> = [
  { id: '1', label: '1', color: '#5DA6A7', mult: 1 },
  { id: '2', label: '2', color: '#E2B74B', mult: 2 },
  { id: '1', label: '1', color: '#5DA6A7', mult: 1 },
  { id: 'COIN_FLIP', label: 'COIN', color: '#3B82F6', mult: 8 },
  { id: '1', label: '1', color: '#5DA6A7', mult: 1 },
  { id: '5', label: '5', color: '#D67F93', mult: 5 },
  { id: '2', label: '2', color: '#E2B74B', mult: 2 },
  { id: 'PACHINKO', label: 'PACH', color: '#A855F7', mult: 12 },
  { id: '1', label: '1', color: '#5DA6A7', mult: 1 },
  { id: '10', label: '10', color: '#7C6BB1', mult: 10 },
  { id: '2', label: '2', color: '#E2B74B', mult: 2 },
  { id: 'CASH_HUNT', label: 'HUNT', color: '#16A34A', mult: 15 },
  { id: '1', label: '1', color: '#5DA6A7', mult: 1 },
  { id: '5', label: '5', color: '#D67F93', mult: 5 },
  { id: '2', label: '2', color: '#E2B74B', mult: 2 },
  { id: 'CRAZY_TIME', label: 'CRAZY', color: '#DC2626', mult: 25 },
];

const INITIAL_HISTORY = ['CRAZY_TIME', '2', '2', '5', 'COIN_FLIP', '1', '2', '1'];

export const CrazyTimeGameView: React.FC<CrazyTimeGameViewProps> = ({
  game,
  language,
  balance,
  onUpdateBalance,
  onClose,
}) => {
  const [chipValue, setChipValue] = useState(10);
  const [bets, setBets] = useState<Partial<Record<CrazySpot, number>>>({});
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [history, setHistory] = useState<string[]>(INITIAL_HISTORY);
  const [topSlot, setTopSlot] = useState<{ spot: CrazySpot; boost: number }>({
    spot: 'CRAZY_TIME',
    boost: 5,
  });
  const [lastWin, setLastWin] = useState(0);
  const [resultMsg, setResultMsg] = useState('');
  const [muted, setMuted] = useState(false);

  const totalBet = Object.values(bets).reduce((sum, v) => sum + (v || 0), 0);

  const placeChip = (spot: CrazySpot) => {
    if (spinning) return;
    if (balance < totalBet + chipValue) {
      setResultMsg(language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient balance!');
      return;
    }
    playArcadeSound('chip', muted);
    setBets((prev) => ({
      ...prev,
      [spot]: (prev[spot] || 0) + chipValue,
    }));
  };

  const doubleBets = () => {
    if (spinning || totalBet === 0) return;
    if (balance < totalBet * 2) return;
    playArcadeSound('chip', muted);
    setBets((prev) => {
      const next: Partial<Record<CrazySpot, number>> = {};
      (Object.keys(prev) as CrazySpot[]).forEach((k) => {
        next[k] = (prev[k] || 0) * 2;
      });
      return next;
    });
  };

  const spinWheel = () => {
    if (spinning) return;
    if (totalBet === 0) {
      setResultMsg(language === 'bn' ? 'যেকোনো ঘরে চিপ বসান!' : 'Place chips on a spot first!');
      return;
    }
    if (balance < totalBet) {
      setResultMsg(language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient balance!');
      return;
    }

    onUpdateBalance(-totalBet);
    setSpinning(true);
    setLastWin(0);
    setResultMsg('');
    playArcadeSound('spin', muted);

    // Roll Top Slot multiplier boost
    const randomSlice = WHEEL_SLICES[Math.floor(Math.random() * WHEEL_SLICES.length)];
    const randomBoost = [2, 3, 5, 7, 10, 15][Math.floor(Math.random() * 6)];
    const nextTopSlot = { spot: randomSlice.id, boost: randomBoost };
    setTopSlot(nextTopSlot);

    const idx = Math.floor(Math.random() * WHEEL_SLICES.length);
    const chosen = WHEEL_SLICES[idx];
    const sliceDeg = 360 / WHEEL_SLICES.length;
    const spinTarget = 360 * 5 + (360 - (idx * sliceDeg + sliceDeg / 2));
    setRotation((r) => r + spinTarget);

    window.setTimeout(() => {
      setSpinning(false);
      setHistory((prev) => [chosen.id, ...prev.slice(0, 7)]);
      const betOnSpot = bets[chosen.id] || 0;
      const topSlotMatched = nextTopSlot.spot === chosen.id;
      const finalMult = topSlotMatched ? chosen.mult * nextTopSlot.boost : chosen.mult;

      if (betOnSpot > 0) {
        const winAmt = betOnSpot * (finalMult + 1);
        onUpdateBalance(winAmt);
        setLastWin(winAmt);
        playArcadeSound(winAmt >= totalBet * 5 ? 'bigwin' : 'win', muted);
        setResultMsg(
          language === 'bn'
            ? `${chosen.label} হিট করেছে${topSlotMatched ? ` (${nextTopSlot.boost}x TOP SLOT!)` : ''}!`
            : `${chosen.label} HIT${topSlotMatched ? ` (${nextTopSlot.boost}x TOP SLOT!)` : ''}!`
        );
      } else {
        setResultMsg(
          language === 'bn'
            ? `ফলাফল: ${chosen.label} (${chosen.mult}x)`
            : `Result: ${chosen.label} (${chosen.mult}x)`
        );
      }
    }, 2200);
  };

  const renderNumberCard = (
    spot: CrazySpot,
    num: string,
    pays: string,
    bgClass: string
  ) => {
    const betAmt = bets[spot] || 0;
    const isTopBoosted = topSlot.spot === spot;
    return (
      <button
        type="button"
        onClick={() => placeChip(spot)}
        className={`relative overflow-hidden rounded-xl ${bgClass} border-2 py-2.5 px-2 flex flex-col items-center justify-center shadow-lg active:scale-95 transition-all ${
          isTopBoosted
            ? 'border-yellow-300 shadow-[0_0_16px_rgba(253,224,71,0.7)]'
            : 'border-amber-200/75 hover:border-amber-200'
        }`}
      >
        <div
          className="absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-black/25 pointer-events-none"
          aria-hidden="true"
        />
        <span className="relative font-display font-extrabold text-2xl text-white drop-shadow leading-none">
          {num}
        </span>
        <span className="relative mt-1 px-2 py-[1px] rounded bg-black/60 text-[9px] font-bold tracking-wider text-amber-200">
          {isTopBoosted ? `⚡ ${topSlot.boost}x BOOST` : pays}
        </span>
        {betAmt > 0 && (
          <span className="absolute -top-1.5 -right-1 px-1.5 py-0.5 rounded-full bg-amber-300 text-[#1F1606] border border-white font-display font-extrabold text-[10px] shadow tabular-nums">
            {betAmt}
          </span>
        )}
      </button>
    );
  };

  const renderBonusTicket = (
    spot: CrazySpot,
    title: string,
    bgClass: string
  ) => {
    const betAmt = bets[spot] || 0;
    const isTopBoosted = topSlot.spot === spot;
    return (
      <button
        type="button"
        onClick={() => placeChip(spot)}
        className={`relative overflow-hidden rounded-xl ${bgClass} border-2 py-2.5 px-2 flex flex-col items-center justify-center shadow-lg active:scale-95 transition-all ${
          isTopBoosted
            ? 'border-yellow-300 shadow-[0_0_18px_rgba(253,224,71,0.8)]'
            : 'border-amber-200/80 hover:border-amber-100'
        }`}
      >
        {isTopBoosted && (
          <div
            className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-jaya-shimmer pointer-events-none"
            aria-hidden="true"
          />
        )}
        <span className="relative font-display font-extrabold text-sm sm:text-base text-[#FEF08A] drop-shadow leading-tight text-center">
          {title}
        </span>
        <span className="relative mt-1 px-2 py-[1px] rounded bg-black/60 text-[8px] font-bold tracking-wider text-white">
          {isTopBoosted ? `⚡ TOP SLOT ${topSlot.boost}x` : 'BONUS GAME'}
        </span>
        {betAmt > 0 && (
          <span className="absolute -top-1.5 -right-1 px-1.5 py-0.5 rounded-full bg-amber-300 text-[#1F1606] border border-white font-display font-extrabold text-[10px] shadow tabular-nums">
            {betAmt}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="w-full max-w-lg rounded-2xl bg-[#9F822A] text-white shadow-[0_0_40px_rgba(245,158,11,0.45)] border-2 border-amber-300/80 overflow-hidden flex flex-col">
      {/* Top Studio Wheel Stage with spotlights & marquee bulbs */}
      <div className="relative bg-gradient-to-b from-[#4B1228] via-[#6F1936] to-[#8C6D1E] pt-3 pb-4 px-3 flex flex-col items-center shrink-0 overflow-hidden">
        {/* Stage Spotlight Beams */}
        <div
          className="absolute inset-0 bg-[conic-gradient(from_180deg_at_50%_15%,rgba(253,224,71,0.18)_0deg,transparent_28deg,rgba(253,224,71,0.14)_60deg,transparent_120deg,rgba(253,224,71,0.16)_280deg,transparent_360deg)] pointer-events-none"
          aria-hidden="true"
        />

        <div className="w-full flex items-center justify-between gap-2 relative z-20 mb-1">
          {/* Top Slot Boost Indicator */}
          <div className="px-2.5 py-1 rounded-lg bg-black/55 border border-amber-300/60 flex items-center gap-1.5 text-[10px] font-display font-bold shadow">
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span className="text-amber-100">{topSlot.spot.replace('_', ' ')}</span>
            <span className="px-1.5 py-0.5 rounded bg-gradient-to-r from-amber-300 to-yellow-500 text-black font-extrabold">
              {topSlot.boost}x
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <SoundToggleButton muted={muted} onToggle={() => setMuted((m) => !m)} />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-7 h-7 rounded-lg bg-black/45 hover:bg-black/65 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Pointer */}
        <div className="z-20 -mb-2.5 w-0 h-0 border-l-[9px] border-r-[9px] border-t-[16px] border-l-transparent border-r-transparent border-t-amber-300 drop-shadow-[0_0_8px_rgba(253,224,71,0.9)]" />

        {/* Wheel with Vegas Marquee Bulbs */}
        <div className="relative p-2.5 rounded-full bg-gradient-to-b from-amber-200 via-amber-500 to-amber-800 shadow-[0_0_32px_rgba(250,204,21,0.55)]">
          <MarqueeBulbRing count={18} colorA="#FEF08A" colorB="#FB7185" />
          <div className="relative w-40 h-40 sm:w-44 sm:h-44 rounded-full overflow-hidden border-2 border-amber-100">
            <svg
              viewBox="0 0 200 200"
              className="w-full h-full transition-transform duration-[2100ms] ease-out"
              style={{ transform: `rotate(${rotation}deg)` }}
            >
              {WHEEL_SLICES.map((s, i) => {
                const deg = 360 / WHEEL_SLICES.length;
                const a1 = ((i * deg - 90) * Math.PI) / 180;
                const a2 = (((i + 1) * deg - 90) * Math.PI) / 180;
                const x1 = 100 + 100 * Math.cos(a1);
                const y1 = 100 + 100 * Math.sin(a1);
                const x2 = 100 + 100 * Math.cos(a2);
                const y2 = 100 + 100 * Math.sin(a2);
                const mid = i * deg + deg / 2;
                return (
                  <g key={i}>
                    <path
                      d={`M100,100 L${x1},${y1} A100,100 0 0,1 ${x2},${y2} Z`}
                      fill={s.color}
                      stroke="#FEF08A"
                      strokeWidth="1"
                    />
                    <text
                      x="100"
                      y="24"
                      fill="#FFFFFF"
                      fontFamily="Outfit, sans-serif"
                      fontWeight="800"
                      fontSize="9"
                      textAnchor="middle"
                      transform={`rotate(${mid} 100 100)`}
                    >
                      {s.label}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-14 h-14 rounded-full bg-gradient-to-b from-[#DC2626] to-[#7F1D1D] border-2 border-amber-200 shadow-[0_0_16px_rgba(250,204,21,0.75)] flex flex-col items-center justify-center text-center">
                <span className="font-display font-extrabold text-[10px] text-amber-200 leading-none">
                  {game.title === 'Crazy Time' ? 'CRAZY' : 'BONUS'}
                </span>
                <span className="font-display font-extrabold text-[10px] text-white leading-none">
                  TIME
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Result History Beads */}
        <div className="relative z-10 mt-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {history.map((h, i) => (
            <span
              key={i}
              className="px-2 py-0.5 rounded-md bg-black/55 border border-amber-200/45 text-[10px] font-display font-bold text-amber-200 shrink-0"
            >
              {h.replace('_', ' ')}
            </span>
          ))}
        </div>
      </div>

      {/* 2x4 Betting Grid */}
      <div className="p-3 space-y-2.5 bg-gradient-to-b from-[#A3842B] to-[#7D611B] overflow-y-auto flex-1">
        {lastWin > 0 && (
          <WinBurstBanner
            amount={lastWin}
            label={resultMsg || (language === 'bn' ? 'মেগা বোনাস জয়!' : 'MEGA BONUS WIN!')}
          />
        )}

        <div className="grid grid-cols-2 gap-2">
          {renderNumberCard('1', '1', 'PAYS 1X', 'bg-gradient-to-b from-[#69A4A3] to-[#467776]')}
          {renderNumberCard('2', '2', 'PAYS 2X', 'bg-gradient-to-b from-[#C7A556] to-[#8C6D24]')}
          {renderNumberCard('5', '5', 'PAYS 5X', 'bg-gradient-to-b from-[#BE8697] to-[#8C5667]')}
          {renderNumberCard('10', '10', 'PAYS 10X', 'bg-gradient-to-b from-[#948EC0] to-[#5D5787]')}
          {renderBonusTicket('COIN_FLIP', 'COIN FLIP', 'bg-gradient-to-b from-[#3E88B0] to-[#235877]')}
          {renderBonusTicket('PACHINKO', 'Pachinko', 'bg-gradient-to-b from-[#B24FA4] to-[#732868]')}
          {renderBonusTicket('CASH_HUNT', 'CASH HUNT', 'bg-gradient-to-b from-[#55A460] to-[#2F6A38]')}
          {renderBonusTicket('CRAZY_TIME', 'CRAZY TIME', 'bg-gradient-to-b from-[#DC494E] to-[#8F2125]')}
        </div>

        {resultMsg && lastWin === 0 && (
          <div className="rounded-lg bg-black/45 px-3 py-1.5 text-center text-xs font-bold text-amber-200">
            {resultMsg}
          </div>
        )}

        {/* Bottom Controls */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => setBets({})}
            disabled={spinning}
            className="w-10 h-10 rounded-full bg-black/40 border border-amber-200/50 flex items-center justify-center text-amber-100 hover:bg-black/60"
            title="Undo"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5">
            {[10, 50, 100].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => {
                  playArcadeSound('chip', muted);
                  setChipValue(v);
                }}
                className={`w-10 h-10 rounded-full font-display font-extrabold text-xs border-2 border-dashed transition-transform ${
                  chipValue === v
                    ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#1F1606] border-white scale-110 shadow-[0_0_12px_rgba(253,224,71,0.85)]'
                    : 'bg-black/45 text-amber-200 border-amber-300/50'
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={doubleBets}
            disabled={spinning}
            className="w-10 h-10 rounded-full bg-black/40 border border-amber-200/50 font-display font-bold text-xs text-amber-100"
          >
            x2
          </button>

          <button
            type="button"
            onClick={spinWheel}
            disabled={spinning}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 hover:brightness-110 font-display font-extrabold text-xs uppercase tracking-wider shadow-[0_0_16px_rgba(16,185,129,0.55)] border border-emerald-300/60 disabled:opacity-55"
          >
            {spinning ? '...' : 'SPIN'}
          </button>
        </div>

        <div className="flex items-center justify-between text-xs pt-1 border-t border-black/25">
          <span>
            Total Bet <strong className="text-amber-200 tabular-nums">BDT {totalBet}</strong>
          </span>
          <span>
            Balance <strong className="text-amber-200 tabular-nums">BDT {balance.toLocaleString()}</strong>
          </span>
        </div>
      </div>
    </div>
  );
};
