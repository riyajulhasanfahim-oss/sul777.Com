import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookHeart,
  Heart,
  Home,
  Maximize,
  Minimize,
  Play,
  Search,
  X,
} from 'lucide-react';
import { GAMES_CATALOG } from '../../data/jaya9Data';
import { GameItem, Language } from '../../types/jaya9';
import { playSuperAceSfx } from '../../utils/superAceAudio';

const FAVORITE_GAMES_KEY = 'joya9_favorite_game_ids_v1';

type SubSheet = 'favorites' | 'search' | 'gifts' | null;

interface SuperAceTopPullDrawerProps {
  language: Language;
  balance: number;
  currentGameId?: string;
  isFullscreen: boolean;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onToggleFullscreen: () => void;
  onBack: () => void;
  onHome?: () => void;
  onOpenDeposit?: () => void;
  onOpenPromotions?: () => void;
  onSelectGame?: (game: GameItem) => void;
}

function readSavedFavorites(): string[] {
  try {
    const raw = window.localStorage.getItem(FAVORITE_GAMES_KEY);
    if (!raw) return ['super-ace'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : ['super-ace'];
  } catch {
    return ['super-ace'];
  }
}

export const SuperAceTopPullDrawer: React.FC<SuperAceTopPullDrawerProps> = ({
  language,
  balance,
  currentGameId = 'super-ace',
  isFullscreen,
  isOpen,
  onOpenChange,
  onToggleFullscreen,
  onBack,
  onHome,
  onOpenDeposit,
  onOpenPromotions,
  onSelectGame,
}) => {
  const [favoriteIds, setFavoriteIds] = useState<string[]>(readSavedFavorites);
  const [subSheet, setSubSheet] = useState<SubSheet>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartYRef = useRef<number | null>(null);
  const draggedRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);

  const isCurrentFavorite = favoriteIds.includes(currentGameId);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 1900);
  };

  const toggleFavorite = (gameId = currentGameId) => {
    playSuperAceSfx('button');
    setFavoriteIds((prev) => {
      const exists = prev.includes(gameId);
      const next = exists ? prev.filter((id) => id !== gameId) : [gameId, ...prev];
      try {
        window.localStorage.setItem(FAVORITE_GAMES_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      if (gameId === currentGameId) {
        showToast(
          !exists
            ? language === 'bn'
              ? 'ফেভারিটে যোগ করা হয়েছে ♥'
              : 'Added to Favorites ♥'
            : language === 'bn'
            ? 'ফেভারিট থেকে সরানো হয়েছে'
            : 'Removed from Favorites'
        );
      }
      return next;
    });
  };

  const handleTabPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    dragStartYRef.current = e.clientY;
    draggedRef.current = false;
    setIsDragging(true);
    setDragOffset(0);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore pointer capture issues
    }
  };

  const handleTabPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (dragStartYRef.current === null) return;
    e.stopPropagation();
    const dy = e.clientY - dragStartYRef.current;
    if (Math.abs(dy) > 7) {
      draggedRef.current = true;
    }
    if (!isOpen) {
      setDragOffset(Math.max(0, Math.min(135, dy)));
    } else {
      setDragOffset(Math.min(0, Math.max(-135, dy)));
    }
  };

  const handleTabPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (dragStartYRef.current === null) return;
    e.stopPropagation();
    const dy = e.clientY - dragStartYRef.current;
    dragStartYRef.current = null;
    setIsDragging(false);

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }

    if (draggedRef.current) {
      if (!isOpen && dy > 20) {
        playSuperAceSfx('button');
        onOpenChange(true);
      } else if (isOpen && dy < -20) {
        playSuperAceSfx('button');
        onOpenChange(false);
        setSubSheet(null);
      }
    } else {
      playSuperAceSfx('button');
      const next = !isOpen;
      onOpenChange(next);
      if (!next) setSubSheet(null);
    }
    setDragOffset(0);
  };

  const formattedBalance = balance.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return GAMES_CATALOG.slice(0, 12);
    return GAMES_CATALOG.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.provider.toLowerCase().includes(q) ||
        g.subtitleBn.toLowerCase().includes(q) ||
        g.subtitleEn.toLowerCase().includes(q)
    ).slice(0, 16);
  }, [searchQuery]);

  const favoriteGames = useMemo(
    () => GAMES_CATALOG.filter((g) => favoriteIds.includes(g.id)),
    [favoriteIds]
  );

  // Wrapper height is ONLY the top drawer panel (tab is positioned `top-full` OUTSIDE the panel box!)
  // So translateY(-100%) hides ONLY the drawer panel while keeping the ▼ tab 100% visible at top: 0!
  const panelTranslate = isOpen
    ? `translateY(${Math.min(0, dragOffset)}px)`
    : `translateY(calc(-100% + ${Math.max(0, dragOffset)}px))`;

  return (
    <>
      {/* Dimmed Scrim when drawer or sub-sheet is open */}
      {(isOpen || subSheet) && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            playSuperAceSfx('button');
            onOpenChange(false);
            setSubSheet(null);
          }}
          className="absolute inset-0 z-40 bg-black/40 transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Sliding Top Panel Container — tab hangs via `top-full` so it is ALWAYS visible at y=0 when closed! */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute top-0 inset-x-0 z-[55]"
        style={{
          transform: panelTranslate,
          transition: isDragging ? 'none' : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Main Dark Navy Pull-Down Header Panel (1:1 match to Screenshot 123009) */}
        <div className="w-full bg-[#060718]/98 backdrop-blur-md border-b border-indigo-400/20 shadow-[0_14px_34px_rgba(0,0,0,0.88)] px-3 pt-2.5 pb-3 text-white">
          {/* Row 1: Balance Pill + জমা দিন (Deposit) + Gift Icon with Red Badge 2 */}
          <div className="flex items-center gap-2.5">
            <div className="flex-1 min-w-0 flex items-center justify-between rounded-full bg-[#0A0C22] border border-white/15 pl-2 pr-1 py-1 shadow-inner">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-6 h-6 rounded-full bg-[#1C213E] border border-white/20 flex items-center justify-center text-xs font-bold text-slate-200 shrink-0">
                  ৳
                </span>
                <span className="font-display font-bold text-sm sm:text-[15px] text-white tabular-nums truncate">
                  {formattedBalance}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  playSuperAceSfx('button');
                  onOpenChange(false);
                  setSubSheet(null);
                  if (onOpenDeposit) {
                    onOpenDeposit();
                  } else {
                    showToast(language === 'bn' ? 'ডিপোজিট চালু হচ্ছে...' : 'Opening Deposit...');
                  }
                }}
                className="px-4 py-1.5 rounded-full bg-gradient-to-r from-[#FF7B4D] via-[#FF4D79] to-[#F93A7E] hover:brightness-110 active:scale-95 text-white font-bold text-xs sm:text-[13px] shadow-[0_3px_14px_rgba(255,77,121,0.55)] transition-all shrink-0 cursor-pointer"
              >
                {language === 'bn' ? 'জমা দিন' : 'Deposit'}
              </button>
            </div>

            {/* Golden 3D Gift Box with Red "2" Badge */}
            <button
              type="button"
              onClick={() => {
                playSuperAceSfx('button');
                setSubSheet((s) => (s === 'gifts' ? null : 'gifts'));
              }}
              aria-label="Bonus Gifts"
              className="relative w-10 h-10 rounded-xl bg-gradient-to-b from-[#2A1944] to-[#120B24] border border-amber-300/35 flex items-center justify-center shrink-0 hover:brightness-110 active:scale-95 transition-all cursor-pointer"
            >
              <svg viewBox="0 0 36 36" className="w-6 h-6 drop-shadow-[0_2px_6px_rgba(251,191,36,0.75)]">
                <rect x="6" y="15" width="24" height="16" rx="2.5" fill="#FACC15" />
                <rect x="4" y="11" width="28" height="6" rx="1.8" fill="#FEF08A" />
                <rect x="15.5" y="11" width="5" height="20" fill="#EF4444" />
                <path d="M18 11 C13 4, 7 7, 12 11 Z" fill="#EF4444" />
                <path d="M18 11 C23 4, 29 7, 24 11 Z" fill="#EF4444" />
              </svg>
              <span className="absolute -top-1 -right-1 w-[18px] h-[18px] rounded-full bg-[#FF274E] border border-white/90 text-[10px] font-black text-white flex items-center justify-center shadow">
                2
              </span>
            </button>
          </div>

          {/* Row 2: 6-Column Quick Action Bar matching Screenshot 123009 */}
          <div className="mt-3 grid grid-cols-6 gap-1 text-center">
            <button
              type="button"
              onClick={() => {
                playSuperAceSfx('button');
                onOpenChange(false);
                setSubSheet(null);
                onBack();
              }}
              className="flex flex-col items-center justify-start gap-1 py-1 rounded-lg hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5 text-white stroke-[2.5]" />
              <span className="text-[10px] sm:text-[11px] font-medium text-slate-200 leading-tight">
                back
              </span>
            </button>

            <button
              type="button"
              onClick={() => toggleFavorite(currentGameId)}
              className="flex flex-col items-center justify-start gap-1 py-1 rounded-lg hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
            >
              <Heart
                className={`w-5 h-5 transition-colors ${
                  isCurrentFavorite ? 'text-rose-500 fill-rose-500' : 'text-white'
                }`}
              />
              <span className="text-[9.5px] sm:text-[10.5px] font-medium text-slate-200 leading-tight">
                {language === 'bn' ? 'ফেভারিটে যোগ করুন' : 'Add Favorite'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                playSuperAceSfx('button');
                setSubSheet((s) => (s === 'favorites' ? null : 'favorites'));
              }}
              className={`flex flex-col items-center justify-start gap-1 py-1 rounded-lg transition-all cursor-pointer ${
                subSheet === 'favorites' ? 'bg-white/15' : 'hover:bg-white/10 active:scale-95'
              }`}
            >
              <BookHeart
                className={`w-5 h-5 ${subSheet === 'favorites' ? 'text-amber-300' : 'text-white'}`}
              />
              <span className="text-[9.5px] sm:text-[10.5px] font-medium text-slate-200 leading-tight">
                {language === 'bn' ? 'আমার প্রিয়' : 'My Favorite'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                playSuperAceSfx('button');
                setSubSheet((s) => (s === 'search' ? null : 'search'));
              }}
              className={`flex flex-col items-center justify-start gap-1 py-1 rounded-lg transition-all cursor-pointer ${
                subSheet === 'search' ? 'bg-white/15' : 'hover:bg-white/10 active:scale-95'
              }`}
            >
              <Search
                className={`w-5 h-5 ${subSheet === 'search' ? 'text-amber-300' : 'text-white'}`}
              />
              <span className="text-[9.5px] sm:text-[10.5px] font-medium text-slate-200 leading-tight">
                {language === 'bn' ? 'অনুসন্ধান' : 'Search'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                playSuperAceSfx('button');
                onOpenChange(false);
                setSubSheet(null);
                (onHome || onBack)();
              }}
              className="flex flex-col items-center justify-start gap-1 py-1 rounded-lg hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
            >
              <Home className="w-5 h-5 text-white fill-white/95" />
              <span className="text-[9.5px] sm:text-[10.5px] font-medium text-slate-200 leading-tight">
                {language === 'bn' ? 'বাড়ি' : 'Home'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                playSuperAceSfx('button');
                onToggleFullscreen();
              }}
              className="flex flex-col items-center justify-start gap-1 py-1 rounded-lg hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
            >
              {isFullscreen ? (
                <Minimize className="w-5 h-5 text-amber-300" />
              ) : (
                <Maximize className="w-5 h-5 text-white" />
              )}
              <span className="text-[9.5px] sm:text-[10.5px] font-medium text-slate-200 leading-tight">
                {language === 'bn' ? 'ফুল-স্ক্রীন' : 'Full Screen'}
              </span>
            </button>
          </div>
        </div>

        {/* Attached Center Triangle Pull Tab — sits at `top-full` so it is ALWAYS visible at y=0 when closed! */}
        <button
          type="button"
          onPointerDown={handleTabPointerDown}
          onPointerMove={handleTabPointerMove}
          onPointerUp={handleTabPointerUp}
          aria-label={isOpen ? 'Close Top Menu' : 'Open Top Menu'}
          className="absolute top-full left-1/2 -translate-x-1/2 touch-none w-[62px] h-[26px] rounded-b-lg bg-[#12162F]/96 hover:bg-[#1E254D] border-x border-b border-indigo-300/35 shadow-[0_4px_14px_rgba(0,0,0,0.65)] flex items-center justify-center text-slate-100 cursor-pointer"
        >
          <span className="text-[11px] leading-none select-none">{isOpen ? '▲' : '▼'}</span>
        </button>
      </div>

      {/* Inline Interactive Sub-Sheets for আমার প্রিয় (My Favorites), অনুসন্ধান (Search), and Gift Box (2) */}
      {isOpen && subSheet && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute top-[168px] inset-x-3 z-[56] max-h-[58%] rounded-2xl bg-[#0B0E24]/98 border border-indigo-400/35 shadow-2xl flex flex-col overflow-hidden text-white"
        >
          <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-white/10 bg-[#121633]">
            <span className="font-display font-bold text-sm text-amber-200">
              {subSheet === 'favorites'
                ? language === 'bn'
                  ? 'আমার প্রিয় গেমস'
                  : 'My Favorite Games'
                : subSheet === 'search'
                ? language === 'bn'
                  ? 'গেম অনুসন্ধান করুন'
                  : 'Search Games'
                : language === 'bn'
                ? 'অ্যাক্টিভ বোনাস অফার (২)'
                : 'Active Bonus Rewards (2)'}
            </span>
            <button
              type="button"
              onClick={() => {
                playSuperAceSfx('button');
                setSubSheet(null);
              }}
              aria-label="Close"
              className="text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {subSheet === 'search' && (
            <div className="p-3 flex flex-col gap-2.5 min-h-0 flex-1">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={language === 'bn' ? 'গেমের নাম লিখুন (যেমন: Super Ace, Aviator)...' : 'Type game name...'}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#060816] border border-white/15 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-400/70"
                />
              </div>
              <div className="overflow-y-auto grid grid-cols-2 gap-2 pr-0.5">
                {filteredGames.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      playSuperAceSfx('button');
                      setSubSheet(null);
                      onOpenChange(false);
                      if (g.id !== currentGameId && onSelectGame) {
                        onSelectGame(g);
                      }
                    }}
                    className="rounded-xl bg-white/5 hover:bg-white/12 border border-white/10 p-2 flex items-center gap-2 text-left transition-colors cursor-pointer"
                  >
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 text-white font-display font-black text-xs"
                      style={{
                        background: `linear-gradient(135deg, ${g.accentFrom}, ${g.accentTo})`,
                      }}
                    >
                      <Play className="w-4 h-4 fill-white" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{g.title}</div>
                      <div className="text-[10px] text-amber-300/90 truncate">{g.provider}</div>
                    </div>
                  </button>
                ))}
                {filteredGames.length === 0 && (
                  <p className="col-span-2 text-center text-xs text-slate-400 py-6">
                    {language === 'bn' ? 'কোনো গেম পাওয়া যায়নি' : 'No matching games found'}
                  </p>
                )}
              </div>
            </div>
          )}

          {subSheet === 'favorites' && (
            <div className="p-3 overflow-y-auto grid grid-cols-2 gap-2">
              {favoriteGames.length === 0 ? (
                <p className="col-span-2 text-center text-xs text-slate-400 py-8">
                  {language === 'bn'
                    ? 'কোনো প্রিয় গেম যোগ করা হয়নি। "ফেভারিটে যোগ করুন" বাটনে চাপুন।'
                    : 'No favorite games yet. Tap Add Favorite to save this game.'}
                </p>
              ) : (
                favoriteGames.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      playSuperAceSfx('button');
                      setSubSheet(null);
                      onOpenChange(false);
                      if (g.id !== currentGameId && onSelectGame) {
                        onSelectGame(g);
                      }
                    }}
                    className="rounded-xl bg-white/5 hover:bg-white/12 border border-amber-400/30 p-2 flex items-center gap-2 text-left cursor-pointer"
                  >
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 text-white"
                      style={{
                        background: `linear-gradient(135deg, ${g.accentFrom}, ${g.accentTo})`,
                      }}
                    >
                      <Heart className="w-4 h-4 fill-white" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{g.title}</div>
                      <div className="text-[10px] text-amber-300 truncate">{g.provider}</div>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}

          {subSheet === 'gifts' && (
            <div className="p-3 space-y-2.5 overflow-y-auto">
              <div className="rounded-xl bg-gradient-to-r from-[#2D1848] to-[#1A1030] border border-amber-400/45 p-3 flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-amber-200">
                    {language === 'bn' ? '১০০% স্লট ওয়েলকাম বোনাস' : '100% Slot Welcome Bonus'}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5">
                    {language === 'bn' ? 'প্রথম ডিপোজিটে সাথে সাথে বোনাস পান' : 'Instant bonus on your deposit'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playSuperAceSfx('button');
                    setSubSheet(null);
                    onOpenChange(false);
                    if (onOpenPromotions) onOpenPromotions();
                    else if (onOpenDeposit) onOpenDeposit();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#FF7B4D] to-[#F93A7E] text-white text-xs font-bold shrink-0 cursor-pointer"
                >
                  {language === 'bn' ? 'ক্লেইম' : 'Claim'}
                </button>
              </div>

              <div className="rounded-xl bg-gradient-to-r from-[#12332A] to-[#0B1E1A] border border-emerald-400/45 p-3 flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-emerald-200">
                    {language === 'bn' ? 'ডেইলি সুপার এস ক্যাশব্যাক' : 'Daily Super Ace Cashback'}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5">
                    {language === 'bn' ? 'প্রতিদিনের স্পিনে রিবেট বোনাস' : 'Daily rebate rewards on every spin'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playSuperAceSfx('button');
                    setSubSheet(null);
                    onOpenChange(false);
                    if (onOpenPromotions) onOpenPromotions();
                    else if (onOpenDeposit) onOpenDeposit();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500 text-white text-xs font-bold shrink-0 cursor-pointer"
                >
                  {language === 'bn' ? 'দেখুন' : 'View'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Subtle Toast Feedback */}
      {toastMsg && (
        <div className="absolute top-[172px] left-1/2 -translate-x-1/2 z-[60] px-3.5 py-1.5 rounded-full bg-[#0A0D24]/95 border border-amber-300/60 text-xs font-bold text-amber-100 shadow-xl whitespace-nowrap pointer-events-none">
          {toastMsg}
        </div>
      )}
    </>
  );
};
