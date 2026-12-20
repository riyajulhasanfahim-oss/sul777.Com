import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  Clock,
  Heart,
  Image as ImageIcon,
  Info,
  Link2,
  Lock,
  MailOpen,
  RotateCcw,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { Language } from '../../types/jaya9';
import { playSuperAceSfx } from '../../utils/superAceAudio';

export type JiliDrawerPanelId =
  | 'backpack'
  | 'mission'
  | 'winmore'
  | 'tournament'
  | 'highlights'
  | 'bell'
  | null;

type WinMoreTab =
  | 'events'
  | 'top50'
  | 'freegift'
  | 'youmaylike'
  | 'favorites'
  | 'features';

interface HighlightRecord {
  id: number;
  amount: number;
  mult: number;
}

interface SuperAceJiliSidebarProps {
  language: Language;
  drawerOpen: boolean;
  activePanel: JiliDrawerPanelId;
  totalBet: number;
  spinCount: number;
  comboHits: number;
  playerLevel: number;
  highlights: HighlightRecord[];
  onCloseDrawer: () => void;
  onSelectPanel: (panel: JiliDrawerPanelId) => void;
  onAwardFreeSpins: (count: number) => void;
  onAwardBalance: (amount: number) => void;
}

const JiliGoldLogo: React.FC<{ className?: string }> = ({ className = 'text-xl' }) => (
  <span
    className={`font-serif font-black tracking-wide select-none bg-gradient-to-b from-[#FEF08A] via-[#FACC15] to-[#B45309] bg-clip-text text-transparent ${className}`}
    style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.9))' }}
  >
    JILI
  </span>
);

const SuperAceThumbBadge: React.FC<{ size?: 'sm' | 'md' }> = ({ size = 'sm' }) => (
  <div
    className={`${
      size === 'sm' ? 'w-11 h-11 rounded-md' : 'w-full aspect-square rounded-lg'
    } relative overflow-hidden border border-[#FACC15]/80 bg-[#052E16] shadow-md shrink-0`}
  >
    <img
      src="/assets/aistudio/unnamed__1__7889bb12.png"
      alt="Super Ace"
      className="w-full h-full object-cover"
    />
  </div>
);

const FreeGameCardArt: React.FC<{ locked?: boolean }> = ({ locked }) => (
  <div
    className={`w-[58px] h-[74px] rounded-md border border-[#7DD3FC]/80 bg-gradient-to-b from-[#0EA5E9] via-[#0284C7] to-[#0C4A6E] p-1 flex flex-col items-center justify-between shadow-lg shrink-0 relative overflow-hidden ${
      locked ? 'opacity-55 saturate-75' : ''
    }`}
  >
    <span className="text-[8px] text-[#FEF08A] leading-none">★</span>
    <svg viewBox="0 0 64 46" className="w-11 h-9 drop-shadow">
      <path
        d="M8 38 L4 12 L20 23 L32 6 L44 23 L60 12 L56 38 Z"
        fill="#DC2626"
        stroke="#FEF08A"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M14 38 L22 18 L32 30 L42 18 L50 38 Z" fill="#FACC15" />
      <circle cx="4" cy="10" r="3.5" fill="#FEF08A" />
      <circle cx="32" cy="5" r="4" fill="#FEF08A" />
      <circle cx="60" cy="10" r="3.5" fill="#FEF08A" />
    </svg>
    <span className="w-full text-center py-[1px] rounded bg-[#082F49]/90 text-[7px] font-display font-black tracking-tight text-white">
      FREE GAME
    </span>
  </div>
);

const TreasureChestArt: React.FC<{
  theme: 'green' | 'blue' | 'purple' | 'red';
  locked: boolean;
}> = ({ theme, locked }) => {
  const bodyColors = {
    green: { main: '#166534', lid: '#22C55E', rim: '#D97706' },
    blue: { main: '#1E3A8A', lid: '#2563EB', rim: '#F59E0B' },
    purple: { main: '#581C87', lid: '#9333EA', rim: '#FACC15' },
    red: { main: '#991B1B', lid: '#DC2626', rim: '#FACC15' },
  }[theme];

  return (
    <div className="relative w-24 h-20 flex items-center justify-center">
      <div className="absolute inset-2 rounded-full bg-amber-400/20 blur-md" aria-hidden="true" />
      <svg viewBox="0 0 96 78" className="w-full h-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.85)]">
        <rect
          x="12"
          y="34"
          width="72"
          height="36"
          rx="6"
          fill={bodyColors.main}
          stroke={bodyColors.rim}
          strokeWidth="4"
        />
        <path
          d="M10 34 C12 14, 84 14, 86 34 Z"
          fill={bodyColors.lid}
          stroke={bodyColors.rim}
          strokeWidth="4"
        />
        <rect x="26" y="18" width="8" height="52" fill={bodyColors.rim} opacity="0.85" />
        <rect x="62" y="18" width="8" height="52" fill={bodyColors.rim} opacity="0.85" />
        <rect x="41" y="31" width="14" height="14" rx="3" fill="#FEF08A" stroke="#92400E" strokeWidth="2" />
      </svg>
      {locked && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-10 h-11 flex flex-col items-center justify-center drop-shadow-[0_4px_8px_rgba(0,0,0,0.9)]">
            <div className="w-6 h-4 rounded-t-full border-[3.5px] border-b-0 border-slate-200 -mb-0.5" />
            <div className="w-8 h-7 rounded-md bg-gradient-to-b from-[#FEF08A] via-[#F59E0B] to-[#B45309] border border-amber-100 flex items-center justify-center">
              <div className="w-1.5 h-2.5 rounded-full bg-[#451A03]" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Exact Top 50 Multiplier & Winnings datasets matching Screenshot 123506
const TOP_50_ROWS = [
  { rank: 1, date: 'Dec. 10', name: '*5729', mult: '9936x', win: '993,600.00' },
  { rank: 2, date: 'Dec. 11', name: '*5305', mult: '9918x', win: '991,800.00' },
  { rank: 3, date: 'Dec. 11', name: '*7523', mult: '9832x', win: '983,200.00' },
  { rank: 4, date: 'Dec. 11', name: '*9772', mult: '9777x', win: '977,700.00' },
  { rank: 5, date: 'Dec. 09', name: '*5854', mult: '9762x', win: '976,200.00' },
  { rank: 6, date: 'Dec. 08', name: '*3130', mult: '9668x', win: '966,800.00' },
  { rank: 7, date: 'Dec. 08', name: '*3413', mult: '9660x', win: '966,000.00' },
  { rank: 8, date: 'Dec. 11', name: '*8214', mult: '9540x', win: '954,000.00' },
  { rank: 9, date: 'Dec. 10', name: '*6049', mult: '9415x', win: '941,500.00' },
  { rank: 10, date: 'Dec. 09', name: '*2198', mult: '9302x', win: '930,200.00' },
  { rank: 11, date: 'Dec. 08', name: '*4481', mult: '9188x', win: '918,800.00' },
  { rank: 12, date: 'Dec. 07', name: '*7720', mult: '9045x', win: '904,500.00' },
];

// Exact Highlights rows matching Screenshot 123542
const HIGHLIGHTS_TOP_WINS = [
  { rank: 1, id: '****903', win: '587,100.000', mult: '9936x' },
  { rank: 2, id: '****220', win: '551,400.000', mult: '9918x' },
  { rank: 3, id: '****423', win: '349,800.000', mult: '9832x' },
  { rank: 4, id: '****954', win: '316,600.000', mult: '9777x' },
  { rank: 5, id: '****599', win: '301,180.000', mult: '9762x' },
  { rank: 6, id: '****198', win: '287,230.000', mult: '9668x' },
  { rank: 7, id: '****228', win: '279,400.000', mult: '9660x' },
  { rank: 8, id: '****220', win: '274,900.000', mult: '9512x' },
  { rank: 9, id: '****187', win: '245,718.000', mult: '9408x' },
];

const YOU_MAY_LIKE_GAMES = [
  {
    id: 'super-ace-classic',
    title: 'SuperAce',
    players: 25000,
    hot: true,
    accent: 'from-[#22C55E] via-[#84CC16] to-[#14532D]',
    badge: 'CROWN',
    stats: null as null | { mult: string; win: string },
  },
  {
    id: 'super-ace-deluxe',
    title: 'SuperAce GO',
    players: 24550,
    hot: false,
    accent: 'from-[#10B981] via-[#F59E0B] to-[#064E3B]',
    badge: 'EX WILD',
    stats: { mult: '6000X', win: '1118918' },
  },
  {
    id: 'fortune-garuda-500',
    title: 'FORTUNE GARUDA 500',
    players: 24654,
    hot: true,
    accent: 'from-[#F59E0B] via-[#DC2626] to-[#451A03]',
    badge: 'JACKPOT',
    stats: null,
  },
  {
    id: 'fortune-garuda-1000',
    title: 'FORTUNE GARUDA 1000',
    players: 24723,
    hot: true,
    accent: 'from-[#7C3AED] via-[#F59E0B] to-[#3B0764]',
    badge: '1000X',
    stats: null,
  },
  {
    id: 'money-coming-jili',
    title: 'Money Coming',
    players: 23890,
    hot: false,
    accent: 'from-[#16A34A] via-[#22C55E] to-[#052E16]',
    badge: '100$',
    stats: null,
  },
  {
    id: 'joker-jili',
    title: 'Super Joker',
    players: 22940,
    hot: false,
    accent: 'from-[#06B6D4] via-[#A855F7] to-[#1E1B4B]',
    badge: 'WILD',
    stats: null,
  },
];

// Custom 3D-style SVG Sidebar Icons matching Screenshot 123430
const SidebarIconSvg: React.FC<{ id: Exclude<JiliDrawerPanelId, null> }> = ({ id }) => {
  if (id === 'backpack') {
    return (
      <svg viewBox="0 0 48 48" className="w-9 h-9 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
        <path d="M16 14 C16 6, 32 6, 32 14" fill="none" stroke="#FACC15" strokeWidth="3.5" />
        <rect x="10" y="13" width="28" height="28" rx="7" fill="#D97706" stroke="#FEF08A" strokeWidth="2" />
        <rect x="14" y="25" width="20" height="12" rx="3" fill="#B45309" stroke="#FDE047" strokeWidth="1.5" />
        <rect x="21" y="21" width="6" height="6" rx="1.5" fill="#FEF08A" />
      </svg>
    );
  }
  if (id === 'mission') {
    return (
      <svg viewBox="0 0 48 48" className="w-9 h-9 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
        <rect x="11" y="9" width="26" height="32" rx="4" fill="#FDE68A" stroke="#B45309" strokeWidth="2.5" />
        <rect x="18" y="5" width="12" height="7" rx="2" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.5" />
        <path d="M16 25 L22 31 L34 17" fill="none" stroke="#16A34A" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (id === 'winmore') {
    return (
      <svg viewBox="0 0 48 48" className="w-9 h-9 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
        <rect x="8" y="22" width="32" height="18" rx="3" fill="#B91C1C" stroke="#FACC15" strokeWidth="2.5" />
        <path d="M8 22 C10 11, 38 11, 40 22 Z" fill="#DC2626" stroke="#FEF08A" strokeWidth="2" />
        <circle cx="18" cy="21" r="4" fill="#FACC15" />
        <circle cx="24" cy="19" r="4.5" fill="#FEF08A" />
        <circle cx="30" cy="21" r="4" fill="#FACC15" />
        <rect x="21" y="25" width="6" height="6" rx="1.5" fill="#FEF08A" />
      </svg>
    );
  }
  if (id === 'tournament') {
    return (
      <svg viewBox="0 0 48 48" className="w-9 h-9 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
        <path d="M13 10 H35 V21 C35 28, 30 32, 24 32 C18 32, 13 28, 13 21 Z" fill="#FACC15" stroke="#92400E" strokeWidth="2" />
        <path d="M13 13 H8 C8 20, 10 24, 14 24" fill="none" stroke="#FEF08A" strokeWidth="2.8" />
        <path d="M35 13 H40 C40 20, 38 24, 34 24" fill="none" stroke="#FEF08A" strokeWidth="2.8" />
        <rect x="21" y="32" width="6" height="6" fill="#D97706" />
        <rect x="15" y="37" width="18" height="4" rx="1.5" fill="#F59E0B" />
        <polygon points="24,14 25.8,18.2 30.3,18.5 26.8,21.4 27.9,25.8 24,23.3 20.1,25.8 21.2,21.4 17.7,18.5 22.2,18.2" fill="#DC2626" />
      </svg>
    );
  }
  if (id === 'highlights') {
    return (
      <svg viewBox="0 0 48 48" className="w-9 h-9 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
        <path d="M12 34 C6 26, 7 15, 14 10" fill="none" stroke="#FACC15" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="3 3" />
        <path d="M36 34 C42 26, 41 15, 34 10" fill="none" stroke="#FACC15" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="3 3" />
        <circle cx="24" cy="23" r="11" fill="#FACC15" stroke="#FEF08A" strokeWidth="2" />
        <polygon points="21,17 31,23 21,29" fill="#451A03" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className="w-9 h-9 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
      <path d="M24 8 C16 8, 12 15, 12 24 L9 32 H39 L36 24 C36 15, 32 8, 24 8 Z" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2" />
      <circle cx="24" cy="35" r="4" fill="#B45309" stroke="#FEF08A" strokeWidth="1.5" />
    </svg>
  );
};

export const SuperAceJiliSidebar: React.FC<SuperAceJiliSidebarProps> = ({
  drawerOpen,
  activePanel,
  totalBet,
  spinCount,
  comboHits,
  playerLevel,
  highlights,
  onCloseDrawer,
  onSelectPanel,
  onAwardFreeSpins,
  onAwardBalance,
}) => {
  const [backpackTab, setBackpackTab] = useState<'this' | 'other' | 'msg'>('this');
  const [richCards, setRichCards] = useState<number>(0);

  const [missionTab, setMissionTab] = useState<'missions' | 'assigned' | 'future'>('missions');
  const [claimedMissions, setClaimedMissions] = useState<number[]>([]);
  const [countdownSecs, setCountdownSecs] = useState(17 * 3600 + 24 * 60 + 48);

  const [winMoreTab, setWinMoreTab] = useState<WinMoreTab>('top50');
  const [top50Mode, setTop50Mode] = useState<'multiplier' | 'winnings'>('multiplier');
  const [top50Scope, setTop50Scope] = useState<'this' | 'all'>('this');
  const [claimedGifts, setClaimedGifts] = useState<number[]>([]);
  const [likedGames, setLikedGames] = useState<string[]>(['super-ace-classic']);

  const [highlightsTab, setHighlightsTab] = useState<'my' | 'top' | 'mult'>('top');
  const [toastText, setToastText] = useState<string | null>(null);

  const [bellMessages, setBellMessages] = useState<
    Array<{ id: string; title: string; date: string; unread: boolean; selected: boolean }>
  >([
    {
      id: 'bell-1',
      title: 'Discover this must-play game!',
      date: '12/12/2026',
      unread: true,
      selected: false,
    },
  ]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdownSecs((s) => (s > 0 ? s - 1 : 24 * 3600));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const showToast = (msg: string) => {
    setToastText(msg);
    window.setTimeout(() => {
      setToastText((curr) => (curr === msg ? null : curr));
    }, 1900);
  };

  const cdHours = Math.floor(countdownSecs / 3600);
  const cdMins = Math.floor((countdownSecs % 3600) / 60);

  const allBellSelected =
    bellMessages.length > 0 && bellMessages.every((m) => m.selected);
  const hasUnreadBell = bellMessages.some((m) => m.unread);

  const sidebarItems: Array<{ id: Exclude<JiliDrawerPanelId, null>; label: string }> = [
    { id: 'backpack', label: 'Backpack' },
    { id: 'mission', label: 'Mission' },
    { id: 'winmore', label: 'WIN MORE' },
    { id: 'tournament', label: 'Tournament' },
    { id: 'highlights', label: 'HIGHLIGHTS' },
    { id: 'bell', label: 'JILI Bell' },
  ];

  return (
    <>
      {/* === LEFT JILI VERTICAL DRAWER (matches Screenshot 123430) === */}
      {(drawerOpen || activePanel) && (
        <>
          <div
            className={`absolute inset-y-0 left-0 z-40 w-[74px] bg-gradient-to-b from-[#0A0908]/92 via-[#0E0D0B]/88 to-[#0B0A08]/92 backdrop-blur-[2px] border-r border-amber-400/20 flex flex-col items-center pt-2.5 pb-4 px-1 transition-opacity ${
              activePanel ? 'opacity-65 pointer-events-none' : 'opacity-100'
            }`}
          >
            <JiliGoldLogo className="text-[22px] leading-none mb-2" />

            <div className="w-full flex flex-col items-center gap-2">
              {sidebarItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playSuperAceSfx('button');
                    if (item.id === 'winmore') setWinMoreTab('top50');
                    onSelectPanel(item.id);
                  }}
                  className="relative w-full py-0.5 rounded-lg hover:bg-white/10 active:scale-95 flex flex-col items-center transition-all cursor-pointer"
                >
                  <div className="relative">
                    <SidebarIconSvg id={item.id} />
                    {item.id === 'bell' && hasUnreadBell && (
                      <span className="absolute top-0 right-0 w-2.5 h-2.5 rounded-full bg-red-500 border border-white" />
                    )}
                  </div>
                  <span
                    className="text-[9.5px] font-bold text-[#F5EBD6] leading-tight text-center tracking-tight -mt-0.5"
                    style={{ textShadow: '0 1px 2px rgba(0,0,0,0.95)' }}
                  >
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Collapse Arrow Tab (<) sticking out of left drawer right edge */}
          {drawerOpen && !activePanel && (
            <button
              type="button"
              onClick={() => {
                playSuperAceSfx('button');
                onCloseDrawer();
              }}
              aria-label="Close JILI Sidebar"
              className="absolute left-[74px] top-[13.5%] z-40 w-6 h-12 rounded-r-xl bg-gradient-to-b from-[#6B5028]/95 via-[#4A3416]/95 to-[#2D1F0D]/95 border-y border-r border-[#C9A055]/85 flex items-center justify-center text-[#FEF08A] shadow-[2px_4px_12px_rgba(0,0,0,0.75)] hover:brightness-110 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.8]" />
            </button>
          )}
        </>
      )}

      {/* === ACTIVE MODAL OVERLAYS (exact bronze-gold JILI frames matching Screenshots 123457..123549) === */}
      {activePanel && (
        <div
          className="absolute inset-0 z-50 bg-black/55 flex items-center justify-center px-1.5 pt-[15%] pb-[17.5%]"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              playSuperAceSfx('button');
              onSelectPanel(null);
            }
          }}
        >
          {/* ================= 1. BACKPACK MODAL (Screenshot 123457) ================= */}
          {activePanel === 'backpack' && (
            <div className="w-full h-full rounded-[6px] border border-[#B68D40]/90 bg-[#141315]/94 shadow-[0_14px_40px_rgba(0,0,0,0.95)] flex flex-col overflow-hidden text-white">
              <div className="relative h-10 shrink-0 bg-gradient-to-b from-[#1E1C1A] to-[#121110] border-b border-[#6E5629]/70 flex items-center justify-center px-3">
                <div className="absolute left-3">
                  <JiliGoldLogo className="text-lg" />
                </div>
                <h3 className="font-display font-bold text-lg text-[#E6CE9A] tracking-wide">
                  Backpack
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    playSuperAceSfx('button');
                    onSelectPanel(null);
                  }}
                  aria-label="Close"
                  className="absolute right-2.5 text-[#D6C7A3] hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5 stroke-[2.8]" />
                </button>
              </div>

              <div className="flex-1 min-h-0 flex">
                {/* Left Bronze Tab Rail */}
                <div className="w-[24%] shrink-0 bg-gradient-to-b from-[#2A2316]/90 to-[#1A160E]/95 border-r border-[#6E5629]/55 flex flex-col pt-1 text-right">
                  {(
                    [
                      { id: 'this', label: 'This Game' },
                      { id: 'other', label: 'Other Games' },
                      { id: 'msg', label: 'Message' },
                    ] as const
                  ).map((tab) => {
                    const active = backpackTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          playSuperAceSfx('button');
                          setBackpackTab(tab.id);
                        }}
                        className={`px-2 py-3 text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
                          active
                            ? 'bg-gradient-to-r from-[#382C17]/75 via-[#7A5B2A]/85 to-[#B68D40]/95 border-r-2 border-[#FEF08A] text-white'
                            : 'text-[#9E9480] hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Right Backpack Body */}
                <div className="flex-1 min-w-0 flex flex-col p-2">
                  <div className="rounded bg-gradient-to-r from-[#3D3118]/80 via-[#6B5425]/70 to-[#3D3118]/80 border border-[#8E7034]/45 px-2.5 py-1.5 text-center text-[11px] font-medium text-[#FACC15] leading-snug">
                    Click Rich Card icon to use. It disappears when expired.
                  </div>

                  {backpackTab === 'this' && richCards > 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center gap-3 p-3">
                      <button
                        type="button"
                        onClick={() => {
                          playSuperAceSfx('freeSpinTrigger');
                          setRichCards((c) => Math.max(0, c - 1));
                          onAwardFreeSpins(5);
                          showToast('Rich Card Activated! +5 Free Games');
                          onSelectPanel(null);
                        }}
                        className="flex flex-col items-center gap-2 p-3 rounded-xl bg-amber-500/15 border border-amber-300/70 hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                      >
                        <FreeGameCardArt />
                        <span className="text-xs font-bold text-amber-200">
                          SuperAce Rich Card ×{richCards}
                        </span>
                        <span className="px-3 py-1 rounded bg-emerald-600 text-[11px] font-bold text-white">
                          Tap to Use (+5 Free Games)
                        </span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
                      <div className="w-12 h-12 rounded-full bg-white/15 flex items-center justify-center mb-3">
                        <svg viewBox="0 0 40 40" className="w-9 h-9 text-slate-300/75">
                          <circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeWidth="2.8" />
                          <circle cx="14" cy="15.5" r="2" fill="currentColor" />
                          <circle cx="26" cy="15.5" r="2" fill="currentColor" />
                          <path d="M13 27 Q20 21 27 27" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
                        </svg>
                      </div>
                      <p className="text-sm font-medium text-[#E5E0D5] leading-snug">
                        {backpackTab === 'msg'
                          ? 'No backpack system messages yet.'
                          : 'No Rich Card\nin your backpack.'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= 2. DAILY MISSION MODAL (Screenshot 123502) ================= */}
          {activePanel === 'mission' && (
            <div className="w-full h-full rounded-[6px] border border-[#B68D40]/90 bg-[#141315]/94 shadow-[0_14px_40px_rgba(0,0,0,0.95)] flex flex-col overflow-hidden text-white">
              <div className="relative h-10 shrink-0 bg-gradient-to-b from-[#1E1C1A] to-[#121110] border-b border-[#6E5629]/70 flex items-center justify-center px-3">
                <h3 className="font-display font-bold text-lg text-[#E6CE9A] tracking-wide">
                  Daily Mission
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    playSuperAceSfx('button');
                    onSelectPanel(null);
                  }}
                  aria-label="Close"
                  className="absolute right-2.5 text-[#D6C7A3] hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5 stroke-[2.8]" />
                </button>
              </div>

              <div className="flex-1 min-h-0 flex">
                {/* Left Rail */}
                <div className="w-[24%] shrink-0 bg-gradient-to-b from-[#2A2316]/90 to-[#1A160E]/95 border-r border-[#6E5629]/55 flex flex-col pt-1 text-right">
                  {(
                    [
                      { id: 'missions', label: 'Missions' },
                      { id: 'assigned', label: 'Assigned\nMissions' },
                      { id: 'future', label: 'Future\nMissions' },
                    ] as const
                  ).map((tab) => {
                    const active = missionTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          playSuperAceSfx('button');
                          setMissionTab(tab.id);
                        }}
                        className={`px-2 py-3 text-[11px] font-bold leading-tight whitespace-pre-line transition-colors cursor-pointer ${
                          active
                            ? 'bg-gradient-to-r from-[#382C17]/75 via-[#7A5B2A]/85 to-[#B68D40]/95 border-r-2 border-[#FEF08A] text-white'
                            : 'text-[#9E9480] hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Right Missions List */}
                <div className="flex-1 min-w-0 flex flex-col p-2 gap-2 overflow-y-auto">
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold">
                      <span className="text-[#4ADE80]">Countdown</span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/50 border border-amber-400/30 text-[#FACC15] text-[11px] tabular-nums">
                        <Clock className="w-3 h-3" />0 D {String(cdHours).padStart(2, '0')} H{' '}
                        {String(cdMins).padStart(2, '0')} M
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        showToast('Complete bet milestones to earn FREE GAME Rich Cards!')
                      }
                      aria-label="Mission Info"
                      className="w-5 h-5 rounded-full bg-white/10 border border-amber-200/40 flex items-center justify-center text-amber-200 cursor-pointer"
                    >
                      <Info className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {missionTab === 'missions' ? (
                    [
                      { tier: 1, target: 700 },
                      { tier: 2, target: 1100 },
                      { tier: 3, target: 1900 },
                    ].map((m) => {
                      const isUnlocked = m.tier === 1 || claimedMissions.includes(m.tier - 1);
                      const isClaimed = claimedMissions.includes(m.tier);
                      const progress = Math.min(m.target, Math.floor(totalBet));
                      const pct = Math.min(100, Math.round((progress / m.target) * 100));
                      const canClaim = isUnlocked && !isClaimed && progress >= m.target;

                      return (
                        <div
                          key={m.tier}
                          className={`relative rounded-md border border-[#7E6C48]/55 bg-gradient-to-b from-[#3A352E]/90 to-[#27241F]/95 p-2.5 flex items-center justify-between gap-2 overflow-hidden ${
                            !isUnlocked ? 'opacity-70' : ''
                          }`}
                        >
                          {/* Diagonal Purple-Gold JILI Corner Ribbon */}
                          <div className="absolute -left-5 top-1.5 -rotate-45 bg-gradient-to-r from-[#5B21B6] via-[#7C3AED] to-[#4C1D95] px-5 py-[1px] border-y border-amber-300/60 shadow">
                            <span className="font-serif font-black text-[8px] text-[#FEF08A] tracking-wider">
                              JILI
                            </span>
                          </div>

                          <div className="flex-1 min-w-0 pl-3 pt-1">
                            <div className="text-[13px] font-bold text-white leading-tight">
                              Total bet over {m.target}
                            </div>

                            {/* Progress Bar */}
                            <div className="mt-2 relative h-4 rounded-full bg-[#1C1A17] border border-white/15 overflow-hidden flex items-center justify-center">
                              <div
                                className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#CA8A04] to-[#FACC15] transition-all"
                                style={{ width: `${pct}%` }}
                              />
                              <span className="relative z-10 text-[10px] font-bold text-white tabular-nums drop-shadow">
                                ({progress}/{m.target})
                              </span>
                            </div>

                            <div className="mt-1.5 flex items-center justify-between">
                              <span className="text-[11px] font-semibold text-[#D4A72C]">
                                JILI Slot Games
                              </span>
                              {canClaim ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    playSuperAceSfx('bigWin');
                                    setClaimedMissions((prev) => [...prev, m.tier]);
                                    setRichCards((c) => c + 1);
                                    onAwardFreeSpins(5);
                                    showToast('Mission Complete! +5 Free Games & Rich Card!');
                                  }}
                                  className="px-2 py-0.5 rounded bg-emerald-500 text-[10px] font-black text-white shadow cursor-pointer"
                                >
                                  CLAIM
                                </button>
                              ) : isClaimed ? (
                                <span className="text-[10px] font-bold text-emerald-400">
                                  Claimed ✓
                                </span>
                              ) : (
                                <span className="w-4 h-4 rounded-full bg-white/10 text-[10px] text-amber-200 flex items-center justify-center">
                                  i
                                </span>
                              )}
                            </div>
                          </div>

                          <FreeGameCardArt locked={!isUnlocked} />

                          {/* Big Golden Padlock Overlay on Locked Tiers (matching Screenshot 123502) */}
                          {!isUnlocked && (
                            <div
                              className="absolute inset-0 bg-black/25 flex items-center justify-center pointer-events-none"
                              aria-hidden="true"
                            >
                              <div className="flex flex-col items-center drop-shadow-[0_4px_10px_rgba(0,0,0,0.9)]">
                                <div className="w-7 h-5 rounded-t-full border-[4px] border-b-0 border-[#FEF08A] -mb-0.5" />
                                <div className="w-10 h-8 rounded-md bg-gradient-to-b from-[#FEF9C3] via-[#FDE047] to-[#CA8A04] flex items-center justify-center">
                                  <Lock className="w-4 h-4 text-[#451A03] stroke-[3]" />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center text-xs text-slate-300 py-10 px-4">
                      <p>
                        {missionTab === 'assigned'
                          ? 'No special assigned missions right now. Complete Daily Missions first!'
                          : 'Next daily mission tier unlocks at 00:00 server time.'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= 3. WIN MORE MODAL (Screenshots 123506, 123510, 123514) ================= */}
          {activePanel === 'winmore' && (
            <div className="w-full h-full rounded-[6px] border border-[#B68D40]/90 bg-[#141315]/94 shadow-[0_14px_40px_rgba(0,0,0,0.95)] flex flex-col overflow-hidden text-white">
              <div className="relative h-10 shrink-0 bg-gradient-to-b from-[#1E1C1A] to-[#121110] border-b border-[#6E5629]/70 flex items-center justify-center px-3">
                <div className="absolute left-3">
                  <JiliGoldLogo className="text-lg" />
                </div>
                <h3 className="font-display font-bold text-lg text-[#E6CE9A] tracking-wide">
                  Win More
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    playSuperAceSfx('button');
                    onSelectPanel(null);
                  }}
                  aria-label="Close"
                  className="absolute right-2.5 text-[#D6C7A3] hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5 stroke-[2.8]" />
                </button>
              </div>

              <div className="flex-1 min-h-0 flex">
                {/* Left 6-Tab Rail matching Screenshots 123506 / 123510 / 123514 */}
                <div className="w-[24%] shrink-0 bg-gradient-to-b from-[#2A2316]/90 to-[#1A160E]/95 border-r border-[#6E5629]/55 flex flex-col pt-1 text-right">
                  {(
                    [
                      { id: 'events', label: 'Events', dot: true },
                      { id: 'top50', label: 'TOP 50', dot: false },
                      { id: 'freegift', label: 'Free Gift', dot: false },
                      { id: 'youmaylike', label: 'You May Like', dot: true },
                      { id: 'favorites', label: 'Favorites', dot: false },
                      { id: 'features', label: 'Features', dot: false },
                    ] as const
                  ).map((tab) => {
                    const active = winMoreTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          playSuperAceSfx('button');
                          setWinMoreTab(tab.id);
                        }}
                        className={`relative px-2 py-3 text-[11px] font-bold leading-tight transition-colors cursor-pointer ${
                          active
                            ? 'bg-gradient-to-r from-[#382C17]/75 via-[#7A5B2A]/85 to-[#B68D40]/95 border-r-2 border-[#FEF08A] text-white'
                            : 'text-[#9E9480] hover:text-white'
                        }`}
                      >
                        {tab.dot && (
                          <span className="absolute left-1.5 top-2.5 w-2.5 h-2.5 rounded-full bg-red-500 ring-2 ring-red-500/40" />
                        )}
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Right Win More Content */}
                <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
                  {/* --- TAB: TOP 50 (Screenshot 123506) --- */}
                  {winMoreTab === 'top50' && (
                    <div className="flex-1 min-h-0 flex flex-col p-2 gap-1.5">
                      <div className="grid grid-cols-2 gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            playSuperAceSfx('button');
                            setTop50Mode('multiplier');
                          }}
                          className={`py-1.5 px-1 rounded text-[10.5px] font-bold border transition-all cursor-pointer ${
                            top50Mode === 'multiplier'
                              ? 'bg-gradient-to-b from-[#A88642] to-[#6E5422] border-[#FEF08A]/70 text-white shadow'
                              : 'bg-[#262320] border-[#6E5629]/60 text-[#D6C7A3]'
                          }`}
                        >
                          Single-Game Multiplier
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            playSuperAceSfx('button');
                            setTop50Mode('winnings');
                          }}
                          className={`py-1.5 px-1 rounded text-[10.5px] font-bold border transition-all cursor-pointer ${
                            top50Mode === 'winnings'
                              ? 'bg-gradient-to-b from-[#A88642] to-[#6E5422] border-[#FEF08A]/70 text-white shadow'
                              : 'bg-[#262320] border-[#6E5629]/60 text-[#D6C7A3]'
                          }`}
                        >
                          Single-Game Winnings
                        </button>
                      </div>

                      {/* Dropdown: This Game */}
                      <button
                        type="button"
                        onClick={() => {
                          playSuperAceSfx('button');
                          setTop50Scope((s) => (s === 'this' ? 'all' : 'this'));
                        }}
                        className="shrink-0 w-full h-7 rounded bg-[#141315] border border-[#6E5629]/65 px-2.5 flex items-center justify-between text-xs font-semibold text-white cursor-pointer"
                      >
                        <span className="flex-1 text-center">
                          {top50Scope === 'this' ? 'This Game' : 'All JILI Games'}
                        </span>
                        <ChevronDown className="w-4 h-4 text-[#D4A72C]" />
                      </button>

                      {/* Table Header */}
                      <div className="grid grid-cols-[26px_64px_1fr] text-[10.5px] font-semibold text-[#9E9480] px-1.5 pt-0.5 shrink-0">
                        <span>No.</span>
                        <span className="text-center">Name</span>
                        <span className="text-center">Maximum Win</span>
                      </div>

                      {/* Scrollable Ranked Rows */}
                      <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-white/5 rounded bg-[#22201E]/75">
                        {TOP_50_ROWS.map((row) => (
                          <div
                            key={row.rank}
                            className="grid grid-cols-[26px_64px_1fr] items-center px-1.5 py-1.5 odd:bg-white/[0.03]"
                          >
                            <span className="text-xs font-bold text-slate-200 tabular-nums text-center">
                              {row.rank}
                            </span>
                            <div className="flex flex-col items-center leading-tight">
                              <span className="text-[10.5px] text-[#C8B288] font-medium">
                                {row.date}
                              </span>
                              <span className="text-[11px] font-bold text-white tabular-nums">
                                {row.name}
                              </span>
                            </div>
                            <div className="flex items-center justify-between pl-2 pr-2">
                              <SuperAceThumbBadge size="sm" />
                              <span className="font-display font-bold text-sm text-[#F5EFE0] tabular-nums">
                                {top50Mode === 'multiplier' ? row.mult : row.win}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Footer Date Range */}
                      <div className="shrink-0 pt-0.5 flex items-center gap-1 text-[10px] font-semibold text-[#4ADE80]">
                        <Clock className="w-3 h-3" />
                        <span>2026-12-7 ~ 2026-12-21</span>
                      </div>
                    </div>
                  )}

                  {/* --- TAB: FREE GIFT (Screenshot 123510) --- */}
                  {winMoreTab === 'freegift' && (
                    <div className="flex-1 min-h-0 flex flex-col p-2.5 gap-2.5 overflow-y-auto">
                      <div className="flex items-start justify-between gap-2 text-[11px] text-[#E5E0D5] leading-snug">
                        <p>
                          To receive the prize, place bets until the progress bar is full and
                          unlock more rewards by upgrading your LV level.
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            showToast(`Current Level: LV${playerLevel} (${spinCount} spins)`)
                          }
                          className="w-5 h-5 rounded-full bg-white/10 border border-amber-200/40 flex items-center justify-center text-amber-200 shrink-0 cursor-pointer"
                        >
                          <Info className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {(
                        [
                          { lv: 1, theme: 'green', reward: 50 },
                          { lv: 2, theme: 'blue', reward: 120 },
                          { lv: 3, theme: 'purple', reward: 250 },
                          { lv: 4, theme: 'red', reward: 500 },
                        ] as const
                      ).map((box) => {
                        const unlocked = playerLevel >= box.lv;
                        const claimed = claimedGifts.includes(box.lv);
                        return (
                          <div
                            key={box.lv}
                            className="rounded-md bg-[#0B0A0C]/90 border border-white/10 py-3 px-4 flex flex-col items-center gap-2 shadow-inner"
                          >
                            <span className="font-display font-bold text-sm text-[#E6CE9A]">
                              JILI LV {box.lv}
                            </span>
                            <TreasureChestArt theme={box.theme} locked={!unlocked} />
                            <button
                              type="button"
                              disabled={!unlocked || claimed}
                              onClick={() => {
                                playSuperAceSfx('bigWin');
                                setClaimedGifts((prev) => [...prev, box.lv]);
                                onAwardBalance(box.reward);
                                showToast(`JILI LV ${box.lv} Chest Claimed! +৳${box.reward}`);
                              }}
                              className={`w-[88%] py-2 rounded font-display font-bold text-sm border transition-all ${
                                unlocked && !claimed
                                  ? 'bg-gradient-to-b from-[#4ADE80] to-[#15803D] border-lime-200 text-white cursor-pointer hover:brightness-110'
                                  : 'bg-gradient-to-b from-[#6B5D45] to-[#463B2A] border-[#8A7757]/70 text-[#D4C7AE] cursor-not-allowed'
                              }`}
                            >
                              {claimed
                                ? 'Claimed ✓'
                                : unlocked
                                ? `Claim ৳${box.reward}`
                                : 'Need LV EXP'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* --- TAB: YOU MAY LIKE (Screenshot 123514) --- */}
                  {winMoreTab === 'youmaylike' && (
                    <div className="flex-1 min-h-0 flex flex-col p-2 gap-2 overflow-y-auto">
                      <div className="rounded bg-gradient-to-r from-[#3D3118]/80 via-[#6B5425]/70 to-[#3D3118]/80 border border-[#8E7034]/45 px-2.5 py-1.5 text-center text-xs font-bold text-[#FACC15]">
                        Click GAME to play now!
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 pb-2">
                        {YOU_MAY_LIKE_GAMES.map((g) => {
                          const isLiked = likedGames.includes(g.id);
                          return (
                            <div key={g.id} className="flex flex-col gap-1">
                              <div className="relative">
                                {g.hot && (
                                  <span className="absolute -top-1.5 right-1 z-20 px-1.5 py-0.5 rounded bg-gradient-to-r from-orange-500 to-red-600 text-[9px] font-black text-white shadow">
                                    HOT
                                  </span>
                                )}
                                {g.stats && (
                                  <div className="mb-1 rounded bg-[#232220]/95 border border-amber-400/40 px-1.5 py-1 text-center leading-tight">
                                    <div className="text-[8.5px] text-slate-200">
                                      Recent Highest Multiplier
                                    </div>
                                    <div className="text-[10.5px] font-black text-[#FACC15]">
                                      {g.stats.mult}
                                    </div>
                                    <div className="text-[8.5px] text-slate-200 mt-0.5">
                                      Recent Highest Winnings
                                    </div>
                                    <div className="text-[10.5px] font-black text-[#FACC15]">
                                      {g.stats.win}
                                    </div>
                                  </div>
                                )}

                                <button
                                  type="button"
                                  onClick={() => {
                                    playSuperAceSfx('button');
                                    showToast(`Playing ${g.title}!`);
                                    onSelectPanel(null);
                                  }}
                                  className={`relative w-full aspect-square rounded-lg overflow-hidden border border-amber-300/60 bg-gradient-to-br ${g.accent} p-2 flex flex-col items-center justify-between shadow-lg hover:brightness-110 active:scale-95 transition-all cursor-pointer`}
                                >
                                  <span className="self-start px-1.5 py-[1px] rounded bg-black/55 border border-amber-300/70 font-serif font-black text-[10px] text-[#FEF08A]">
                                    J
                                  </span>
                                  <span className="font-display font-black text-xs text-white text-center leading-tight drop-shadow-[0_2px_3px_rgba(0,0,0,0.9)]">
                                    {g.title}
                                  </span>
                                  {g.stats ? (
                                    <span className="w-full py-0.5 rounded bg-emerald-600/90 border border-lime-200/70 font-display font-black text-xs text-white shadow">
                                      GO
                                    </span>
                                  ) : (
                                    <span className="px-2 py-[1px] rounded-full bg-black/45 text-[9px] font-black text-[#FEF08A]">
                                      {g.badge}
                                    </span>
                                  )}
                                </button>
                              </div>

                              <div className="flex items-center justify-between gap-1 px-0.5">
                                <span className="flex-1 flex items-center gap-1 rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-slate-200 tabular-nums">
                                  <User className="w-3 h-3 text-slate-300" />
                                  {g.players}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    playSuperAceSfx('button');
                                    setLikedGames((prev) =>
                                      prev.includes(g.id)
                                        ? prev.filter((id) => id !== g.id)
                                        : [...prev, g.id]
                                    );
                                  }}
                                  aria-label="Favorite Game"
                                  className="p-0.5 cursor-pointer"
                                >
                                  <Heart
                                    className={`w-4 h-4 ${
                                      isLiked ? 'text-rose-500 fill-rose-500' : 'text-slate-400'
                                    }`}
                                  />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* --- TAB: EVENTS --- */}
                  {winMoreTab === 'events' && (
                    <div className="flex-1 p-2.5 space-y-2.5 overflow-y-auto">
                      <div className="rounded-lg border border-amber-400/60 bg-gradient-to-br from-[#3A1E08] to-[#1A0D04] p-3 space-y-1.5">
                        <span className="px-2 py-0.5 rounded bg-red-600 text-[9px] font-black uppercase">
                          LIVE EVENT
                        </span>
                        <h4 className="font-display font-black text-sm text-[#FEF08A]">
                          Super Ace Combo Festival
                        </h4>
                        <p className="text-[11px] text-amber-100/85 leading-relaxed">
                          Hit ×5 Combo in Base Game or ×10 in Free Game to climb the TOP 50 board!
                        </p>
                      </div>
                      <div className="rounded-lg border border-emerald-400/45 bg-gradient-to-br from-[#0B2E1E] to-[#051810] p-3 space-y-1">
                        <h4 className="font-display font-bold text-xs text-emerald-300">
                          Daily Rich Card Giveaway
                        </h4>
                        <p className="text-[11px] text-slate-200">
                          Check Daily Mission to claim instant FREE GAME Rich Cards.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* --- TAB: FAVORITES --- */}
                  {winMoreTab === 'favorites' && (
                    <div className="flex-1 p-2.5 overflow-y-auto">
                      {likedGames.length === 0 ? (
                        <p className="text-center text-xs text-slate-400 py-10">
                          Tap the heart icon in You May Like to save favorite JILI games.
                        </p>
                      ) : (
                        <div className="grid grid-cols-2 gap-2">
                          {YOU_MAY_LIKE_GAMES.filter((g) => likedGames.includes(g.id)).map((g) => (
                            <button
                              key={g.id}
                              type="button"
                              onClick={() => {
                                playSuperAceSfx('button');
                                onSelectPanel(null);
                              }}
                              className={`rounded-lg border border-amber-300/60 bg-gradient-to-br ${g.accent} p-3 text-center font-display font-black text-xs text-white shadow cursor-pointer`}
                            >
                              {g.title}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* --- TAB: FEATURES --- */}
                  {winMoreTab === 'features' && (
                    <div className="flex-1 p-2.5 space-y-2 overflow-y-auto text-[11px] text-[#E5E0D5]">
                      <div className="rounded bg-white/5 border border-amber-400/30 p-2.5">
                        <div className="font-bold text-[#FACC15]">Golden Card → WILD</div>
                        <p className="mt-0.5 text-slate-300">
                          Winning Golden Cards flip into Small or Big Joker WILD in the same spot!
                        </p>
                      </div>
                      <div className="rounded bg-white/5 border border-amber-400/30 p-2.5">
                        <div className="font-bold text-[#FACC15]">Combo Multiplier ×1 → ×10</div>
                        <p className="mt-0.5 text-slate-300">
                          Consecutive wins raise the multiplier up to ×5 in base game and ×10 in Free Game.
                        </p>
                      </div>
                      <div className="rounded bg-white/5 border border-amber-400/30 p-2.5">
                        <div className="font-bold text-[#FACC15]">3 SCATTER = 10 Free Spins</div>
                        <p className="mt-0.5 text-slate-300">
                          Land 3+ Golden $ Scatter coins anywhere or tap BUY BONUS for instant Free Games.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= 4. TOURNAMENT MODAL ================= */}
          {activePanel === 'tournament' && (
            <div className="w-full h-full rounded-[6px] border border-[#B68D40]/90 bg-[#141315]/94 shadow-[0_14px_40px_rgba(0,0,0,0.95)] flex flex-col overflow-hidden text-white">
              <div className="relative h-10 shrink-0 bg-gradient-to-b from-[#1E1C1A] to-[#121110] border-b border-[#6E5629]/70 flex items-center justify-center px-3">
                <div className="absolute left-3">
                  <JiliGoldLogo className="text-lg" />
                </div>
                <h3 className="font-display font-bold text-lg text-[#E6CE9A] tracking-wide">
                  Tournament
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    playSuperAceSfx('button');
                    onSelectPanel(null);
                  }}
                  aria-label="Close"
                  className="absolute right-2.5 text-[#D6C7A3] hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5 stroke-[2.8]" />
                </button>
              </div>
              <div className="flex-1 p-3 flex flex-col gap-2.5 overflow-y-auto">
                <div className="rounded-lg bg-gradient-to-r from-[#452408] via-[#783F0E] to-[#452408] border border-amber-300/60 p-3 text-center">
                  <div className="text-[11px] font-bold text-amber-200 uppercase tracking-wider">
                    JILI SuperAce Weekly Prize Pool
                  </div>
                  <div className="font-display font-black text-2xl text-[#FEF08A] mt-0.5">
                    ৳1,000,000
                  </div>
                  <div className="text-[11px] text-emerald-300 font-semibold mt-1">
                    Your Score: {(comboHits * 150 + spinCount * 20).toLocaleString()} pts
                  </div>
                </div>

                <div className="rounded bg-[#22201E]/85 divide-y divide-white/5">
                  {HIGHLIGHTS_TOP_WINS.slice(0, 6).map((row) => (
                    <div
                      key={row.rank}
                      className="flex items-center justify-between px-3 py-2 text-xs"
                    >
                      <span className="font-black text-amber-300 w-7">#{row.rank}</span>
                      <span className="text-slate-200 font-semibold">{row.id}</span>
                      <span className="font-display font-bold text-[#FEF08A] tabular-nums">
                        {row.win}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= 5. HIGHLIGHTS MODAL (Screenshot 123542) ================= */}
          {activePanel === 'highlights' && (
            <div className="w-full h-full rounded-[6px] border border-[#B68D40]/90 bg-[#18171A]/95 shadow-[0_14px_40px_rgba(0,0,0,0.95)] flex flex-col overflow-hidden text-white">
              <div className="relative h-10 shrink-0 bg-gradient-to-b from-[#24211D] to-[#151412] border-b border-[#6E5629]/70 flex items-center justify-center px-3">
                <h3 className="font-display font-bold text-lg text-[#E6CE9A] tracking-wide">
                  Highlights
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    playSuperAceSfx('button');
                    onSelectPanel(null);
                  }}
                  aria-label="Close"
                  className="absolute right-2.5 text-[#D6C7A3] hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5 stroke-[2.8]" />
                </button>
              </div>

              {/* 3 Tabs: My Top Wins | Top Wins | Top Multipliers */}
              <div className="grid grid-cols-3 gap-1.5 p-2 shrink-0">
                {(
                  [
                    { id: 'my', label: 'My Top Wins' },
                    { id: 'top', label: 'Top Wins' },
                    { id: 'mult', label: 'Top Multipliers' },
                  ] as const
                ).map((t) => {
                  const active = highlightsTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        playSuperAceSfx('button');
                        setHighlightsTab(t.id);
                      }}
                      className={`py-1.5 rounded text-xs font-bold border transition-all cursor-pointer ${
                        active
                          ? 'bg-gradient-to-b from-[#A88642] to-[#6E5422] border-[#FEF08A]/75 text-white shadow'
                          : 'bg-[#252320] border-[#6E5629]/60 text-[#E6CE9A]'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {/* Column Header */}
              <div className="grid grid-cols-[46px_68px_1fr_92px] items-center px-2.5 py-1 text-[11px] font-bold text-[#C9C3B8] border-b border-white/10 shrink-0">
                <span className="text-center">Rank</span>
                <span className="text-center">ID</span>
                <span className="text-center">
                  {highlightsTab === 'mult' ? 'Multiplier' : 'Win'}
                </span>
                <span className="text-center">Replay &amp; Share</span>
              </div>

              {/* Scrollable Highlights Rows */}
              <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-white/5 px-1">
                {highlightsTab === 'my' ? (
                  highlights.length === 0 ? (
                    <div className="py-16 text-center text-xs text-slate-400">
                      No top wins recorded yet in this session. Spin Super Ace to record yours!
                    </div>
                  ) : (
                    highlights.map((h, idx) => (
                      <div
                        key={h.id}
                        className="grid grid-cols-[46px_68px_1fr_92px] items-center px-1.5 py-2"
                      >
                        <span className="text-center font-display font-black text-sm text-[#FEF08A]">
                          {idx + 1}
                        </span>
                        <span className="text-center text-xs text-slate-200">YOU</span>
                        <span className="text-center font-display font-bold text-sm text-emerald-300 tabular-nums">
                          {h.amount.toLocaleString(undefined, {
                            minimumFractionDigits: 3,
                            maximumFractionDigits: 3,
                          })}
                        </span>
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              playSuperAceSfx('button');
                              showToast(`Replaying your ×${h.mult} win!`);
                            }}
                            className="w-6 h-6 rounded-full bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] border border-blue-200/70 flex items-center justify-center text-white cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              playSuperAceSfx('button');
                              showToast('Win snapshot saved!');
                            }}
                            className="w-6 h-6 rounded-full bg-gradient-to-b from-[#22C55E] to-[#15803D] border border-green-200/70 flex items-center justify-center text-white cursor-pointer"
                          >
                            <ImageIcon className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              playSuperAceSfx('button');
                              showToast('Replay link copied!');
                            }}
                            className="w-6 h-6 rounded-full bg-gradient-to-b from-[#6366F1] to-[#4338CA] border border-indigo-200/70 flex items-center justify-center text-white cursor-pointer"
                          >
                            <Link2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))
                  )
                ) : (
                  HIGHLIGHTS_TOP_WINS.map((row) => {
                    const wreathColor =
                      row.rank === 1
                        ? 'text-[#FACC15]'
                        : row.rank === 2
                        ? 'text-slate-200'
                        : row.rank === 3
                        ? 'text-[#D97706]'
                        : 'text-white';
                    return (
                      <div
                        key={row.rank}
                        className="grid grid-cols-[46px_68px_1fr_92px] items-center px-1.5 py-2 odd:bg-white/[0.02]"
                      >
                        <div className={`flex items-center justify-center font-display font-black text-base ${wreathColor}`}>
                          {row.rank <= 3 ? (
                            <span className="inline-flex items-center gap-0.5">
                              <span className="text-[11px] opacity-85">❦</span>
                              <span>{row.rank}</span>
                              <span className="text-[11px] opacity-85 scale-x-[-1]">❦</span>
                            </span>
                          ) : (
                            <span className="text-sm">{row.rank}</span>
                          )}
                        </div>
                        <span className="text-center text-xs font-semibold text-[#D6D2C8] tabular-nums">
                          {row.id}
                        </span>
                        <span className="text-center font-display font-bold text-sm text-white tabular-nums">
                          {highlightsTab === 'mult' ? row.mult : row.win}
                        </span>
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              playSuperAceSfx('button');
                              showToast(`Replaying #${row.rank} (${row.win})!`);
                            }}
                            aria-label="Replay"
                            className="w-6 h-6 rounded-full bg-gradient-to-b from-[#60A5FA] via-[#2563EB] to-[#1E40AF] border border-blue-200/75 flex items-center justify-center text-white shadow cursor-pointer hover:brightness-110 active:scale-90"
                          >
                            <RotateCcw className="w-3 h-3 stroke-[2.8]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              playSuperAceSfx('button');
                              showToast(`Snapshot #${row.rank} ready to view!`);
                            }}
                            aria-label="Snapshot"
                            className="w-6 h-6 rounded-full bg-gradient-to-b from-[#4ADE80] via-[#16A34A] to-[#166534] border border-green-200/75 flex items-center justify-center text-white shadow cursor-pointer hover:brightness-110 active:scale-90"
                          >
                            <ImageIcon className="w-3 h-3 stroke-[2.5]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              playSuperAceSfx('button');
                              showToast('Highlight share link copied!');
                            }}
                            aria-label="Share Link"
                            className="w-6 h-6 rounded-full bg-gradient-to-b from-[#818CF8] via-[#4F46E5] to-[#312E81] border border-indigo-200/75 flex items-center justify-center text-white shadow cursor-pointer hover:brightness-110 active:scale-90"
                          >
                            <Link2 className="w-3 h-3 stroke-[2.5]" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* ================= 6. JILI BELL MODAL (Screenshot 123549) ================= */}
          {activePanel === 'bell' && (
            <div className="w-full h-full rounded-[6px] border border-[#B68D40]/90 bg-[#141315]/94 shadow-[0_14px_40px_rgba(0,0,0,0.95)] flex flex-col overflow-hidden text-white">
              <div className="relative h-10 shrink-0 bg-gradient-to-b from-[#1E1C1A] to-[#121110] border-b border-[#6E5629]/70 flex items-center justify-center px-3">
                <div className="absolute left-3">
                  <JiliGoldLogo className="text-lg" />
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-base">🔔</span>
                  <h3 className="font-display font-bold text-lg text-[#E6CE9A] tracking-wide">
                    JILI Bell
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playSuperAceSfx('button');
                    onSelectPanel(null);
                  }}
                  aria-label="Close"
                  className="absolute right-2.5 text-[#D6C7A3] hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5 stroke-[2.8]" />
                </button>
              </div>

              {/* Select All + Mark Read + Delete Toolbar */}
              <div className="flex items-center justify-between px-3 py-2 bg-[#25221E] border-b border-white/10 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    playSuperAceSfx('button');
                    setBellMessages((prev) =>
                      prev.map((m) => ({ ...m, selected: !allBellSelected }))
                    );
                  }}
                  className="flex items-center gap-2 text-xs font-semibold text-[#E5E0D5] cursor-pointer"
                >
                  <span
                    className={`w-4 h-4 rounded-[3px] border flex items-center justify-center ${
                      allBellSelected
                        ? 'bg-amber-500 border-amber-200 text-[#1F0F03]'
                        : 'bg-[#121110] border-white/30'
                    }`}
                  >
                    {allBellSelected && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                  <span>Select All</span>
                </button>

                <div className="flex items-center gap-3 text-[#E6CE9A]">
                  <button
                    type="button"
                    onClick={() => {
                      playSuperAceSfx('button');
                      setBellMessages((prev) => prev.map((m) => ({ ...m, unread: false })));
                      showToast('All messages marked as read');
                    }}
                    aria-label="Mark all read"
                    className="hover:text-white cursor-pointer"
                  >
                    <MailOpen className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playSuperAceSfx('button');
                      setBellMessages((prev) => prev.filter((m) => !m.selected));
                    }}
                    aria-label="Delete selected"
                    className="hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Gold Notice Strip */}
              <div className="mx-2 mt-2 rounded bg-gradient-to-r from-[#3D3118]/80 via-[#6B5425]/70 to-[#3D3118]/80 border border-[#8E7034]/45 px-2.5 py-1.5 text-center text-[11px] font-medium text-[#FACC15] leading-snug shrink-0">
                Tap for instant access to the relevant page. Never miss any news!
              </div>

              {/* Messages List */}
              <div className="flex-1 p-2 space-y-2 overflow-y-auto">
                {bellMessages.length === 0 ? (
                  <p className="text-center text-xs text-slate-400 py-14">No notifications.</p>
                ) : (
                  bellMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded border border-[#A88642]/70 bg-gradient-to-r from-[#4A3B28]/90 via-[#57452D]/90 to-[#382B1B]/95 flex items-stretch overflow-hidden shadow-md"
                    >
                      <div className="flex items-center gap-2.5 p-2.5 flex-1 min-w-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            playSuperAceSfx('button');
                            setBellMessages((prev) =>
                              prev.map((m) =>
                                m.id === msg.id ? { ...m, selected: !m.selected } : m
                              )
                            );
                          }}
                          className={`w-4 h-4 rounded-[3px] border flex items-center justify-center shrink-0 cursor-pointer ${
                            msg.selected
                              ? 'bg-amber-500 border-amber-200 text-[#1F0F03]'
                              : 'bg-[#1A1714] border-white/30'
                          }`}
                        >
                          {msg.selected && <Check className="w-3 h-3 stroke-[3]" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            playSuperAceSfx('button');
                            setBellMessages((prev) =>
                              prev.map((m) =>
                                m.id === msg.id ? { ...m, unread: false } : m
                              )
                            );
                            setWinMoreTab('youmaylike');
                            onSelectPanel('winmore');
                          }}
                          className="flex items-center gap-2.5 flex-1 min-w-0 text-left cursor-pointer"
                        >
                          <div className="relative shrink-0">
                            <SidebarIconSvg id="winmore" />
                            {msg.unread && (
                              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-red-500 border border-white" />
                            )}
                          </div>
                          <span className="text-xs sm:text-[13px] font-semibold text-[#F5EFE0] leading-snug">
                            {msg.title}
                          </span>
                        </button>
                      </div>

                      <div className="w-[74px] shrink-0 bg-black/25 border-l border-amber-300/20 flex items-center justify-center px-1.5">
                        <span className="text-[10.5px] font-semibold text-[#D6B97A] tabular-nums">
                          {msg.date}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Toast Feedback inside JILI Panel */}
          {toastText && (
            <div className="absolute bottom-[20%] left-1/2 -translate-x-1/2 z-[60] px-3.5 py-1.5 rounded-full bg-[#0A0908]/95 border border-amber-300/70 text-xs font-bold text-[#FEF08A] shadow-xl whitespace-nowrap pointer-events-none">
              {toastText}
            </div>
          )}
        </div>
      )}
    </>
  );
};
