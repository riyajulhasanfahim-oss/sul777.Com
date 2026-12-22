import React, { useEffect, useState } from 'react';
import { Language } from '../types/jaya9';
import {
  EntryPopupStep,
  getInitialEntryPopupStep,
  nextEntryPopupStep,
} from '../utils/entryPopups';
import { EntryAnnouncementModal } from './EntryAnnouncementModal';
import { EntryAppDownloadModal } from './EntryAppDownloadModal';

interface EntryPopupsSequenceProps {
  language: Language;
  onOpenChat: () => void;
}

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
    const delayMs = 2000;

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
        aria-label={language === 'bn' ? 'লোডিং' : 'Loading'}
        onClick={() => setStep((prev) => nextEntryPopupStep(prev, 'splash_complete'))}
        className="fixed inset-0 z-[80] flex items-center justify-center overflow-hidden bg-[#042417] cursor-pointer"
      >
        {/* Blurred ambient backdrop using only the cropped artwork region */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden bg-[#041d12]"
        >
          <img
            src="/assets/aistudio/Screenshot_20261220-074111_6e53b070.png"
            alt=""
            decoding="async"
            className="absolute inset-x-0 -top-[20%] w-full h-[140%] max-w-none object-cover object-center scale-110 blur-3xl opacity-75"
          />
        </div>

        {/* Clean cropped splash artwork (removes top status/URL bar and bottom browser bar) */}
        <div className="relative z-10 w-full max-w-[calc(100dvh*720/1276)] aspect-[720/1276] overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.65)]">
          <img
            src="/assets/aistudio/Screenshot_20261220-074111_6e53b070.png"
            alt="SUL777"
            decoding="async"
            loading="eager"
            className="absolute inset-x-0 -top-[13.95%] w-full h-[125.39%] max-w-none select-none pointer-events-none"
          />
          <span className="sr-only">{language === 'bn' ? 'লোডিং' : 'Loading'}</span>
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
