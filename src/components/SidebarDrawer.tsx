import React, { useEffect } from 'react';
import { Briefcase, X } from 'lucide-react';
import { DRAWER_ITEMS } from '../data/jaya9Data';
import { DrawerNavId, Language } from '../types/jaya9';
import { CategoryIcon, Jaya9Logo } from './JayaIcons';

interface SidebarDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  activeNav: DrawerNavId;
  onSelectNav: (id: DrawerNavId) => void;
  onOpenAgent?: () => void;
}

export const SidebarDrawer: React.FC<SidebarDrawerProps> = ({
  isOpen,
  onClose,
  language,
  activeNav,
  onSelectNav,
  onOpenAgent,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-200 ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden={!isOpen}
    >
      {/* Dimmed backdrop */}
      <div
        className="absolute inset-0 bg-black/65 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Drawer panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={language === 'bn' ? 'প্রধান মেনু' : 'Main Navigation'}
        className={`relative z-10 h-full w-[72vw] max-w-[288px] bg-[#21704D] border-r border-white/25 text-white shadow-2xl flex flex-col transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Emerald Logo Block */}
        <div className="bg-gradient-to-br from-[#2B8B60] to-[#1A5D3F] border-b border-white/20 px-5 py-6 flex items-center justify-center relative shrink-0">
          <Jaya9Logo className="h-9" />
          <button
            type="button"
            onClick={onClose}
            aria-label={language === 'bn' ? 'মেনু বন্ধ করুন' : 'Close menu'}
            className="absolute right-2.5 top-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center text-white/80 hover:text-white hover:bg-white/15 rounded-xl focus-visible:outline-2 focus-visible:outline-[#FFD21E] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto py-2.5 px-2.5 space-y-1">
          {DRAWER_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            const label = language === 'bn' ? item.labelBn : item.labelEn;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectNav(item.id);
                  onClose();
                }}
                className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl flex items-center gap-4 text-left border transition-all duration-150 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#FFD21E] ${
                  isActive
                    ? 'bg-[#FFD21E]/20 border-[#FFD21E]/60 text-[#FFE14D] font-bold'
                    : 'bg-transparent border-transparent text-white/90 hover:bg-white/12 hover:text-white'
                }`}
              >
                <CategoryIcon
                  id={item.id}
                  active={isActive}
                  tone="dark-row"
                  className="w-6 h-6 shrink-0"
                />
                <span className="text-[15px] whitespace-nowrap truncate">
                  {label}
                </span>
              </button>
            );
          })}
          {onOpenAgent && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAgent();
              }}
              className="w-full min-h-[48px] mt-2 px-4 py-2.5 rounded-xl flex items-center gap-4 text-left border border-[#FFD21E]/50 bg-[#FFD21E]/15 hover:bg-[#FFD21E]/25 text-[#FFE14D] transition-colors duration-150"
            >
              <Briefcase className="w-6 h-6 shrink-0 text-[#FFE14D]" />
              <span className="text-[15px] font-semibold whitespace-nowrap truncate">
                {language === 'bn' ? 'এজেন্ট ড্যাশবোর্ড' : 'Agent Dashboard'}
              </span>
            </button>
          )}
        </nav>
      </aside>
    </div>
  );
};
