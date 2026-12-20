import React from 'react';
import { X } from 'lucide-react';
import { Language } from '../types/jaya9';

export type MemberNoticeType = 'important' | 'schedule' | null;

interface MemberNoticesModalProps {
  noticeType: MemberNoticeType;
  language: Language;
  onOpenChat: () => void;
  onClose: () => void;
}

export const MemberNoticesModal: React.FC<MemberNoticesModalProps> = ({
  noticeType,
  language,
  onOpenChat,
  onClose,
}) => {
  if (!noticeType) return null;

  if (noticeType === 'important') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-[1px]">
        <div
          role="dialog"
          aria-modal="true"
          aria-label={language === 'bn' ? 'গুরুত্বপূর্ণ নোটিশ' : 'Important Notice'}
          className="w-full max-w-[380px] rounded-xl overflow-hidden bg-white shadow-2xl border border-slate-200 flex flex-col max-h-[86vh]"
        >
          {/* Deep Royal Blue Header matching Screenshot */}
          <div className="bg-[#152882] px-4 py-3 flex items-center justify-between text-white shrink-0">
            <h3 className="font-bold text-base tracking-wide">
              {language === 'bn' ? 'গুরুত্বপূর্ণ নোটিশ' : 'Important Notice'}
            </h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-white hover:bg-white/15 transition-colors"
            >
              <X className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>

          <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-[#1E2235] text-[13px] leading-relaxed">
            {language === 'bn' ? (
              <>
                <div>
                  <h4 className="font-bold text-[13.5px] mb-1">
                    ১. যদি আপনার ডিপোজিট ১০ মিনিটের মধ্যে আপনার অ্যাকাউন্টে ক্রেডিট
                  </h4>
                  <p className="text-slate-700">
                    না হয়, তাহলে দয়া করে অবিলম্বে আমাদের ২৪/৭ লাইভ কাস্টমার সাপোর্টের সাথে
                    যোগাযোগ করুন এবং যাচাইয়ের জন্য আপনার প্রমাণ হিসেবে ট্রানজ্যাকশন{' '}
                    <strong className="text-[#111827]">(POT)</strong> প্রদান করুন।
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-[13.5px] mb-1">
                    ২. শুধুমাত্র অফিসিয়াল জমা চ্যানেল ব্যবহার করুন
                  </h4>
                  <p className="text-slate-700">
                    সব ধরনের জমা অবশ্যই আমাদের অফিসিয়াল ওয়েবসাইট বা অ্যাপে তালিকাভুক্ত অফিসিয়াল
                    চ্যানেলের মাধ্যমে করতে হবে। ব্যক্তিগত অ্যাকাউন্ট বা এজেন্টদের কাছে অর্থ
                    পাঠাবেন না। কেউ আমাদের প্ল্যাটফর্মের প্রতিনিধি বলে দাবি করলে, অফিসিয়াল লাইভ
                    চ্যাটের মাধ্যমে যাচাই না করা পর্যন্ত তাদের নির্দেশ অনুসরণ করবেন না।
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-[13.5px] mb-1">
                    ৩. প্রতারক এবং ভুয়া এজেন্টদের থেকে সাবধান থাকুন
                  </h4>
                  <p className="text-slate-700">
                    প্রতারকরা আমাদের স্টাফ সেজে বা ভুয়া ওয়েবসাইট ব্যবহার করে ব্যবহারকারীদের কাছ
                    থেকে টাকা নেবার চেষ্টা করতে পারে। যেকোনো অর্থ পাঠানোর আগে আমাদের অফিসিয়াল পেজে
                    প্রদত্ত জমার অ্যাকাউন্ট ও নির্দেশাবলী ভালোভাবে যাচাই করুন।
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-[13.5px] mb-1">
                    ৪. যাচাইয়ের জন্য আমাদের সাথে যোগাযোগ করুন
                  </h4>
                  <p className="text-slate-700">
                    যদি আপনি নিশ্চিত না হন যে কোনো পেমেন্ট চ্যানেল অফিসিয়াল কিনা, তবে অর্থ পাঠানোর
                    আগে দয়া করে আমাদের{' '}
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenChat();
                      }}
                      className="text-[#152882] font-bold underline"
                    >
                      ২৪/৭ লাইভ চ্যাট সাপোর্টে
                    </button>{' '}
                    যোগাযোগ করুন। আমাদের সাপোর্ট টিম সর্বদা যাচাই এবং সহায়তার জন্য প্রস্তুত। আপনার
                    নিরাপত্তাই আমাদের প্রথম অগ্রাধিকার। অননুমোদিত চ্যানেলের মাধ্যমে অর্থ জমা দিলে তা
                    সম্পূর্ণভাবে আপনার নিজের ঝুঁকিতে, এবং এই ধরনের ক্ষতির জন্য আমরা কোনো দায় নেব
                    না। আপনার বোঝাপড়া এবং সহযোগিতার জন্য ধন্যবাদ — আপনার অ্যাকাউন্ট নিরাপদ রাখুন।
                  </p>
                </div>
              </>
            ) : (
              <>
                <div>
                  <h4 className="font-bold text-[13.5px] mb-1">
                    1. If your deposit is not credited within 10 minutes
                  </h4>
                  <p className="text-slate-700">
                    Please contact our 24/7 Live Customer Support immediately and submit your
                    Proof of Transaction <strong>(POT)</strong> for quick verification.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-[13.5px] mb-1">
                    2. Use Official Deposit Channels Only
                  </h4>
                  <p className="text-slate-700">
                    Always transfer funds through channels listed on our official Joya9 deposit
                    panel. Never send funds to unverified personal numbers without checking Live Chat.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-[13.5px] mb-1">
                    3. Beware of Scammers & Fake Agents
                  </h4>
                  <p className="text-slate-700">
                    Verify agent numbers and deposit instructions directly inside the Deposit page
                    before confirming any transfer.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-[13.5px] mb-1">
                    4. Contact Support for Verification
                  </h4>
                  <p className="text-slate-700">
                    Reach out to{' '}
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenChat();
                      }}
                      className="text-[#152882] font-bold underline"
                    >
                      24/7 Live Support
                    </button>{' '}
                    before transferring if you are unsure about any payment channel.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Schedule Modal ("জমা (Deposit) ও উত্তোলন (Withdrawal) সংক্রান্ত সময়সূচী")
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-[1px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={
          language === 'bn'
            ? 'জমা ও উত্তোলন সংক্রান্ত সময়সূচী'
            : 'Deposit & Withdrawal Schedule'
        }
        className="relative w-full max-w-[360px] rounded-[24px] bg-white px-5 py-6 shadow-2xl border border-slate-200 text-[#1E2235]"
      >
        {/* Top-right floating circular X badge */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute -top-2.5 -right-1 w-9 h-9 rounded-full bg-white border-2 border-[#1E293B] shadow-md flex items-center justify-center text-[#1E293B] hover:bg-slate-100"
        >
          <X className="w-5 h-5 stroke-[2.5]" />
        </button>

        {language === 'bn' ? (
          <div className="space-y-4 text-[14px] leading-relaxed">
            <h3 className="text-lg font-extrabold underline underline-offset-4 decoration-2 text-[#111827]">
              জমা (Deposit) ও উত্তোলন (Withdrawal) সংক্রান্ত সময়সূচী
            </h3>

            <p className="text-slate-800">
              <strong className="text-[#111827]">নগদ (Nagad):</strong> প্রতিদিন ২৪ ঘন্টা চালু থাকবে।
            </p>

            <p className="text-slate-800">
              <strong className="text-[#111827]">বিকাশ (bKash):</strong> প্রতিদিন সকাল ১০:০০ টা
              থেকে রাত ১১:০০ টা <strong className="text-[#111827]">(GMT+6)</strong> পর্যন্ত চালু
              থাকবে।
            </p>

            <div className="pt-1 space-y-1.5">
              <h4 className="font-extrabold text-[#111827]">
                বিকাশ ব্যবহারকারীদের জন্য জরুরি বিজ্ঞপ্তি:
              </h4>
              <p className="text-slate-700 text-[13.5px]">
                বাংলাদেশে দৈনিক লেনদেনের সীমাবদ্ধতার (ট্রানজেকশন লিমিট) কারণে প্রতিদিন রাত ১১:০০ টা
                থেকে সকাল ১০:০০ টা (GMT+6) পর্যন্ত বিকাশ ডিপোজিট এবং উইথড্রয়াল সেবা বন্ধ থাকবে। এই
                সাময়িক অসুবিধার জন্য আমরা আন্তরিকভাবে দুঃখিত।
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-[14px] leading-relaxed">
            <h3 className="text-lg font-extrabold underline underline-offset-4 decoration-2 text-[#111827]">
              Deposit & Withdrawal Service Schedule
            </h3>

            <p className="text-slate-800">
              <strong>Nagad:</strong> Open 24 hours every day.
            </p>

            <p className="text-slate-800">
              <strong>bKash:</strong> Open daily from 10:00 AM to 11:00 PM <strong>(GMT+6)</strong>.
            </p>

            <div className="pt-1 space-y-1.5">
              <h4 className="font-extrabold text-[#111827]">Notice for bKash Users:</h4>
              <p className="text-slate-700 text-[13.5px]">
                Due to daily transaction limits, bKash deposit and withdrawal channels pause between
                11:00 PM and 10:00 AM (GMT+6). Nagad remains available 24/7.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
