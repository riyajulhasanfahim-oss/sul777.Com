import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { BANNER_SLIDES } from '../data/jaya9Data';
import { BannerSlide, Language } from '../types/jaya9';

interface HeroCarouselProps {
  language: Language;
  onAction: (target: BannerSlide['targetAction']) => void;
}

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const toBengaliDigits = (num: number): string =>
  String(num)
    .split('')
    .map((ch) => BN_DIGITS[Number(ch)] ?? ch)
    .join('');

export const HeroCarousel: React.FC<HeroCarouselProps> = React.memo(({ language, onAction }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  const total = BANNER_SLIDES.length;

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (isPaused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setActiveIndex((prev) => (prev + 1) % total);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isPaused, total]);

  const slide = BANNER_SLIDES[activeIndex];

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current !== null) {
      const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
      const diff = touchStartX.current - endX;
      if (Math.abs(diff) > 36) {
        if (diff > 0) goNext();
        else goPrev();
      }
    }
    touchStartX.current = null;
    setIsPaused(false);
  };

  return (
    <section
      className="w-full pt-2 pb-1.5"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label={language === 'bn' ? 'প্রমোশনাল ব্যানার' : 'Promotional Banners'}
    >
      <div className="max-w-7xl mx-auto px-2 sm:px-4">
        <div
          onClick={() => onAction(slide.targetAction)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onAction(slide.targetAction);
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              goNext();
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              goPrev();
            }
          }}
          className="relative cursor-pointer overflow-hidden rounded-xl sm:rounded-2xl border-2 border-[#FFE675] shadow-[0_0_28px_rgba(255,212,48,0.42),0_10px_24px_rgba(12,74,50,0.28)] h-[176px] sm:h-[260px] lg:h-[315px] group select-none"
        >
          {/* Layered Slides for Smooth Bright Crossfade */}
          {BANNER_SLIDES.map((item, idx) => {
            const isActive = idx === activeIndex;
            const imgFailed = failedImages[item.id];
            return (
              <div
                key={item.id}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                  isActive ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
                } ${item.bgFallbackClass ?? 'bg-gradient-to-br from-[#0F766E] to-[#F59E0B]'}`}
              >
                {!imgFailed && (
                  <img
                    src={item.image}
                    alt={language === 'bn' ? item.titleBn : item.titleEn}
                    decoding="async"
                    loading={idx < 2 ? 'eager' : 'lazy'}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                    }
                    className={`w-full h-full object-cover object-[center_20%] brightness-[1.06] saturate-[1.12] transition-transform duration-700 ease-out ${
                      isActive ? 'scale-100 group-hover:scale-[1.025]' : 'scale-[1.04]'
                    }`}
                  />
                )}

                {/* Luminous per-slide directional scrim preserving full left-side brilliance */}
                <div
                  className={`absolute inset-0 ${
                    item.scrimClass ??
                    'bg-gradient-to-l from-[#043927]/80 via-[#0C6B46]/35 to-transparent'
                  }`}
                />
              </div>
            );
          })}

          {/* Crisp Golden Light Sweep */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 z-[6] bg-gradient-to-r from-transparent via-white/35 to-transparent animate-sul-light-sweep"
          />

          {/* Top-right slide counter (unboxed clean typography) */}
          <div
            aria-live="polite"
            className="pointer-events-none absolute top-2 right-3 sm:top-3 sm:right-4 z-20 text-[11px] sm:text-xs font-bold tracking-wider text-white tabular-nums drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]"
          >
            {language === 'bn'
              ? `${toBengaliDigits(activeIndex + 1)} / ${toBengaliDigits(total)}`
              : `${activeIndex + 1} / ${total}`}
          </div>

          {/* Foreground Banner Copy aligned right-center */}
          <div className="relative z-10 h-full px-3 sm:px-8 lg:px-14 flex items-center justify-end">
            <div className="w-[58%] sm:w-[52%] lg:w-[46%] flex flex-col items-center text-center">
              <span className="text-[10px] sm:text-xs font-extrabold tracking-wide text-[#FFF7B2] drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]">
                {language === 'bn' ? slide.kickerBn : slide.kickerEn}
              </span>

              <span
                key={`num-${slide.id}`}
                className="font-display font-black italic text-[26px] sm:text-5xl lg:text-[56px] leading-none mt-0.5 bg-gradient-to-b from-[#FFFFFF] via-[#FFF066] to-[#FF9F0A] bg-clip-text text-transparent animate-sul-float-gentle tabular-nums"
                style={{
                  filter:
                    'drop-shadow(0 2px 0 rgba(0,0,0,0.55)) drop-shadow(0 4px 12px rgba(255,220,70,0.65))',
                }}
              >
                {slide.highlightNum}
              </span>

              <h2 className="mt-1 sm:mt-2 text-[13px] sm:text-2xl lg:text-[28px] font-extrabold text-white leading-tight text-balance drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
                {language === 'bn' ? slide.titleBn : slide.titleEn}
              </h2>

              <p className="mt-0.5 sm:mt-1.5 text-[10px] sm:text-sm font-semibold text-[#FFFCE1] leading-snug line-clamp-2 drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)] max-w-[360px]">
                {language === 'bn' ? slide.formulaBn : slide.formulaEn}
              </p>

              <span
                className={`mt-2 sm:mt-3 inline-flex items-center justify-center rounded-lg px-3.5 sm:px-5 py-1 sm:py-1.5 text-[11px] sm:text-sm font-extrabold bg-gradient-to-r shadow-[0_4px_14px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.65)] transition-transform duration-200 group-hover:scale-105 whitespace-nowrap shrink-0 ${
                  slide.accentBarClass ??
                  'from-[#FFE55C] via-[#FFB800] to-[#F59E0B] text-[#1A1200]'
                }`}
              >
                {language === 'bn' ? slide.ctaBn : slide.ctaEn}
              </span>
            </div>
          </div>

          {/* Prev / Next Controls */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label={language === 'bn' ? 'পূর্ববর্তী ব্যানার' : 'Previous banner'}
            className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/85 border border-[#FFE57A] text-[#0F5132] items-center justify-center shadow-lg opacity-85 group-hover:opacity-100 transition-all hover:bg-[#FFE55C] hover:scale-105"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label={language === 'bn' ? 'পরবর্তী ব্যানার' : 'Next banner'}
            className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/85 border border-[#FFE57A] text-[#0F5132] items-center justify-center shadow-lg opacity-85 group-hover:opacity-100 transition-all hover:bg-[#FFE55C] hover:scale-105"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* 7 Bright Interactive Pagination Indicators */}
          <div className="absolute bottom-1.5 sm:bottom-2.5 inset-x-0 flex items-center justify-center gap-1 sm:gap-1.5 z-20">
            {BANNER_SLIDES.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex(idx);
                  }}
                  aria-label={`Slide ${idx + 1}: ${language === 'bn' ? item.titleBn : item.titleEn}`}
                  aria-current={active ? 'true' : undefined}
                  className="p-1 flex items-center justify-center min-h-[20px]"
                >
                  <span
                    className={`block h-1.5 sm:h-2 rounded-full transition-all duration-200 ${
                      active
                        ? 'w-6 sm:w-8 bg-[#FFF066] shadow-[0_0_8px_rgba(255,240,102,0.95)]'
                        : 'w-2 bg-white/65 hover:bg-white'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
});

HeroCarousel.displayName = 'HeroCarousel';
