import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { BANNER_SLIDES } from '../data/jaya9Data';
import { BannerSlide, Language } from '../types/jaya9';

interface HeroCarouselProps {
  language: Language;
  onAction: (target: BannerSlide['targetAction']) => void;
}

export const HeroCarousel: React.FC<HeroCarouselProps> = React.memo(({ language, onAction }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      if (document.hidden) return;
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
          className="relative cursor-pointer overflow-hidden rounded-xl sm:rounded-2xl border-2 border-[#FFE57A]/85 shadow-[0_0_24px_rgba(255,210,30,0.28),0_8px_22px_rgba(18,74,48,0.3)] bg-[#3D0B5C] h-[162px] sm:h-[245px] lg:h-[295px] group"
        >
          {/* Background art */}
          <img
            src={slide.image}
            alt={language === 'bn' ? slide.titleBn : slide.titleEn}
            decoding="async"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-[center_18%] transition-transform duration-300 group-hover:scale-[1.02]"
          />

          {/* Subtle right-side contrast scrim so Bengali headline pops crisply while woman on left stays bright */}
          <div className="absolute inset-0 bg-gradient-to-l from-[#2B0642]/88 via-[#4B0B6A]/50 to-transparent" />

          {/* Smooth Diagonal Golden Festive Light Sweep */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-sul-light-sweep"
          />

          {/* Festive Corner Pine Garland & Bauble Ornaments */}
          <svg
            viewBox="0 0 56 36"
            className="pointer-events-none absolute top-0 left-0 z-20 w-12 h-8"
            aria-hidden="true"
          >
            <path d="M0 0L34 4L20 18L0 26Z" fill="#15803D" />
            <path d="M0 0L22 10L6 20Z" fill="#22C55E" />
            <circle cx="11" cy="9" r="3.4" fill="#EF4444" />
            <circle cx="20" cy="7" r="2.6" fill="#FDE047" />
            <circle cx="7" cy="18" r="2.2" fill="#FDE047" />
          </svg>
          <svg
            viewBox="0 0 56 36"
            className="pointer-events-none absolute top-0 right-0 z-20 w-12 h-8 -scale-x-100"
            aria-hidden="true"
          >
            <path d="M0 0L34 4L20 18L0 26Z" fill="#15803D" />
            <path d="M0 0L22 10L6 20Z" fill="#22C55E" />
            <circle cx="11" cy="9" r="3.4" fill="#EF4444" />
            <circle cx="20" cy="7" r="2.6" fill="#FDE047" />
            <circle cx="7" cy="18" r="2.2" fill="#FDE047" />
          </svg>

          {/* Twinkling Golden Sparkles */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-4 left-[36%] z-20 text-[#FFF275] text-sm animate-sul-sparkle-twinkle"
          >
            ✦
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-5 left-[44%] z-20 text-white text-xs animate-sul-sparkle-twinkle"
            style={{ animationDelay: '0.9s' }}
          >
            ✦
          </span>

          {/* Banner Foreground Content aligned right-center matching Screenshot */}
          <div className="relative z-10 h-full px-3 sm:px-8 lg:px-12 flex items-center justify-end">
            <div className="w-[62%] sm:w-[54%] flex flex-col items-center text-center">
              <span
                className="font-display font-black italic text-2xl sm:text-4xl lg:text-5xl leading-none bg-gradient-to-b from-[#FFF7BD] via-[#FFAE2B] to-[#D94A0B] bg-clip-text text-transparent animate-sul-float-gentle"
                style={{
                  filter:
                    'drop-shadow(0 2px 0 #3D0E00) drop-shadow(0 3px 10px rgba(255,214,68,0.55))',
                }}
              >
                {activeIndex === 0 ? 'SUL777' : slide.highlightNum}
              </span>

              <h2 className="mt-1 sm:mt-2 text-[13px] sm:text-2xl lg:text-3xl font-extrabold text-[#FFE65B] leading-tight text-balance drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                {language === 'bn' ? slide.titleBn : slide.titleEn}
              </h2>

              <div className="mt-1.5 sm:mt-2.5 w-full max-w-[360px] rounded-full border-2 border-[#FFE680]/85 bg-gradient-to-r from-[#8E24AA]/92 via-[#C2185B]/88 to-[#7B1FA2]/92 px-3 py-1 sm:py-2 shadow-[0_0_16px_rgba(255,214,68,0.35)]">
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
});

HeroCarousel.displayName = 'HeroCarousel';
