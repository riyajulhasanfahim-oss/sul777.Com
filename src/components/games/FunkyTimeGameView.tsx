import React, { useState } from 'react';
import { RotateCcw, Sparkles, X } from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';
import { playArcadeSound } from '../../utils/gameEffects';
import { MarqueeBulbRing, SoundToggleButton, WinBurstBanner } from './ArcadeEffects';

interface FunkyTimeGameViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onClose: () => void;
}

const DIGI_WHEEL = [
  { id: '1', label: '1', color: '#D97706', mult: 1 },
  { id: 'P', label: 'P', color: '#B45309', mult: 25 },
  { id: 'BAR', label: 'BAR', color: '#16A34A', mult: 6 },
  { id: 'L', label: 'L', color: '#CA8A04', mult: 25 },
  { id: '1', label: '1', color: '#D97706', mult: 1 },
  { id: 'F', label: 'F', color: '#E11D48', mult: 25 },
  { id: 'DISCO', label: 'DISCO', color: '#0284C7', mult: 15 },
  { id: 'U', label: 'U', color: '#DB2777', mult: 25 },
  { id: '1', label: '1', color: '#D97706', mult: 1 },
  { id: 'T', label: 'T', color: '#9333EA', mult: 25 },
  { id: 'STAYIN_ALIVE', label: 'ALIVE', color: '#0D9488', mult: 20 },
  { id: 'M', label: 'M', color: '#7E22CE', mult: 25 },
  { id: 'BAR', label: 'BAR', color: '#16A34A', mult: 6 },
  { id: 'E', label: 'E', color: '#6D28D9', mult: 25 },
  { id: 'VIP_DISCO', label: 'VIP', color: '#DC2626', mult: 35 },
  { id: 'K', label: 'K', color: '#BE123C', mult: 25 },
];

const LETTER_ROWS = [
  [
    { id: 'P', color: 'bg-gradient-to-b from-[#9B7B32] to-[#6B531D]' },
    { id: 'L', color: 'bg-gradient-to-b from-[#9B7B32] to-[#6B531D]' },
    { id: 'A', color: 'bg-gradient-to-b from-[#9B7B32] to-[#6B531D]' },
    { id: 'Y', color: 'bg-gradient-to-b from-[#9B7B32] to-[#6B531D]' },
  ],
  [
    { id: 'F', color: 'bg-gradient-to-b from-[#A34759] to-[#6B2836]' },
    { id: 'U', color: 'bg-gradient-to-b from-[#A34759] to-[#6B2836]' },
    { id: 'N', color: 'bg-gradient-to-b from-[#A34759] to-[#6B2836]' },
    { id: 'K', color: 'bg-gradient-to-b from-[#A34759] to-[#6B2836]' },
  ],
  [
    { id: 'T', color: 'bg-gradient-to-b from-[#8F468D] to-[#5D275C]' },
    { id: 'I', color: 'bg-gradient-to-b from-[#8F468D] to-[#5D275C]' },
    { id: 'M', color: 'bg-gradient-to-b from-[#8F468D] to-[#5D275C]' },
    { id: 'E', color: 'bg-gradient-to-b from-[#8F468D] to-[#5D275C]' },
  ],
];

export const FunkyTimeGameView: React.FC<FunkyTimeGameViewProps> = ({
  game,
  language,
  balance,
  onUpdateBalance,
  onClose,
}) => {
  const [chip, setChip] = useState(10);
  const [bets, setBets] = useState<Record<string, number>>({});
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [lastWin, setLastWin] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  const [muted, setMuted] = useState(false);

  const totalBet = Object.values(bets).reduce((a, b) => a + b, 0);

  const placeBet = (spot: string) => {
    if (spinning) return;
    if (balance < totalBet + chip) {
      setStatusMsg(language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient balance!');
      return;
    }
    playArcadeSound('chip', muted);
    setBets((prev) => ({
      ...prev,
      [spot]: (prev[spot] || 0) + chip,
    }));
  };

  const spinDigiWheel = () => {
    if (spinning) return;
    if (totalBet === 0) {
      setStatusMsg(language === 'bn' ? 'যেকোনো টাইল নির্বাচন করুন!' : 'Tap a tile to place bet!');
      return;
    }
    if (balance < totalBet) {
      setStatusMsg(language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient balance!');
      return;
    }

    onUpdateBalance(-totalBet);
    setSpinning(true);
    setLastWin(0);
    setStatusMsg('');
    playArcadeSound('spin', muted);

    const idx = Math.floor(Math.random() * DIGI_WHEEL.length);
    const chosen = DIGI_WHEEL[idx];
    const degPerSlice = 360 / DIGI_WHEEL.length;
    setRotation((r) => r + 360 * 5 + (360 - (idx * degPerSlice + degPerSlice / 2)));

    window.setTimeout(() => {
      setSpinning(false);
      const betAmt = bets[chosen.id] || 0;
      if (betAmt > 0) {
        const win = betAmt * (chosen.mult + 1);
        onUpdateBalance(win);
        setLastWin(win);
        playArcadeSound(win >= totalBet * 5 ? 'bigwin' : 'win', muted);
        setStatusMsg(
          language === 'bn'
            ? `${chosen.label} হিট করেছে (${chosen.mult}x)!`
            : `GROOVY! ${chosen.label} (${chosen.mult}x)`
        );
      } else {
        setStatusMsg(
          language === 'bn'
            ? `ফলাফল: ${chosen.label} (${chosen.mult}x)`
            : `Result: ${chosen.label} (${chosen.mult}x)`
        );
      }
    }, 2200);
  };

  return (
    <div className="w-full max-w-lg rounded-2xl bg-[#540B0B] text-white shadow-[0_0_40px_rgba(244,114,182,0.45)] border-2 border-amber-400/75 overflow-hidden flex flex-col">
      {/* Top Disco Stage with mirror-ball light beams & marquee bulbs */}
      <div className="relative bg-gradient-to-b from-[#2A0509] via-[#5B0F12] to-[#540B0B] pt-3 pb-3 px-3 flex flex-col items-center shrink-0 overflow-hidden">
        <div
          className="absolute inset-0 bg-[conic-gradient(from_180deg_at_50%_15%,rgba(244,114,182,0.22)_0deg,transparent_25deg,rgba(250,204,21,0.2)_85deg,transparent_150deg,rgba(56,189,248,0.18)_240deg,transparent_360deg)] pointer-events-none"
          aria-hidden="true"
        />

        <div className="w-full flex items-center justify-between gap-2 relative z-20 mb-1">
          <span className="px-2.5 py-0.5 rounded-lg bg-black/50 border border-pink-400/50 text-[10px] font-display font-bold text-amber-200 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-pink-300" />
            DISCO STAGE · 70s LIVE
          </span>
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

        {/* Top Pointer */}
        <div className="z-20 -mb-2.5 w-0 h-0 border-l-[9px] border-r-[9px] border-t-[15px] border-l-transparent border-r-transparent border-t-amber-300 drop-shadow-[0_0_8px_rgba(253,224,71,0.95)]" />

        {/* DigiWheel with Neon Marquee Bulbs */}
        <div className="relative p-2.5 rounded-full bg-gradient-to-b from-amber-200 via-pink-500 to-amber-700 shadow-[0_0_30px_rgba(244,114,182,0.55)]">
          <MarqueeBulbRing count={18} colorA="#F472B6" colorB="#FEF08A" />
          <div className="relative w-40 h-40 rounded-full overflow-hidden border-2 border-amber-100">
            <svg
              viewBox="0 0 200 200"
              className="w-full h-full transition-transform duration-[2100ms] ease-out"
              style={{ transform: `rotate(${rotation}deg)` }}
            >
              {DIGI_WHEEL.map((seg, i) => {
                const deg = 360 / DIGI_WHEEL.length;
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
                      fill={seg.color}
                      stroke="#FDE68A"
                      strokeWidth="0.9"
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
                      {seg.label}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-14 h-14 rounded-full bg-gradient-to-b from-[#991B1B] to-[#450A0A] border-2 border-amber-200 flex flex-col items-center justify-center text-center shadow-[0_0_16px_rgba(250,204,21,0.75)]">
                <span className="font-display font-extrabold italic text-[10px] text-amber-300 leading-none">
                  Funky
                </span>
                <span className="font-display font-extrabold italic text-[10px] text-white leading-none">
                  Time
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Betting Board */}
      <div className="p-3 space-y-2 overflow-y-auto flex-1 bg-gradient-to-b from-[#540B0B] to-[#360606]">
        {lastWin > 0 && (
          <WinBurstBanner
            amount={lastWin}
            label={statusMsg || (language === 'bn' ? 'ডিস্কো বোনাস জয়!' : 'FUNKY TIME WIN!')}
          />
        )}

        {/* Top Row: 1 & BAR */}
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: '1', label: '1', bg: 'bg-gradient-to-b from-[#B38E3E] to-[#7D6022]' },
            { id: 'BAR', label: 'BAR', bg: 'bg-gradient-to-b from-[#558A37] to-[#375C22]' },
          ].map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => placeBet(b.id)}
              className={`relative overflow-hidden h-10 rounded-lg ${b.bg} border border-amber-200/60 font-display font-extrabold text-lg text-amber-100 hover:brightness-115 active:scale-95 transition-all shadow`}
            >
              <span className="relative z-10">{b.label}</span>
              {bets[b.id] ? (
                <span className="absolute top-1 right-1 px-1.5 rounded-full bg-amber-300 text-black text-[9px] font-extrabold shadow">
                  {bets[b.id]}
                </span>
              ) : null}
            </button>
          ))}
        </div>

        {/* PLAY / FUNK / TIME 3x4 Grid */}
        <div className="space-y-1">
          {LETTER_ROWS.map((row, rIdx) => (
            <div key={rIdx} className="grid grid-cols-4 gap-1">
              {row.map((cell) => (
                <button
                  key={cell.id}
                  type="button"
                  onClick={() => placeBet(cell.id)}
                  className={`relative h-9 rounded-md ${cell.color} border border-amber-200/45 font-display font-extrabold text-sm text-amber-100 hover:brightness-115 active:scale-95 transition-all shadow-sm`}
                >
                  {cell.id}
                  {bets[cell.id] ? (
                    <span className="absolute -top-1 -right-1 px-1 rounded-full bg-amber-300 text-black text-[9px] font-extrabold shadow">
                      {bets[cell.id]}
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
          ))}
        </div>

        {/* Bottom 3 Disco Bonus Buttons */}
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: 'DISCO', label: 'DISCO', bg: 'bg-gradient-to-b from-[#5A6B99] to-[#3B4769]' },
            { id: 'STAYIN_ALIVE', label: "STAYIN' ALIVE", bg: 'bg-gradient-to-b from-[#348B85] to-[#1E5954]' },
            { id: 'VIP_DISCO', label: 'VIP DISCO', bg: 'bg-gradient-to-b from-[#B33D3D] to-[#782323]' },
          ].map((bonus) => (
            <button
              key={bonus.id}
              type="button"
              onClick={() => placeBet(bonus.id)}
              className={`relative overflow-hidden h-12 rounded-lg ${bonus.bg} border border-amber-200/60 font-display font-extrabold text-[11px] text-amber-100 px-1 text-center leading-tight hover:brightness-115 active:scale-95 transition-all shadow-md`}
            >
              <div
                className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-jaya-shimmer pointer-events-none"
                aria-hidden="true"
              />
              <span className="relative z-10">{bonus.label}</span>
              {bets[bonus.id] ? (
                <span className="absolute top-0.5 right-0.5 px-1.5 rounded-full bg-amber-300 text-black text-[9px] font-extrabold shadow">
                  {bets[bonus.id]}
                </span>
              ) : null}
            </button>
          ))}
        </div>

        {statusMsg && lastWin === 0 && (
          <div className="rounded-lg bg-black/45 px-3 py-1.5 text-center text-xs font-bold text-amber-200">
            {statusMsg}
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => setBets({})}
            className="w-9 h-9 rounded-full bg-black/40 border border-amber-200/40 flex items-center justify-center hover:bg-black/60"
            title="Clear"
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
                  setChip(v);
                }}
                className={`px-2.5 py-1.5 rounded-full text-xs font-display font-bold border transition-all ${
                  chip === v
                    ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-black border-white shadow-[0_0_12px_rgba(253,224,71,0.75)]'
                    : 'bg-black/40 text-amber-200 border-amber-300/35'
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={spinDigiWheel}
            disabled={spinning}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-300 to-amber-500 hover:brightness-110 text-[#2A0509] font-display font-extrabold text-xs shadow-[0_0_16px_rgba(250,204,21,0.65)] disabled:opacity-55"
          >
            {spinning ? '...' : 'SPIN'}
          </button>
        </div>

        <div className="flex items-center justify-between text-xs pt-1 border-t border-white/15">
          <span>
            Total Bet <strong className="text-amber-300 tabular-nums">BDT {totalBet}</strong>
          </span>
          <span>
            {game.title}{' '}
            <strong className="text-amber-300 tabular-nums">
              BDT {balance.toLocaleString()}
            </strong>
          </span>
        </div>
      </div>
    </div>
  );
};
