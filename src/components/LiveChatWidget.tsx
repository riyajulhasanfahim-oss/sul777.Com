import React, { useState } from 'react';
import { ChevronUp, Headset, MessageCircle, Send, X } from 'lucide-react';
import { UI_COPY } from '../data/jaya9Data';
import { Language } from '../types/jaya9';

interface LiveChatWidgetProps {
  language: Language;
  externalOpenSignal?: number;
  hideFloatingStack?: boolean;
}

interface ChatMessage {
  id: string;
  sender: 'agent' | 'user';
  text: string;
}

export const LiveChatWidget: React.FC<LiveChatWidgetProps> = ({
  language,
  externalOpenSignal = 0,
  hideFloatingStack = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  React.useEffect(() => {
    if (externalOpenSignal > 0) {
      setIsOpen(true);
    }
  }, [externalOpenSignal]);

  React.useEffect(() => {
    if (hideFloatingStack) {
      setShowScrollTop(false);
      return;
    }
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        setShowScrollTop(window.scrollY > 240);
        ticking = false;
      });
    };
    setShowScrollTop(window.scrollY > 240);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [hideFloatingStack]);

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'agent',
      text:
        language === 'bn'
          ? 'আসসালামু আলাইকুম! SUL777 সাপোর্টে স্বাগতম। ডিপোজিট, বোনাস বা গেম নিয়ে কীভাবে সাহায্য করতে পারি?'
          : 'Hello! Welcome to SUL777 Support. How can we help with deposits, bonuses, or games?',
    },
  ]);

  const copy = UI_COPY[language];

  const handleSend = (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean) return;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: clean,
    };

    const lower = clean.toLowerCase();
    let reply =
      language === 'bn'
        ? 'আপনার বার্তার জন্য ধন্যবাদ! আমাদের সাপোর্ট টিম ২৪/৭ সক্রিয় রয়েছে। ডিপোজিট ও বোনাসের জন্য নিচের "ডিপোজিট" বাটন ব্যবহার করুন।'
        : 'Thanks for reaching out! Our team is available 24/7. You can deposit and claim bonuses right inside the Deposit tab.';

    if (lower.includes('bonus') || lower.includes('বোনাস') || lower.includes('12')) {
      reply =
        language === 'bn'
          ? 'প্রথম ডিপোজিটে সর্বোচ্চ ৳৮৩,৮৮৮ বোনাস এবং প্রতিদিন চেক-ইন করে বিশেষ পুরস্কার পাচ্ছেন!'
          : 'Claim up to ৳83,888 on your first deposit plus daily check-in rewards!';
    } else if (lower.includes('deposit') || lower.includes('ডিপোজিট') || lower.includes('bkash')) {
      reply =
        language === 'bn'
          ? 'বিকাশ ও নগদ মাধ্যমে দ্রুত ডিপোজিট ও উত্তোলন সুবিধা ২৪/৭ চালু আছে।'
          : 'Fast 24/7 deposits and withdrawals are available via bKash and Nagad.';
    }

    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: `a-${Date.now() + 1}`, sender: 'agent', text: reply },
    ]);
    setInput('');
  };

  const openQuickChannel = (label: string) => {
    setIsOpen(true);
    setMessages((prev) => [
      ...prev,
      {
        id: `ch-${Date.now()}`,
        sender: 'agent',
        text:
          language === 'bn'
            ? `আমাদের অফিসিয়াল ${label} সাপোর্টের সাথে যোগাযোগের জন্য এখানে সরাসরি মেসেজ করুন!`
            : `Message us directly here to connect with our official ${label} support desk!`,
      },
    ]);
  };

  return (
    <>
      {/* Subtle Bottom-Left Scroll-to-Top Orange Button shown only after scrolling */}
      {!hideFloatingStack && showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label={language === 'bn' ? 'উপরে যান' : 'Scroll to top'}
          className="fixed left-2.5 bottom-22 md:bottom-6 z-30 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-b from-[#FF9A2F] to-[#EA580C] text-white shadow-lg border border-white/70 flex items-center justify-center active:scale-90 transition-transform"
        >
          <ChevronUp className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      )}

      {/* Right-Edge Floating Emerald Social & Live Support Dock matching Screenshots 1–4 */}
      {!hideFloatingStack && (
        <div className="fixed right-1.5 bottom-24 md:bottom-8 z-40 flex flex-col items-center gap-2 opacity-95">
          <button
            type="button"
            onClick={() => openQuickChannel('Telegram')}
            aria-label="Telegram Support"
            className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-gradient-to-b from-[#49A57C] to-[#23724F] text-white border-2 border-[#FFE680] shadow-[0_0_12px_rgba(255,220,90,0.45),0_4px_10px_rgba(0,0,0,0.3)] flex items-center justify-center hover:scale-105 active:scale-95 transition-transform animate-sul-float-gentle"
          >
            <Send className="w-4 h-4 sm:w-4.5 sm:h-4.5 -ml-0.5" />
          </button>

          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={copy.supportTitle}
            className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-gradient-to-b from-[#49A57C] to-[#23724F] text-white border-2 border-[#FFE680] shadow-[0_0_14px_rgba(255,220,90,0.55),0_4px_10px_rgba(0,0,0,0.3)] flex items-center justify-center hover:scale-105 active:scale-95 transition-transform animate-sul-float-gentle"
            style={{ animationDelay: '0.45s' }}
          >
            {isOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Headset className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>

          <button
            type="button"
            onClick={() => openQuickChannel('Facebook')}
            aria-label="Facebook Community"
            className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-gradient-to-b from-[#49A57C] to-[#23724F] text-white border-2 border-[#FFE680] shadow-[0_0_12px_rgba(255,220,90,0.45),0_4px_10px_rgba(0,0,0,0.3)] flex items-center justify-center font-display font-black text-base sm:text-lg hover:scale-105 active:scale-95 transition-transform animate-sul-float-gentle"
            style={{ animationDelay: '0.9s' }}
          >
            f
          </button>

          <button
            type="button"
            onClick={() => openQuickChannel('WhatsApp')}
            aria-label="WhatsApp Support"
            className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-gradient-to-b from-[#49A57C] to-[#23724F] text-white border-2 border-[#FFE680] shadow-[0_0_12px_rgba(255,220,90,0.45),0_4px_10px_rgba(0,0,0,0.3)] flex items-center justify-center hover:scale-105 active:scale-95 transition-transform animate-sul-float-gentle"
            style={{ animationDelay: '1.35s' }}
          >
            <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      )}

      {/* Support Chat Panel */}
      {isOpen && (
        <div
          className={`fixed z-50 rounded-2xl bg-white shadow-2xl border-2 border-[#388E67] overflow-hidden flex flex-col ${
            hideFloatingStack
              ? 'right-3 sm:right-6 bottom-6 w-[calc(100vw-24px)] max-w-[350px]'
              : 'right-14 bottom-24 md:bottom-8 w-[calc(100vw-72px)] max-w-[330px]'
          }`}
        >
          <div className="bg-gradient-to-r from-[#267853] to-[#3B976E] text-white px-4 py-3 flex items-center justify-between">
            <span className="font-bold text-sm">{copy.supportTitle}</span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 h-60 overflow-y-auto space-y-2.5 bg-[#EAF6EF]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#2B825B] text-white'
                      : 'bg-white border border-[#B7DFC9] text-[#113D2B]'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          {/* Quick prompts */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex flex-wrap gap-1.5">
            {(language === 'bn'
              ? ['প্রথম বোনাস?', 'ডিপোজিট মাধ্যম?']
              : ['Welcome Bonus?', 'Deposit Methods?']
            ).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="px-2.5 py-1 rounded-md bg-[#E1F3E9] hover:bg-[#CBEAD8] text-[11px] font-semibold text-[#16573A]"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={copy.supportPlaceholder}
              className="flex-1 px-3 py-2 rounded-lg bg-[#F0F7F3] text-xs text-[#113D2B] focus:outline-none focus:ring-1 focus:ring-[#2B825B]"
            />
            <button
              type="submit"
              aria-label={copy.sendBtn}
              className="w-9 h-9 rounded-lg bg-[#FFD21E] text-[#113D2B] flex items-center justify-center shrink-0 hover:brightness-95"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
