import React, { useMemo, useState } from 'react';
import { Bomb, Coins, Flame, Gem, Play, RotateCcw, Wallet, X } from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';
import { playArcadeSound } from '../../utils/gameEffects';
import { SoundToggleButton, WinBurstBanner } from './ArcadeEffects';

interface MinesArcadeGameViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onOpenDeposit: () => void;
  onClose: () => void;
}

export const MinesArcadeGameView: React.FC<MinesArcadeGameViewProps> = ({
  game,
  language,
  balance,
  onUpdateBalance,
  onOpenDeposit,
  onClose,
}) => {
  const isChicken = game.id.includes('chicken');
  const isDice = game.id.includes('dice') || game.id.includes('limbo') || game.id.includes('hilo');

  const [bet, setBet] = useState(20);
  const [mineCount, setMineCount] = useState(3);
  const [muted, setMuted] = useState(false);

  // Mines & Chicken Road state
  const [phase, setPhase] = useState<'ready' | 'playing' | 'busted' | 'cashed'>('ready');
  const [minesSet, setMinesSet] = useState<Set<number>>(new Set());
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [stepIndex, setStepIndex] = useState(0); // For Chicken Road (0..7)
  const [dangerLane, setDangerLane] = useState<number>(-1);
  const [lastWin, setLastWin] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');

  // Dice state
  const [diceTarget, setDiceTarget] = useState(50);
  const [diceRoll, setDiceRoll] = useState<number | null>(null);

  const totalTiles = isChicken ? 8 : 25;

  const currentMultiplier = useMemo(() => {
    if (isChicken) {
      const ladder = [1.0, 1.32, 1.75, 2.38, 3.25, 4.6, 6.8, 10.5, 18.0];
      return ladder[Math.min(stepIndex, ladder.length - 1)];
    }
    const safeOpened = revealed.size;
    if (safeOpened === 0) return 1.0;
    const baseEdge = 25 / (25 - mineCount);
    const mult = Math.pow(baseEdge, safeOpened) * 0.97;
    return Number(mult.toFixed(2));
  }, [isChicken, stepIndex, revealed.size, mineCount]);

  const cashoutValue = Math.round(bet * currentMultiplier);

  const startRound = () => {
    if (balance < bet) {
      setStatusMsg(language === 'bn' ? 'ব্যালেন্স কম! ডিপোজিট করুন' : 'Low balance! Please deposit');
      return;
    }

    if (isDice) {
      onUpdateBalance(-bet);
      playArcadeSound('spin', muted);
      const roll = Math.floor(Math.random() * 100) + 1;
      setDiceRoll(roll);
      if (roll > diceTarget) {
        const mult = Number((98 / (100 - diceTarget)).toFixed(2));
        const win = Math.round(bet * mult);
        onUpdateBalance(win);
        setLastWin(win);
        playArcadeSound(mult >= 4 ? 'bigwin' : 'win', muted);
        setStatusMsg(
          language === 'bn' ? `রোল ${roll}! জয় +৳${win} (${mult}x)` : `Rolled ${roll}! +৳${win} (${mult}x)`
        );
      } else {
        setLastWin(0);
        playArcadeSound('crash', muted);
        setStatusMsg(
          language === 'bn' ? `রোল ${roll} (${diceTarget}-এর নিচে)। আবার চেষ্টা করুন!` : `Rolled ${roll}. Try again!`
        );
      }
      return;
    }

    onUpdateBalance(-bet);
    playArcadeSound('chip', muted);
    setLastWin(0);
    setStatusMsg('');

    if (isChicken) {
      setStepIndex(0);
      setDangerLane(Math.floor(Math.random() * 8));
      setPhase('playing');
      return;
    }

    const nextMines = new Set<number>();
    while (nextMines.size < mineCount) {
      nextMines.add(Math.floor(Math.random() * totalTiles));
    }
    setMinesSet(nextMines);
    setRevealed(new Set());
    setPhase('playing');
  };

  const handleTileClick = (idx: number) => {
    if (phase !== 'playing' || revealed.has(idx)) return;
    if (minesSet.has(idx)) {
      const next = new Set(revealed);
      next.add(idx);
      setRevealed(next);
      setPhase('busted');
      playArcadeSound('crash', muted);
      setStatusMsg(
        language === 'bn' ? 'বুম! মাইন পাওয়া গেছে।' : 'BOOM! Hit a mine!'
      );
      return;
    }

    const next = new Set(revealed);
    next.add(idx);
    setRevealed(next);
    playArcadeSound('win', muted);

    if (next.size >= totalTiles - mineCount) {
      const finalWin = Math.round(bet * Math.pow(25 / (25 - mineCount), next.size) * 0.97);
      onUpdateBalance(finalWin);
      setLastWin(finalWin);
      setPhase('cashed');
      playArcadeSound('bigwin', muted);
      setStatusMsg(
        language === 'bn' ? `সব ডায়মন্ড জয়! +৳${finalWin}` : `ALL DIAMONDS CLEARED! +৳${finalWin}`
      );
    }
  };

  const handleChickenStep = () => {
    if (phase !== 'playing') return;
    const hitHazard = stepIndex === dangerLane && Math.random() < 0.72;
    if (hitHazard) {
      setPhase('busted');
      playArcadeSound('crash', muted);
      setStatusMsg(
        language === 'bn' ? 'ওহ! রাস্তায় গাড়ি এসেছে!' : 'Traffic hit! Round ended.'
      );
      return;
    }
    const nextStep = stepIndex + 1;
    setStepIndex(nextStep);
    playArcadeSound('win', muted);
    if (nextStep >= 8) {
      const maxWin = Math.round(bet * 18);
      onUpdateBalance(maxWin);
      setLastWin(maxWin);
      setPhase('cashed');
      playArcadeSound('bigwin', muted);
      setStatusMsg(
        language === 'bn' ? `রাস্তা পার! মেগা জয় +৳${maxWin}!` : `ROAD CROSSED! +৳${maxWin}!`
      );
    }
  };

  const handleCashout = () => {
    if (phase !== 'playing') return;
    if (!isChicken && revealed.size === 0) return;
    if (isChicken && stepIndex === 0) return;

    onUpdateBalance(cashoutValue);
    setLastWin(cashoutValue);
    setPhase('cashed');
    playArcadeSound(currentMultiplier >= 4 ? 'bigwin' : 'win', muted);
    setStatusMsg(
      language === 'bn'
        ? `ক্যাশআউট ${currentMultiplier}x! +৳${cashoutValue}`
        : `CASHED OUT ${currentMultiplier}x! +৳${cashoutValue}`
    );
  };

  return (
    <div className="w-full max-w-lg rounded-2xl bg-[#071526] text-white shadow-[0_0_45px_rgba(14,165,233,0.45)] border-2 border-cyan-400/60 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-3.5 py-2.5 bg-gradient-to-r from-[#0C2544] via-[#10345C] to-[#0C2544] border-b border-cyan-400/35 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-lg bg-cyan-400/20 border border-cyan-300/60 flex items-center justify-center shrink-0">
            {isChicken ? (
              <Flame className="w-3.5 h-3.5 text-amber-300" />
            ) : (
              <Gem className="w-3.5 h-3.5 text-cyan-300" />
            )}
          </div>
          <div className="min-w-0">
            <div className="font-display font-extrabold text-sm text-cyan-100 truncate">
              {game.title}
            </div>
            <div className="text-[10px] text-cyan-300/80 truncate">{game.provider}</div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <SoundToggleButton muted={muted} onToggle={() => setMuted((m) => !m)} />
          <button
            type="button"
            onClick={onOpenDeposit}
            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1"
          >
            <Wallet className="w-3.5 h-3.5" />
            <span className="tabular-nums">৳{balance.toLocaleString()}</span>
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

      {/* Live Multiplier Bar */}
      <div className="px-3.5 py-2 bg-[#05101D] border-b border-cyan-500/25 flex items-center justify-between text-xs">
        <span className="text-cyan-200/80">
          {language === 'bn' ? 'বর্তমান মাল্টিপ্লায়ার:' : 'Current Multiplier:'}
        </span>
        <span className="px-3 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-[#190B2E] font-display font-black text-sm tabular-nums shadow">
          {isDice ? `${(98 / (100 - diceTarget)).toFixed(2)}x` : `${currentMultiplier}x`}
        </span>
      </div>

      {/* Arena */}
      <div className="p-3.5 bg-[radial-gradient(circle_at_center,#0B2742_0%,#051120_100%)] flex-1 overflow-y-auto">
        {isDice ? (
          <div className="space-y-4 py-2">
            <div className="rounded-xl bg-[#091D35] border border-cyan-400/30 p-5 text-center space-y-2">
              <div className="text-xs text-cyan-200/80">
                {language === 'bn' ? `রোল ওভার ${diceTarget}` : `Roll Over ${diceTarget}`}
              </div>
              <div className="font-display font-black text-5xl text-amber-300 tabular-nums drop-shadow">
                {diceRoll ?? '50'}
              </div>
              <div className="text-xs text-emerald-300 font-semibold">
                {language === 'bn'
                  ? `জয়ের সম্ভাবনা: ${100 - diceTarget}%`
                  : `Win Chance: ${100 - diceTarget}%`}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-cyan-200">
                <span>Target: {diceTarget}</span>
                <span>Payout: {(98 / (100 - diceTarget)).toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={10}
                max={95}
                value={diceTarget}
                onChange={(e) => setDiceTarget(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </div>
          </div>
        ) : isChicken ? (
          <div className="space-y-3">
            <div className="grid grid-cols-4 gap-2">
              {Array.from({ length: 8 }, (_, idx) => {
                const ladder = [1.32, 1.75, 2.38, 3.25, 4.6, 6.8, 10.5, 18.0];
                const passed = idx < stepIndex;
                const active = idx === stepIndex && phase === 'playing';
                const crashed = phase === 'busted' && idx === stepIndex;
                return (
                  <div
                    key={idx}
                    className={`rounded-xl p-2.5 border text-center transition-all ${
                      crashed
                        ? 'bg-rose-900/80 border-rose-400'
                        : passed
                        ? 'bg-emerald-900/70 border-emerald-400'
                        : active
                        ? 'bg-amber-500/20 border-amber-300 ring-2 ring-amber-400/60'
                        : 'bg-[#0C2138] border-cyan-500/25'
                    }`}
                  >
                    <div className="text-xl leading-none mb-1">
                      {crashed ? '💥' : passed ? '🐥' : active ? '🐔' : '🛣️'}
                    </div>
                    <div className="font-display font-bold text-xs text-amber-200 tabular-nums">
                      {ladder[idx]}x
                    </div>
                  </div>
                );
              })}
            </div>

            {phase === 'playing' && (
              <button
                type="button"
                onClick={handleChickenStep}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-[#190B2E] font-display font-black text-sm shadow-lg hover:brightness-110"
              >
                {language === 'bn' ? '🐔 সামনের ধাপে যান!' : '🐔 STEP FORWARD!'}
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {/* Mines Count Selector when Ready */}
            <div className="flex items-center justify-between text-xs bg-[#091D35] px-3 py-2 rounded-lg border border-cyan-500/25">
              <span className="text-cyan-200">
                {language === 'bn' ? 'মাইন সংখ্যা:' : 'Mines:'}
              </span>
              <div className="flex items-center gap-1.5">
                {[1, 3, 5, 10].map((m) => (
                  <button
                    key={m}
                    type="button"
                    disabled={phase === 'playing'}
                    onClick={() => setMineCount(m)}
                    className={`px-2.5 py-0.5 rounded text-xs font-display font-bold transition-colors ${
                      mineCount === m
                        ? 'bg-amber-400 text-[#190B2E]'
                        : 'bg-white/10 text-cyan-100 hover:bg-white/20'
                    } disabled:opacity-50`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* 5x5 Tile Grid */}
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: 25 }, (_, idx) => {
                const isOpened = revealed.has(idx);
                const isMine = minesSet.has(idx);
                const showRevealAll = phase === 'busted' || phase === 'cashed';
                const showGem = isOpened && !isMine;
                const showBomb = (isOpened && isMine) || (showRevealAll && isMine);

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={phase !== 'playing' || isOpened}
                    onClick={() => handleTileClick(idx)}
                    className={`aspect-square rounded-xl border flex items-center justify-center transition-all duration-150 ${
                      showBomb
                        ? 'bg-rose-900/90 border-rose-400 shadow-[0_0_14px_rgba(244,63,94,0.6)]'
                        : showGem
                        ? 'bg-emerald-900/80 border-emerald-400 shadow-[0_0_14px_rgba(16,185,129,0.6)] scale-95'
                        : phase === 'playing'
                        ? 'bg-[#102B4A] hover:bg-[#163A63] border-cyan-400/45 shadow-md active:scale-95'
                        : 'bg-[#0C2138] border-cyan-500/20 opacity-85'
                    }`}
                  >
                    {showBomb ? (
                      <Bomb className="w-5 h-5 text-rose-300 animate-bounce" />
                    ) : showGem ? (
                      <Gem className="w-5 h-5 text-emerald-300 drop-shadow" />
                    ) : showRevealAll && !isMine ? (
                      <Gem className="w-4 h-4 text-cyan-400/35" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-cyan-300/35" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="p-3 bg-[#05101D] border-t border-cyan-500/35 space-y-2.5 shrink-0">
        {lastWin > 0 ? (
          <WinBurstBanner
            amount={lastWin}
            label={language === 'bn' ? 'অভিনন্দন! চমৎকার জয়!' : 'GREAT WIN!'}
          />
        ) : (
          <div className="flex items-center justify-between text-xs px-0.5">
            <span className="font-display font-bold text-amber-300">
              WIN <strong className="text-white text-sm ml-1 tabular-nums">৳{lastWin}</strong>
            </span>
            <span className="text-cyan-200 text-[11px] truncate max-w-[220px]">
              {statusMsg ||
                (language === 'bn' ? 'বেট ঠিক করে খেলা শুরু করুন' : 'Place bet & Start round')}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {[10, 20, 50, 100].map((v) => (
              <button
                key={v}
                type="button"
                disabled={phase === 'playing'}
                onClick={() => {
                  setBet(v);
                  playArcadeSound('chip', muted);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-display font-bold tabular-nums transition-all ${
                  bet === v
                    ? 'bg-amber-400 text-[#190B2E]'
                    : 'bg-white/10 text-cyan-100 hover:bg-white/20'
                } disabled:opacity-50`}
              >
                ৳{v}
              </button>
            ))}
          </div>

          {!isDice && phase === 'playing' ? (
            <button
              type="button"
              disabled={(isChicken ? stepIndex === 0 : revealed.size === 0)}
              onClick={handleCashout}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-green-600 text-[#052010] font-display font-black text-xs shadow-lg disabled:opacity-45 flex items-center gap-1.5"
            >
              <Coins className="w-4 h-4" />
              <span>CASHOUT ৳{cashoutValue}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={startRound}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 text-[#06182C] font-display font-black text-xs shadow-lg flex items-center gap-1.5"
            >
              {phase === 'busted' || phase === 'cashed' ? (
                <RotateCcw className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current" />
              )}
              <span>
                {isDice
                  ? language === 'bn'
                    ? 'রোল করুন'
                    : 'ROLL DICE'
                  : language === 'bn'
                  ? 'খেলা শুরু'
                  : 'START'}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
