import React from 'react';

export interface BetTierVisual {
  tierIndex: number;
  bet: number;
  nameEn: string;
  nameBn: string;
  archBorderClass: string;
  archGlowColor: string;
  crownGlow: string;
}

export const MONEY_COMING_BET_TIERS: BetTierVisual[] = [
  {
    tierIndex: 0,
    bet: 1,
    nameEn: 'Classic Gold Crest',
    nameBn: 'ক্লাসিক গোল্ড ক্রেস্ট',
    archBorderClass: 'from-[#FEF3C7] via-[#D99B26] to-[#784208]',
    archGlowColor: 'rgba(250,204,21,0.55)',
    crownGlow: 'rgba(250,204,21,0.55)',
  },
  {
    tierIndex: 1,
    bet: 5,
    nameEn: 'Emerald Duke Coronet',
    nameBn: 'এমেরাল্ড রাজকীয় মুকুট',
    archBorderClass: 'from-[#ECFCCB] via-[#22C55E] to-[#B45309]',
    archGlowColor: 'rgba(74,222,128,0.75)',
    crownGlow: 'rgba(52,211,153,0.8)',
  },
  {
    tierIndex: 2,
    bet: 10,
    nameEn: 'Royal Gold King Crown',
    nameBn: 'রয়্যাল গোল্ড কিং মুকুট',
    archBorderClass: 'from-[#FFFBEB] via-[#F59E0B] to-[#92400E]',
    archGlowColor: 'rgba(251,191,36,0.88)',
    crownGlow: 'rgba(250,204,21,0.92)',
  },
  {
    tierIndex: 3,
    bet: 50,
    nameEn: 'Imperial Ruby Sovereign',
    nameBn: 'ইম্পেরিয়াল রুবি রাজমুকুট',
    archBorderClass: 'from-[#FFFBEB] via-[#F97316] to-[#B91C1C]',
    archGlowColor: 'rgba(239,68,68,0.92)',
    crownGlow: 'rgba(244,63,94,0.95)',
  },
  {
    tierIndex: 4,
    bet: 100,
    nameEn: 'Supreme Diamond Emperor',
    nameBn: 'সুপ্রিম ডায়মন্ড সম্রাট মুকুট',
    archBorderClass: 'from-[#FFFFFF] via-[#FACC15] to-[#DC2626]',
    archGlowColor: 'rgba(254,240,138,1)',
    crownGlow: 'rgba(253,224,71,1)',
  },
];

interface RoyalCrownArchProps {
  tierIndex: number;
  upgradeKey: number;
  isUpgrading: boolean;
  crownRef?: React.RefObject<HTMLDivElement | null>;
}

/** Tiny 4-point twinkling star glint placed on crown gemstones */
const GemSparkle: React.FC<{ cx: number; cy: number; r?: number; delay?: string }> = ({
  cx,
  cy,
  r = 7,
  delay = '0s',
}) => (
  <g
    className="animate-mc-gem-sparkle"
    style={{
      transformOrigin: `${cx}px ${cy}px`,
      animationDelay: delay,
    }}
  >
    <path
      d={`M${cx} ${cy - r} L${cx + r * 0.22} ${cy - r * 0.22} L${cx + r} ${cy} L${cx + r * 0.22} ${cy + r * 0.22} L${cx} ${cy + r} L${cx - r * 0.22} ${cy + r * 0.22} L${cx - r} ${cy} L${cx - r * 0.22} ${cy - r * 0.22} Z`}
      fill="#FFFFFF"
    />
  </g>
);

/**
 * Luxury 3D Beveled Royal Crowns, Filigree Scrollwork, Feathered Gold Wings & Faceted Jewels
 * mounted directly onto the Money Coming Lucky Wheel arch — upgrading dramatically per bet tier!
 */
export const MoneyComingRoyalOrnaments: React.FC<RoyalCrownArchProps> = ({
  tierIndex,
  upgradeKey,
  isUpgrading,
  crownRef,
}) => {
  const clamped = Math.max(0, Math.min(4, tierIndex));
  const tier = MONEY_COMING_BET_TIERS[clamped];

  return (
    <>
      {/* ==================== TOP LUXURY 3D ROYAL CROWN CREST ==================== */}
      <div
        ref={crownRef}
        className="pointer-events-none absolute -top-[48px] sm:-top-[54px] left-1/2 -translate-x-1/2 z-30 flex flex-col items-center justify-end"
        aria-hidden="true"
      >
        {/* Expanding Shockwave Flash Ring on Bet Tier Change */}
        {isUpgrading && (
          <div key={`wave-${upgradeKey}`} className="pointer-events-none absolute left-1/2 top-1/2">
            <span
              className="block w-28 h-28 rounded-full border-[3.5px] border-[#FEF08A] animate-mc-tier-shockwave"
              style={{ boxShadow: `0 0 34px ${tier.crownGlow}, inset 0 0 22px ${tier.crownGlow}` }}
            />
          </div>
        )}

        {/* Radiant Rotating Golden Halo Behind Tier 3 & 4 Imperial Crowns */}
        {clamped >= 3 && (
          <div
            className={`absolute -top-5 rounded-full animate-sa-sunburst ${
              clamped >= 4 ? 'w-36 h-36 opacity-85' : 'w-28 h-28 opacity-55'
            }`}
            style={{
              background:
                clamped >= 4
                  ? 'repeating-conic-gradient(from 0deg, rgba(254,240,138,0.8) 0deg 8deg, transparent 8deg 20deg)'
                  : 'repeating-conic-gradient(from 0deg, rgba(251,146,60,0.65) 0deg 10deg, transparent 10deg 24deg)',
              maskImage: 'radial-gradient(circle, black 20%, transparent 70%)',
              WebkitMaskImage: 'radial-gradient(circle, black 20%, transparent 70%)',
            }}
          />
        )}

        {/* Animated Crown SVG Container */}
        <div
          key={`crown-${clamped}-${upgradeKey}`}
          className="relative flex flex-col items-center animate-mc-crown-drop"
          style={{ filter: `drop-shadow(0 6px 16px ${tier.crownGlow}) drop-shadow(0 2px 4px rgba(0,0,0,0.85))` }}
        >
          {/* TIER 0 (Bet 1): Sculpted Gold Filigree Finial Crest with Faceted Emerald */}
          {clamped === 0 && (
            <svg viewBox="0 0 130 52" className="w-[88px] h-[36px] translate-y-[14px]">
              <defs>
                <linearGradient id="mcProGold0" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FFFDE7" />
                  <stop offset="28%" stopColor="#FDE047" />
                  <stop offset="65%" stopColor="#D97706" />
                  <stop offset="100%" stopColor="#78350F" />
                </linearGradient>
                <linearGradient id="mcProEm0" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#BBF7D0" />
                  <stop offset="45%" stopColor="#16A34A" />
                  <stop offset="100%" stopColor="#052E16" />
                </linearGradient>
              </defs>
              {/* Ornate Filigree Base Scroll */}
              <path
                d="M14 44 C26 24, 44 22, 65 8 C86 22, 104 24, 116 44 C96 40, 82 42, 65 45 C48 42, 34 40, 14 44 Z"
                fill="url(#mcProGold0)"
                stroke="#451A03"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              {/* Inner Specular Bevel Highlight */}
              <path
                d="M28 40 C38 26, 52 24, 65 14 C78 24, 92 26, 102 40"
                fill="none"
                stroke="#FEF9C3"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              {/* Faceted Emerald Centerpiece */}
              <polygon points="65,18 74,29 65,40 56,29" fill="url(#mcProEm0)" stroke="#FEF08A" strokeWidth="1.8" />
              <polygon points="65,21 70,29 65,33 60,29" fill="#DCFCE7" opacity="0.55" />
              <GemSparkle cx={65} cy={22} r={5.5} />
            </svg>
          )}

          {/* TIER 1 (Bet 5): Sculpted Emerald & 24K Gold Duke Coronet */}
          {clamped === 1 && (
            <svg viewBox="0 0 164 78" className="w-[116px] h-[55px] translate-y-[7px]">
              <defs>
                <linearGradient id="mcProGold1" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="22%" stopColor="#FEF08A" />
                  <stop offset="58%" stopColor="#EAB308" />
                  <stop offset="85%" stopColor="#B45309" />
                  <stop offset="100%" stopColor="#5C2705" />
                </linearGradient>
                <linearGradient id="mcProGoldBand1" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#78350F" />
                  <stop offset="22%" stopColor="#FACC15" />
                  <stop offset="50%" stopColor="#FFFBEB" />
                  <stop offset="78%" stopColor="#EAB308" />
                  <stop offset="100%" stopColor="#78350F" />
                </linearGradient>
                <radialGradient id="mcVelvetEm1" cx="50%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#16A34A" />
                  <stop offset="65%" stopColor="#065F46" />
                  <stop offset="100%" stopColor="#022C22" />
                </radialGradient>
                <linearGradient id="mcGemEm1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#DCFCE7" />
                  <stop offset="45%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#064E3B" />
                </linearGradient>
              </defs>
              {/* Deep Emerald Velvet Cushion */}
              <path d="M36 60 C42 26, 122 26, 128 60 Z" fill="url(#mcVelvetEm1)" stroke="#022C22" strokeWidth="2" />
              {/* Sculpted 3-Peak Coronet Frame with Fleur-de-lis curves */}
              <path
                d="M26 62 L16 24 C28 32, 42 40, 52 42 L68 20 L82 10 L96 20 L112 42 C122 40, 136 32, 148 24 L138 62 Z"
                fill="url(#mcProGold1)"
                stroke="#451A03"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              {/* Embossed Inner Gold Ridge */}
              <path
                d="M34 56 L26 32 C38 39, 48 45, 56 46 L82 18 L108 46 C116 45, 126 39, 138 32 L130 56"
                fill="none"
                stroke="#FEF9C3"
                strokeWidth="1.5"
                opacity="0.85"
              />
              {/* 3D Metallic Curved Base Rim */}
              <path
                d="M22 57 Q82 65 142 57 L140 69 Q82 77 24 69 Z"
                fill="url(#mcProGoldBand1)"
                stroke="#451A03"
                strokeWidth="2.4"
              />
              {/* Beaded Pearl Trim on Rim */}
              {[36, 52, 68, 96, 112, 128].map((px) => (
                <circle key={px} cx={px} cy={65} r="2.2" fill="#FFFBEB" stroke="#92400E" strokeWidth="0.8" />
              ))}
              {/* Tip Crown Jewels */}
              <circle cx="16" cy="21" r="5.5" fill="url(#mcGemEm1)" stroke="#FEF9C3" strokeWidth="1.6" />
              <circle cx="82" cy="9" r="7.5" fill="url(#mcGemEm1)" stroke="#FFFFFF" strokeWidth="1.8" />
              <circle cx="148" cy="21" r="5.5" fill="url(#mcGemEm1)" stroke="#FEF9C3" strokeWidth="1.6" />
              {/* Center Faceted Octagon Emerald */}
              <polygon points="82,30 93,43 82,56 71,43" fill="url(#mcGemEm1)" stroke="#FEF08A" strokeWidth="1.8" />
              <polygon points="82,34 88,43 82,48 76,43" fill="#FFFFFF" opacity="0.5" />
              <polygon points="82,58 88,65 82,72 76,65" fill="#10B981" stroke="#FEF9C3" strokeWidth="1.3" />
              <GemSparkle cx={82} cy={9} r={7} delay="0s" />
              <GemSparkle cx={82} cy={38} r={5.5} delay="0.5s" />
            </svg>
          )}

          {/* TIER 2 (Bet 10): Luxury 5-Point Royal Gold King's Crown with Velvet Cushion & Ruby/Emerald Jewels */}
          {clamped === 2 && (
            <svg viewBox="0 0 196 90" className="w-[140px] h-[64px] translate-y-[5px]">
              <defs>
                <linearGradient id="mcProGold2" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="18%" stopColor="#FEF9C3" />
                  <stop offset="48%" stopColor="#FACC15" />
                  <stop offset="80%" stopColor="#B45309" />
                  <stop offset="100%" stopColor="#451A03" />
                </linearGradient>
                <linearGradient id="mcProBand2" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#78350F" />
                  <stop offset="20%" stopColor="#F59E0B" />
                  <stop offset="50%" stopColor="#FEF9C3" />
                  <stop offset="80%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#78350F" />
                </linearGradient>
                <radialGradient id="mcVelvetRed2" cx="50%" cy="32%" r="68%">
                  <stop offset="0%" stopColor="#DC2626" />
                  <stop offset="55%" stopColor="#991B1B" />
                  <stop offset="100%" stopColor="#450A0A" />
                </radialGradient>
                <linearGradient id="mcRuby2" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FECACA" />
                  <stop offset="42%" stopColor="#EF4444" />
                  <stop offset="100%" stopColor="#7F1D1D" />
                </linearGradient>
              </defs>
              {/* Royal Crimson Velvet Dome with Tufted Depth */}
              <path
                d="M38 66 C40 20, 156 20, 158 66 Z"
                fill="url(#mcVelvetRed2)"
                stroke="#450A0A"
                strokeWidth="2.4"
              />
              {/* Back Recessed Gold Arches */}
              <path
                d="M54 64 C60 28, 98 20, 98 20 C98 20, 136 28, 142 64"
                fill="none"
                stroke="url(#mcProGold2)"
                strokeWidth="5"
              />
              {/* 5-Point Sculpted Royal Fleur-de-lis Crown */}
              <path
                d="M28 70 L14 28 C28 38, 42 48, 52 48 L66 16 C74 30, 82 38, 86 38 L98 10 L110 38 C114 38, 122 30, 130 16 L144 48 C154 48, 168 38, 182 28 L168 70 Z"
                fill="url(#mcProGold2)"
                stroke="#451A03"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              {/* Specular Inner Filigree Trim */}
              <path
                d="M36 63 L25 37 C36 44, 46 51, 56 52 L68 27 L98 50 L128 27 L140 52 C150 51, 160 44, 171 37 L160 63"
                fill="none"
                stroke="#FFFBEB"
                strokeWidth="1.5"
                opacity="0.85"
              />
              {/* Curved 3D Metallic Royal Base Band */}
              <path
                d="M24 64 Q98 73 172 64 L169 79 Q98 88 27 79 Z"
                fill="url(#mcProBand2)"
                stroke="#451A03"
                strokeWidth="2.6"
              />
              <path d="M29 68 Q98 76 167 68" fill="none" stroke="#FFFBEB" strokeWidth="1.3" opacity="0.8" />
              {/* Crown Tip Pearls & Center Ruby */}
              <circle cx="14" cy="25" r="5.5" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.6" />
              <circle cx="66" cy="14" r="6" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.6" />
              <circle cx="98" cy="8" r="8" fill="url(#mcRuby2)" stroke="#FEF9C3" strokeWidth="2" />
              <circle cx="130" cy="14" r="6" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.6" />
              <circle cx="182" cy="25" r="5.5" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.6" />
              {/* Center Faceted Ruby Shield & Band Emeralds */}
              <polygon points="98,42 108,52 98,62 88,52" fill="url(#mcRuby2)" stroke="#FEF08A" strokeWidth="1.8" />
              <polygon points="98,46 103,52 98,56 93,52" fill="#FFFFFF" opacity="0.55" />
              <polygon points="98,67 106,74 98,81 90,74" fill="url(#mcRuby2)" stroke="#FFFBEB" strokeWidth="1.5" />
              <circle cx="62" cy="73" r="4.8" fill="#10B981" stroke="#FEF9C3" strokeWidth="1.5" />
              <circle cx="134" cy="73" r="4.8" fill="#10B981" stroke="#FEF9C3" strokeWidth="1.5" />
              <circle cx="40" cy="71" r="3.4" fill="#38BDF8" stroke="#FEF9C3" strokeWidth="1.2" />
              <circle cx="156" cy="71" r="3.4" fill="#38BDF8" stroke="#FEF9C3" strokeWidth="1.2" />
              <GemSparkle cx={98} cy={8} r={7.5} delay="0s" />
              <GemSparkle cx={62} cy={72} r={5} delay="0.6s" />
              <GemSparkle cx={134} cy={72} r={5} delay="1.1s" />
            </svg>
          )}

          {/* TIER 3 (Bet 50): Imperial Winged Sovereign Crown with Pearl Arches, Ruby Dome & Sapphire Orb */}
          {clamped === 3 && (
            <svg viewBox="0 0 236 104" className="w-[170px] h-[75px] translate-y-[3px]">
              <defs>
                <linearGradient id="mcProGold3" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="18%" stopColor="#FEF08A" />
                  <stop offset="50%" stopColor="#F59E0B" />
                  <stop offset="82%" stopColor="#B45309" />
                  <stop offset="100%" stopColor="#451A03" />
                </linearGradient>
                <linearGradient id="mcProBand3" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#7C2D12" />
                  <stop offset="22%" stopColor="#FACC15" />
                  <stop offset="50%" stopColor="#FFFFFF" />
                  <stop offset="78%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#7C2D12" />
                </linearGradient>
                <radialGradient id="mcVelvetRed3" cx="50%" cy="28%" r="70%">
                  <stop offset="0%" stopColor="#F43F5E" />
                  <stop offset="52%" stopColor="#B91C1C" />
                  <stop offset="100%" stopColor="#450A0A" />
                </radialGradient>
                <linearGradient id="mcSapphire3" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#E0F2FE" />
                  <stop offset="42%" stopColor="#0EA5E9" />
                  <stop offset="100%" stopColor="#1E3A8A" />
                </linearGradient>
              </defs>
              {/* Layered Feathered Sovereign Wings */}
              <path
                d="M46 76 C18 68, 4 50, 12 24 C22 34, 34 40, 50 44 Z M42 64 C20 56, 12 42, 18 32"
                fill="url(#mcProGold3)"
                stroke="#451A03"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <path
                d="M190 76 C218 68, 232 50, 224 24 C214 34, 202 40, 186 44 Z M194 64 C216 56, 224 42, 218 32"
                fill="url(#mcProGold3)"
                stroke="#451A03"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              {/* Imperial Crimson Velvet Dome */}
              <path d="M56 76 C58 22, 178 22, 180 76 Z" fill="url(#mcVelvetRed3)" stroke="#450A0A" strokeWidth="2.6" />
              {/* Pearl-Beaded Imperial Arches */}
              <path d="M68 74 C76 28, 118 20, 118 20 C118 20, 160 28, 168 74" fill="none" stroke="url(#mcProGold3)" strokeWidth="6.5" />
              <path d="M68 74 C76 28, 118 20, 118 20 C118 20, 160 28, 168 74" fill="none" stroke="#FFFBEB" strokeWidth="1.6" strokeDasharray="2 6" strokeLinecap="round" />
              <line x1="118" y1="20" x2="118" y2="74" stroke="url(#mcProGold3)" strokeWidth="6.5" />
              {/* Sculpted 5-Spire Sovereign Body */}
              <path
                d="M44 78 L34 34 C48 44, 62 52, 72 52 L90 22 L118 46 L146 22 L164 52 C174 52, 188 44, 202 34 L192 78 Z"
                fill="url(#mcProGold3)"
                stroke="#451A03"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              {/* Royal Sapphire Orb + Gold Cross Finial */}
              <circle cx="118" cy="18" r="9" fill="url(#mcSapphire3)" stroke="#FEF9C3" strokeWidth="2.2" />
              <path d="M118 2 L118 11 M112 6 L124 6" stroke="#FEF9C3" strokeWidth="2.8" strokeLinecap="round" />
              {/* Curved 3D Metallic Band */}
              <path
                d="M40 72 Q118 82 196 72 L192 89 Q118 99 44 89 Z"
                fill="url(#mcProBand3)"
                stroke="#451A03"
                strokeWidth="2.8"
              />
              <path d="M46 77 Q118 86 190 77" fill="none" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.8" />
              {/* Crown Jewels */}
              <circle cx="34" cy="31" r="5.5" fill="#EF4444" stroke="#FEF9C3" strokeWidth="1.6" />
              <circle cx="90" cy="19" r="6" fill="#FEF9C3" stroke="#B45309" strokeWidth="1.6" />
              <circle cx="146" cy="19" r="6" fill="#FEF9C3" stroke="#B45309" strokeWidth="1.6" />
              <circle cx="202" cy="31" r="5.5" fill="#EF4444" stroke="#FEF9C3" strokeWidth="1.6" />
              {/* Band Gemstones */}
              <polygon points="118,74 128,83 118,92 108,83" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.8" />
              <polygon points="118,78 123,83 118,86 113,83" fill="#FFFFFF" opacity="0.55" />
              <circle cx="80" cy="82" r="5.4" fill="url(#mcSapphire3)" stroke="#FEF9C3" strokeWidth="1.5" />
              <circle cx="156" cy="82" r="5.4" fill="url(#mcSapphire3)" stroke="#FEF9C3" strokeWidth="1.5" />
              <circle cx="56" cy="80" r="4" fill="#22C55E" stroke="#FEF9C3" strokeWidth="1.3" />
              <circle cx="180" cy="80" r="4" fill="#22C55E" stroke="#FEF9C3" strokeWidth="1.3" />
              <GemSparkle cx={118} cy={14} r={8.5} delay="0s" />
              <GemSparkle cx={80} cy={80} r={5.5} delay="0.4s" />
              <GemSparkle cx={156} cy={80} r={5.5} delay="0.9s" />
            </svg>
          )}

          {/* TIER 4 (Bet 100): Supreme Platinum-Gold & Diamond Emperor Mega-Crown */}
          {clamped >= 4 && (
            <svg viewBox="0 0 264 114" className="w-[194px] h-[84px] -translate-y-[2px]">
              <defs>
                <linearGradient id="mcProGold4" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="16%" stopColor="#FEF9C3" />
                  <stop offset="45%" stopColor="#FACC15" />
                  <stop offset="78%" stopColor="#D97706" />
                  <stop offset="100%" stopColor="#5C1D04" />
                </linearGradient>
                <linearGradient id="mcProBand4" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#7C2D12" />
                  <stop offset="18%" stopColor="#F59E0B" />
                  <stop offset="50%" stopColor="#FFFFFF" />
                  <stop offset="82%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#7C2D12" />
                </linearGradient>
                <radialGradient id="mcVelvetRed4" cx="50%" cy="25%" r="72%">
                  <stop offset="0%" stopColor="#FB7185" />
                  <stop offset="45%" stopColor="#DC2626" />
                  <stop offset="100%" stopColor="#450A0A" />
                </radialGradient>
                <linearGradient id="mcDiamond4" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="35%" stopColor="#E0F2FE" />
                  <stop offset="70%" stopColor="#38BDF8" />
                  <stop offset="100%" stopColor="#1D4ED8" />
                </linearGradient>
              </defs>
              {/* Multi-Layered Imperial Golden Eagle Wings */}
              <path
                d="M50 86 C16 78, 2 52, 10 20 C22 32, 34 38, 52 44 Z"
                fill="url(#mcProGold4)"
                stroke="#451A03"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <path
                d="M46 72 C22 64, 12 46, 18 30 M44 58 C26 52, 18 40, 24 30"
                fill="none"
                stroke="#FFFBEB"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path
                d="M214 86 C248 78, 262 52, 254 20 C242 32, 230 38, 212 44 Z"
                fill="url(#mcProGold4)"
                stroke="#451A03"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <path
                d="M218 72 C242 64, 252 46, 246 30 M220 58 C238 52, 246 40, 240 30"
                fill="none"
                stroke="#FFFBEB"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              {/* Imperial Crimson Velvet Cushion */}
              <path d="M62 84 C64 26, 200 26, 202 84 Z" fill="url(#mcVelvetRed4)" stroke="#FEF08A" strokeWidth="2.2" />
              {/* Quadruple Pearl-Beaded Emperor Arches */}
              <path d="M74 82 C82 32, 132 24, 132 24 C132 24, 182 32, 190 82" fill="none" stroke="url(#mcProGold4)" strokeWidth="7" />
              <path d="M74 82 C82 32, 132 24, 132 24 C132 24, 182 32, 190 82" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="2 6.5" strokeLinecap="round" />
              <line x1="132" y1="24" x2="132" y2="82" stroke="url(#mcProGold4)" strokeWidth="7" />
              {/* 7-Point Sculpted Diamond Emperor Crown Body */}
              <path
                d="M48 86 L36 38 C52 48, 66 56, 76 56 L96 26 L116 48 L132 28 L148 48 L168 26 L188 56 C198 56, 212 48, 228 38 L216 86 Z"
                fill="url(#mcProGold4)"
                stroke="#451A03"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              {/* Specular Gold Engraving */}
              <path
                d="M56 78 L46 47 C60 54, 72 60, 82 60 L98 36 L132 58 L166 36 L182 60 C192 60, 204 54, 218 47 L208 78"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1.5"
                opacity="0.85"
              />
              {/* Radiant Crown-Topper Faceted Imperial Diamond */}
              <polygon
                points="132,3 145,19 132,37 119,19"
                fill="url(#mcDiamond4)"
                stroke="#FFFFFF"
                strokeWidth="2.2"
              />
              <polygon points="132,8 139,19 132,25 125,19" fill="#FFFFFF" opacity="0.85" />
              {/* Crown Tip Rubies & Emeralds */}
              <circle cx="36" cy="34" r="6" fill="#EF4444" stroke="#FEF9C3" strokeWidth="1.8" />
              <circle cx="96" cy="23" r="6.5" fill="#10B981" stroke="#FEF9C3" strokeWidth="1.8" />
              <circle cx="168" cy="23" r="6.5" fill="#10B981" stroke="#FEF9C3" strokeWidth="1.8" />
              <circle cx="228" cy="34" r="6" fill="#EF4444" stroke="#FEF9C3" strokeWidth="1.8" />
              {/* Curved 3D Metallic Emperor Base Band */}
              <path
                d="M42 80 Q132 91 222 80 L218 99 Q132 110 46 99 Z"
                fill="url(#mcProBand4)"
                stroke="#451A03"
                strokeWidth="3"
              />
              <path d="M50 85 Q132 95 214 85" fill="none" stroke="#FFFFFF" strokeWidth="1.6" opacity="0.85" />
              {/* Band Faceted Diamond, Rubies & Emeralds */}
              <polygon points="132,80 144,91 132,102 120,91" fill="url(#mcDiamond4)" stroke="#FFFFFF" strokeWidth="2" />
              <polygon points="132,84 138,91 132,95 126,91" fill="#FFFFFF" opacity="0.7" />
              <circle cx="94" cy="91" r="6" fill="#EF4444" stroke="#FEF9C3" strokeWidth="1.6" />
              <circle cx="170" cy="91" r="6" fill="#EF4444" stroke="#FEF9C3" strokeWidth="1.6" />
              <circle cx="66" cy="89" r="4.8" fill="#22C55E" stroke="#FEF9C3" strokeWidth="1.5" />
              <circle cx="198" cy="89" r="4.8" fill="#22C55E" stroke="#FEF9C3" strokeWidth="1.5" />
              {/* Twinkling Star Glints */}
              <GemSparkle cx={132} cy={12} r={10} delay="0s" />
              <GemSparkle cx={96} cy={23} r={6} delay="0.35s" />
              <GemSparkle cx={168} cy={23} r={6} delay="0.75s" />
              <GemSparkle cx={132} cy={90} r={7.5} delay="0.55s" />
            </svg>
          )}
        </div>
      </div>

      {/* ==================== LUXURY SIDE WINGS & JEWELED FILIGREE BRACKETS (BET 10, 50, 100) ==================== */}
      {clamped >= 2 && (
        <>
          {/* Left 3D Sculpted Gold Wing Attachment */}
          <div
            key={`wing-l-${clamped}-${upgradeKey}`}
            className="pointer-events-none absolute -left-4 top-[25%] z-20 animate-mc-crown-drop"
            style={{ filter: `drop-shadow(0 0 12px ${tier.crownGlow}) drop-shadow(0 4px 6px rgba(0,0,0,0.8))` }}
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 46 136"
              className={clamped >= 4 ? 'w-8 h-32' : clamped >= 3 ? 'w-7 h-28' : 'w-6 h-24'}
            >
              <defs>
                <linearGradient id="mcProWingL" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="32%" stopColor="#FEF08A" />
                  <stop offset="68%" stopColor="#D97706" />
                  <stop offset="100%" stopColor="#5C2705" />
                </linearGradient>
              </defs>
              {/* Layered Golden Feathers */}
              <path
                d="M44 10 C18 14, 4 30, 8 52 C2 64, 8 82, 16 94 C12 104, 24 120, 44 128 L44 102 C30 92, 26 76, 30 62 C24 46, 30 30, 44 20 Z"
                fill="url(#mcProWingL)"
                stroke="#451A03"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <path
                d="M38 24 C20 30, 16 44, 20 56 M36 74 C22 82, 24 98, 38 110"
                fill="none"
                stroke="#FFFBEB"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              {/* Faceted Side Gem */}
              <polygon
                points="21,54 29,66 21,78 13,66"
                fill={clamped >= 4 ? '#38BDF8' : clamped >= 3 ? '#EF4444' : '#10B981'}
                stroke="#FFFBEB"
                strokeWidth="1.8"
              />
              <GemSparkle cx={21} cy={62} r={5} delay="0.3s" />
            </svg>
          </div>

          {/* Right 3D Sculpted Gold Wing Attachment */}
          <div
            key={`wing-r-${clamped}-${upgradeKey}`}
            className="pointer-events-none absolute -right-4 top-[25%] z-20 animate-mc-crown-drop"
            style={{ filter: `drop-shadow(0 0 12px ${tier.crownGlow}) drop-shadow(0 4px 6px rgba(0,0,0,0.8))` }}
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 46 136"
              className={`${clamped >= 4 ? 'w-8 h-32' : clamped >= 3 ? 'w-7 h-28' : 'w-6 h-24'} -scale-x-100`}
            >
              <defs>
                <linearGradient id="mcProWingR" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="32%" stopColor="#FEF08A" />
                  <stop offset="68%" stopColor="#D97706" />
                  <stop offset="100%" stopColor="#5C2705" />
                </linearGradient>
              </defs>
              <path
                d="M44 10 C18 14, 4 30, 8 52 C2 64, 8 82, 16 94 C12 104, 24 120, 44 128 L44 102 C30 92, 26 76, 30 62 C24 46, 30 30, 44 20 Z"
                fill="url(#mcProWingR)"
                stroke="#451A03"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <path
                d="M38 24 C20 30, 16 44, 20 56 M36 74 C22 82, 24 98, 38 110"
                fill="none"
                stroke="#FFFBEB"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <polygon
                points="21,54 29,66 21,78 13,66"
                fill={clamped >= 4 ? '#38BDF8' : clamped >= 3 ? '#EF4444' : '#10B981'}
                stroke="#FFFBEB"
                strokeWidth="1.8"
              />
              <GemSparkle cx={21} cy={62} r={5} delay="0.7s" />
            </svg>
          </div>
        </>
      )}
    </>
  );
};
