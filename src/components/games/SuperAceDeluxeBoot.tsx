import React, { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Clock, Info, Trophy, X } from 'lucide-react';
import { Language } from '../../types/jaya9';
import { playSuperAceSfx, preloadSuperAceAudio } from '../../utils/superAceAudio';
import { DeluxeGoldenStarCard, SuperAceDeluxeLogo } from './SuperAceDeluxeLogo';

export const SUPER_ACE_DELUXE_SKIP_BOOT_KEY = 'sul777_super_ace_deluxe_skip_boot_v1';

interface SuperAceDeluxeBootProps {
  language: Language;
  onContinue: () => void;
}

const ChiliIcon: React.FC<{ active: boolean }> = ({ active }) => (
  <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
    <path
      d="M17.5 4.2c.6-.7 1.7-.9 2.3-.2-.7.8-1 1.5-1.1 2.2.8.9 1.2 2.4.6 4.4-1.1 3.7-4.9 7.8-10.7 8.8-2 .3-3.6-.1-4.3-.7 1.4-.5 2.7-1.4 3.9-2.8 1.9-2.1 2.9-5 4.2-7.5 1-1.9 2.4-3.3 4.2-3.3.3-.4.6-.7.9-.9z"
      fill={active ? '#E11D2A' : '#A9B08A'}
      stroke={active ? '#7F1D1D' : '#6B7255'}
      strokeWidth="1.2"
    />
    <path
      d="M16.5 6.8c-.9.3-1.7 1.1-2.4 2.4"
      stroke={active ? '#FCA5A5' : '#E5EAD0'}
      strokeWidth="1.3"
      strokeLinecap="round"
      fill="none"
    />
  </svg>
);

const FloatingCoin: React.FC<{ className: string; blurred?: boolean }> = ({
  className,
  blurred,
}) => (
  <div
    className={`pointer-events-none absolute rounded-full border-2 border-[#FFF3A8] flex items-center justify-center font-display font-black text-[#FFF7CC] shadow-[0_6px_18px_rgba(120,53,15,0.45)] ${
      blurred ? 'blur-[1.2px] opacity-85' : 'opacity-95'
    } ${className}`}
    style={{
      background:
        'radial-gradient(circle at 32% 30%, #FFFCE0 0%, #FACC15 48%, #B45309 100%)',
    }}
    aria-hidden="true"
  >
    <span className="drop-shadow-[0_1px_1px_rgba(120,53,15,0.8)]">$</span>
  </div>
);

export const SuperAceDeluxeBoot: React.FC<SuperAceDeluxeBootProps> = ({
  language,
  onContinue,
}) => {
  const [progress, setProgress] = useState(14);
  const [ready, setReady] = useState(false);
  const [slide, setSlide] = useState(0);
  const [dontShow, setDontShow] = useState(false);

  useEffect(() => {
    preloadSuperAceAudio();
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(timer);
          setReady(true);
          return 100;
        }
        const next = Math.min(100, prev + (prev < 64 ? 12 : 9));
        if (next === 100) setReady(true);
        return next;
      });
    }, 180);

    return () => window.clearInterval(timer);
  }, []);

  const handleContinue = () => {
    playSuperAceSfx('button');
    if (dontShow) {
      try {
        localStorage.setItem(SUPER_ACE_DELUXE_SKIP_BOOT_KEY, '1');
      } catch {
        // Ignore storage errors
      }
    }
    onContinue();
  };

  return (
    <div
      className="relative w-full h-full max-w-[430px] mx-auto overflow-hidden flex flex-col items-center justify-between py-10 px-4 text-white select-none"
      style={{
        backgroundColor: '#E15E1A',
        backgroundImage:
          'radial-gradient(circle at 50% 42%, #FFD86B 0%, #F99728 38%, #E15E1A 76%, #B4380A 100%)',
      }}
    >
      {/* Polka-dot halftone texture overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'radial-gradient(circle, #FFF5C0 2.2px, transparent 2.4px)',
          backgroundSize: '18px 18px',
        }}
        aria-hidden="true"
      />

      {/* Floating 3D gold coins matching screenshots */}
      <FloatingCoin className="w-16 h-16 text-3xl -top-4 -left-4 -rotate-12" blurred />
      <FloatingCoin className="w-20 h-20 text-4xl top-10 -right-7 rotate-12" blurred />
      <FloatingCoin className="w-14 h-14 text-2xl bottom-24 -left-5 rotate-12" />
      <FloatingCoin className="w-20 h-20 text-4xl bottom-20 -right-6 -rotate-12" blurred />
      <FloatingCoin className="w-10 h-10 text-lg top-[46%] left-2 animate-sul-float-gentle" />
      <FloatingCoin className="w-9 h-9 text-base top-[42%] right-3 animate-sul-float-gentle" />

      {/* Top Logo & 3/5 Volatility */}
      <div className="relative z-10 flex flex-col items-center mt-8">
        <SuperAceDeluxeLogo size="lg" />
        <div className="mt-4 flex items-center gap-2">
          <span
            className="text-xs sm:text-sm font-bold text-white"
            style={{ textShadow: '0 1px 3px rgba(0,0,0,0.65)' }}
          >
            {language === 'bn' ? 'ভোলাটিলিটি:' : 'Volatility:'}
          </span>
          <div className="flex items-center gap-0.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <ChiliIcon key={i} active={i < 3} />
            ))}
          </div>
        </div>
      </div>

      {/* Center Showcase Carousel */}
      <div className="relative z-10 w-full flex items-center justify-center my-4">
        <button
          type="button"
          onClick={() => setSlide((s) => (s === 0 ? 1 : 0))}
          aria-label="Previous slide"
          className="absolute left-0 z-20 p-1.5 text-[#FFE580] hover:scale-110 transition-transform"
        >
          <ChevronLeft className="w-7 h-7 stroke-[2.6]" />
        </button>

        {slide === 0 ? (
          <div className="relative w-[268px] sm:w-[292px] h-[196px] rounded-xl overflow-hidden border-2 border-[#FCE588]/85 shadow-[0_12px_32px_rgba(0,0,0,0.45)] bg-gradient-to-b from-[#173642] via-[#124847] to-[#0A2C2F] flex flex-col">
            {/* Mini Multiplier Trail */}
            <div className="mx-3 mt-2.5 h-7 rounded-full border border-[#FACC15] bg-black/55 px-2.5 flex items-center justify-between text-[13px] font-display font-black shadow-md">
              <span className="text-[#FDE047]">×1</span>
              <span className="text-amber-200/80">×2</span>
              <span className="text-amber-200/80">×3</span>
              <span className="text-amber-200/80">×5</span>
              <span className="px-2 py-0.5 rounded-full bg-gradient-to-b from-[#FDE047] to-[#D97706] text-[#3B1702] shadow">
                ×10
              </span>
            </div>

            {/* Mini Card Grid Visual */}
            <div className="relative flex-1 px-3 pt-2 pb-2 grid grid-cols-5 gap-1.5 items-center">
              {['♣', '♠', 'K', 'Q', 'A'].map((sym, i) => (
                <div
                  key={i}
                  className={`h-[52px] rounded-[4px] border flex items-center justify-center font-display font-black text-base shadow ${
                    i === 2
                      ? 'bg-gradient-to-b from-[#FFF8CC] to-[#EAB308] border-[#FFFDF0] text-[#78350F] -translate-y-1 rotate-[-4deg] scale-105'
                      : 'bg-white/90 border-slate-300 text-slate-900'
                  }`}
                >
                  {sym}
                </div>
              ))}
              {['A', 'K', 'A', '♦', 'SC'].map((sym, i) => (
                <div
                  key={i}
                  className={`h-[52px] rounded-[4px] border flex items-center justify-center font-display font-black text-xs shadow ${
                    sym === 'SC'
                      ? 'bg-gradient-to-b from-[#FDE047] to-[#B45309] border-[#FFFBEB] text-[#451A03]'
                      : i === 2
                        ? 'bg-gradient-to-b from-[#FFF7C2] to-[#EAB308] border-white text-[#1E1B4B] scale-105'
                        : 'bg-white/90 border-slate-300 text-slate-900'
                  }`}
                >
                  {sym === 'SC' ? '$' : sym}
                </div>
              ))}

              {/* Giant Floating Star Card Overlay */}
              <div className="pointer-events-none absolute right-2.5 top-2 rotate-[10deg] z-20">
                <DeluxeGoldenStarCard active className="w-[62px] h-[78px]" />
              </div>
              {/* Golden Glow Beam */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-14 top-8 w-28 h-8 rounded-full bg-[#FFE14D]/45 blur-md -rotate-12"
              />
            </div>
          </div>
        ) : (
          <div className="relative w-[274px] sm:w-[298px] h-[196px] rounded-xl overflow-hidden border-2 border-[#C4B5FD]/70 shadow-[0_12px_32px_rgba(0,0,0,0.45)] bg-gradient-to-br from-[#2B43D6] via-[#4C2EC2] to-[#7A2CE0] p-4 flex flex-col justify-between">
            <h3
              className="font-display font-black text-[22px] text-[#FFE24D] text-center tracking-tight"
              style={{ textShadow: '0 2px 4px rgba(0,0,0,0.45)' }}
            >
              Join Super Event !
            </h3>
            <div className="flex items-center justify-between gap-2">
              <div className="text-[12.5px] font-bold text-white/95 leading-snug max-w-[140px]">
                <p>JILI Super Tournaments Every Day!</p>
                <p className="mt-1 text-[#FFE99E]">Max Rewards and Rebates!</p>
              </div>
              <div className="w-20 h-20 rounded-full bg-[#FDE047]/20 flex items-center justify-center shrink-0">
                <Trophy className="w-14 h-14 text-[#FDE047] fill-[#F59E0B] drop-shadow-[0_4px_12px_rgba(250,204,21,0.85)]" />
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setSlide((s) => (s === 0 ? 1 : 0))}
          aria-label="Next slide"
          className="absolute right-0 z-20 p-1.5 text-[#FFE580] hover:scale-110 transition-transform"
        >
          <ChevronRight className="w-7 h-7 stroke-[2.6]" />
        </button>
      </div>

      {/* Pagination Dots */}
      <div className="relative z-10 flex items-center gap-1.5 -mt-2">
        {[0, 1].map((idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setSlide(idx)}
            aria-label={`Slide ${idx + 1}`}
            className={`w-2 h-2 rounded-full transition-all ${
              slide === idx ? 'bg-[#FFE24D] w-4' : 'bg-white/45'
            }`}
          />
        ))}
      </div>

      {/* Loading Progress OR Glossy Green Continue Button */}
      <div className="relative z-10 w-full flex flex-col items-center gap-3 mt-4 mb-2">
        {!ready ? (
          <div className="w-[210px] flex flex-col items-center gap-1.5">
            <div className="w-full h-2.5 rounded-full bg-black/35 border border-white/25 overflow-hidden shadow-inner">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#22D3EE] via-[#67E8F9] to-[#38BDF8] transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-xs font-bold text-white/95 tabular-nums drop-shadow">
              Loading... {progress}%
            </span>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleContinue}
            className="px-10 py-2 rounded-md border border-[#D9F99D] text-white font-display font-bold text-lg tracking-wide shadow-[0_6px_18px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.5)] active:scale-95 transition-transform"
            style={{
              background: 'linear-gradient(180deg, #6CE335 0%, #24A11B 58%, #166510 100%)',
              textShadow: '0 1px 2px rgba(0,0,0,0.6)',
            }}
          >
            {language === 'bn' ? 'চালিয়ে যান' : 'Continue'}
          </button>
        )}

        <label className="inline-flex items-center gap-2 text-xs font-bold text-white cursor-pointer drop-shadow">
          <button
            type="button"
            role="checkbox"
            aria-checked={dontShow}
            onClick={() => setDontShow((v) => !v)}
            className={`w-4 h-4 rounded-[3px] border flex items-center justify-center transition-colors ${
              dontShow
                ? 'bg-[#22C55E] border-[#DCFCE7]'
                : 'bg-[#7A2E0D]/75 border-white/45'
            }`}
          >
            {dontShow && <Check className="w-3 h-3 text-white stroke-[3]" />}
          </button>
          <span>{language === 'bn' ? 'পরবর্তী বার দেখাবেন না' : "Don't show next time"}</span>
        </label>

        {/* Provider / Certification Strip */}
        <div className="flex items-center justify-center gap-3 pt-1 opacity-90 text-[11px] font-display font-black tracking-wide">
          <span
            className="text-base italic text-[#FFE24D]"
            style={{ textShadow: '0 1px 2px #451A03' }}
          >
            JILI
          </span>
          <span className="border-l border-white/40 pl-2">MGA</span>
          <span className="italic font-bold">ga</span>
          <span className="text-[9px] leading-tight text-left border border-white/50 px-1 py-0.5 rounded-xs">
            Gaming Labs
            <br />
            Certified RNG
          </span>
        </div>
        <p className="text-[9px] text-white/75 tracking-wider">
          SUL777 • 2026 ALL RIGHTS RESERVED
        </p>
      </div>
    </div>
  );
};

interface SuperAceDeluxeEventModalProps {
  open: boolean;
  language: Language;
  onAccept: () => void;
  onClose: () => void;
}

export const SuperAceDeluxeEventModal: React.FC<SuperAceDeluxeEventModalProps> = ({
  open,
  language,
  onAccept,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/75 flex items-center justify-center px-3"
      role="dialog"
      aria-modal="true"
      aria-label="Event Tournament"
    >
      <div className="w-full max-w-[356px] rounded-xl border border-[#8E6A2A]/75 bg-gradient-to-b from-[#201A0E] via-[#17130A] to-[#120E06] shadow-[0_24px_56px_rgba(0,0,0,0.85)] overflow-hidden text-white">
        {/* Header */}
        <div className="relative py-2.5 px-4 border-b border-[#5E4922]/60 flex items-center justify-center">
          <h3 className="font-display font-bold text-lg text-[#F5D27B]">
            {language === 'bn' ? 'ইভেন্ট' : 'Event'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Event"
            className="absolute right-3 p-1 text-[#F5D27B] hover:text-white transition-colors"
          >
            <X className="w-5 h-5 stroke-[2.8]" />
          </button>
        </div>

        {/* Tournament Card */}
        <div className="m-3 rounded-lg border border-[#6E5322]/70 bg-gradient-to-b from-[#2B2311] to-[#1A1409] p-3 relative">
          <Info className="w-4 h-4 text-white/60 absolute right-2.5 top-2.5" />
          <div className="mx-auto mb-3 w-fit px-5 py-0.5 rounded bg-gradient-to-r from-transparent via-[#7A5922]/75 to-transparent text-[13px] font-display font-bold text-[#FDE68A]">
            SLOT_Tournament
          </div>

          <div className="flex items-center justify-between gap-2 px-1">
            <Trophy className="w-14 h-14 text-[#FACC15] fill-[#EAB308] drop-shadow-[0_0_12px_rgba(250,204,21,0.65)] shrink-0" />
            <div className="flex items-center gap-2.5 flex-1 justify-end">
              {[
                { rank: '1st', mult: 'x12' },
                { rank: '2nd', mult: 'x9' },
                { rank: '3rd', mult: 'x7' },
              ].map((tier) => (
                <div key={tier.rank} className="flex flex-col items-center">
                  <span className="text-[11px] font-bold text-white/90 mb-0.5">{tier.rank}</span>
                  <div className="w-11 h-14 rounded-md border border-[#FFF3B0] bg-gradient-to-b from-[#FEF08A] via-[#F59E0B] to-[#B45309] grid grid-cols-2 place-items-center p-1 shadow">
                    <span className="text-[10px]">⭐</span>
                    <span className="text-[10px]">⭐</span>
                    <span className="text-[10px]">⭐</span>
                    <span className="text-[10px]">⭐</span>
                  </div>
                  <span className="mt-1 text-[11px] font-display font-bold text-[#FDE68A]">
                    {tier.mult}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 text-center text-xs font-bold text-white/90">
            min bet: <span className="text-[#FDE047] font-display">1</span>
          </div>
          <div className="mt-1 flex items-center justify-center gap-1 text-[10px] text-[#86EFAC]">
            <Clock className="w-3 h-3" />
            <span>Event Time: 12/20 11:00 - 12/21 11:00</span>
          </div>
        </div>

        {/* Glossy green Accept button */}
        <div className="pb-4 pt-1 flex justify-center">
          <button
            type="button"
            onClick={onAccept}
            className="px-9 py-1.5 rounded-md border border-[#D9F99D] text-white font-display font-bold text-base shadow-[0_4px_12px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.45)] active:scale-95 transition-transform"
            style={{
              background: 'linear-gradient(180deg, #6CE335 0%, #24A11B 58%, #166510 100%)',
              textShadow: '0 1px 2px rgba(0,0,0,0.6)',
            }}
          >
            {language === 'bn' ? 'গ্রহণ করুন' : 'Accept'}
          </button>
        </div>
      </div>
    </div>
  );
};
