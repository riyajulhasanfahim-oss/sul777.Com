import React, { useState } from 'react';
import { Crown, Sparkles, Wallet, X } from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';
import { playArcadeSound } from '../../utils/gameEffects';
import { SoundToggleButton, WinBurstBanner } from './ArcadeEffects';

interface LiveBaccaratCardViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onOpenDeposit: () => void;
  onClose: () => void;
}

const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const SUITS = [
  { sym: '♠', red: false },
  { sym: '♥', red: true },
  { sym: '♦', red: true },
  { sym: '♣', red: false },
];

type DrawnCard = { rank: string; suit: string; red: boolean; score: number };

const drawCard = (): DrawnCard => {
  const idx = Math.floor(Math.random() * RANKS.length);
  const rank = RANKS[idx];
  const suitObj = SUITS[Math.floor(Math.random() * SUITS.length)];
  const score = idx + 1;
  return { rank, suit: suitObj.sym, red: suitObj.red, score };
};

export const LiveBaccaratCardView: React.FC<LiveBaccaratCardViewProps> = ({
  game,
  language,
  balance,
  onUpdateBalance,
  onOpenDeposit,
  onClose,
}) => {
  const isDragonTiger = game.id === 'dragon-tiger';
  const isAndarBahar = game.id === 'andar-bahar';
  const leftLabel = isDragonTiger ? 'DRAGON' : isAndarBahar ? 'ANDAR' : 'PLAYER';
  const rightLabel = isDragonTiger ? 'TIGER' : isAndarBahar ? 'BAHAR' : 'BANKER';

  const [chip, setChip] = useState(50);
  const [bets, setBets] = useState<{ left: number; tie: number; right: number }>({
    left: 0,
    tie: 0,
    right: 0,
  });
  const [dealing, setDealing] = useState(false);
  const [cards, setCards] = useState<{ left: DrawnCard | null; right: DrawnCard | null }>({
    left: null,
    right: null,
  });
  const [winner, setWinner] = useState<'left' | 'tie' | 'right' | null>(null);
  const [beadRoad, setBeadRoad] = useState<Array<'L' | 'R' | 'T'>>(['L', 'R', 'L', 'L', 'R', 'T']);
  const [lastWin, setLastWin] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  const [muted, setMuted] = useState(false);

  const totalBet = bets.left + bets.tie + bets.right;

  const placeSpot = (spot: 'left' | 'tie' | 'right') => {
    if (dealing) return;
    if (balance < totalBet + chip) {
      setStatusMsg(language === 'bn' ? 'ব্যালেন্স কম! ডিপোজিট করুন' : 'Insufficient balance!');
      return;
    }
    playArcadeSound('chip', muted);
    setBets((prev) => ({ ...prev, [spot]: prev[spot] + chip }));
  };

  const handleDeal = () => {
    if (dealing) return;
    if (totalBet === 0) {
      setStatusMsg(language === 'bn' ? 'টেবিলে চিপ বসান!' : 'Place chips on the felt first!');
      return;
    }
    if (balance < totalBet) {
      setStatusMsg(language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient balance!');
      return;
    }

    onUpdateBalance(-totalBet);
    setDealing(true);
    setWinner(null);
    setLastWin(0);
    setStatusMsg('');
    playArcadeSound('card', muted);

    window.setTimeout(() => {
      const cL = drawCard();
      const cR = drawCard();
      setCards({ left: cL, right: cR });
      setDealing(false);
      playArcadeSound('card', muted);

      const res: 'left' | 'tie' | 'right' =
        cL.score > cR.score ? 'left' : cR.score > cL.score ? 'right' : 'tie';
      setWinner(res);
      setBeadRoad((prev) => [
        res === 'left' ? 'L' : res === 'right' ? 'R' : 'T',
        ...prev.slice(0, 11),
      ]);

      let payout = 0;
      if (res === 'left' && bets.left > 0) payout = bets.left * 2;
      if (res === 'right' && bets.right > 0) payout = Math.round(bets.right * 1.95);
      if (res === 'tie' && bets.tie > 0) payout = bets.tie * 9;

      if (payout > 0) {
        onUpdateBalance(payout);
        setLastWin(payout);
        playArcadeSound(payout >= totalBet * 4 ? 'bigwin' : 'win', muted);
        setStatusMsg(
          language === 'bn'
            ? `${res === 'left' ? leftLabel : res === 'right' ? rightLabel : 'TIE'} জয়ী!`
            : `${res === 'left' ? leftLabel : res === 'right' ? rightLabel : 'TIE'} WINS!`
        );
      } else {
        setStatusMsg(
          language === 'bn'
            ? `ফলাফল: ${res === 'left' ? leftLabel : res === 'right' ? rightLabel : 'TIE'}`
            : `Winner: ${res === 'left' ? leftLabel : res === 'right' ? rightLabel : 'TIE'}`
        );
      }
    }, 550);
  };

  const renderCardBox = (title: string, card: DrawnCard | null, isWin: boolean) => (
    <div
      className={`relative overflow-hidden rounded-xl p-3 bg-gradient-to-b from-[#0E3F33] to-[#07231C] border-2 flex flex-col items-center justify-center transition-all ${
        isWin
          ? 'border-amber-300 shadow-[0_0_24px_rgba(250,204,21,0.75)] scale-[1.02]'
          : 'border-emerald-400/35'
      }`}
    >
      {isWin && (
        <div
          className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-amber-200/30 to-transparent animate-jaya-shimmer pointer-events-none"
          aria-hidden="true"
        />
      )}
      <span className="flex items-center gap-1 text-[10px] font-display font-bold tracking-widest text-amber-200 mb-2">
        {isWin && <Crown className="w-3 h-3 text-amber-300" />}
        {title}
      </span>
      <div
        className={`relative w-18 h-26 rounded-xl bg-gradient-to-b from-white to-slate-100 border-2 border-amber-300 shadow-xl flex flex-col items-center justify-center ${
          dealing ? 'animate-pulse scale-95' : ''
        }`}
      >
        {card ? (
          <>
            <span
              className={`absolute top-1 left-1.5 font-display font-extrabold text-xs leading-none ${
                card.red ? 'text-red-600' : 'text-slate-900'
              }`}
            >
              {card.rank}
            </span>
            <span
              className={`text-3xl leading-none drop-shadow-xs ${
                card.red ? 'text-red-600' : 'text-slate-900'
              }`}
            >
              {card.suit}
            </span>
            <span
              className={`absolute bottom-1 right-1.5 font-display font-extrabold text-xs leading-none rotate-180 ${
                card.red ? 'text-red-600' : 'text-slate-900'
              }`}
            >
              {card.rank}
            </span>
          </>
        ) : (
          <div className="w-12 h-20 rounded-md bg-gradient-to-br from-[#991B1B] via-[#7F1D1D] to-[#450A0A] border border-amber-300/80 flex items-center justify-center shadow-inner">
            <span className="font-display font-extrabold text-sm text-amber-300">3X</span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-lg rounded-2xl bg-[#071E19] text-white shadow-[0_0_40px_rgba(245,158,11,0.45)] border-2 border-amber-400/70 overflow-hidden flex flex-col">
      {/* VIP Header */}
      <div className="px-3.5 py-2.5 bg-gradient-to-r from-[#2D0C14] via-[#591524] to-[#2D0C14] border-b border-amber-400/50 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
          <span className="font-display font-extrabold text-sm sm:text-base text-amber-200 truncate">
            {game.title} · VIP
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <SoundToggleButton muted={muted} onToggle={() => setMuted((m) => !m)} />
          <button
            type="button"
            onClick={onOpenDeposit}
            className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 hover:brightness-110 text-white text-xs font-bold flex items-center gap-1 shadow"
          >
            <Wallet className="w-3.5 h-3.5" />
            <span>+ ৳{balance.toLocaleString()}</span>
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

      {/* Neon Casino Felt Table */}
      <div className="p-3.5 space-y-3 bg-[radial-gradient(circle_at_top,#135C49_0%,#06211B_100%)] flex-1 overflow-y-auto relative">
        {lastWin > 0 && (
          <WinBurstBanner
            amount={lastWin}
            label={statusMsg || (language === 'bn' ? 'ভিআইপি জয়!' : 'VIP TABLE WIN!')}
          />
        )}

        <div className="grid grid-cols-2 gap-3">
          {renderCardBox(leftLabel, cards.left, winner === 'left')}
          {renderCardBox(rightLabel, cards.right, winner === 'right')}
        </div>

        {/* Glowing Betting Zones */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => placeSpot('left')}
            className="relative rounded-xl bg-gradient-to-b from-sky-800/80 to-sky-950/90 hover:brightness-115 border-2 border-sky-400/60 py-3 px-2 text-center shadow-lg active:scale-95 transition-all"
          >
            <div className="font-display font-extrabold text-xs text-sky-200">{leftLabel}</div>
            <div className="text-[10px] text-sky-300/90">1 : 1</div>
            {bets.left > 0 && (
              <span className="mt-1 inline-block px-2 py-0.5 rounded-full bg-amber-300 text-black font-display font-extrabold text-[10px] shadow">
                ৳{bets.left}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => placeSpot('tie')}
            className="relative rounded-xl bg-gradient-to-b from-emerald-800/80 to-emerald-950/90 hover:brightness-115 border-2 border-emerald-400/60 py-3 px-2 text-center shadow-lg active:scale-95 transition-all"
          >
            <div className="font-display font-extrabold text-xs text-emerald-200">TIE</div>
            <div className="text-[10px] text-emerald-300/90">1 : 8</div>
            {bets.tie > 0 && (
              <span className="mt-1 inline-block px-2 py-0.5 rounded-full bg-amber-300 text-black font-display font-extrabold text-[10px] shadow">
                ৳{bets.tie}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => placeSpot('right')}
            className="relative rounded-xl bg-gradient-to-b from-rose-800/80 to-rose-950/90 hover:brightness-115 border-2 border-rose-400/60 py-3 px-2 text-center shadow-lg active:scale-95 transition-all"
          >
            <div className="font-display font-extrabold text-xs text-rose-200">{rightLabel}</div>
            <div className="text-[10px] text-rose-300/90">1 : 0.95</div>
            {bets.right > 0 && (
              <span className="mt-1 inline-block px-2 py-0.5 rounded-full bg-amber-300 text-black font-display font-extrabold text-[10px] shadow">
                ৳{bets.right}
              </span>
            )}
          </button>
        </div>

        {/* Bead Road Scoreboard */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          {beadRoad.map((b, i) => (
            <span
              key={i}
              className={`w-6 h-6 rounded-full font-display font-extrabold text-[10px] flex items-center justify-center shrink-0 border border-white/25 shadow-xs ${
                b === 'L'
                  ? 'bg-sky-500 text-white'
                  : b === 'R'
                  ? 'bg-rose-500 text-white'
                  : 'bg-emerald-500 text-white'
              }`}
            >
              {b === 'L' ? leftLabel[0] : b === 'R' ? rightLabel[0] : 'T'}
            </span>
          ))}
        </div>

        {statusMsg && lastWin === 0 && (
          <div className="rounded-lg bg-black/45 border border-amber-400/40 px-3 py-1.5 text-center text-xs font-bold text-amber-300">
            {statusMsg}
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5">
            {[20, 50, 100, 500].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => {
                  playArcadeSound('chip', muted);
                  setChip(v);
                }}
                className={`w-9 h-9 rounded-full text-[10px] font-display font-extrabold tabular-nums border-2 border-dashed transition-all ${
                  chip === v
                    ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#071E19] border-white scale-110 shadow-[0_0_12px_rgba(250,204,21,0.8)]'
                    : 'bg-white/10 text-amber-100 border-amber-300/45'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setBets({ left: 0, tie: 0, right: 0 })}
              className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-slate-200"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleDeal}
              disabled={dealing}
              className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-amber-300 to-amber-500 hover:brightness-110 text-[#071E19] font-display font-extrabold text-xs shadow-[0_0_16px_rgba(250,204,21,0.65)] disabled:opacity-55"
            >
              {dealing ? '...' : 'DEAL'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
