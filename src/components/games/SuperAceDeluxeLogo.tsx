import React from 'react';

interface SuperAceDeluxeLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Metallic gold "SuperAce" wordmark with the glossy red "DELUXE★" ribbon directly underneath,
 * faithfully matching the Super Ace Deluxe screenshots.
 */
export const SuperAceDeluxeLogo: React.FC<SuperAceDeluxeLogoProps> = ({
  className = '',
  size = 'md',
}) => {
  const titleSize =
    size === 'sm'
      ? 'text-[19px] sm:text-[22px]'
      : size === 'lg'
        ? 'text-[40px] sm:text-[46px]'
        : 'text-[31px] sm:text-[35px]';

  const ribbonClass =
    size === 'sm'
      ? 'px-2 py-[1px] text-[8.5px] -mt-1'
      : size === 'lg'
        ? 'px-4 py-[2px] text-[13.5px] sm:text-[15px] -mt-2'
        : 'px-3 py-[1.5px] text-[11px] sm:text-[12px] -mt-1.5';

  return (
    <div
      className={`inline-flex flex-col items-center justify-center leading-none select-none ${className}`}
      aria-label="Super Ace Deluxe"
    >
      <span
        className={`font-display font-black italic tracking-[-0.04em] ${titleSize}`}
        style={{
          backgroundImage:
            'linear-gradient(180deg, #FFFDF0 0%, #FCE8A2 28%, #E5A93D 58%, #9A6012 85%, #F8DB89 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          filter:
            'drop-shadow(0 2px 0 #2B1202) drop-shadow(0 0 1px #1B0900) drop-shadow(0 4px 10px rgba(0,0,0,0.68))',
        }}
      >
        SuperAce
      </span>

      <span
        className={`relative inline-flex items-center gap-0.5 rounded-full font-display font-black italic tracking-[0.06em] uppercase text-white border border-[#FFE596]/85 shadow-[0_2px_8px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.45)] ${ribbonClass}`}
        style={{
          background:
            'linear-gradient(180deg, #FF3B30 0%, #D91A1A 52%, #8A0909 100%)',
          textShadow: '0 1px 2px rgba(0,0,0,0.85)',
        }}
      >
        <span>DELUXE</span>
        <svg
          viewBox="0 0 24 24"
          className={size === 'sm' ? 'w-2 h-2' : size === 'lg' ? 'w-3.5 h-3.5' : 'w-2.5 h-2.5'}
          aria-hidden="true"
        >
          <path
            d="M12 1.8 L15.1 8.4 L22.2 9.2 L16.9 14.1 L18.4 21.2 L12 17.6 L5.6 21.2 L7.1 14.1 L1.8 9.2 L8.9 8.4 Z"
            fill="#FFF7B0"
            stroke="#92400E"
            strokeWidth="1.2"
          />
        </svg>
      </span>
    </div>
  );
};

/**
 * Ornate Golden Star Card rendered prominently on the upper-right deck ledge
 * and on Star Card reels in Super Ace Deluxe.
 */
export const DeluxeGoldenStarCard: React.FC<{
  className?: string;
  active?: boolean;
  compact?: boolean;
}> = ({ className = '', active = false, compact = false }) => (
  <div
    className={`relative rounded-[7px] border-2 flex items-center justify-center overflow-hidden ${
      active
        ? 'border-[#FFFCE0] shadow-[0_0_24px_rgba(255,220,64,0.95),0_0_10px_rgba(255,255,255,0.85)] scale-105'
        : 'border-[#FCE588] shadow-[0_4px_12px_rgba(0,0,0,0.58),0_0_10px_rgba(250,204,21,0.45)]'
    } transition-transform duration-200 ${className}`}
    style={{
      background:
        'linear-gradient(145deg, #FFF8CC 0%, #F8CA4D 32%, #D49022 68%, #9B5C0C 100%)',
    }}
  >
    {/* Embossed inner brass frame */}
    <span
      className={`absolute ${
        compact ? 'inset-[2px]' : 'inset-[3px]'
      } rounded-[4px] border border-[#FFF5C2]/75 pointer-events-none`}
    />
    {/* Corner brass rivets */}
    <span className="absolute top-[3px] left-[3px] w-1 h-1 rounded-full bg-[#FFF7CC]/90" />
    <span className="absolute top-[3px] right-[3px] w-1 h-1 rounded-full bg-[#FFF7CC]/90" />
    <span className="absolute bottom-[3px] left-[3px] w-1 h-1 rounded-full bg-[#FFF7CC]/90" />
    <span className="absolute bottom-[3px] right-[3px] w-1 h-1 rounded-full bg-[#FFF7CC]/90" />

    {/* Glowing Star Emblem */}
    <svg
      viewBox="0 0 64 64"
      className={`relative z-10 w-[78%] h-[78%] drop-shadow-[0_2px_4px_rgba(120,53,15,0.75)] ${
        active ? 'animate-sul-sparkle-twinkle' : ''
      }`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="deluxeStarFill" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFDF0" />
          <stop offset="45%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>
      <path
        d="M32 6 L39.8 22.8 L58.2 25.1 L44.7 37.8 L48.2 56 L32 47.1 L15.8 56 L19.3 37.8 L5.8 25.1 L24.2 22.8 Z"
        fill="url(#deluxeStarFill)"
        stroke="#78350F"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path
        d="M32 13 L37.2 24.4 L49.4 26 L40.5 34.5 L42.8 46.7 L32 40.7 L21.2 46.7 L23.5 34.5 L14.6 26 L26.8 24.4 Z"
        fill="#FFF7C2"
        opacity="0.65"
      />
    </svg>

    {/* Shimmer sweep */}
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/45 to-transparent -skew-x-12 animate-sul-light-sweep"
    />
  </div>
);
