import React, { useEffect, useState } from 'react';
import { Language } from '../types/jaya9';
import {
  EntryPopupStep,
  getInitialEntryPopupStep,
  nextEntryPopupStep,
} from '../utils/entryPopups';
import { EntryAnnouncementModal } from './EntryAnnouncementModal';
import { EntryAppDownloadModal } from './EntryAppDownloadModal';
import { Jaya9Logo } from './JayaIcons';

interface EntryPopupsSequenceProps {
  language: Language;
  onOpenChat: () => void;
}

const SPLASH_GAMES = [
  {
    id: 'super-ace',
    label: 'Super Ace',
    image: '/src/assets/images/game_super_ace_1796707299976.jpg',
  },
  {
    id: 'aviator',
    label: 'Aviator',
    image: '/src/assets/images/game_aviator_crash_1796707299183.jpg',
  },
  {
    id: 'money-coming',
    label: 'Money Coming',
    image: '/src/assets/images/game_money_coming_1796707299742.jpg',
  },
  {
    id: 'crazy-time',
    label: 'Crazy Time',
    image: '/src/assets/images/game_crazy_time_1796707755138.jpg',
  },
  {
    id: 'fortune-gems',
    label: 'Ocean King',
    image: '/src/assets/images/game_fishing_dragon_1796707756357.jpg',
  },
];

export const EntryPopupsSequence: React.FC<EntryPopupsSequenceProps> = ({
  language,
  onOpenChat,
}) => {
  const [step, setStep] = useState<EntryPopupStep>(() => {
    try {
      return getInitialEntryPopupStep(window.location.hash);
    } catch {
      return 'splash';
    }
  });

  useEffect(() => {
    if (step !== 'splash') return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delayMs = prefersReduced ? 550 : 1100;

    const timer = window.setTimeout(() => {
      setStep((prev) => nextEntryPopupStep(prev, 'splash_complete'));
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [step]);

  useEffect(() => {
    if (step === 'done' || step === 'splash') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setStep((prev) =>
          prev === 'announcement'
            ? nextEntryPopupStep(prev, 'close_announcement')
            : nextEntryPopupStep(prev, 'close_app_download')
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [step]);

  if (step === 'done') return null;

  if (step === 'splash') {
    return (
      <div
        role="status"
        aria-live="polite"
        onClick={() => setStep((prev) => nextEntryPopupStep(prev, 'splash_complete'))}
        className="fixed inset-0 z-[80] flex flex-col items-center justify-between overflow-hidden bg-[#063E28] cursor-pointer"
      >
        {/* Full-screen Cricket Stadium Hero Background matching Screenshot 3 */}
        <img
          src="/src/assets/images/hero_cricket_banner_1796707298922.jpg"
          alt="SUL777 Stadium"
          decoding="async"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#04472C]/75 via-[#074A2E]/35 to-[#032617]/95"
        />

        {/* Top SUL777 Brand Crest */}
        <div className="relative z-10 pt-10 sm:pt-12 flex flex-col items-center gap-1.5">
          <Jaya9Logo className="h-10 scale-125 sm:scale-150" />
          <p className="mt-2 text-xs sm:text-sm font-bold text-[#FFE98A] tracking-wide drop-shadow">
            {language === 'bn' ? 'বাংলাদেশের সেরা গেমিং প্ল্যাটফর্ম' : 'Premier Gaming Platform'}
          </p>
        </div>

        {/* Centered Dark Translucent Spinner Card matching Screenshot 3 */}
        <div className="relative z-10 flex flex-col items-center justify-center w-28 h-28 rounded-2xl bg-[#11181D]/65 backdrop-blur-xs border border-white/15 shadow-2xl">
          <div className="w-12 h-12 rounded-full border-[3px] border-white/25 border-t-[#56B7FF] animate-spin" />
          <span className="mt-2.5 text-sm font-semibold text-white">
            {language === 'bn' ? 'লোডিং' : 'Loading'}
          </span>
        </div>

        {/* Bottom Row of 5 Glowing Game Tiles matching Screenshot 3 */}
        <div className="relative z-10 w-full max-w-xl px-3 pb-7 sm:pb-9">
          <div className="grid grid-cols-5 gap-2">
            {SPLASH_GAMES.map((game) => (
              <div
                key={game.id}
                className="aspect-square rounded-xl overflow-hidden border-2 border-[#FFD21E]/85 shadow-[0_4px_14px_rgba(0,0,0,0.55)] bg-[#0A3824]"
              >
                <img
                  src={game.image}
                  alt={game.label}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (step === 'announcement') {
    return (
      <EntryAnnouncementModal
        language={language}
        onClose={() => setStep((prev) => nextEntryPopupStep(prev, 'close_announcement'))}
      />
    );
  }

  return (
    <EntryAppDownloadModal
      language={language}
      onOpenChat={onOpenChat}
      onClose={() => setStep((prev) => nextEntryPopupStep(prev, 'close_app_download'))}
    />
  );
};
