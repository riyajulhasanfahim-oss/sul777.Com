import React from 'react';
import { ArrowLeft, Gamepad2, Wallet } from 'lucide-react';
import { GameItem, Language } from '../types/jaya9';
import { AviatorGameView } from './games/AviatorGameView';
import { BetswizExchangeView } from './games/BetswizExchangeView';
import { CallOfHonorGameView } from './games/CallOfHonorGameView';
import { CrazyTimeGameView } from './games/CrazyTimeGameView';
import { DragonFishingGameView } from './games/DragonFishingGameView';
import { FunkyTimeGameView } from './games/FunkyTimeGameView';
import { LightningSlotView } from './games/LightningSlotView';
import { LiveBaccaratCardView } from './games/LiveBaccaratCardView';
import { MegaWheelGameView } from './games/MegaWheelGameView';
import { MinesArcadeGameView } from './games/MinesArcadeGameView';
import { MoneyComingGameView } from './games/MoneyComingGameView';
import { PlinkoKenoGameView } from './games/PlinkoKenoGameView';
import { SuperAceDeluxeGameView } from './games/SuperAceDeluxeGameView';
import { SuperAceGameView } from './games/SuperAceGameView';

interface GamePlayModalProps {
  game: GameItem | null;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onOpenDeposit: () => void;
  onOpenPromotions?: () => void;
  onSelectGame?: (game: GameItem) => void;
  onClose: () => void;
}

export const GamePlayModal: React.FC<GamePlayModalProps> = ({
  game,
  language,
  balance,
  onUpdateBalance,
  onOpenDeposit,
  onOpenPromotions,
  onSelectGame,
  onClose,
}) => {
  if (!game) return null;

  const renderGameView = () => {
    if (game.mode === 'mines') {
      return (
        <MinesArcadeGameView
          game={game}
          language={language}
          balance={balance}
          onUpdateBalance={onUpdateBalance}
          onOpenDeposit={onOpenDeposit}
          onClose={onClose}
        />
      );
    }

    if (game.mode === 'plinko') {
      return (
        <PlinkoKenoGameView
          game={game}
          language={language}
          balance={balance}
          onUpdateBalance={onUpdateBalance}
          onOpenDeposit={onOpenDeposit}
          onClose={onClose}
        />
      );
    }

    if (game.id === 'aviator-studio' || game.mode === 'crash') {
      return (
        <AviatorGameView
          game={game}
          language={language}
          balance={balance}
          onUpdateBalance={onUpdateBalance}
          onOpenDeposit={onOpenDeposit}
          onClose={onClose}
        />
      );
    }

    if (game.id === 'money-coming') {
      return (
        <MoneyComingGameView
          game={game}
          language={language}
          balance={balance}
          onUpdateBalance={onUpdateBalance}
          onOpenDeposit={onOpenDeposit}
          onOpenPromotions={onOpenPromotions}
          onSelectGame={onSelectGame}
          onClose={onClose}
        />
      );
    }

    if (game.id === 'super-ace') {
      return (
        <SuperAceGameView
          game={game}
          language={language}
          balance={balance}
          onUpdateBalance={onUpdateBalance}
          onOpenDeposit={onOpenDeposit}
          onOpenPromotions={onOpenPromotions}
          onSelectGame={onSelectGame}
          onClose={onClose}
        />
      );
    }

    if (game.id === 'super-ace-deluxe') {
      return (
        <SuperAceDeluxeGameView
          game={game}
          language={language}
          balance={balance}
          onUpdateBalance={onUpdateBalance}
          onOpenDeposit={onOpenDeposit}
          onOpenPromotions={onOpenPromotions}
          onSelectGame={onSelectGame}
          onClose={onClose}
        />
      );
    }

    if (game.id === 'call-of-honor') {
      return <CallOfHonorGameView language={language} onClose={onClose} />;
    }

    if (game.id === 'crazy-time') {
      return (
        <CrazyTimeGameView
          game={game}
          language={language}
          balance={balance}
          onUpdateBalance={onUpdateBalance}
          onOpenDeposit={onOpenDeposit}
          onClose={onClose}
        />
      );
    }

    if (
      game.id === 'mega-wheel' ||
      game.id === 'lightning-roulette' ||
      game.id === 'dream-catcher'
    ) {
      return (
        <MegaWheelGameView
          game={game}
          language={language}
          balance={balance}
          onUpdateBalance={onUpdateBalance}
          onClose={onClose}
        />
      );
    }

    if (game.id === 'funky-time') {
      return (
        <FunkyTimeGameView
          game={game}
          language={language}
          balance={balance}
          onUpdateBalance={onUpdateBalance}
          onClose={onClose}
        />
      );
    }

    if (game.id === 'betswiz-cricket' || game.mode === 'cricket') {
      return (
        <BetswizExchangeView
          game={game}
          language={language}
          balance={balance}
          onUpdateBalance={onUpdateBalance}
          onClose={onClose}
        />
      );
    }

    if (game.categories.includes('fishing')) {
      return (
        <DragonFishingGameView
          game={game}
          language={language}
          balance={balance}
          onUpdateBalance={onUpdateBalance}
          onOpenDeposit={onOpenDeposit}
          onClose={onClose}
        />
      );
    }

    if (game.mode === 'table' || game.id === 'sexy-baccarat') {
      return (
        <LiveBaccaratCardView
          game={game}
          language={language}
          balance={balance}
          onUpdateBalance={onUpdateBalance}
          onOpenDeposit={onOpenDeposit}
          onClose={onClose}
        />
      );
    }

    // Illuminated Lightning Cluster Slot (Gates of Olympus, Sugar Rush, Boxing King, Fortune Gems, PG Soft, Hacksaw, FA CHAI)
    return (
      <LightningSlotView
        game={game}
        language={language}
        balance={balance}
        onUpdateBalance={onUpdateBalance}
        onOpenDeposit={onOpenDeposit}
        onClose={onClose}
      />
    );
  };

  if (
    game.id === 'super-ace' ||
    game.id === 'super-ace-deluxe' ||
    game.id === 'money-coming' ||
    game.id === 'crazy-time' ||
    game.id === 'call-of-honor' ||
    game.id === 'aviator-studio' ||
    game.mode === 'crash'
  ) {
    return (
      <main
        id="game-page"
        className="fixed inset-0 z-50 w-screen h-[100dvh] bg-[#040B12] text-white overflow-hidden flex items-center justify-center"
      >
        {renderGameView()}
      </main>
    );
  }

  return (
    <main
      id="game-page"
      className="min-h-[100dvh] w-full pb-6 text-white relative overflow-x-hidden flex flex-col"
      style={{
        backgroundColor: '#060A18',
        backgroundImage: `radial-gradient(circle at 50% 15%, ${game.accentFrom}40 0%, ${game.accentTo}25 45%, transparent 80%)`,
      }}
    >
      {/* Dedicated Internal Game Page Navigation Bar */}
      <div className="bg-[#0D142B]/95 backdrop-blur-md border-b border-white/10 px-3 sm:px-6 py-2.5 shrink-0">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{language === 'bn' ? 'লবিতে ফিরুন' : 'Back'}</span>
            </button>

            <div className="min-w-0 flex items-center gap-2">
              <Gamepad2 className="w-4 h-4 text-amber-300 shrink-0 hidden sm:block" />
              <div className="min-w-0">
                <h1 className="font-display font-bold text-sm sm:text-base text-white leading-tight truncate">
                  {game.title}
                </h1>
                <p className="text-[11px] text-amber-300/90 leading-tight truncate">
                  {game.provider} • {language === 'bn' ? game.subtitleBn : game.subtitleEn}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="px-2.5 py-1 rounded-lg bg-black/40 border border-amber-400/35 text-xs font-display font-bold text-amber-300 tabular-nums">
              ৳{balance.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </div>
            <button
              type="button"
              onClick={onOpenDeposit}
              className="px-2.5 py-1.5 rounded-lg bg-[#ED6E0A] hover:bg-[#d96207] text-white text-xs font-bold flex items-center gap-1 shadow-sm shrink-0"
            >
              <Wallet className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {language === 'bn' ? 'আমানত' : 'Deposit'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Centered Full-Page Game Stage */}
      <div className="flex-1 w-full max-w-2xl mx-auto px-2 sm:px-4 py-3 sm:py-6 flex flex-col items-center justify-start">
        {renderGameView()}
      </div>
    </main>
  );
};
