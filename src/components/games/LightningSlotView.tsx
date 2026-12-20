import React, { useState } from 'react';
import { Wallet, X, Zap } from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';
import { playArcadeSound } from '../../utils/gameEffects';
import { SoundToggleButton, WinBurstBanner } from './ArcadeEffects';

interface LightningSlotViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onOpenDeposit: () => void;
  onClose: () => void;
}

interface SymbolMeta {
  id: string;
  glyph: string;
  glow: string;
  value: number;
}

const GEM_POOL: SymbolMeta[] = [
  { id: 'crown', glyph: '👑', glow: 'from-amber-300 via-amber-400 to-yellow-600', value: 4.5 },
  { id: 'ruby', glyph: '♦', glow: 'from-rose-400 via-rose-500 to-red-700', value: 3 },
  { id: 'sapphire', glyph: '💎', glow: 'from-cyan-300 via-cyan-400 to-blue-600', value: 2.5 },
  { id: 'emerald', glyph: '✦', glow: 'from-emerald-300 via-emerald-400 to-green-700', value: 2 },
  { id: 'bolt', glyph: '⚡', glow: 'from-violet-300 via-violet-400 to-purple-700', value: 5 },
  { id: 'star', glyph: '★', glow: 'from-fuchsia-300 via-fuchsia-400 to-pink-600', value: 1.5 },
];

function getThemeSymbols(game: GameItem): SymbolMeta[] {
  const id = game.id.toLowerCase();
  if (id.includes('tiger') || id.includes('rabbit') || id.includes('neko') || id.includes('caishen') || id.includes('chinese')) {
    return [
      { id: 'wild', glyph: '🐯', glow: 'from-amber-300 via-orange-400 to-red-600', value: 5 },
      { id: 'ingot', glyph: '🪙', glow: 'from-yellow-300 via-amber-400 to-yellow-700', value: 4 },
      { id: 'envelope', glyph: '🧧', glow: 'from-rose-400 via-red-500 to-rose-800', value: 3 },
      { id: 'jade', glyph: '🏮', glow: 'from-red-400 via-orange-500 to-amber-700', value: 2.5 },
      { id: 'lucky', glyph: '🍊', glow: 'from-orange-300 via-amber-500 to-orange-700', value: 2 },
      { id: 'bell', glyph: '🔔', glow: 'from-emerald-300 via-teal-400 to-emerald-700', value: 1.8 },
    ];
  }
  if (id.includes('mahjong')) {
    return [
      { id: 'fa', glyph: '🀅', glow: 'from-emerald-300 via-green-400 to-emerald-700', value: 5 },
      { id: 'zhong', glyph: '🀄', glow: 'from-rose-400 via-red-500 to-red-800', value: 4 },
      { id: 'bai', glyph: '🀆', glow: 'from-sky-300 via-blue-400 to-indigo-700', value: 3 },
      { id: 'ingot', glyph: '🪙', glow: 'from-amber-300 via-yellow-400 to-amber-700', value: 2.5 },
      { id: 'bamboo', glyph: '🎋', glow: 'from-lime-300 via-emerald-400 to-green-700', value: 2 },
      { id: 'circle', glyph: '⭕', glow: 'from-amber-400 via-orange-500 to-red-700', value: 1.5 },
    ];
  }
  if (id.includes('sugar') || id.includes('bonanza') || id.includes('candy') || id.includes('starlight')) {
    return [
      { id: 'lolli', glyph: '🍭', glow: 'from-pink-300 via-fuchsia-400 to-pink-700', value: 5 },
      { id: 'heart', glyph: '💖', glow: 'from-rose-300 via-pink-400 to-rose-600', value: 4 },
      { id: 'candy', glyph: '🍬', glow: 'from-cyan-300 via-sky-400 to-blue-600', value: 3 },
      { id: 'grape', glyph: '🍇', glow: 'from-purple-300 via-violet-400 to-purple-700', value: 2.5 },
      { id: 'melon', glyph: '🍉', glow: 'from-emerald-300 via-green-400 to-emerald-700', value: 2 },
      { id: 'berry', glyph: '🍓', glow: 'from-red-300 via-rose-400 to-red-600', value: 1.8 },
    ];
  }
  if (id.includes('wanted') || id.includes('bandit') || id.includes('aztec') || id.includes('empire')) {
    return [
      { id: 'idol', glyph: '🗿', glow: 'from-amber-300 via-yellow-400 to-amber-700', value: 5 },
      { id: 'star', glyph: '🤠', glow: 'from-orange-300 via-amber-500 to-red-700', value: 4 },
      { id: 'skull', glyph: '💀', glow: 'from-slate-200 via-slate-400 to-slate-700', value: 3 },
      { id: 'sun', glyph: '☀️', glow: 'from-yellow-300 via-orange-400 to-red-600', value: 2.5 },
      { id: 'gem', glyph: '💎', glow: 'from-cyan-300 via-teal-400 to-emerald-700', value: 2 },
      { id: 'bag', glyph: '💰', glow: 'from-emerald-300 via-green-400 to-green-700', value: 1.8 },
    ];
  }
  return GEM_POOL;
}

export const LightningSlotView: React.FC<LightningSlotViewProps> = ({
  game,
  language,
  balance,
  onUpdateBalance,
  onOpenDeposit,
  onClose,
}) => {
  const symbolPool = getThemeSymbols(game);
  const [bet, setBet] = useState(20);
  const [grid, setGrid] = useState(() =>
    Array.from({ length: 15 }, (_, i) => symbolPool[i % symbolPool.length])
  );
  const [orbMult, setOrbMult] = useState<number>(1);
  const [spinning, setSpinning] = useState(false);
  const [lastWin, setLastWin] = useState(0);
  const [winningId, setWinningId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [muted, setMuted] = useState(false);

  const spinLightning = () => {
    if (spinning) return;
    if (balance < bet) {
      setStatusMsg(language === 'bn' ? 'ব্যালেন্স কম! ডিপোজিট করুন' : 'Low balance! Please deposit');
      return;
    }

    onUpdateBalance(-bet);
    playArcadeSound('spin', muted);
    setSpinning(true);
    setWinningId(null);
    setLastWin(0);
    setStatusMsg('');

    window.setTimeout(() => {
      const nextGrid = Array.from(
        { length: 15 },
        () => symbolPool[Math.floor(Math.random() * symbolPool.length)]
      );
      setGrid(nextGrid);
      setSpinning(false);

      // Count cluster frequencies (Gates of Olympus / PG Soft style cluster pays)
      const counts: Record<string, number> = {};
      nextGrid.forEach((g) => {
        counts[g.id] = (counts[g.id] || 0) + 1;
      });

      const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
      const hitMult =
        Math.random() > 0.55 ? [2, 3, 5, 10, 15, 25][Math.floor(Math.random() * 6)] : 1;
      setOrbMult(hitMult);

      if (best && best[1] >= 4) {
        const gemMeta = symbolPool.find((g) => g.id === best[0])!;
        const win = Math.round(bet * gemMeta.value * (best[1] - 2) * hitMult);
        setWinningId(gemMeta.id);
        onUpdateBalance(win);
        setLastWin(win);
        playArcadeSound(win >= bet * 10 || hitMult >= 10 ? 'bigwin' : 'win', muted);
        setStatusMsg(
          language === 'bn'
            ? `লাইটনিং স্ট্রাইক (${hitMult}x)! +৳${win} জয়!`
            : `LIGHTNING STRIKE (${hitMult}x)! +৳${win}`
        );
      } else {
        setStatusMsg(
          language === 'bn' ? 'আবার লাইটনিং স্পিন করুন!' : 'Spin for Lightning Orbs!'
        );
      }
    }, 480);
  };

  return (
    <div className="w-full max-w-lg rounded-2xl bg-[#16092B] text-white shadow-[0_0_45px_rgba(168,85,247,0.55)] border-2 border-violet-400/70 overflow-hidden flex flex-col">
      {/* Illuminated Top Bar */}
      <div className="px-3.5 py-2.5 bg-gradient-to-r from-[#2E1065] via-[#581C87] to-[#2E1065] border-b border-violet-300/40 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-lg bg-amber-400/20 border border-amber-300/60 flex items-center justify-center shadow-[0_0_12px_rgba(250,204,21,0.5)] shrink-0">
            <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
          </div>
          <span className="font-display font-extrabold text-sm sm:text-base text-amber-200 drop-shadow-[0_0_8px_rgba(250,204,21,0.45)] truncate">
            {game.title}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <SoundToggleButton muted={muted} onToggle={() => setMuted((m) => !m)} />
          <button
            type="button"
            onClick={onOpenDeposit}
            className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 hover:brightness-110 text-white text-xs font-bold flex items-center gap-1 shadow-[0_0_12px_rgba(16,185,129,0.45)]"
          >
            <Wallet className="w-3.5 h-3.5" />
            <span className="tabular-nums">+ ৳{balance.toLocaleString()}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Multiplier Lighting Orb Banner */}
      <div className="px-3.5 py-2 bg-gradient-to-r from-[#120722] via-[#220B3D] to-[#120722] flex items-center justify-between text-xs border-b border-violet-500/30">
        <span className="text-violet-200 font-semibold flex items-center gap-1.5">
          <span
            className={`w-2 h-2 rounded-full ${
              orbMult > 1 ? 'bg-amber-300 animate-ping' : 'bg-violet-400'
            }`}
          />
          {language === 'bn' ? 'বজ্রপাত মাল্টিপ্লায়ার:' : 'Lightning Orb:'}
        </span>
        <span
          className={`relative overflow-hidden px-3 py-0.5 rounded-full font-display font-extrabold text-sm tabular-nums transition-transform ${
            orbMult > 1
              ? 'bg-gradient-to-r from-amber-300 via-yellow-400 to-orange-500 text-[#190B2E] scale-105 shadow-[0_0_18px_rgba(250,204,21,0.9)]'
              : 'bg-violet-900/80 text-violet-200 border border-violet-500/30'
          }`}
        >
          {orbMult > 1 && (
            <span
              className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/60 to-transparent animate-jaya-shimmer pointer-events-none"
              aria-hidden="true"
            />
          )}
          <span className="relative z-10">⚡ {orbMult}x</span>
        </span>
      </div>

      {/* 5x3 Illuminated Gem Grid with Zeus Radial Aura & Crackling Lightning Arcs */}
      <div className="relative p-3 bg-[radial-gradient(circle_at_center,#4C1D95_0%,#240948_55%,#120623_100%)] flex-1 overflow-hidden">
        {/* Ambient Pulsing Zeus Spotlight */}
        <div
          className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${
            winningId || spinning ? 'opacity-100' : 'opacity-45'
          }`}
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(250,204,21,0.22), rgba(168,85,247,0.18) 45%, transparent 72%)',
          }}
          aria-hidden="true"
        />

        {/* SVG Crackling Lightning Overlay during Strikes & Spins */}
        {(winningId || spinning) && (
          <svg
            viewBox="0 0 320 200"
            className="absolute inset-0 w-full h-full pointer-events-none z-10 opacity-85"
            aria-hidden="true"
          >
            <polyline
              points="18,18 68,54 44,92 128,118 102,158 188,186"
              fill="none"
              stroke="#FDE047"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: 'drop-shadow(0 0 8px #FACC15)' }}
            />
            <polyline
              points="302,14 238,52 266,86 195,126 226,162 152,190"
              fill="none"
              stroke="#C4B5FD"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: 'drop-shadow(0 0 8px #A855F7)' }}
            />
          </svg>
        )}

        <div className="relative z-10 grid grid-cols-5 gap-2">
          {grid.map((gem, idx) => {
            const isWin = winningId === gem.id;
            return (
              <div
                key={idx}
                className={`relative aspect-square rounded-xl bg-gradient-to-br ${gem.glow} p-[2px] shadow-[0_6px_14px_rgba(0,0,0,0.45)] transition-transform duration-200 ${
                  spinning ? 'animate-pulse scale-95' : ''
                } ${
                  isWin
                    ? 'ring-2 ring-amber-300 scale-105 shadow-[0_0_22px_rgba(250,204,21,0.95)]'
                    : ''
                }`}
              >
                <div className="relative w-full h-full rounded-[10px] bg-[#160A2B]/90 overflow-hidden flex items-center justify-center text-2xl select-none">
                  {/* Specular Glass Reflection */}
                  <div
                    className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/25 to-transparent pointer-events-none"
                    aria-hidden="true"
                  />
                  {isWin && (
                    <div
                      className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-amber-200/50 to-transparent animate-jaya-shimmer pointer-events-none"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`relative z-10 ${
                      isWin ? 'drop-shadow-[0_0_10px_rgba(253,224,71,0.9)]' : ''
                    }`}
                  >
                    {gem.glyph}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="p-3 bg-[#120623] border-t border-violet-400/40 space-y-2 shrink-0">
        {lastWin > 0 ? (
          <WinBurstBanner
            amount={lastWin}
            label={
              language === 'bn'
                ? `লাইটনিং স্ট্রাইক ${orbMult}x জয়!`
                : `LIGHTNING STRIKE ${orbMult}x!`
            }
          />
        ) : (
          <div className="flex items-center justify-between text-xs px-0.5">
            <span className="font-display font-bold text-amber-300">
              WIN <strong className="text-white text-sm ml-1 tabular-nums">৳{lastWin}</strong>
            </span>
            <span className="text-violet-200 text-[11px] truncate max-w-[210px]">
              {statusMsg || (language === 'bn' ? 'লাইটনিং স্পিন চাপুন' : 'Tap to Spin')}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {[10, 20, 50, 100].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => {
                  setBet(v);
                  playArcadeSound('chip', muted);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-display font-bold tabular-nums transition-all ${
                  bet === v
                    ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#190B2E] shadow-[0_0_12px_rgba(250,204,21,0.7)]'
                    : 'bg-white/10 text-violet-100 hover:bg-white/20'
                }`}
              >
                ৳{v}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={spinLightning}
            disabled={spinning}
            className="relative overflow-hidden px-5 py-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-500 hover:brightness-110 text-[#190B2E] font-display font-extrabold text-xs shadow-[0_0_22px_rgba(245,158,11,0.75)] disabled:opacity-55"
          >
            {!spinning && (
              <span
                className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/50 to-transparent animate-jaya-shimmer pointer-events-none"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10">{spinning ? '...' : '⚡ SPIN'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
