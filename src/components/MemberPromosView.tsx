import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Language } from '../types/jaya9';

interface PromoCardItem {
  id: string;
  bonusKey: string;
  category: 'newbie' | 'deposit' | 'slots';
  image: string;
  bannerKickerBn: string;
  bannerTitleBn: string;
  bannerTitleEn: string;
  bannerSubBn: string;
  bannerSubEn: string;
  accentGradient: string;
  emoji: string;
  footerTitleBn: string;
  footerTitleEn: string;
  detailsBn: string;
  detailsEn: string;
}

const PROMO_LIST: PromoCardItem[] = [
  {
    id: 'holiday-welcome',
    bonusKey: 'welcome350',
    category: 'newbie',
    image: '/src/assets/images/soul_promo_deposit_1797678609887.jpg',
    bannerKickerBn: 'HOLIDAY SPECIAL',
    bannerTitleBn: 'মেরি ক্রিসমাস ও হ্যাপি নিউ ইয়ার',
    bannerTitleEn: 'MERRY CHRISTMAS & HAPPY NEW YEAR',
    bannerSubBn: 'প্রথম ডিপোজিটে ৳৩,৮৮৮ পর্যন্ত বিশেষ উপহার',
    bannerSubEn: 'First Deposit Bonus up to ৳3,888',
    accentGradient: 'from-[#1B0A2B]/80 via-[#4B0B3E]/45 to-transparent',
    emoji: '🎄',
    footerTitleBn: 'Merry Christmas and Happy New...',
    footerTitleEn: 'Holiday & New Year Special Bonus...',
    detailsBn:
      'উৎসব মৌসুমে SUL777-এ নতুন ও নিয়মিত সদস্যদের জন্য বিশেষ ডিপোজিট বোনাস! সর্বনিম্ন ৳১০০ জমা দিয়ে ৳৩,৮৮৮ পর্যন্ত বোনাস উপভোগ করুন।',
    detailsEn:
      'Enjoy a festive bonus up to ৳3,888 on your deposit at SUL777. Minimum deposit ৳100.',
  },
  {
    id: 'sul777-alliance',
    bonusKey: 'daily12',
    category: 'deposit',
    image: '/src/assets/images/soul_promo_refer_1797678609500.jpg',
    bannerKickerBn: 'অ্যালায়েন্স সহযোগিতা',
    bannerTitleBn: 'SUL777',
    bannerTitleEn: 'SUL777 VIP',
    bannerSubBn: 'ডাউনলোড করে সহজেই পুরস্কার পান!',
    bannerSubEn: 'Download app & unlock instant rewards!',
    accentGradient: 'from-[#1A0826]/90 via-[#3B0D45]/55 to-transparent',
    emoji: '🎁',
    footerTitleBn: 'SUL777.club এ প্রবেশ করে বোনাস নিন...',
    footerTitleEn: 'Open SUL777.club & claim rewards...',
    detailsBn:
      'আপনার বন্ধুদের SUL777 অ্যাপে আমন্ত্রণ জানিয়ে প্রতিদিন ৳১,০০০ পর্যন্ত রেফারেল বোনাস এবং প্রতিটি ডিপোজিটে অতিরিক্ত ০.৭৭% রিবেট পান।',
    detailsEn:
      'Invite friends to SUL777 and unlock daily referral bonuses plus 0.77% lifetime rebate.',
  },
  {
    id: 'best-gaming-platform',
    bonusKey: 'slot9',
    category: 'slots',
    image: '/src/assets/images/soul_hero_banner_1797678609370.jpg',
    bannerKickerBn: 'অফিসিয়াল গেমিং প্ল্যাটফর্ম',
    bannerTitleBn: 'সেরা অনলাইন গেমিং প্ল্যাটফর্ম',
    bannerTitleEn: 'Best Online Gaming Platform',
    bannerSubBn: 'আমরা আপনাকে সন্তোষজনক পরিষেবা দিতে প্রতিশ্রুতিবদ্ধ',
    bannerSubEn: 'Daily slot cashback & instant withdrawals',
    accentGradient: 'from-[#0E183A]/85 via-transparent to-transparent',
    emoji: '🔥',
    footerTitleBn: 'SUL777 স্লট ও লাইভ ক্যাসিনো স্পেশাল...',
    footerTitleEn: 'SUL777 Slots & Live Casino Boost...',
    detailsBn:
      'JILI, PG Soft, Spribe এবং Evolution গেমগুলোতে প্রতিদিন ৯% আনলিমিটেড রিলোড বোনাস ও মাত্র ১x রোলওভারে দ্রুত উত্তোলন সুবিধা।',
    detailsEn:
      'Unlimited 9% reload bonus across JILI, PG Soft, Spribe & Evolution games with instant payouts.',
  },
  {
    id: 'daily-checkin',
    bonusKey: 'daily12',
    category: 'newbie',
    image: '/src/assets/images/soul_promo_checkin_1797678608786.jpg',
    bannerKickerBn: 'DAILY CHECK-IN',
    bannerTitleBn: 'প্রতিদিন চেক-ইন করে পুরস্কার নিন',
    bannerTitleEn: 'Daily Check-in Gift Box',
    bannerSubBn: 'টানা ৭ দিন লগইনে এক্সক্লুসিভ গিফট আনলক করুন',
    bannerSubEn: 'Log in 7 days in a row for mystery gifts',
    accentGradient: 'from-[#081C44]/90 via-[#0E3170]/50 to-transparent',
    emoji: '✨',
    footerTitleBn: 'প্রতিদিন চেক-ইন করুন বিশেষ পুরস্কার...',
    footerTitleEn: 'Check in daily for mystery rewards...',
    detailsBn:
      'প্রতিদিন SUL777 অ্যাকাউন্টে সাইন-ইন করে ফ্রি বোনাস ক্রেডিট ও বিশেষ ভাউচার সংগ্রহ করুন।',
    detailsEn:
      'Sign in daily on SUL777 to collect free bonus credit and exclusive reward vouchers.',
  },
];

interface MemberPromosViewProps {
  language: Language;
  onBack?: () => void;
  onApplyPromo: (bonusKey: string) => void;
}

export const MemberPromosView: React.FC<MemberPromosViewProps> = ({
  language,
  onBack,
  onApplyPromo,
}) => {
  const [activeCat, setActiveCat] = useState<'all' | 'newbie' | 'deposit' | 'slots'>('all');
  const [detailItem, setDetailItem] = useState<PromoCardItem | null>(null);
  const tabsScrollRef = useRef<HTMLDivElement>(null);

  const tabs: Array<{ id: typeof activeCat; bn: string; en: string }> = [
    { id: 'all', bn: 'সব', en: 'All' },
    { id: 'newbie', bn: 'নিউবি', en: 'Newbie' },
    { id: 'deposit', bn: 'ডিপোজিট', en: 'Deposit' },
    { id: 'slots', bn: 'স্লটস', en: 'Slots' },
  ];

  const visiblePromos = PROMO_LIST.filter((p) =>
    activeCat === 'all' ? true : p.category === activeCat
  );

  const scrollTabs = (dir: -1 | 1) => {
    tabsScrollRef.current?.scrollBy({ left: dir * 120, behavior: 'smooth' });
  };

  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-[#9AD0B1] bg-gradient-to-b from-[#A8D9BD] via-[#9AD0B1] to-[#8BC5A4] pb-24 text-[#113D2B] animate-sul-view-enter">
      {/* Emerald Top Header Bar matching Screenshot */}
      <header className="sticky top-0 z-30 h-13 bg-gradient-to-r from-[#2D8E66] to-[#369870] text-white px-3 flex items-center justify-between shadow-sm">
        <button
          type="button"
          onClick={onBack}
          aria-label={language === 'bn' ? 'পিছনে যান' : 'Back'}
          className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/15 active:scale-95 transition-all"
        >
          <ChevronLeft className="w-7 h-7 stroke-[2.5]" />
        </button>
        <h1 className="font-bold text-xl tracking-wide">
          {language === 'bn' ? 'প্রমোশন' : 'Promotions'}
        </h1>
        <div className="w-9 h-9" aria-hidden="true" />
      </header>

      <div className="max-w-lg mx-auto px-2.5 sm:px-3 pt-3 space-y-3.5">
        {/* Category Pills Row with Left/Right Circular Arrows matching Screenshot */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollTabs(-1)}
            aria-label="Scroll categories left"
            className="w-6 h-6 rounded-full bg-[#687971]/70 text-white flex items-center justify-center shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div
            ref={tabsScrollRef}
            className="flex-1 grid grid-cols-4 gap-2 overflow-x-auto no-scrollbar"
          >
            {tabs.map((tab) => {
              const active = activeCat === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCat(tab.id)}
                  className={`h-9 rounded-lg font-extrabold text-xs sm:text-sm transition-all whitespace-nowrap px-2 ${
                    active
                      ? 'bg-[#095C33] text-[#FFE859] border-2 border-[#FFE14D] shadow-sm'
                      : 'bg-[#0D6B3D] text-white border border-transparent hover:brightness-110'
                  }`}
                >
                  {language === 'bn' ? tab.bn : tab.en}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollTabs(1)}
            aria-label="Scroll categories right"
            className="w-6 h-6 rounded-full bg-[#FFE14D] text-[#113D2B] flex items-center justify-center shrink-0 shadow-xs"
          >
            <ChevronRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Full-Bleed Promo Banner Cards with Emerald Bottom Bar & Gold Pill CTA */}
        <div className="space-y-4">
          {visiblePromos.map((promo, idx) => (
            <article
              key={promo.id}
              onClick={() => setDetailItem(promo)}
              className="rounded-2xl overflow-hidden bg-[#198252] shadow-[0_6px_18px_rgba(9,56,34,0.28)] cursor-pointer active:scale-[0.99] transition-transform duration-100"
            >
              {/* Vibrant Top Artwork Banner */}
              <div className="relative aspect-[16/8.4] overflow-hidden bg-[#123D29]">
                <img
                  src={promo.image}
                  alt={language === 'bn' ? promo.bannerTitleBn : promo.bannerTitleEn}
                  loading={idx < 2 ? 'eager' : 'lazy'}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 bg-gradient-to-r ${promo.accentGradient}`}
                />
                <div className="absolute inset-0 p-4 flex flex-col justify-center items-start max-w-[68%]">
                  <span className="text-[10px] sm:text-xs font-black tracking-wider text-[#FFE875] uppercase drop-shadow">
                    {promo.bannerKickerBn}
                  </span>
                  <h3 className="mt-0.5 font-display font-black text-xl sm:text-2xl text-white leading-[1.12] drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">
                    {language === 'bn' ? promo.bannerTitleBn : promo.bannerTitleEn}
                  </h3>
                  <span className="mt-2 inline-block px-3 py-1 rounded-full bg-black/70 border border-[#FFE14D]/85 text-[#FFF4B0] text-[10px] sm:text-[11px] font-bold shadow-xs">
                    {language === 'bn' ? promo.bannerSubBn : promo.bannerSubEn}
                  </span>
                </div>
              </div>

              {/* Signature Emerald Footer Strip with Yellow Title + Gold Pill Button ("সব দেখুন") */}
              <div className="px-3.5 py-2.5 bg-gradient-to-r from-[#1A8453] via-[#1C8B58] to-[#17784B] flex items-center justify-between gap-2.5">
                <p className="flex-1 min-w-0 flex items-center gap-1.5 text-sm font-extrabold text-[#FFE600] truncate">
                  <span aria-hidden="true">{promo.emoji}</span>
                  <span className="truncate">
                    {language === 'bn' ? promo.footerTitleBn : promo.footerTitleEn}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDetailItem(promo);
                  }}
                  className="px-4 py-1.5 rounded-full bg-gradient-to-b from-[#FFF066] to-[#EFC518] hover:brightness-105 text-[#113D2B] font-extrabold text-xs sm:text-[13px] shadow-xs shrink-0 transition-all"
                >
                  {language === 'bn' ? 'সব দেখুন' : 'View All'}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Promo Details Modal */}
      {detailItem && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center p-4 bg-black/65 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white overflow-hidden shadow-2xl">
            <div className="bg-gradient-to-r from-[#0E6A3A] to-[#1D7F49] text-white px-4 py-3 flex items-center justify-between">
              <h4 className="font-bold text-sm truncate pr-2">
                {language === 'bn' ? detailItem.bannerTitleBn : detailItem.bannerTitleEn}
              </h4>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                aria-label="Close"
                className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <img
                src={detailItem.image}
                alt={detailItem.bannerTitleEn}
                referrerPolicy="no-referrer"
                className="w-full aspect-[16/8.5] object-cover rounded-xl"
              />
              <p>{language === 'bn' ? detailItem.detailsBn : detailItem.detailsEn}</p>
              <button
                type="button"
                onClick={() => {
                  const key = detailItem.bonusKey;
                  setDetailItem(null);
                  onApplyPromo(key);
                }}
                className="w-full py-2.5 rounded-full bg-gradient-to-b from-[#FFF066] to-[#EFC518] text-[#113D2B] font-extrabold text-sm shadow"
              >
                {language === 'bn' ? 'আবেদন করুন ও জমা দিন' : 'Apply & Deposit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
