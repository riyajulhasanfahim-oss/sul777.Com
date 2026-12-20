import React from 'react';
import { INFO_SECTIONS, UI_COPY } from '../data/jaya9Data';
import { Language } from '../types/jaya9';
import { BkashLogoSvg, NagadLogoSvg } from './MemberPaymentBadges';

interface InfoFooterSectionProps {
  language: Language;
  nagadEnabled?: boolean;
  onOpenAbout: () => void;
  onOpenShare: () => void;
  onOpenAgent: () => void;
  onOpenAppDownload?: () => void;
}

export const InfoFooterSection: React.FC<InfoFooterSectionProps> = ({
  language,
  nagadEnabled = false,
  onOpenAbout,
  onOpenShare,
  onOpenAgent,
  onOpenAppDownload,
}) => {
  const info = INFO_SECTIONS[language];
  const copy = UI_COPY[language];

  return (
    <footer className="mt-6 pt-2 pb-28 md:pb-12">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 space-y-5">
        {/* Signature SUL777 App Download Promo Banner (matching Screenshot 4) */}
        <section
          aria-label={language === 'bn' ? 'মোবাইল অ্যাপ ডাউনলোড' : 'Mobile App Download'}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#2B8F63] via-[#176846] to-[#115035] border border-white/25 shadow-[0_10px_28px_rgba(14,72,46,0.32)] p-4 sm:p-7"
        >
          {/* Subtle decorative diagonal streaks */}
          <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-emerald-300/15 blur-2xl pointer-events-none" />
          <div className="absolute -left-10 bottom-0 w-44 h-44 rounded-full bg-[#FFE14D]/10 blur-2xl pointer-events-none" />

          <div className="relative z-10 flex items-center justify-between gap-4">
            <div className="space-y-2 max-w-xl">
              <h3 className="text-[19px] sm:text-3xl font-extrabold text-[#FFE14D] leading-snug drop-shadow">
                {language === 'bn'
                  ? 'চূড়ান্ত গেমিং অভিজ্ঞতা এখন এখানে!'
                  : 'The Ultimate Gaming Experience Is Here!'}
              </h3>
              <p className="text-sm sm:text-base font-bold text-white leading-snug">
                {language === 'bn'
                  ? 'সব ডিভাইসে নির্বিঘ্ন গেমপ্লের মাধ্যমে আরও স্মার্টভাবে খেলুন, আরও বড় জয় করুন।'
                  : 'Play smarter and win bigger with seamless gameplay across every device.'}
              </p>
              <p className="text-xs sm:text-sm text-[#D7F7E5] leading-relaxed">
                {language === 'bn'
                  ? 'এখনই ডাউনলোড করুন এবং আপনার স্বাগতম বোনাস দাবি করুন! প্রতিদিনের রিওয়ার্ড, এক্সক্লুসিভ প্রমো এবং খেললেই অসংখ্য ফ্রি বোনাস।'
                  : 'Download now to claim your welcome bonus, daily rewards, and exclusive promotions.'}
              </p>
              <p className="text-xs sm:text-sm font-semibold text-white/95">
                {language === 'bn'
                  ? 'আনলিমিটেড জয় — গেম অন, সবই আপনার!'
                  : 'Unlimited thrills — game on, it is all yours!'}
              </p>
            </div>

            <div className="flex shrink-0 items-center justify-center sm:pr-2">
              <img
                src="/src/assets/images/soul_app_icon_1797678607546.jpg"
                alt="SUL777 App"
                referrerPolicy="no-referrer"
                className="w-20 h-20 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-2xl sm:rounded-3xl object-cover shadow-[0_12px_28px_rgba(0,0,0,0.45)] border-2 border-[#FFD952]/80 rotate-[-4deg]"
              />
            </div>
          </div>

          {/* Mobile right-floated mini preview icon + Gold iOS / Android Buttons */}
          <div className="relative z-10 mt-5 grid grid-cols-2 gap-3 max-w-lg">
            <button
              type="button"
              onClick={onOpenAppDownload}
              className="h-11 rounded-full bg-gradient-to-b from-[#FFF59D] via-[#FFD83B] to-[#F5B000] hover:brightness-105 active:scale-[0.98] text-[#113D2B] font-extrabold text-sm sm:text-base shadow-[0_4px_12px_rgba(0,0,0,0.22)] flex items-center justify-center gap-2 transition-all"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-[#113D2B]" aria-hidden="true">
                <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
              </svg>
              <span>iOS</span>
            </button>

            <button
              type="button"
              onClick={onOpenAppDownload}
              className="h-11 rounded-full bg-gradient-to-b from-[#FFF59D] via-[#FFD83B] to-[#F5B000] hover:brightness-105 active:scale-[0.98] text-[#113D2B] font-extrabold text-sm sm:text-base shadow-[0_4px_12px_rgba(0,0,0,0.22)] flex items-center justify-center gap-2 transition-all"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-[#113D2B]" aria-hidden="true">
                <path d="M17.523 15.341a1.003 1.003 0 1 1 0-2.006 1.003 1.003 0 0 1 0 2.006m-11.046 0a1.003 1.003 0 1 1 0-2.006 1.003 1.003 0 0 1 0 2.006m11.405-6.02l1.997-3.46a.416.416 0 0 0-.152-.567.416.416 0 0 0-.568.152l-2.022 3.503C15.59 8.244 13.853 7.85 12 7.85c-1.853 0-3.59.394-5.137 1.099L4.84 5.446a.416.416 0 0 0-.567-.152.416.416 0 0 0-.152.567l1.997 3.46C2.688 11.186.343 14.658 0 18.761h24c-.343-4.103-2.688-7.575-6.118-9.44" />
              </svg>
              <span>{language === 'bn' ? 'অ্যান্ড্রয়েড' : 'Android'}</span>
            </button>
          </div>
        </section>

        {/* Quiet Informational Footer Links matching Emerald Theme */}
        <div className="pt-4 border-t border-[#1D6B4A]/20 flex flex-wrap items-center justify-between gap-3 text-xs text-[#11422D]">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={onOpenAbout}
              className="underline underline-offset-4 hover:text-[#0B2D1F] font-semibold py-1 transition-colors"
            >
              {copy.aboutLink}
            </button>
            <span aria-hidden="true" className="text-[#1D6B4A]/40">·</span>
            <button
              type="button"
              onClick={onOpenShare}
              className="underline underline-offset-4 hover:text-[#0B2D1F] font-semibold py-1 transition-colors"
            >
              {language === 'bn' ? 'কোম্পানি শেয়ার' : 'Company Share'}
            </button>
            <span aria-hidden="true" className="text-[#1D6B4A]/40">·</span>
            <button
              type="button"
              onClick={onOpenAgent}
              className="underline underline-offset-4 hover:text-[#0B2D1F] font-semibold py-1 transition-colors"
            >
              {language === 'bn' ? 'এজেন্ট ড্যাশবোর্ড' : 'Agent Dashboard'}
            </button>
            <span aria-hidden="true" className="text-[#1D6B4A]/40">·</span>
            <span
              className="inline-flex items-center gap-1.5"
              title={nagadEnabled ? 'bKash & Nagad' : 'bKash'}
            >
              <BkashLogoSvg className="w-5 h-5" />
              {nagadEnabled && <NagadLogoSvg className="w-5 h-5" />}
            </span>
          </div>
          <p className="text-[#185139] font-medium">{copy.copyright}</p>
        </div>

        {/* Preserve brief SEO/help info quietly on desktop */}
        <div className="hidden md:grid grid-cols-3 gap-4 pt-1">
          {info.blocks.map((block, index) => (
            <article
              key={index}
              className="rounded-xl bg-[#2F8A62]/15 border border-[#1E6E4B]/20 p-4 space-y-1"
            >
              <h4 className="text-sm font-bold text-[#103D2A]">{block.heading}</h4>
              <p className="text-xs text-[#1D543D] leading-relaxed">{block.body}</p>
            </article>
          ))}
        </div>
      </div>
    </footer>
  );
};
