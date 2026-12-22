import React, { useState } from 'react';
import { ArrowLeft, Play, RotateCcw, Sparkles, X } from 'lucide-react';
import { CoinFlipBonusKey } from './CoinFlipPreviewStage';
import royalWheelThumb from '../../assets/images/thumb_royal_wheel_1797877253453.jpg';
import coinFlipThumb from '../../assets/images/thumb_coin_flip_arena_1797877252812.jpg';
import targetHuntThumb from '../../assets/images/thumb_target_hunt_1797877255310.jpg';
import pegDropThumb from '../../assets/images/thumb_peg_drop_1797877255227.jpg';

export interface DemoLobbyProps {
  demoBalance: number;
  onResetDemo: () => void;
  onLaunchWheelShow: () => void;
  onPreviewBonus: (bonus: CoinFlipBonusKey) => void;
  onClose: () => void;
}

type LobbyCategory = 'all' | 'wheel' | 'bonus';

interface DemoLobbyGame {
  id: string;
  title: string;
  subtitle: string;
  category: 'wheel' | 'bonus';
  thumbnail: string;
  maxMult: string;
  accent: string;
  action: 'wheel' | CoinFlipBonusKey;
}

const DEMO_LOBBY_GAMES: DemoLobbyGame[] = [
  {
    id: 'royal-spin-show',
    title: 'Royal Spin Live',
    subtitle: '54-segment prize wheel · Top multiplier slot · 4 bonus rounds',
    category: 'wheel',
    thumbnail: royalWheelThumb,
    maxMult: 'Up to 20,000×',
    accent: 'from-emerald-700/80 to-amber-700/80',
    action: 'wheel',
  },
  {
    id: 'coin-flip-arena',
    title: 'Coin Flip Arena',
    subtitle: 'Dual red & blue multiplier cabinet · Instant flip preview',
    category: 'bonus',
    thumbnail: coinFlipThumb,
    maxMult: 'Up to 5,000×',
    accent: 'from-red-700/80 to-blue-700/80',
    action: 'COIN_FLIP',
  },
  {
    id: 'target-hunt-wall',
    title: 'Cash Hunt Wall',
    subtitle: 'Shooting gallery multiplier grid · Pick your crosshair target',
    category: 'bonus',
    thumbnail: targetHuntThumb,
    maxMult: 'Up to 25,000×',
    accent: 'from-emerald-700/80 to-lime-700/80',
    action: 'CASH_HUNT',
  },
  {
    id: 'peg-drop-board',
    title: 'Pachinko Drop',
    subtitle: 'Neon peg wall · Energy puck bounces into prize slots',
    category: 'bonus',
    thumbnail: pegDropThumb,
    maxMult: 'Up to 10,000×',
    accent: 'from-purple-700/80 to-fuchsia-700/80',
    action: 'PACHINKO',
  },
];

export const DemoGameLobbyModal: React.FC<DemoLobbyProps> = ({
  demoBalance,
  onResetDemo,
  onLaunchWheelShow,
  onPreviewBonus,
  onClose,
}) => {
  const [category, setCategory] = useState<LobbyCategory>('all');

  const visibleGames =
    category === 'all'
      ? DEMO_LOBBY_GAMES
      : DEMO_LOBBY_GAMES.filter((g) => g.category === category);

  const handleSelectGame = (game: DemoLobbyGame) => {
    if (game.action === 'wheel') {
      onLaunchWheelShow();
    } else {
      onPreviewBonus(game.action);
    }
  };

  return (
    <div
      data-testid="demo-game-lobby"
      role="dialog"
      aria-modal="true"
      aria-label="Live Studio Demo Lobby"
      className="fixed inset-0 z-50 flex flex-col bg-[#0D1117]/95 text-white overflow-hidden"
    >
      {/* Top Bar (3-zone contract) */}
      <header className="shrink-0 flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-10 py-3.5 border-b border-amber-400/20 bg-gradient-to-r from-[#0C261D] via-[#1B122C] to-[#2C0E1B]">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Return to wheel table"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-display font-black text-lg sm:text-xl tracking-wide text-[#FDE68A] whitespace-nowrap truncate">
            Royal Spin Lobby
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-white/80">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`pb-0.5 transition whitespace-nowrap ${
              category === 'all'
                ? 'text-[#FDE68A] border-b-2 border-[#FDE68A]'
                : 'hover:text-white'
            }`}
          >
            All Shows
          </button>
          <button
            type="button"
            onClick={() => setCategory('wheel')}
            className={`pb-0.5 transition whitespace-nowrap ${
              category === 'wheel'
                ? 'text-[#FDE68A] border-b-2 border-[#FDE68A]'
                : 'hover:text-white'
            }`}
          >
            Wheel Shows
          </button>
          <button
            type="button"
            onClick={() => setCategory('bonus')}
            className={`pb-0.5 transition whitespace-nowrap ${
              category === 'bonus'
                ? 'text-[#FDE68A] border-b-2 border-[#FDE68A]'
                : 'hover:text-white'
            }`}
          >
            Bonus Arenas
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right leading-tight hidden sm:block">
            <div className="text-[11px] text-white/60">Demo Credits</div>
            <div className="font-display font-extrabold text-sm text-[#FFE45C] tabular-nums">
              {Math.round(demoBalance).toLocaleString('en-US')}
            </div>
          </div>
          <button
            type="button"
            onClick={onResetDemo}
            aria-label="Reset demo credits to 10,000"
            className="px-3 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-300/40 text-xs font-bold text-[#FEF08A] flex items-center gap-1.5 whitespace-nowrap transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Credits</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lobby"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 transition md:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Scrollable Lobby Grid */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-10 py-6">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Mobile filter strip */}
          <div className="flex md:hidden items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 bg-white/5 p-1 rounded-lg">
              {([
                { key: 'all', label: 'All' },
                { key: 'wheel', label: 'Wheel' },
                { key: 'bonus', label: 'Bonus' },
              ] as const).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setCategory(tab.key)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition whitespace-nowrap ${
                    category === tab.key
                      ? 'bg-amber-400 text-[#231403]'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="text-right leading-tight">
              <div className="text-[10px] text-white/60">Demo Credits</div>
              <div className="font-display font-extrabold text-sm text-[#FFE45C] tabular-nums">
                {Math.round(demoBalance).toLocaleString('en-US')}
              </div>
            </div>
          </div>

          {/* Lobby heading */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-white/10 pb-4">
            <div>
              <h2 className="font-display font-black text-2xl sm:text-3xl tracking-tight text-white">
                Studio Game Shows
              </h2>
              <p className="text-sm text-white/70 mt-1">
                Play with virtual demo credits only. No real-money deposits or withdrawals.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onPreviewBonus('CRAZY_TIME')}
              className="self-start sm:self-auto px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-amber-600 hover:brightness-110 text-xs font-bold text-white flex items-center gap-1.5 whitespace-nowrap transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Bonus Rounds Guide</span>
            </button>
          </div>

          {/* Responsive Thumbnail Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {visibleGames.map((game) => (
              <button
                key={game.id}
                type="button"
                onClick={() => handleSelectGame(game)}
                className="group text-left rounded-xl overflow-hidden bg-[#181B24] border border-amber-300/15 hover:border-amber-300/60 transition-all duration-200 hover:-translate-y-1 flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <div className={`relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br ${game.accent}`}>
                  <img
                    src={game.thumbnail}
                    alt={game.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  <div className="absolute bottom-2.5 right-2.5 w-9 h-9 rounded-full bg-amber-400 text-[#231403] flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </div>
                </div>

                <div className="p-3.5 flex-1 flex flex-col">
                  <h3 className="font-display font-bold text-base text-white group-hover:text-[#FDE68A] transition-colors">
                    {game.title}
                  </h3>
                  <p className="text-xs text-white/65 mt-1 leading-relaxed line-clamp-2">
                    {game.subtitle}
                  </p>
                  <div className="mt-auto pt-3 flex items-center gap-2 text-[11px] font-medium text-[#FDE68A]">
                    <span>{game.maxMult}</span>
                    <span aria-hidden="true" className="text-white/30">·</span>
                    <span className="text-white/60">Demo Mode</span>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Original 4 Bonus Rounds Visual Showcase Strip (inspired by Reference 3) */}
          <section className="rounded-xl bg-gradient-to-r from-[#0E2B20] via-[#1C1130] to-[#340E1C] border border-amber-400/20 p-5">
            <h3 className="font-display font-extrabold text-lg text-[#FDE68A]">
              Four Bonus Rounds at a Glance
            </h3>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {([
                {
                  key: 'COIN_FLIP' as CoinFlipBonusKey,
                  title: '01. Coin Flip',
                  desc: 'Red vs Blue metallic coins reveal a pair of random multipliers up to 5,000×.',
                },
                {
                  key: 'CASH_HUNT' as CoinFlipBonusKey,
                  title: '02. Cash Hunt',
                  desc: 'Pick any icon on the emerald shooting gallery wall to reveal hidden multipliers.',
                },
                {
                  key: 'PACHINKO' as CoinFlipBonusKey,
                  title: '03. Pachinko',
                  desc: 'A glowing puck drops across brass pegs toward bonus slots and Double zones.',
                },
                {
                  key: 'CRAZY_TIME' as CoinFlipBonusKey,
                  title: '04. Crazy Time',
                  desc: 'Step inside the giant three-pointer bonus wheel for huge virtual multipliers.',
                },
              ]).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onPreviewBonus(item.key)}
                  className="text-left p-3.5 rounded-lg bg-black/25 hover:bg-black/40 border border-white/10 hover:border-amber-300/40 transition"
                >
                  <div className="font-display font-bold text-sm text-white">
                    {item.title}
                  </div>
                  <p className="text-xs text-white/70 mt-1.5 leading-relaxed">
                    {item.desc}
                  </p>
                </button>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
