import React, { useState } from 'react';
import { Clock, X } from 'lucide-react';
import { Language } from '../types/jaya9';

interface PromoCardItem {
  id: string;
  bonusKey: string;
  category: 'cricket' | 'sports' | 'casino' | 'slot';
  image: string;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  subtitleEn: string;
  badgeTopBn: string;
  badgeTopEn: string;
  rateHighlight: string;
  rolloverBn: string;
  rolloverEn: string;
  countdown: string;
  detailsBn: string;
  detailsEn: string;
}

const PROMO_LIST: PromoCardItem[] = [
  {
    id: 'welcome-350',
    bonusKey: 'welcome350',
    category: 'slot',
    image: '/src/assets/images/hero_bonus_banner_1796707298290.jpg',
    titleBn: 'সুপার লিমিটেড অফার ৩৫০% স্বাগতম বোনাস',
    titleEn: 'Super Limited Offer 350% Welcome Bonus',
    subtitleBn: 'এখনই নিন ৩৫০% বোনাস, সীমিত অফার',
    subtitleEn: 'Claim 350% welcome bonus now, limited offer',
    badgeTopBn: 'সুপার লিমিটেড অফার ৩৫০% স্বাগতম বোনাস',
    badgeTopEn: '350% WELCOME BONUS',
    rateHighlight: '350%',
    rolloverBn: 'এই সীমিত সুযোগ মিস করবেন না!!!',
    rolloverEn: 'Minimum Deposit ৳100',
    countdown: '388 D 10 H',
    detailsBn:
      'নতুন নিবন্ধিত সদস্যদের প্রথম ডিপোজিটে ৩৫০% পর্যন্ত বোনাস! নগদ বা বিকাশে সর্বনিম্ন ১০০ টাকা জমা দিয়ে স্লট ও লাইভ গেমে ব্যবহার করুন।',
    detailsEn:
      'Up to 350% bonus on your first deposit after registration! Minimum deposit ৳100 via Nagad or bKash.',
  },
  {
    id: 'slot-12',
    bonusKey: 'daily12',
    category: 'slot',
    image: '/src/assets/images/game_super_ace_1796707299976.jpg',
    titleBn: 'স্পেশাল ৯% স্লট আনলিমিটেড ডিপোজিট',
    titleEn: 'Special 9% Slot Unlimited Deposit',
    subtitleBn: 'প্রতি জমা, বোনাস নিন তৎক্ষণাৎ উত্তোলন করুন (৩% + ৯% = ১২%)',
    subtitleEn: 'Every deposit earns 3% + 9% = 12% bonus with 1x rollover',
    badgeTopBn: 'প্রতি জমা, বোনাস নিন তৎক্ষণাৎ উত্তোলন করুন',
    badgeTopEn: '1x ROLLOVER • 12% BONUS',
    rateHighlight: '৩%+৯%=১২%',
    rolloverBn: '১x রোলওভার',
    rolloverEn: '1x Rollover',
    countdown: '214 D 06 H',
    detailsBn:
      'প্রতিটি ডিপোজিটে ৩% তাৎক্ষণিক ওয়ালেট বোনাস + ৯% স্লট রিলোড বোনাস। মাত্র ১x রোলওভার শর্তে দ্রুত উত্তোলনযোগ্য।',
    detailsEn:
      '3% instant + 9% reload bonus on every deposit with only 1x rollover requirement.',
  },
  {
    id: 'cricket-cashback',
    bonusKey: 'daily12',
    category: 'cricket',
    image: '/src/assets/images/hero_cricket_banner_1796707298922.jpg',
    titleBn: 'বিপিএল ও আন্তর্জাতিক ক্রিকেট ৫% ক্যাশব্যাক',
    titleEn: 'BPL & International Cricket 5% Cashback',
    subtitleBn: 'BETSWIZ এবং 9Wickets ক্রিকেট এক্সচেঞ্জে সাপ্তাহিক ক্যাশব্যাক',
    subtitleEn: 'Weekly cashback across BETSWIZ & 9Wickets exchanges',
    badgeTopBn: 'লাইভ ক্রিকেট এক্সচেঞ্জ অফার',
    badgeTopEn: 'CRICKET EXCHANGE',
    rateHighlight: '5%',
    rolloverBn: 'শূন্য কমিশন',
    rolloverEn: 'Zero Commission',
    countdown: '92 D 14 H',
    detailsBn:
      'প্রতি সোমবার সাপ্তাহিক নেট লসের ওপর ৫% পর্যন্ত অটোমেটিক ক্যাশব্যাক সরাসরি প্রধান ওয়ালেটে যুক্ত হবে।',
    detailsEn:
      'Up to 5% automatic weekly cashback credited straight to your Main Wallet every Monday.',
  },
  {
    id: 'live-casino-vip',
    bonusKey: 'slot9',
    category: 'casino',
    image: '/src/assets/images/game_baccarat_vip_1796707757204.jpg',
    titleBn: 'লাইভ ক্যাসিনো ও ক্রেজি টাইম রিলোড বোনাস',
    titleEn: 'Live Casino & Crazy Time Reload Bonus',
    subtitleBn: 'AE Sexy ও Evolution লাইভ টেবিলে অতিরিক্ত বোনাস ক্রেডিট',
    subtitleEn: 'Extra reload credits for AE Sexy & Evolution live tables',
    badgeTopBn: 'লাইভ ক্যাসিনো ভিআইপি',
    badgeTopEn: 'LIVE CASINO VIP',
    rateHighlight: '9%',
    rolloverBn: '২৪/৭ অ্যাক্টিভ',
    rolloverEn: 'Active 24/7',
    countdown: '145 D 18 H',
    detailsBn:
      'সকল লাইভ ব্যাকারাট, ক্রেজি টাইম এবং মেগা হুইল খেলোয়াড়দের জন্য ৯% আনলিমিটেড ডিপোজিট বোনাস।',
    detailsEn:
      'Unlimited 9% deposit boost for Live Baccarat, Crazy Time, and Mega Wheel players.',
  },
];

interface MemberPromosViewProps {
  language: Language;
  onApplyPromo: (bonusKey: string) => void;
}

export const MemberPromosView: React.FC<MemberPromosViewProps> = ({
  language,
  onApplyPromo,
}) => {
  const [activeCat, setActiveCat] = useState<'all' | 'cricket' | 'sports' | 'casino' | 'slot'>(
    'all'
  );
  const [detailItem, setDetailItem] = useState<PromoCardItem | null>(null);

  const tabs: Array<{ id: typeof activeCat; bn: string; en: string }> = [
    { id: 'all', bn: 'সব', en: 'All' },
    { id: 'cricket', bn: 'ক্রিকেট', en: 'Cricket' },
    { id: 'sports', bn: 'খেলাধুলা', en: 'Sports' },
    { id: 'casino', bn: 'লাইভ ক্যাসিনো', en: 'Live Casino' },
    { id: 'slot', bn: 'স্লট', en: 'Slots' },
  ];

  const visiblePromos = PROMO_LIST.filter((p) =>
    activeCat === 'all' ? true : p.category === activeCat || (activeCat === 'sports' && p.category === 'cricket')
  );

  return (
    <div className="bg-[#ECEEF2] min-h-[calc(100vh-140px)] pb-20">
      {/* Top Category Strip matching Screenshot 5 */}
      <div className="bg-white border-b border-slate-200 px-3 py-2.5 overflow-x-auto no-scrollbar">
        <div className="max-w-xl mx-auto flex items-center gap-2">
          {tabs.map((tab) => {
            const active = activeCat === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCat(tab.id)}
                className={`px-4 py-1.5 rounded text-xs sm:text-sm font-bold whitespace-nowrap transition-colors shrink-0 ${
                  active
                    ? 'bg-[#182885] text-white shadow-xs'
                    : 'bg-[#D8DCE3] text-[#1E2235] hover:bg-slate-300'
                }`}
              >
                {language === 'bn' ? tab.bn : tab.en}
              </button>
            );
          })}
        </div>
      </div>

      {/* Promo Cards Stack */}
      <div className="max-w-xl mx-auto px-3 pt-3.5 space-y-4">
        {visiblePromos.map((promo) => (
          <article
            key={promo.id}
            className="rounded-lg bg-white overflow-hidden shadow-sm border border-slate-200"
          >
            {/* Rich Dark-Gold Branded Banner Art */}
            <div className="relative h-40 sm:h-48 overflow-hidden bg-gradient-to-r from-[#280D02] via-[#541C04] to-[#9A3412]">
              <img
                src={promo.image}
                alt={language === 'bn' ? promo.titleBn : promo.titleEn}
                className="w-full h-full object-cover opacity-55 mix-blend-luminosity"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-[#431407]/70 to-transparent" />
              <div className="absolute inset-0 p-3.5 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1 max-w-[70%]">
                    <div className="inline-block font-display font-black italic text-base tracking-tight bg-gradient-to-r from-[#FDE047] via-[#F97316] to-[#EF4444] bg-clip-text text-transparent drop-shadow">
                      Joya9
                    </div>
                    <h4 className="text-white font-extrabold text-sm sm:text-base leading-snug drop-shadow">
                      {language === 'bn' ? promo.badgeTopBn : promo.badgeTopEn}
                    </h4>
                    <p className="text-amber-300 text-[11px] font-bold">
                      {language === 'bn' ? promo.rolloverBn : promo.rolloverEn}
                    </p>
                  </div>
                  <div className="px-2.5 py-1.5 rounded-lg bg-gradient-to-br from-[#FACC15] to-[#EA580C] text-[#1A0902] font-display font-black text-base sm:text-lg shadow-lg shrink-0">
                    {promo.rateHighlight}
                  </div>
                </div>
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-gradient-to-r from-[#FACC15] to-[#D97706] text-[#1C0A02] font-bold text-[11px] shadow">
                    {language === 'bn' ? 'এখনই জমা করুন!' : 'Deposit Now!'}
                  </span>
                </div>
              </div>
            </div>

            {/* Card Copy + Yellow Action Buttons + Countdown matching Screenshot 5 */}
            <div className="p-3.5 space-y-2.5 border-l-4 border-[#ED6E0A]">
              <h3 className="font-bold text-sm sm:text-base text-[#1E2235]">
                {language === 'bn' ? promo.titleBn : promo.titleEn}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                {language === 'bn' ? promo.subtitleBn : promo.subtitleEn}
              </p>

              <div className="pt-1 flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onApplyPromo(promo.bonusKey)}
                    className="px-5 py-2 rounded bg-[#F5B81D] hover:bg-[#e5a810] text-white font-bold text-xs sm:text-sm shadow-xs transition-colors"
                  >
                    {language === 'bn' ? 'আবেদন' : 'Apply'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailItem(promo)}
                    className="px-5 py-2 rounded bg-[#F5B81D] hover:bg-[#e5a810] text-white font-bold text-xs sm:text-sm shadow-xs transition-colors"
                  >
                    {language === 'bn' ? 'বিস্তারিত' : 'Details'}
                  </button>
                </div>

                <div className="flex items-center gap-1.5 text-[11px] text-slate-600 leading-tight">
                  <Clock className="w-3.5 h-3.5 text-[#182885] shrink-0" />
                  <div>
                    <div className="font-bold text-[#1E2235] tabular-nums">
                      {promo.countdown} <span className="font-normal">এ</span>
                    </div>
                    <div>{language === 'bn' ? 'শেষ হবে' : 'Ends in'}</div>
                  </div>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Details Modal */}
      {detailItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65">
          <div className="w-full max-w-sm rounded-xl bg-white overflow-hidden shadow-2xl">
            <div className="bg-[#182885] text-white px-4 py-3 flex items-center justify-between">
              <h4 className="font-bold text-sm">
                {language === 'bn' ? detailItem.titleBn : detailItem.titleEn}
              </h4>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <p>{language === 'bn' ? detailItem.detailsBn : detailItem.detailsEn}</p>
              <button
                type="button"
                onClick={() => {
                  const key = detailItem.bonusKey;
                  setDetailItem(null);
                  onApplyPromo(key);
                }}
                className="w-full py-2.5 rounded-lg bg-[#ED6E0A] text-white font-bold text-sm"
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
