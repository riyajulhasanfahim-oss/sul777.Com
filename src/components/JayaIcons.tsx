import React from 'react';
import { CategoryId, DrawerNavId } from '../types/jaya9';

const SOUL_APP_ICON_IMG = '/src/assets/images/soul_app_icon_1797678607546.jpg';

export const Jaya9Logo: React.FC<{ className?: string }> = ({ className = 'h-7' }) => (
  <div className={`${className} inline-flex items-center select-none`} aria-label="SUL777">
    <span
      className="font-display font-black italic text-[22px] sm:text-[26px] tracking-tight leading-none bg-gradient-to-b from-[#FFE6A3] via-[#F48A3B] to-[#C84A12] bg-clip-text text-transparent"
      style={{
        filter: 'drop-shadow(0 2px 0 rgba(70, 20, 0, 0.72)) drop-shadow(0 3px 6px rgba(0,0,0,0.35))',
      }}
    >
      SUL
    </span>
    <span
      className="font-display font-black italic text-[24px] sm:text-[28px] tracking-tighter leading-none bg-gradient-to-b from-[#FFF3C4] via-[#FF9E2C] to-[#D94E0F] bg-clip-text text-transparent -ml-0.5"
      style={{
        filter: 'drop-shadow(0 2px 0 rgba(70, 20, 0, 0.75)) drop-shadow(0 3px 6px rgba(0,0,0,0.35))',
      }}
    >
      777
    </span>
  </div>
);

export const J9AppIcon: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <img
    src={SOUL_APP_ICON_IMG}
    alt="SUL777 App Icon"
    referrerPolicy="no-referrer"
    className={`${className} rounded-xl object-cover shadow-md border border-[#F8D456]/70 shrink-0`}
  />
);

export const BangladeshFlagIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={`${className} rounded-full shrink-0`} aria-hidden="true">
    <circle cx="12" cy="12" r="12" fill="#006A4E" />
    <circle cx="11" cy="12" r="5.5" fill="#F42A41" />
  </svg>
);

export const CategoryIcon: React.FC<{
  id: DrawerNavId | CategoryId;
  active?: boolean;
  tone?: 'gold-tab' | 'dark-row';
  className?: string;
}> = ({ id, active = false, tone = 'gold-tab', className = 'w-7 h-7' }) => {
  if (tone === 'gold-tab') {
    switch (id) {
      case 'hot':
        return (
          <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
            <defs>
              <linearGradient id="soulFlame" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FF9E68" />
                <stop offset="55%" stopColor="#FF4F6A" />
                <stop offset="100%" stopColor="#F52A4E" />
              </linearGradient>
            </defs>
            <path
              d="M17.2 3C17.2 3 23.5 7.5 23.5 13.8C23.5 15.2 23 16.5 22.1 17.6C23.4 16.6 24.4 14.9 24.8 13.2C26.5 15.1 27.5 17.8 27.5 20.5C27.5 25.9 22.6 30 16 30C9.4 30 4.5 25.8 4.5 20.2C4.5 15.5 8 11.4 11.5 8.5C13.6 6.7 15.6 5 17.2 3Z"
              fill="url(#soulFlame)"
            />
            <path
              d="M16 27.5C13 27.5 10.6 25.3 10.6 22.5C10.6 19.8 12.8 17.8 14.6 16C15.5 17.8 17.3 18.8 18.4 20.5C19.3 19.6 19.7 18.5 19.6 17.2C20.9 18.6 21.6 20.5 21.6 22.4C21.6 25.3 19.1 27.5 16 27.5Z"
              fill="#FFE14D"
            />
          </svg>
        );
      case 'slot':
        return (
          <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
            <rect x="3" y="8" width="26" height="16" rx="4" fill="#4C1D95" stroke="#FCD34D" strokeWidth="1.8" />
            <rect x="6" y="11" width="6" height="10" rx="1.5" fill="#1E1B4B" />
            <rect x="13" y="11" width="6" height="10" rx="1.5" fill="#1E1B4B" />
            <rect x="20" y="11" width="6" height="10" rx="1.5" fill="#1E1B4B" />
            <text x="9" y="19" textAnchor="middle" fill="#FDE047" fontSize="8" fontWeight="900">7</text>
            <text x="16" y="19" textAnchor="middle" fill="#FB7185" fontSize="8" fontWeight="900">7</text>
            <text x="23" y="19" textAnchor="middle" fill="#FDE047" fontSize="8" fontWeight="900">7</text>
            <circle cx="16" cy="5.5" r="2" fill="#FCD34D" />
          </svg>
        );
      case 'sports':
        return (
          <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
            <defs>
              <radialGradient id="soulBall" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#FFB85C" />
                <stop offset="60%" stopColor="#F2781C" />
                <stop offset="100%" stopColor="#B84407" />
              </radialGradient>
            </defs>
            <circle cx="16" cy="16" r="12" fill="url(#soulBall)" />
            <path d="M5.5 11.5C11 13.5 21 13.5 26.5 11.5" stroke="#4A1A03" strokeWidth="1.6" fill="none" />
            <path d="M5.5 20.5C11 18.5 21 18.5 26.5 20.5" stroke="#4A1A03" strokeWidth="1.6" fill="none" />
            <line x1="16" y1="4" x2="16" y2="28" stroke="#4A1A03" strokeWidth="1.6" />
          </svg>
        );
      case 'casino':
        return (
          <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
            <rect x="4" y="6" width="14" height="19" rx="2.5" transform="rotate(-10 11 15)" fill="#FFFFFF" stroke="#E11D48" strokeWidth="1.5" />
            <rect x="14" y="6" width="14" height="19" rx="2.5" transform="rotate(10 21 15)" fill="#FFFBEB" stroke="#1E293B" strokeWidth="1.5" />
            <path d="M21 12.5C20 11.2 18 11.8 18 13.4C18 15.4 21 17.6 21 17.6C21 17.6 24 15.4 24 13.4C24 11.8 22 11.2 21 12.5Z" fill="#E11D48" />
          </svg>
        );
      case 'cricket':
        return (
          <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
            <path d="M18.5 4.5L26 12L12.5 25.5L5 18L18.5 4.5Z" fill="#FDE047" stroke="#92400E" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M8.5 21.5L4 26" stroke="#78350F" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="24" cy="23.5" r="4.2" fill="#DC2626" stroke="#FECACA" strokeWidth="1" />
          </svg>
        );
      case 'table':
        return (
          <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
            <rect x="5" y="10" width="13" height="13" rx="3" transform="rotate(-12 11.5 16.5)" fill="#FFFFFF" stroke="#334155" strokeWidth="1.4" />
            <rect x="14" y="8" width="13" height="13" rx="3" transform="rotate(12 20.5 14.5)" fill="#FDE047" stroke="#B45309" strokeWidth="1.4" />
            <circle cx="11" cy="17" r="1.5" fill="#DC2626" />
            <circle cx="18" cy="12" r="1.3" fill="#1E293B" />
            <circle cx="22.5" cy="16.5" r="1.3" fill="#1E293B" />
          </svg>
        );
      case 'fishing':
        return (
          <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
            <path d="M5 16.5C8 10 15 8.5 21.5 11.5C23 12.2 24.5 13.8 25.5 16C22 21 12 22.5 5 16.5Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.4" />
            <path d="M24 16L29.5 11.5V20.5L24 16Z" fill="#FBBF24" stroke="#B45309" strokeWidth="1.2" />
            <circle cx="11" cy="14.5" r="1.8" fill="#FFFFFF" />
            <circle cx="11" cy="14.5" r="0.9" fill="#0F172A" />
          </svg>
        );
      case 'crash':
        return (
          <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
            <rect x="4" y="10" width="24" height="14" rx="7" fill="#334155" stroke="#CBD5E1" strokeWidth="1.5" />
            <path d="M10.5 14V20M7.5 17H13.5" stroke="#E2E8F0" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="20.5" cy="15.5" r="1.6" fill="#FB7185" />
            <circle cx="23.5" cy="18.5" r="1.6" fill="#38BDF8" />
          </svg>
        );
      default:
        break;
    }
  }

  const stroke = active ? '#FFE14D' : '#D1FAE5';
  const fill = stroke;

  switch (id) {
    case 'hot':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12.5 2.5C12.5 2.5 16.5 6.2 16.5 10.2C16.5 11.4 16 12.4 15.2 13.1C15.9 12.3 16.1 11.2 15.8 10.3C17.8 11.7 19 13.8 19 16.1C19 19.6 15.9 22 12 22C8.1 22 5 19.4 5 15.8C5 12.5 7.4 9.7 9.6 7.4C10.9 6 12.1 4.4 12.5 2.5Z"
            fill={active ? fill : 'none'}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'home':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M3 10.5L12 3L21 10.5V20C21 20.55 20.55 21 20 21H14.5V15H9.5V21H4C3.45 21 3 20.55 3 20V10.5Z"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'cricket':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M14.8 4.2L19.8 9.2L10.3 18.7L5.3 13.7L14.8 4.2Z"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M7.5 16.5L4 20" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="17.5" cy="18" r="2.2" stroke={stroke} strokeWidth="1.8" />
        </svg>
      );
    case 'casino':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="6" width="9" height="13" rx="1.6" transform="rotate(-10 4 6)" stroke={stroke} strokeWidth="1.7" />
          <rect x="11" y="5" width="9" height="13" rx="1.6" transform="rotate(8 11 5)" stroke={stroke} strokeWidth="1.7" fill="#1C5C42" />
        </svg>
      );
    case 'slot':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M6 5H17.5L11.5 19H8L13.5 8H6V5Z" stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M18.5 7L14 19" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
        </svg>
      );
    case 'table':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="4" width="12" height="16" rx="2" stroke={stroke} strokeWidth="1.8" />
          <circle cx="10" cy="9" r="1.2" fill={fill} />
          <circle cx="14" cy="15" r="1.2" fill={fill} />
        </svg>
      );
    case 'sports':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" stroke={stroke} strokeWidth="1.8" />
          <path d="M5 10C9 12 15 12 19 10M5 14C9 12 15 12 19 14" stroke={stroke} strokeWidth="1.5" />
        </svg>
      );
    case 'fishing':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4.5 14.5C7 9.5 12 9 16.5 12L20 9.5V16.5L16.5 14C12 17 7 17 4.5 14.5Z" stroke={stroke} strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      );
    case 'crash':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M20 4L14 10L16 19L13 20L10.5 13.5L6.5 17.5L4 17.5L8.5 11L2 8.5L3 5.5L12 7.5L18 2L20 4Z" stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      );
    case 'promotions':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="9" width="16" height="11" rx="2" stroke={stroke} strokeWidth="1.8" />
          <path d="M12 9V20M4 13H20" stroke={stroke} strokeWidth="1.6" />
          <path d="M12 9C10 6 7 6 7.5 8.5C8 9 12 9 12 9ZM12 9C14 6 17 6 16.5 8.5C16 9 12 9 12 9Z" stroke={stroke} strokeWidth="1.6" />
        </svg>
      );
    case 'referral':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="9.5" cy="8" r="3.5" stroke={stroke} strokeWidth="1.7" />
          <path d="M3 19C3 15.5 6 13.5 9.5 13.5C13 13.5 16 15.5 16 19" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M18.5 9V15M15.5 12H21.5" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    default:
      return null;
  }
};
