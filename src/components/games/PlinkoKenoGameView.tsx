import React, { useState } from 'react';
import { Sparkles, Wallet, X } from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';
import { playArcadeSound } from '../../utils/gameEffects';
import { SoundToggleButton, WinBurstBanner } from './ArcadeEffects';

interface PlinkoKenoGameViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onOpenDeposit: () => void;
  onClose: () => void;
}

const PLINKO_BUCKETS: Record<'low' | 'med' | 'high', number[]> = {
  low: [5.6, 2.1, 1.4, 1.1, 1.0, 1.1, 1.4, 2.1, 5.6],
  med: [13, 3.0, 1.5, 0.7, 0.4, 0.7, 1.5, 3.0, 13],
  high: [29, 4.0, 1.5, 0.3, 0.2, 0.3, 1.5, 4.0, 29],
};

const COLOR_OPTIONS = [
  { id: 'red', labelBn: 'লাল', labelEn: 'RED', bg: 'bg-rose-600' },
  { id: 'green', labelBn: 'সবুজ', labelEn: 'GREEN', bg: 'bg-emerald-600' },
  { id: 'blue', labelBn: 'নীল', labelEn: 'BLUE', bg: 'bg-blue-600' },
  { id: 'yellow', labelBn: 'হলুদ', labelEn: 'YELLOW', bg: 'bg-amber-500' },
  { id: 'pink', labelBn: 'গোলাপি', labelEn: 'PINK', bg: 'bg-pink-500' },
  { id: 'white', labelBn: 'সাদা', labelEn: 'WHITE', bg: 'bg-slate-200 text-slate-900' },
] as const;

export const PlinkoKenoGameView: React.FC<PlinkoKenoGameViewProps> = ({
  game,
  language,
  balance,
  onUpdateBalance,
  onOpenDeposit,
  onClose,
}) => {
  const isColorOrSicbo =
    game.id.includes('color') ||
    game.id.includes('keno') ||
    game.id.includes('sic-bo') ||
    game.id.includes('ludo');

  const [bet, setBet] = useState(20);
  const [muted, setMuted] = useState(false);
  const [risk, setRisk] = useState<'low' | 'med' | 'high'>('med');
  const [dropping, setDropping] = useState(false);
  const [ballPos, setBallPos] = useState<{ row: number; col: number } | null>(null);
  const [landedBucket, setLandedBucket] = useState<number | null>(null);
  const [selectedColor, setSelectedColor] = useState<string>('red');
  const [drawnColors, setDrawnColors] = useState<string[]>([]);
  const [lastWin, setLastWin] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');

  const buckets = PLINKO_BUCKETS[risk];

  const handleDropBall = () => {
    if (dropping) return;
    if (balance < bet) {
      setStatusMsg(language === 'bn' ? 'ব্যালেন্স কম! ডিপোজিট করুন' : 'Low balance! Deposit now');
      return;
    }

    if (isColorOrSicbo) {
      onUpdateBalance(-bet);
      playArcadeSound('spin', muted);
      setDropping(true);
      setLastWin(0);

      window.setTimeout(() => {
        const rolls = Array.from(
          { length: 3 },
          () => COLOR_OPTIONS[Math.floor(Math.random() * COLOR_OPTIONS.length)].id
        );
        setDrawnColors(rolls);
        setDropping(false);
        const matches = rolls.filter((c) => c === selectedColor).length;
        if (matches > 0) {
          const mult = matches === 1 ? 2 : matches === 2 ? 3.5 : 8;
          const win = Math.round(bet * mult);
          onUpdateBalance(win);
          setLastWin(win);
          playArcadeSound(matches >= 2 ? 'bigwin' : 'win', muted);
          setStatusMsg(
            language === 'bn'
              ? `${matches}টি মিলেছে (${mult}x)! +৳${win}`
              : `${matches} Match (${mult}x)! +৳${win}`
          );
        } else {
          playArcadeSound('crash', muted);
          setStatusMsg(
            language === 'bn' ? 'মিলেনি! আবার চেষ্টা করুন।' : 'No match! Try again.'
          );
        }
      }, 450);
      return;
    }

    // Animated Plinko Peg Path
    onUpdateBalance(-bet);
    playArcadeSound('chip', muted);
    setDropping(true);
    setLandedBucket(null);
    setLastWin(0);
    setStatusMsg('');

    let pos = 4.0;
    let step = 0;
    const totalRows = 8;

    const timer = window.setInterval(() => {
      step += 1;
      const dir = Math.random() < 0.5 ? -0.5 : 0.5;
      pos = Math.max(0, Math.min(8, pos + dir));
      setBallPos({ row: step, col: pos });

      if (step >= totalRows) {
        window.clearInterval(timer);
        const bucketIdx = Math.max(0, Math.min(8, Math.round(pos)));
        const mult = buckets[bucketIdx];
        const win = Math.round(bet * mult);
        setLandedBucket(bucketIdx);
        setDropping(false);
        if (win > 0) {
          onUpdateBalance(win);
          setLastWin(win);
          playArcadeSound(mult >= 3 ? 'bigwin' : mult >= 1 ? 'win' : 'chip', muted);
        }
        setStatusMsg(
          language === 'bn'
            ? `স্লট ${mult}x! জয় ৳${win}`
            : `Landed ${mult}x! Won ৳${win}`
        );
      }
    }, 85);
  };

  return (
    <div className="w-full max-w-lg rounded-2xl bg-[#13092B] text-white shadow-[0_0_45px_rgba(236,72,153,0.45)] border-2 border-pink-400/60 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-3.5 py-2.5 bg-gradient-to-r from-[#3B0764] via-[#701A75] to-[#3B0764] border-b border-pink-400/35 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-lg bg-pink-400/20 border border-pink-300/60 flex items-center justify-center shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          </div>
          <div className="min-w-0">
            <div className="font-display font-extrabold text-sm text-pink-100 truncate">
              {game.title}
            </div>
            <div className="text-[10px] text-pink-200/80 truncate">{game.provider}</div>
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

      {/* Arena */}
      <div className="p-3.5 bg-[radial-gradient(circle_at_center,#2E1065_0%,#14072A_100%)] flex-1 overflow-y-auto">
        {isColorOrSicbo ? (
          <div className="space-y-4">
            {/* Drawn 3 Cubes */}
            <div className="rounded-xl bg-black/35 border border-pink-400/30 p-4 text-center space-y-2">
              <div className="text-xs text-pink-200">
                {language === 'bn' ? 'রঙিন কিউব ফলাফল' : '3-Cube Result Draw'}
              </div>
              <div className="flex items-center justify-center gap-3 py-1">
                {(drawnColors.length ? drawnColors : ['red', 'blue', 'yellow']).map((cid, idx) => {
                  const meta = COLOR_OPTIONS.find((c) => c.id === cid)!;
                  return (
                    <div
                      key={idx}
                      className={`w-14 h-14 rounded-xl ${meta.bg} border-2 border-white/70 shadow-lg flex items-center justify-center font-display font-black text-xs ${
                        dropping ? 'animate-bounce' : ''
                      }`}
                    >
                      {language === 'bn' ? meta.labelBn : meta.labelEn}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Color Picker */}
            <div className="space-y-1.5">
              <div className="text-xs text-pink-200 font-semibold">
                {language === 'bn' ? 'আপনার রঙ নির্বাচন করুন:' : 'Pick Your Color:'}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedColor(c.id)}
                    className={`py-2.5 rounded-xl font-bold text-xs border-2 transition-all ${c.bg} ${
                      selectedColor === c.id
                        ? 'border-amber-300 scale-105 shadow-[0_0_15px_rgba(250,204,21,0.7)]'
                        : 'border-white/20 opacity-80 hover:opacity-100'
                    }`}
                  >
                    {language === 'bn' ? c.labelBn : c.labelEn}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Risk selector */}
            <div className="flex items-center justify-between text-xs bg-black/30 px-3 py-2 rounded-lg border border-pink-400/25">
              <span className="text-pink-200">{language === 'bn' ? 'রিস্ক:' : 'Risk Level:'}</span>
              <div className="flex items-center gap-1.5">
                {(['low', 'med', 'high'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    disabled={dropping}
                    onClick={() => setRisk(r)}
                    className={`px-2.5 py-0.5 rounded uppercase text-[11px] font-display font-bold ${
                      risk === r
                        ? 'bg-amber-400 text-[#190B2E]'
                        : 'bg-white/10 text-pink-100 hover:bg-white/20'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Peg Pyramid SVG */}
            <div className="rounded-xl bg-[#0B041A] border border-pink-400/30 p-3">
              <svg viewBox="0 0 260 160" className="w-full h-44">
                {Array.from({ length: 8 }, (_, row) => {
                  const pegsInRow = row + 3;
                  const y = 14 + row * 17.5;
                  return Array.from({ length: pegsInRow }, (_, i) => {
                    const x = 130 + (i - (pegsInRow - 1) / 2) * 23;
                    return (
                      <circle
                        key={`${row}-${i}`}
                        cx={x}
                        cy={y}
                        r="3"
                        fill="#F472B6"
                        opacity="0.85"
                      />
                    );
                  });
                })}

                {/* Active Ball */}
                {ballPos && (
                  <circle
                    cx={130 + (ballPos.col - 4) * 23}
                    cy={10 + ballPos.row * 17.5}
                    r="6"
                    fill="#FACC15"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                    style={{ filter: 'drop-shadow(0 0 8px #FACC15)' }}
                  />
                )}
              </svg>

              {/* Bottom Multiplier Buckets */}
              <div className="grid grid-cols-9 gap-1 mt-1">
                {buckets.map((mult, idx) => {
                  const isEdge = idx === 0 || idx === 8 || idx === 1 || idx === 7;
                  const isHit = landedBucket === idx;
                  return (
                    <div
                      key={idx}
                      className={`py-1.5 rounded text-center font-display font-extrabold text-[10px] tabular-nums transition-transform ${
                        isHit ? 'scale-110 ring-2 ring-white' : ''
                      } ${
                        isEdge
                          ? 'bg-gradient-to-b from-rose-500 to-red-700 text-white'
                          : mult >= 1.4
                          ? 'bg-gradient-to-b from-amber-400 to-orange-600 text-[#190B2E]'
                          : 'bg-purple-800/90 text-purple-100'
                      }`}
                    >
                      {mult}x
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="p-3 bg-[#0C051C] border-t border-pink-400/35 space-y-2.5 shrink-0">
        {lastWin > 0 ? (
          <WinBurstBanner
            amount={lastWin}
            label={language === 'bn' ? 'অসাধারণ জয়!' : 'PLINKO WIN!'}
          />
        ) : (
          <div className="flex items-center justify-between text-xs px-0.5">
            <span className="font-display font-bold text-amber-300">
              WIN <strong className="text-white text-sm ml-1 tabular-nums">৳{lastWin}</strong>
            </span>
            <span className="text-pink-200 text-[11px] truncate max-w-[220px]">
              {statusMsg ||
                (language === 'bn'
                  ? isColorOrSicbo
                    ? 'রঙ বেছে নিয়ে ড্র করুন'
                    : 'বল ড্রপ করুন'
                  : 'Place bet & Drop')}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {[10, 20, 50, 100].map((v) => (
              <button
                key={v}
                type="button"
                disabled={dropping}
                onClick={() => {
                  setBet(v);
                  playArcadeSound('chip', muted);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-display font-bold tabular-nums ${
                  bet === v
                    ? 'bg-amber-400 text-[#190B2E]'
                    : 'bg-white/10 text-pink-100 hover:bg-white/20'
                }`}
              >
                ৳{v}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={dropping}
            onClick={handleDropBall}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-pink-500 via-fuchsia-500 to-amber-500 text-white font-display font-black text-xs shadow-lg disabled:opacity-50"
          >
            {dropping
              ? '...'
              : isColorOrSicbo
              ? language === 'bn'
                ? 'ড্র করুন'
                : 'ROLL NOW'
              : language === 'bn'
              ? 'বল ড্রপ'
              : 'DROP BALL'}
          </button>
        </div>
      </div>
    </div>
  );
};
