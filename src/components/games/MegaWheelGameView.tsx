import React, { useState } from 'react';
import { X, Zap } from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';
import { playArcadeSound } from '../../utils/gameEffects';
import { MarqueeBulbRing, SoundToggleButton, WinBurstBanner } from './ArcadeEffects';

interface MegaWheelGameViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onClose: () => void;
}

const MEGA_NUMBERS = [
  { num: 1, label: '1x', color: '#E2E8F0', text: '#0F172A' },
  { num: 2, label: '2x', color: '#CA8A04', text: '#FFFFFF' },
  { num: 5, label: '5x', color: '#2563EB', text: '#FFFFFF' },
  { num: 8, label: '8x', color: '#7E22CE', text: '#FFFFFF' },
  { num: 10, label: '10x', color: '#DC2626', text: '#FFFFFF' },
  { num: 15, label: '15x', color: '#EA580C', text: '#FFFFFF' },
  { num: 20, label: '20x', color: '#0D9488', text: '#FFFFFF' },
  { num: 30, label: '30x', color: '#4F46E5', text: '#FFFFFF' },
  { num: 40, label: '40x', color: '#9333EA', text: '#FFFFFF' },
];

const WHEEL_SEGMENTS = [1, 2, 1, 5, 1, 10, 2, 1, 8, 1, 15, 2, 1, 20, 5, 1, 30, 2, 1, 40];

export const MegaWheelGameView: React.FC<MegaWheelGameViewProps> = ({
  game,
  language,
  balance,
  onUpdateBalance,
  onClose,
}) => {
  const [bets, setBets] = useState<Record<number, number>>({});
  const [chip, setChip] = useState(20);
  const [megaBoost, setMegaBoost] = useState<{ num: number; mult: number }>({ num: 5, mult: 15 });
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [history, setHistory] = useState<number[]>([1, 1, 1, 1, 10, 2, 10, 1, 2, 8]);
  const [lastWin, setLastWin] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  const [muted, setMuted] = useState(false);

  const totalBet = Object.values(bets).reduce((a, b) => a + b, 0);

  const toggleNumberBet = (num: number) => {
    if (spinning) return;
    if (balance < totalBet + chip) {
      setStatusMsg(language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient balance!');
      return;
    }
    playArcadeSound('chip', muted);
    setBets((prev) => ({
      ...prev,
      [num]: (prev[num] || 0) + chip,
    }));
  };

  const betOnAll = () => {
    if (spinning) return;
    const cost = MEGA_NUMBERS.length * chip;
    if (balance < totalBet + cost) {
      setStatusMsg(language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient balance!');
      return;
    }
    playArcadeSound('chip', muted);
    setBets((prev) => {
      const next = { ...prev };
      MEGA_NUMBERS.forEach((n) => {
        next[n.num] = (next[n.num] || 0) + chip;
      });
      return next;
    });
  };

  const handleSpin = () => {
    if (spinning) return;
    if (totalBet === 0) {
      setStatusMsg(language === 'bn' ? 'প্রথমে নম্বর নির্বাচন করুন!' : 'Select numbers to bet first!');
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

    const boostedTarget = MEGA_NUMBERS[Math.floor(Math.random() * MEGA_NUMBERS.length)];
    const boostedMult = boostedTarget.num * (Math.random() > 0.5 ? 3 : 2);
    setMegaBoost({ num: boostedTarget.num, mult: boostedMult });

    const idx = Math.floor(Math.random() * WHEEL_SEGMENTS.length);
    const landedNum = WHEEL_SEGMENTS[idx];
    const degPerSlice = 360 / WHEEL_SEGMENTS.length;
    setRotation((r) => r + 360 * 5 + (360 - (idx * degPerSlice + degPerSlice / 2)));

    window.setTimeout(() => {
      setSpinning(false);
      setHistory((prev) => [landedNum, ...prev.slice(0, 9)]);
      const betAmt = bets[landedNum] || 0;
      const effectiveMult = landedNum === boostedTarget.num ? boostedMult : landedNum;
      if (betAmt > 0) {
        const win = betAmt * (effectiveMult + 1);
        onUpdateBalance(win);
        setLastWin(win);
        playArcadeSound(win >= totalBet * 5 ? 'bigwin' : 'win', muted);
        setStatusMsg(
          language === 'bn'
            ? `${landedNum} এসেছে! (${effectiveMult}x MEGA)`
            : `Landed on ${landedNum} (${effectiveMult}x MEGA)!`
        );
      } else {
        setStatusMsg(
          language === 'bn' ? `ফলাফল: ${landedNum}` : `Result: ${landedNum}`
        );
      }
    }, 2200);
  };

  return (
    <div className="w-full max-w-lg rounded-2xl bg-[#1A0B2E] text-white shadow-[0_0_40px_rgba(168,85,247,0.5)] border-2 border-purple-400/60 overflow-hidden flex flex-col">
      {/* Studio Stage with spotlights & marquee ring */}
      <div className="relative bg-gradient-to-b from-[#3B0A18] via-[#270A33] to-[#1A0B2E] pt-3 pb-3 px-3 flex flex-col items-center shrink-0 overflow-hidden">
        <div
          className="absolute inset-0 bg-[conic-gradient(from_180deg_at_50%_10%,rgba(192,132,252,0.22)_0deg,transparent_32deg,rgba(250,204,21,0.16)_90deg,transparent_150deg,rgba(192,132,252,0.18)_290deg,transparent_360deg)] pointer-events-none"
          aria-hidden="true"
        />

        <div className="w-full flex items-center justify-between text-[11px] text-purple-200/90 mb-1.5 relative z-20">
          <span className="font-display font-bold flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
            {game.title} · MEGA {megaBoost.num} → {megaBoost.mult}x
          </span>
          <div className="flex items-center gap-1.5">
            <SoundToggleButton muted={muted} onToggle={() => setMuted((m) => !m)} />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Purple-Gold Pointer */}
        <div className="z-20 -mb-2.5 w-0 h-0 border-l-[8px] border-r-[8px] border-t-[15px] border-l-transparent border-r-transparent border-t-amber-300 drop-shadow-[0_0_8px_rgba(253,224,71,0.9)]" />

        {/* Wheel */}
        <div className="relative p-2.5 rounded-full bg-gradient-to-b from-amber-300 via-amber-500 to-purple-800 shadow-[0_0_32px_rgba(245,158,11,0.5)]">
          <MarqueeBulbRing count={20} colorA="#E9D5FF" colorB="#FDE047" />
          <div className="relative w-40 h-40 rounded-full overflow-hidden border-2 border-amber-200">
            <svg
              viewBox="0 0 200 200"
              className="w-full h-full transition-transform duration-[2100ms] ease-out"
              style={{ transform: `rotate(${rotation}deg)` }}
            >
              {WHEEL_SEGMENTS.map((val, i) => {
                const deg = 360 / WHEEL_SEGMENTS.length;
                const a1 = ((i * deg - 90) * Math.PI) / 180;
                const a2 = (((i + 1) * deg - 90) * Math.PI) / 180;
                const x1 = 100 + 100 * Math.cos(a1);
                const y1 = 100 + 100 * Math.sin(a1);
                const x2 = 100 + 100 * Math.cos(a2);
                const y2 = 100 + 100 * Math.sin(a2);
                const meta = MEGA_NUMBERS.find((n) => n.num === val) || MEGA_NUMBERS[0];
                const mid = i * deg + deg / 2;
                return (
                  <g key={i}>
                    <path
                      d={`M100,100 L${x1},${y1} A100,100 0 0,1 ${x2},${y2} Z`}
                      fill={meta.color}
                      stroke="#1A0B2E"
                      strokeWidth="0.9"
                    />
                    <text
                      x="100"
                      y="22"
                      fill={meta.text}
                      fontFamily="Outfit, sans-serif"
                      fontWeight="800"
                      fontSize="9"
                      textAnchor="middle"
                      transform={`rotate(${mid} 100 100)`}
                    >
                      {val}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-12 h-12 rounded-full bg-gradient-to-b from-amber-300 via-amber-500 to-red-600 border-2 border-amber-100 flex items-center justify-center shadow-[0_0_16px_rgba(250,204,21,0.85)]">
                <span className="font-display font-extrabold text-xl text-white">M</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2x5 Number Grid */}
      <div className="p-3 space-y-2.5 overflow-y-auto flex-1">
        {lastWin > 0 && (
          <WinBurstBanner
            amount={lastWin}
            label={statusMsg || (language === 'bn' ? 'মেগা হুইল জয়!' : 'MEGA WHEEL WIN!')}
          />
        )}

        <div className="grid grid-cols-5 gap-2">
          {MEGA_NUMBERS.map((item) => {
            const isBoosted = megaBoost.num === item.num;
            const betAmt = bets[item.num] || 0;
            return (
              <button
                key={item.num}
                type="button"
                onClick={() => toggleNumberBet(item.num)}
                className={`relative overflow-hidden rounded-xl bg-gradient-to-b from-[#341B59] to-[#23103E] hover:brightness-110 border-2 p-2 flex flex-col items-center justify-center transition-all active:scale-95 ${
                  isBoosted
                    ? 'border-amber-300 shadow-[0_0_18px_rgba(250,204,21,0.65)]'
                    : 'border-purple-400/35'
                }`}
              >
                {isBoosted && (
                  <div
                    className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-amber-200/30 to-transparent animate-jaya-shimmer pointer-events-none"
                    aria-hidden="true"
                  />
                )}
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center font-display font-extrabold text-sm shadow-inner border border-white/30"
                  style={{ backgroundColor: item.color, color: item.text }}
                >
                  {item.num}
                </div>
                <span
                  className={`mt-1 text-[10px] font-display font-extrabold ${
                    isBoosted
                      ? 'px-1.5 rounded bg-gradient-to-r from-amber-300 to-yellow-500 text-black'
                      : 'text-purple-200'
                  }`}
                >
                  {isBoosted ? `⚡${megaBoost.mult}x` : item.label}
                </span>
                {betAmt > 0 && (
                  <span className="absolute -top-1 -right-1 px-1.5 rounded-full bg-emerald-500 text-white font-display font-bold text-[9px] tabular-nums shadow">
                    {betAmt}
                  </span>
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={betOnAll}
            className="rounded-xl bg-gradient-to-b from-[#4C1D95] to-[#2E1065] hover:brightness-115 border-2 border-purple-300/45 p-1.5 flex items-center justify-center text-center text-[10px] font-extrabold text-amber-200 leading-tight shadow"
          >
            BET ON ALL
          </button>
        </div>

        {/* Chip + Spin Row */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5">
            {[10, 20, 50, 100].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => {
                  playArcadeSound('chip', muted);
                  setChip(v);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-display font-bold tabular-nums border transition-all ${
                  chip === v
                    ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#1A0B2E] border-white shadow-[0_0_12px_rgba(250,204,21,0.65)]'
                    : 'bg-[#2B1748] text-purple-200 border-purple-500/30'
                }`}
              >
                ৳{v}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setBets({})}
              className="px-2.5 py-1.5 rounded-lg bg-[#2B1748] text-xs text-purple-200 hover:bg-[#3A2060]"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleSpin}
              disabled={spinning}
              className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-emerald-400 to-emerald-600 hover:brightness-110 text-[#051B11] font-display font-extrabold text-xs shadow-[0_0_16px_rgba(16,185,129,0.6)] disabled:opacity-55"
            >
              {spinning ? '...' : 'SPIN'}
            </button>
          </div>
        </div>

        {statusMsg && lastWin === 0 && (
          <div className="rounded-lg bg-purple-950/80 border border-purple-400/30 px-3 py-1.5 text-center text-xs font-bold text-amber-300">
            {statusMsg}
          </div>
        )}

        {/* Recent Balls Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
          {history.map((num, idx) => {
            const meta = MEGA_NUMBERS.find((n) => n.num === num) || MEGA_NUMBERS[0];
            return (
              <span
                key={idx}
                className="w-6 h-6 rounded-full flex items-center justify-center font-display font-bold text-[10px] shrink-0 border border-white/25"
                style={{ backgroundColor: meta.color, color: meta.text }}
              >
                {num}
              </span>
            );
          })}
        </div>

        {/* Balance Footer */}
        <div className="flex items-center justify-between text-xs pt-1 border-t border-purple-500/20">
          <div>
            <div className="text-[10px] text-purple-300">BALANCE</div>
            <div className="font-display font-bold tabular-nums">৳ {balance.toFixed(2)}</div>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-purple-300">TOTAL BET</div>
            <div className="font-display font-bold tabular-nums">৳ {totalBet.toFixed(2)}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
