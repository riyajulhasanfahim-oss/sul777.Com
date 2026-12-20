import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Sparkles } from 'lucide-react';
import { Language } from '../types/jaya9';
import {
  getActiveVideoSceneIndex,
  getSceneProgress,
  PROMO_VIDEO_SCENES,
  PromoVideoAction,
} from '../utils/promoVideo';

interface SoulPromoVideoShowcaseProps {
  language: Language;
  onAction: (action: PromoVideoAction) => void;
}

export const SoulPromoVideoShowcase: React.FC<SoulPromoVideoShowcaseProps> = ({
  language,
  onAction,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      video.pause();
      setIsPlaying(false);
      return;
    }

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise
        .then(() => setIsPlaying(true))
        .catch(() => {
          setIsPlaying(false);
        });
    }
  }, []);

  const activeIdx = getActiveVideoSceneIndex(currentTime);
  const scene = PROMO_VIDEO_SCENES[activeIdx];

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const seekToScene = (index: number) => {
    const target = PROMO_VIDEO_SCENES[index];
    const video = videoRef.current;
    if (!target || !video) return;
    video.currentTime = target.startSec;
    setCurrentTime(target.startSec);
    if (video.paused) {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    }
  };

  return (
    <div
      className="relative mb-2.5 sm:mb-3 rounded-xl sm:rounded-2xl p-[2px] bg-gradient-to-r from-[#FFE566] via-[#2FB374] to-[#FFD21E] shadow-[0_6px_20px_rgba(14,72,46,0.3)]"
      aria-label={language === 'bn' ? 'প্রমোশনাল ভিডিও শোকেস' : 'Promotional Video Showcase'}
    >
      <div className="relative overflow-hidden rounded-[10px] sm:rounded-[14px] bg-[#144732] aspect-[16/7] sm:aspect-auto sm:h-[220px] lg:h-[250px] w-full">
        {/* Seamless Autoplay Promotional Video Reel */}
        <video
          ref={videoRef}
          src="/assets/videos/soul777_promo_reel.mp4"
          poster="/src/assets/images/soul_hero_banner_1797678609370.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          className="w-full h-full object-cover block"
        />

        {/* Subtle sheen sweep across top edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C2F20]/90 via-[#0C2F20]/20 to-transparent"
        />

        {/* Top-left crisp highlight tag */}
        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-xs border border-[#FFE14D]/60 text-[#FFE14D] text-[10px] sm:text-xs font-extrabold tracking-wide shadow">
          <Sparkles className="w-3 h-3 fill-[#FFE14D] text-[#FFE14D]" aria-hidden="true" />
          <span>{language === 'bn' ? scene.tagBn : scene.tagEn}</span>
        </div>

        {/* Top-right compact Play / Pause control */}
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={
            isPlaying
              ? language === 'bn'
                ? 'ভিডিও বিরতি দিন'
                : 'Pause video'
              : language === 'bn'
                ? 'ভিডিও চালু করুন'
                : 'Play video'
          }
          className="absolute top-2 right-2 sm:top-3 sm:right-3 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/55 hover:bg-black/75 border border-white/45 text-white flex items-center justify-center backdrop-blur-xs active:scale-90 transition-all"
        >
          {isPlaying ? (
            <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-white" />
          ) : (
            <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-white ml-0.5" />
          )}
        </button>

        {/* Bottom Caption + Action CTA */}
        <div className="absolute inset-x-0 bottom-2.5 sm:bottom-3.5 px-2.5 sm:px-4 z-10 flex items-end justify-between gap-2">
          <p className="text-white font-extrabold text-xs sm:text-base lg:text-lg leading-snug drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] line-clamp-1">
            {language === 'bn' ? scene.titleBn : scene.titleEn}
          </p>

          <button
            type="button"
            onClick={() => onAction(scene.action)}
            className="shrink-0 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-gradient-to-b from-[#FFF380] via-[#FFD426] to-[#F4A900] hover:brightness-105 active:scale-95 text-[#113D2B] font-extrabold text-[11px] sm:text-xs shadow-[0_3px_10px_rgba(0,0,0,0.35)] border border-white/70 transition-all whitespace-nowrap"
          >
            {language === 'bn' ? scene.ctaBn : scene.ctaEn}
          </button>
        </div>

        {/* Interactive Chapter Progress Bar along Bottom Edge */}
        <div
          className="absolute inset-x-2 sm:inset-x-3 bottom-1 z-20 flex items-center gap-1"
          role="tablist"
          aria-label={language === 'bn' ? 'ভিডিও অধ্যায়' : 'Video chapters'}
        >
          {PROMO_VIDEO_SCENES.map((item, idx) => {
            const pct = getSceneProgress(currentTime, idx);
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIdx}
                aria-label={language === 'bn' ? item.titleBn : item.titleEn}
                onClick={() => seekToScene(idx)}
                className="flex-1 h-1 rounded-full bg-white/30 overflow-hidden hover:bg-white/45 transition-colors cursor-pointer"
              >
                <span
                  className="block h-full bg-[#FFE14D] transition-[width] duration-200 ease-linear"
                  style={{ width: `${pct}%` }}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
