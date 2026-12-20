import React, { useState } from 'react';
import { Check, CloudDownload, Headset, ShieldCheck, X } from 'lucide-react';
import { Language } from '../types/jaya9';

const APP_ICON_SRC = '/src/assets/images/soul_app_icon_1797678607546.jpg';

interface EntryAppDownloadModalProps {
  language: Language;
  onOpenChat: () => void;
  onClose: () => void;
}

export const EntryAppDownloadModal: React.FC<EntryAppDownloadModalProps> = ({
  language,
  onOpenChat,
  onClose,
}) => {
  const [installStarted, setInstallStarted] = useState(false);

  const handleQuickInstall = () => {
    setInstallStarted(true);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={language === 'bn' ? 'App ডাউনলোড করুন' : 'Download App'}
    >
      <div className="relative w-full max-w-[440px]">
        {/* Circular Floating Close Button matching Screenshot 2 */}
        <button
          type="button"
          onClick={onClose}
          aria-label={language === 'bn' ? 'বন্ধ করুন' : 'Close'}
          className="absolute -top-11 right-3 z-20 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 border-2 border-white/90 text-white flex items-center justify-center shadow-lg active:scale-90 transition-transform"
        >
          <X className="w-4 h-4 stroke-[2.8]" />
        </button>

        {/* Clean White Bottom Sheet Card matching Screenshot 2 */}
        <div className="rounded-t-[24px] sm:rounded-[24px] bg-white px-5 pt-5 pb-6 shadow-[0_-8px_36px_rgba(0,0,0,0.3)] space-y-4">
          {/* Header: Title + Diamond 777 App Icon */}
          <div className="flex items-center justify-center gap-3">
            <h3 className="text-[22px] sm:text-2xl font-extrabold text-[#111827] leading-tight">
              {language === 'bn' ? 'App ডাউনলোড করুন' : 'Download App'}
            </h3>
            <img
              src={APP_ICON_SRC}
              alt="SUL777 App"
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-xl object-cover shadow-md border border-[#EBC95B]/80 shrink-0"
            />
          </div>

          <p className="text-center text-xs sm:text-[13px] text-[#374151] leading-relaxed px-2">
            {language === 'bn'
              ? 'হোম স্ক্রিনে যোগ করুন, রিয়েল-টাইমে ইভেন্ট আপডেট অনুসরণ করুন এবং আরও বোনাস পান।'
              : 'Add to your home screen for real-time event updates and extra bonuses.'}
          </p>

          {/* Elevated Sub-banner Pill */}
          <div className="rounded-xl bg-white border border-slate-100 shadow-[0_3px_14px_rgba(15,23,42,0.08)] py-3 text-center">
            <span className="font-extrabold text-base text-[#111827]">
              {language === 'bn' ? 'App ডাউনলোড করুন' : 'Download App'}
            </span>
          </div>

          {/* App Row + Blue Support Headset Button */}
          <div className="flex items-center gap-2.5">
            <div className="flex-1 rounded-2xl bg-[#F3F4F6] px-3 py-2 flex items-center gap-3">
              <img
                src={APP_ICON_SRC}
                alt="SUL777"
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-xl object-cover shadow-xs shrink-0"
              />
              <div className="min-w-0 leading-tight">
                <p className="font-display font-extrabold text-sm text-[#111827] truncate">
                  SUL777 APP
                </p>
                <p className="text-[11px] text-[#6B7280] font-medium">
                  {language === 'bn' ? 'অফিসিয়াল মোবাইল সংস্করণ' : 'Official Mobile Edition'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenChat();
              }}
              aria-label={language === 'bn' ? 'লাইভ সাপোর্ট' : 'Live Support'}
              className="w-13 h-13 rounded-2xl bg-[#A8D1FC] hover:bg-[#93C5FD] text-white flex items-center justify-center shadow-xs shrink-0 active:scale-95 transition-all"
            >
              <Headset className="w-6 h-6" />
            </button>
          </div>

          {/* Bright Blue Quick Install Button */}
          <button
            type="button"
            onClick={handleQuickInstall}
            className="w-full h-12 rounded-2xl bg-gradient-to-r from-[#2D75F5] to-[#3B82F6] hover:brightness-105 active:scale-[0.98] text-white font-bold text-base shadow-[0_6px_18px_rgba(45,117,245,0.35)] flex items-center justify-center gap-2.5 transition-all"
          >
            {installStarted ? (
              <>
                <Check className="w-5 h-5" />
                <span>
                  {language === 'bn'
                    ? 'হোম স্ক্রিনে যোগ করতে প্রস্তুত!'
                    : 'Ready to Add to Home Screen!'}
                </span>
              </>
            ) : (
              <>
                <CloudDownload className="w-5 h-5" />
                <span>Quick Install</span>
              </>
            )}
          </button>

          {/* 4-Step Android Install Instructions matching Screenshot 2 */}
          <div className="space-y-2 pt-1">
            <h4 className="font-extrabold text-[15px] text-[#111827]">
              {language === 'bn' ? 'Android অ্যাপ ইনস্টল করুন' : 'Install Android App'}
            </h4>
            <ol className="space-y-1 text-xs sm:text-[13px] text-[#4B5563] leading-relaxed list-decimal list-inside">
              <li>Click the button above to download the installation file.</li>
              <li>In Settings &gt; Security, enable &ldquo;Install unknown apps.&rdquo;</li>
              <li>Open the downloaded APK file and follow the on-screen instructions.</li>
              <li>Once installed, find the app on your home screen.</li>
            </ol>
          </div>

          {/* Bottom Verified Notice Pill */}
          <div className="rounded-xl bg-[#F2FBF8] border border-[#D4EFE5] px-3 py-2.5 flex items-center justify-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#38C4AC] shrink-0" />
            <span className="text-[11px] sm:text-xs font-semibold text-[#374151]">
              {language === 'bn'
                ? 'Android দ্বারা যাচাই করা হয়েছে, ডাউনলোড ও ইনস্টল করা নিরাপদ।'
                : 'Verified by Android, safe to download and install.'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
