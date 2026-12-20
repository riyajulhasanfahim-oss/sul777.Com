import React from 'react';
import { ArrowDown, Check, Copy, Send, X } from 'lucide-react';
import { Language } from '../types/jaya9';

interface EntryAnnouncementModalProps {
  language: Language;
  onClose: () => void;
}

interface GuideStep {
  num: number;
  titleBn: string;
  titleEn: string;
  pillText: string;
  renderPhone: (brand: 'bkash' | 'nagad') => React.ReactNode;
}

const MiniPhoneMockup: React.FC<{
  brand: 'bkash' | 'nagad';
  variant: 1 | 2 | 3 | 4 | 5 | 6;
  pillText: string;
}> = ({ brand, variant, pillText }) => {
  const isBkash = brand === 'bkash';
  const primary = isBkash ? '#E2136E' : '#F45D14';
  const softBg = isBkash ? '#FFF1F6' : '#FFF5EE';
  const borderCol = isBkash ? '#F8C6DA' : '#FBD0B6';

  return (
    <div
      className="relative w-full rounded-lg border bg-white overflow-hidden shadow-xs flex flex-col justify-between p-1.5 min-h-[112px] sm:min-h-[126px]"
      style={{ borderColor: borderCol }}
    >
      {/* Top tiny status/app bar */}
      <div
        className="w-full h-3.5 rounded-sm flex items-center justify-between px-1"
        style={{ backgroundColor: variant === 1 ? '#FFFFFF' : primary }}
      >
        <span
          className="text-[6px] font-bold tracking-tight"
          style={{ color: variant === 1 ? primary : '#FFFFFF' }}
        >
          {isBkash ? 'bKash' : 'Nagad'}
        </span>
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{ backgroundColor: variant === 1 ? primary : '#FFFFFF' }}
        />
      </div>

      {/* Screen body */}
      <div
        className="flex-1 my-1 rounded flex flex-col items-center justify-center gap-1 p-1"
        style={{ backgroundColor: softBg }}
      >
        {variant === 1 && (
          <>
            <div className="w-full bg-white rounded px-1 py-0.5 border border-slate-200 flex items-center justify-between">
              <span className="text-[6px] font-mono text-slate-700 truncate">018XX-XXXXXX</span>
              <Copy className="w-2.5 h-2.5 shrink-0" style={{ color: primary }} />
            </div>
            <div className="flex items-center gap-0.5 text-[6px] font-bold" style={{ color: primary }}>
              <ArrowDown className="w-2.5 h-2.5" />
              <span>Copy No.</span>
            </div>
          </>
        )}

        {variant === 2 && (
          <div className="grid grid-cols-3 gap-0.5 w-full">
            {[0, 1, 2, 3, 4, 5].map((cell) => (
              <div
                key={cell}
                className={`h-4 rounded flex items-center justify-center border ${
                  cell === 0 ? 'bg-white shadow-xs scale-105' : 'bg-white/70 border-slate-200'
                }`}
                style={cell === 0 ? { borderColor: primary } : undefined}
              >
                {cell === 0 ? (
                  <Send className="w-2.5 h-2.5" style={{ color: primary }} />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-slate-200" />
                )}
              </div>
            ))}
          </div>
        )}

        {variant === 3 && (
          <>
            <div className="w-full h-3.5 rounded bg-white border border-slate-300 px-1 flex items-center">
              <span className="text-[6px] font-mono font-bold text-slate-700">018XX-XX...</span>
            </div>
            <div className="w-full space-y-0.5">
              <div className="h-1.5 w-3/4 rounded-full bg-slate-200" />
              <div className="h-1.5 w-1/2 rounded-full bg-slate-200" />
            </div>
          </>
        )}

        {variant === 4 && (
          <>
            <div className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center">
              <Check className="w-2.5 h-2.5 stroke-[3]" />
            </div>
            <div className="w-full bg-white rounded px-1 py-0.5 border border-slate-200 flex items-center justify-between">
              <span className="text-[6px] font-mono font-bold text-slate-700">TrxID: C8K..</span>
              <Copy className="w-2.5 h-2.5 shrink-0" style={{ color: primary }} />
            </div>
          </>
        )}

        {variant === 5 && (
          <>
            <span className="text-[6px] font-bold text-slate-600">Transaction ID</span>
            <div
              className="w-full h-4 rounded bg-white border-2 px-1 flex items-center justify-center"
              style={{ borderColor: '#DC2626' }}
            >
              <span className="text-[6px] font-mono font-bold text-rose-600">Paste Here</span>
            </div>
          </>
        )}

        {variant === 6 && (
          <>
            <div className="w-full h-2.5 rounded bg-white/80" />
            <div
              className="w-full h-4 rounded text-white text-[6.5px] font-extrabold flex items-center justify-center shadow-xs"
              style={{ backgroundColor: '#DC2626' }}
            >
              CONFIRM
            </div>
          </>
        )}
      </div>

      {/* Bottom dark action label pill matching screenshots */}
      <div className="w-full rounded bg-[#15181C] text-white px-1 py-1 text-center leading-[1.15]">
        <span className="text-[6.5px] sm:text-[7.5px] font-bold tracking-tight block">
          {pillText}
        </span>
      </div>
    </div>
  );
};

const BKASH_STEPS: GuideStep[] = [
  {
    num: 1,
    titleBn: 'এইখানে থাকা নম্বরটি কপি করুন',
    titleEn: 'Copy the number shown here',
    pillText: 'Copy the personal Number',
    renderPhone: (brand) => (
      <MiniPhoneMockup brand={brand} variant={1} pillText="Copy the personal Number" />
    ),
  },
  {
    num: 2,
    titleBn: 'বিকাশ অ্যাপস থেকে সেন্ড মানি অপশনে ক্লিক করুন',
    titleEn: 'Tap Send Money in bKash app',
    pillText: 'Click Send Money',
    renderPhone: (brand) => (
      <MiniPhoneMockup brand={brand} variant={2} pillText="Click Send Money" />
    ),
  },
  {
    num: 3,
    titleBn: 'নির্ধারিত নম্বরটি পেস্ট করুন',
    titleEn: 'Paste the copied number',
    pillText: 'Paste Number',
    renderPhone: (brand) => (
      <MiniPhoneMockup brand={brand} variant={3} pillText="Paste Number" />
    ),
  },
  {
    num: 4,
    titleBn: 'পেমেন্ট করার পর ট্রানজেকশন আইডি টি কপি করুন',
    titleEn: 'Copy the Transaction ID after paying',
    pillText: 'Copy Transaction ID',
    renderPhone: (brand) => (
      <MiniPhoneMockup brand={brand} variant={4} pillText="Copy Transaction ID" />
    ),
  },
  {
    num: 5,
    titleBn: 'ট্রানজেকশন আইডি টা এই এখানে পেস্ট করুন',
    titleEn: 'Paste the Transaction ID here',
    pillText: 'Paste the transaction number here',
    renderPhone: (brand) => (
      <MiniPhoneMockup brand={brand} variant={5} pillText="Paste the transaction number here" />
    ),
  },
  {
    num: 6,
    titleBn: 'কনফার্ম করে দিন',
    titleEn: 'Tap Confirm to finish',
    pillText: 'Confirm',
    renderPhone: (brand) => <MiniPhoneMockup brand={brand} variant={6} pillText="Confirm" />,
  },
];

const NAGAD_STEPS: GuideStep[] = [
  {
    num: 1,
    titleBn: 'এইখানে থাকা নম্বরটি কপি করুন',
    titleEn: 'Copy the number shown here',
    pillText: 'Copy Personal Number',
    renderPhone: (brand) => (
      <MiniPhoneMockup brand={brand} variant={1} pillText="Copy Personal Number" />
    ),
  },
  {
    num: 2,
    titleBn: 'নগদ অ্যাপস থেকে সেন্ড মানি অপশনে ক্লিক করুন',
    titleEn: 'Tap Send Money in Nagad app',
    pillText: 'Click Send Money',
    renderPhone: (brand) => (
      <MiniPhoneMockup brand={brand} variant={2} pillText="Click Send Money" />
    ),
  },
  {
    num: 3,
    titleBn: 'নির্ধারিত নম্বরটি পেস্ট করুন',
    titleEn: 'Paste the copied number',
    pillText: 'Paste the numbers here',
    renderPhone: (brand) => (
      <MiniPhoneMockup brand={brand} variant={3} pillText="Paste the numbers here" />
    ),
  },
  {
    num: 4,
    titleBn: 'পেমেন্ট করার পর ট্রানজেকশন আইডি টি কপি করুন',
    titleEn: 'Long press & copy Transaction ID',
    pillText: 'Long press and copy Transaction ID',
    renderPhone: (brand) => (
      <MiniPhoneMockup brand={brand} variant={4} pillText="Long press and copy Transaction ID" />
    ),
  },
  {
    num: 5,
    titleBn: 'ট্রানজেকশন আইডি টা এই এখানে পেস্ট করুন',
    titleEn: 'Paste the Transaction ID here',
    pillText: 'Paste Transaction ID',
    renderPhone: (brand) => (
      <MiniPhoneMockup brand={brand} variant={5} pillText="Paste Transaction ID" />
    ),
  },
  {
    num: 6,
    titleBn: 'কনফার্ম করে দিন',
    titleEn: 'Tap Confirm to finish',
    pillText: 'Click Confirm',
    renderPhone: (brand) => <MiniPhoneMockup brand={brand} variant={6} pillText="Click Confirm" />,
  },
];

const PaymentGuideCard: React.FC<{
  brand: 'bkash' | 'nagad';
  steps: GuideStep[];
  language: Language;
}> = ({ brand, steps, language }) => {
  const isBkash = brand === 'bkash';
  const headingColor = isBkash ? '#EA580C' : '#0B7A4B';
  const badgeColor = isBkash ? '#3B82F6' : '#0D7A4C';

  return (
    <div className="rounded-xl bg-white p-2 sm:p-3 shadow-md border border-white/70 space-y-2">
      <h4
        className="text-center font-extrabold text-[13px] sm:text-sm leading-tight"
        style={{ color: headingColor }}
      >
        {language === 'bn'
          ? 'কিভাবে গেম আইডি থেকে পেমেন্ট করতে হয়?'
          : `How to Deposit via ${isBkash ? 'bKash' : 'Nagad'}?`}
      </h4>

      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
        {steps.map((step) => (
          <div key={step.num} className="flex flex-col gap-1 min-w-0">
            <div className="relative rounded-md border border-slate-300 bg-[#F1F5F9] pl-3 pr-1 py-1 min-h-[42px] flex items-center justify-center">
              <span
                className="absolute -left-1 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-sm text-white text-[8px] font-black flex items-center justify-center shadow-xs"
                style={{ backgroundColor: badgeColor }}
              >
                {step.num}
              </span>
              <p className="text-[8.5px] sm:text-[9.5px] font-bold text-[#15241D] leading-[1.25] text-center break-words">
                {language === 'bn' ? step.titleBn : step.titleEn}
              </p>
            </div>
            {step.renderPhone(brand)}
          </div>
        ))}
      </div>
    </div>
  );
};

export const EntryAnnouncementModal: React.FC<EntryAnnouncementModalProps> = ({
  language,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-5 bg-black/70 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={language === 'bn' ? 'ঘোষণা' : 'Announcement'}
    >
      <div className="relative w-full max-w-[390px] sm:max-w-[440px] pt-12">
        {/* Top-Right Circular White Close Button matching Screenshot 1 */}
        <button
          type="button"
          onClick={onClose}
          aria-label={language === 'bn' ? 'ঘোষণা বন্ধ করুন' : 'Close announcement'}
          className="absolute top-3 right-1 z-30 w-8 h-8 rounded-full bg-white hover:bg-emerald-50 text-[#113D2B] shadow-lg border border-emerald-900/20 flex items-center justify-center active:scale-90 transition-transform"
        >
          <X className="w-4.5 h-4.5 stroke-[2.8]" />
        </button>

        {/* Ornate Emerald & Gold Royal Crest Header matching Screenshots 1 & 4 */}
        <div className="relative z-20 -mb-7 mx-auto w-[96%] select-none pointer-events-none">
          <svg
            viewBox="0 0 400 108"
            className="w-full h-auto drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="sulGoldTrim" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFF6B8" />
                <stop offset="50%" stopColor="#F0B93A" />
                <stop offset="100%" stopColor="#A66D0D" />
              </linearGradient>
              <linearGradient id="sulCrestBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0E8759" />
                <stop offset="55%" stopColor="#075B3A" />
                <stop offset="100%" stopColor="#043A24" />
              </linearGradient>
            </defs>

            {/* Decorative side wings */}
            <path
              d="M16 58 Q35 28 84 32 L110 74 Q42 82 16 58 Z"
              fill="url(#sulCrestBg)"
              stroke="url(#sulGoldTrim)"
              strokeWidth="4"
            />
            <path
              d="M384 58 Q365 28 316 32 L290 74 Q358 82 384 58 Z"
              fill="url(#sulCrestBg)"
              stroke="url(#sulGoldTrim)"
              strokeWidth="4"
            />

            {/* Red Bangladesh flag accent ribbons */}
            <path d="M98 30 Q140 16 170 40 L154 50 Q128 32 98 30 Z" fill="#DA291C" />
            <path d="M302 30 Q260 16 230 40 L246 50 Q272 32 302 30 Z" fill="#DA291C" />

            {/* Top lotus crown */}
            <path
              d="M200 6 L216 28 L244 20 L228 46 L172 46 L156 20 L184 28 Z"
              fill="url(#sulGoldTrim)"
              stroke="#7A4C00"
              strokeWidth="2"
            />
            {/* Lotus centerpiece circle */}
            <circle cx="200" cy="30" r="15" fill="#006A4E" stroke="url(#sulGoldTrim)" strokeWidth="3.5" />
            <circle cx="199" cy="30" r="8" fill="#F42A41" />

            {/* Main banner plaque */}
            <path
              d="M52 50 L348 50 L330 92 L70 92 Z"
              fill="url(#sulCrestBg)"
              stroke="url(#sulGoldTrim)"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            {/* Top & bottom gold gems */}
            <polygon points="200,90 208,98 200,106 192,98" fill="url(#sulGoldTrim)" />
            <circle cx="74" cy="71" r="7" fill="#0A6E47" stroke="url(#sulGoldTrim)" strokeWidth="2.5" />
            <circle cx="326" cy="71" r="7" fill="#0A6E47" stroke="url(#sulGoldTrim)" strokeWidth="2.5" />

            {/* Gold Title Text */}
            <text
              x="200"
              y="79"
              textAnchor="middle"
              fill="#FFE98A"
              fontSize="28"
              fontWeight="800"
              fontFamily='"Hind Siliguri", "Outfit", sans-serif'
            >
              {language === 'bn' ? 'ঘোষণা' : 'Notice'}
            </text>
          </svg>
        </div>

        {/* Main Scrollable Emerald Modal Container */}
        <div className="relative z-10 rounded-2xl bg-gradient-to-b from-[#0E6A47] to-[#0A5135] border-2 border-[#E6C967]/80 shadow-[0_18px_48px_rgba(0,0,0,0.55)] pt-9 pb-3 px-2.5 sm:px-3">
          <div
            data-entry-announcement-scroll
            className="max-h-[65vh] overflow-y-auto space-y-2.5 pr-0.5 pb-1"
          >
            <PaymentGuideCard brand="bkash" steps={BKASH_STEPS} language={language} />
            <PaymentGuideCard brand="nagad" steps={NAGAD_STEPS} language={language} />
          </div>
        </div>
      </div>
    </div>
  );
};
