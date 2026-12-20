import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { BANNER_SLIDES } from '../data/jaya9Data';
import { BannerSlide, Language } from '../types/jaya9';

interface HeroCarouselProps {
  language: Language;
  onAction: (target: BannerSlide['targetAction']) => void;
}

export const HeroCarousel: React.FC<HeroCarouselProps> = ({ language, onAction }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % BANNER_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const slide = BANNER_SLIDES[activeIndex];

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
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onAction(slide.targetAction);
            }
          }}
          className="relative cursor-pointer overflow-hidden rounded-xl sm:rounded-2xl border-2 border-[#EED26C]/70 shadow-[0_8px_22px_rgba(18,74,48,0.28)] bg-[#3D0B5C] h-[162px] sm:h-[245px] lg:h-[295px] group"
        >
          {/* Background art */}
          <img
            src={slide.image}
            alt={language === 'bn' ? slide.titleBn : slide.titleEn}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-[center_18%] transition-transform duration-300 group-hover:scale-[1.02]"
          />

          {/* Subtle right-side contrast scrim so Bengali headline pops crisply while woman on left stays bright */}
          <div className="absolute inset-0 bg-gradient-to-l from-[#2B0642]/88 via-[#4B0B6A]/52 to-transparent" />

          {/* Banner Foreground Content aligned right-center matching Screenshot 1 */}
          <div className="relative z-10 h-full px-3 sm:px-8 lg:px-12 flex items-center justify-end">
            <div className="w-[62%] sm:w-[54%] flex flex-col items-center text-center">
              <span
                className="font-display font-black italic text-2xl sm:text-4xl lg:text-5xl leading-none bg-gradient-to-b from-[#FFF7BD] via-[#FFAE2B] to-[#D94A0B] bg-clip-text text-transparent"
                style={{
                  filter:
                    'drop-shadow(0 2px 0 #3D0E00) drop-shadow(0 3px 6px rgba(0,0,0,0.45))',
                }}
              >
                {activeIndex === 0 ? 'Sul777' : slide.highlightNum}
              </span>

              <h2 className="mt-1 sm:mt-2 text-[13px] sm:text-2xl lg:text-3xl font-extrabold text-[#FFE65B] leading-tight text-balance drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                {language === 'bn' ? slide.titleBn : slide.titleEn}
              </h2>

              <div className="mt-1.5 sm:mt-2.5 w-full max-w-[360px] rounded-lg border border-white/60 bg-gradient-to-r from-[#8E24AA]/80 via-[#C2185B]/75 to-[#7B1FA2]/80 backdrop-blur-[2px] px-2.5 py-1 sm:py-2 shadow-inner">
                <p className="text-[10px] sm:text-sm font-bold text-white leading-snug line-clamp-2 drop-shadow">
                  {language === 'bn' ? slide.formulaBn : slide.formulaEn}
                </p>
              </div>
            </div>
          </div>

          {/* Desktop prev/next controls */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveIndex((prev) => (prev - 1 + BANNER_SLIDES.length) % BANNER_SLIDES.length);
            }}
            aria-label={language === 'bn' ? 'পূর্ববর্তী ব্যানার' : 'Previous banner'}
            className="hidden sm:flex absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 border border-white/30 text-white items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-[#388E67]"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveIndex((prev) => (prev + 1) % BANNER_SLIDES.length);
            }}
            aria-label={language === 'bn' ? 'পরবর্তী ব্যানার' : 'Next banner'}
            className="hidden sm:flex absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 border border-white/30 text-white items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-[#388E67]"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Compact inner pagination dots */}
          <div className="absolute bottom-1.5 inset-x-0 flex items-center justify-center gap-1.5 z-20">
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
                  aria-label={`Slide ${idx + 1}`}
                  className="p-0.5 flex items-center"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-200 ${
                      active ? 'w-5 bg-[#FFD21E]' : 'w-1.5 bg-white/60 hover:bg-white'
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
};
