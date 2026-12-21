import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Info, Trophy, Volume2, VolumeX, X } from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';
import {
  playSuperAceSfx,
  preloadSuperAceAudio,
  setSuperAceAudioState,
  speakSuperAceFemaleCallout,
  startSuperAceMusic,
  stopSuperAceMusic,
  stopSuperAceVoice,
} from '../../utils/superAceAudio';
import {
  SUPER_ACE_DELUXE_SKIP_BOOT_KEY,
  SuperAceDeluxeBoot,
  SuperAceDeluxeEventModal,
} from './SuperAceDeluxeBoot';
import { DeluxeGoldenStarCard, SuperAceDeluxeLogo } from './SuperAceDeluxeLogo';
import {
  DELUXE_BASE_MULTS,
  DELUXE_BET_LEVELS,
  DELUXE_BUY_BONUS_MULT,
  DELUXE_FREE_MULTS,
  DELUXE_FREE_SPINS_AWARDED,
  DELUXE_RETRIGGER_SPINS,
  DeluxeGridCell,
  applyStarCardBlessing,
  calculateBuyBonusCost,
  createDeluxeRandomGrid,
  evaluateDeluxeWays,
  getDeluxeMultiplier,
  runDeluxeCascade,
} from './superAceDeluxeEngine';
import { JiliDrawerPanelId, SuperAceJiliSidebar } from './SuperAceJiliSidebar';
import { SuperAceTopPullDrawer } from './SuperAceTopPullDrawer';

interface SuperAceDeluxeGameViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onOpenDeposit?: () => void;
  onOpenPromotions?: () => void;
  onSelectGame?: (game: GameItem) => void;
  onClose: () => void;
}

// Actual user-supplied Super Ace Deluxe cabinet screenshot (720×1600)
const DELUXE_CABINET_IMAGE = '/assets/aistudio/Screenshot_20261220-203000_0619e073.png';
// User-supplied Super Ace Deluxe special cards screenshot (720×1600) — SCATTER, Jester WILD, Golden Spade, Hearts, Clubs, Diamonds
const DELUXE_CARDS_V2_IMAGE = '/assets/aistudio/Screenshot_20261221-103049_1cb7f4e7.png';
// Fallback sprite sheet for Joker face graphic
const SUPER_ACE_JOKER_SPRITE = '/assets/aistudio/Screenshot_20261212-095022_0c43604e.png';

const CAB_W = 720;
const CAB_H_FULL = 1600;
const CAB_TOP = 56; // crop Android status bar
const CAB_BOT = 1568; // crop bottom gesture bar
const CAB_H = CAB_BOT - CAB_TOP; // 1512

const toXPct = (x: number) => (x / CAB_W) * 100;
const toYPct = (y: number) => ((y - CAB_TOP) / CAB_H) * 100;
const toHPct = (h: number) => (h / CAB_H) * 100;

// Exact per-card crop coordinates inside the two user-supplied 720×1600 screenshots
type DeluxeSpriteKey =
  | 'ace'
  | 'king_golden'
  | 'king'
  | 'queen'
  | 'queen_golden'
  | 'jack_golden'
  | 'jack'
  | 'spade'
  | 'spade_golden'
  | 'heart'
  | 'club'
  | 'diamond'
  | 'wild_jester'
  | 'scatter_coin';

const DELUXE_CARD_CROPS: Record<
  DeluxeSpriteKey,
  { src: string; x: number; y: number; w: number; h: number }
> = {
  ace: { src: DELUXE_CABINET_IMAGE, x: 14, y: 597, w: 129, h: 171 },
  king_golden: { src: DELUXE_CABINET_IMAGE, x: 154, y: 597, w: 131, h: 171 },
  king: { src: DELUXE_CABINET_IMAGE, x: 154, y: 771, w: 131, h: 167 },
  queen: { src: DELUXE_CABINET_IMAGE, x: 296, y: 598, w: 127, h: 169 },
  queen_golden: { src: DELUXE_CABINET_IMAGE, x: 298, y: 772, w: 126, h: 165 },
  jack_golden: { src: DELUXE_CABINET_IMAGE, x: 438, y: 598, w: 127, h: 169 },
  jack: { src: DELUXE_CABINET_IMAGE, x: 437, y: 772, w: 127, h: 165 },
  spade: { src: DELUXE_CARDS_V2_IMAGE, x: 17, y: 601, w: 123, h: 161 },
  spade_golden: { src: DELUXE_CARDS_V2_IMAGE, x: 439, y: 1121, w: 125, h: 161 },
  // Use row 1 col 3 Heart (completely clear of SCATTER coin bleed!)
  heart: { src: DELUXE_CARDS_V2_IMAGE, x: 440, y: 776, w: 122, h: 159 },
  club: { src: DELUXE_CARDS_V2_IMAGE, x: 17, y: 948, w: 123, h: 161 },
  diamond: { src: DELUXE_CARDS_V2_IMAGE, x: 158, y: 1121, w: 122, h: 161 },
  wild_jester: { src: DELUXE_CARDS_V2_IMAGE, x: 303, y: 776, w: 118, h: 159 },
  // Circular golden $ coin crop (cleanly separated from bottom SCATTER text)
  scatter_coin: { src: DELUXE_CARDS_V2_IMAGE, x: 159, y: 601, w: 120, h: 120 },
};

function getDeluxeCardSliceStyle(key: DeluxeSpriteKey): React.CSSProperties {
  const { src, x, y, w, h } = DELUXE_CARD_CROPS[key];
  const bgSizeX = (CAB_W / w) * 100;
  const bgSizeY = (CAB_H_FULL / h) * 100;
  const bgPosX = (x / (CAB_W - w)) * 100;
  const bgPosY = (y / (CAB_H_FULL - h)) * 100;
  return {
    backgroundImage: `url("${src}")`,
    backgroundSize: `${bgSizeX.toFixed(3)}% ${bgSizeY.toFixed(3)}%`,
    backgroundPosition: `${bgPosX.toFixed(3)}% ${bgPosY.toFixed(3)}%`,
    backgroundRepeat: 'no-repeat',
  };
}

// Showcase grid mirroring Screenshot_20261221-103049 (SCATTER, Jester WILD, Golden Spade, Golden J/Q, Hearts/Clubs/Diamonds)
function createExactScreenshotShowcaseGrid(): DeluxeGridCell[][] {
  let uid = 1;
  const mk = (
    symbolId: DeluxeGridCell['symbolId'],
    isGolden: boolean
  ): DeluxeGridCell => ({
    uid: uid++,
    symbolId,
    isGolden,
    isWinning: false,
    justTransformed: false,
    starBlessed: false,
  });

  return [
    [mk('spade', false), mk('scatter', false), mk('heart', false), mk('queen', false), mk('queen', false)],
    [mk('spade', false), mk('jack', true), mk('joker_small', false), mk('heart', false), mk('queen', false)],
    [mk('club', false), mk('scatter', false), mk('queen', true), mk('spade', false), mk('spade', false)],
    [mk('heart', false), mk('diamond', false), mk('spade', false), mk('spade', true), mk('diamond', false)],
  ];
}

interface BlessingBeam {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const GoldCardSparkles: React.FC = () => (
  <>
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-[10%] left-[8%] w-2 h-2 bg-[#FFFDE0] rounded-full shadow-[0_0_6px_#FDE047] animate-deluxe-gold-twinkle"
      style={{ clipPath: 'polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%)' }}
    />
    <span
      aria-hidden="true"
      className="pointer-events-none absolute bottom-[14%] right-[10%] w-2.5 h-2.5 bg-[#FFFDE0] rounded-full shadow-[0_0_8px_#FACC15] animate-deluxe-gold-twinkle"
      style={{
        animationDelay: '0.8s',
        clipPath: 'polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%)',
      }}
    />
  </>
);

const DeluxeCardFace: React.FC<{ cell: DeluxeGridCell }> = React.memo(({ cell }) => {
  const { symbolId, isGolden } = cell;

  if (symbolId === 'star') {
    return (
      <div className="w-full h-full p-[3px] bg-[#0B393D] flex items-center justify-center animate-deluxe-star-charge">
        <DeluxeGoldenStarCard active compact className="w-full h-full" />
      </div>
    );
  }

  if (
    symbolId === 'ace' ||
    symbolId === 'king' ||
    symbolId === 'queen' ||
    symbolId === 'jack' ||
    symbolId === 'spade'
  ) {
    let key: DeluxeSpriteKey;
    if (symbolId === 'king') key = isGolden ? 'king_golden' : 'king';
    else if (symbolId === 'queen') key = isGolden ? 'queen_golden' : 'queen';
    else if (symbolId === 'jack') key = isGolden ? 'jack_golden' : 'jack';
    else if (symbolId === 'spade') key = isGolden ? 'spade_golden' : 'spade';
    else key = symbolId;

    const needsTintOverlay = isGolden && symbolId === 'ace';

    return (
      <div className="relative w-full h-full" style={getDeluxeCardSliceStyle(key)}>
        {needsTintOverlay && (
          <div
            className="absolute inset-0 pointer-events-none border-2 border-[#FDE047] bg-amber-300/35 mix-blend-multiply"
            aria-hidden="true"
          />
        )}
        {isGolden && (
          <>
            <div
              className="absolute inset-0 pointer-events-none border-[2px] border-[#FFE86B]/90 shadow-[inset_0_0_10px_rgba(255,220,40,0.55)] rounded-[3px]"
              aria-hidden="true"
            />
            <GoldCardSparkles />
          </>
        )}
      </div>
    );
  }

  if (symbolId === 'heart' || symbolId === 'diamond' || symbolId === 'club') {
    return (
      <div className="relative w-full h-full" style={getDeluxeCardSliceStyle(symbolId)}>
        {isGolden && (
          <>
            <div
              className="absolute inset-0 pointer-events-none bg-amber-300/38 mix-blend-multiply"
              aria-hidden="true"
            />
            <div
              className="absolute inset-0 pointer-events-none border-[2px] border-[#FFE86B] shadow-[inset_0_0_10px_rgba(255,220,40,0.65)] rounded-[3px]"
              aria-hidden="true"
            />
            <GoldCardSparkles />
          </>
        )}
      </div>
    );
  }

  if (symbolId === 'joker_small' || symbolId === 'joker_big') {
    const isBig = symbolId === 'joker_big';
    return (
      <div className="relative w-full h-full overflow-hidden rounded-[4px]">
        {/* Exact Jester Hat WILD sprite sliced from Screenshot_20261221-103049 */}
        <div className="w-full h-full" style={getDeluxeCardSliceStyle('wild_jester')} />
        {isBig && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 border-2 border-[#FFEF78] bg-purple-500/20 shadow-[inset_0_0_14px_rgba(253,224,71,0.75)]"
            />
            <span className="absolute top-0.5 inset-x-0 flex justify-center">
              <span className="px-1.5 py-[1px] rounded-full bg-gradient-to-b from-[#FFF39A] to-[#D97706] border border-[#FFFCE0] text-[#3B1702] font-display font-black text-[7.5px] leading-none shadow">
                BIG ★
              </span>
            </span>
          </>
        )}
        <GoldCardSparkles />
      </div>
    );
  }

  // Photo-sliced circular golden $ SCATTER coin + crisp unclipped tilted SCATTER ribbon
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-start pt-0.5 overflow-visible">
      <div
        className="w-[90%] aspect-square rounded-full border border-[#FFF5B8]/90 drop-shadow-[0_0_10px_rgba(250,204,21,0.9)]"
        style={getDeluxeCardSliceStyle('scatter_coin')}
      />
      <svg
        viewBox="0 0 112 30"
        className="pointer-events-none absolute -bottom-[4%] left-1/2 -translate-x-1/2 w-[114%] h-auto drop-shadow-[0_2px_4px_rgba(0,0,0,0.92)]"
        aria-label="SCATTER"
      >
        <defs>
          <linearGradient id="dxScTextGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFDE0" />
            <stop offset="48%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>
        <text
          x="56"
          y="22"
          textAnchor="middle"
          fill="url(#dxScTextGrad)"
          stroke="#991B1B"
          strokeWidth="6.5"
          paintOrder="stroke"
          strokeLinejoin="round"
          fontFamily="Outfit, sans-serif"
          fontWeight="900"
          fontSize="21.5"
          letterSpacing="-0.2"
          transform="rotate(-4 56 16)"
        >
          SCATTER
        </text>
      </svg>
      <GoldCardSparkles />
    </div>
  );
});

DeluxeCardFace.displayName = 'DeluxeCardFace';

const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

export const SuperAceDeluxeGameView: React.FC<SuperAceDeluxeGameViewProps> = ({
  language,
  balance,
  onUpdateBalance,
  onOpenDeposit,
  onOpenPromotions,
  onSelectGame,
  onClose,
}) => {
  const [showBoot, setShowBoot] = useState(() => {
    try {
      return localStorage.getItem(SUPER_ACE_DELUXE_SKIP_BOOT_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [showPlayOverlay, setShowPlayOverlay] = useState(true);
  const [showEventModal, setShowEventModal] = useState(false);

  const [grid, setGrid] = useState<DeluxeGridCell[][]>(() => createExactScreenshotShowcaseGrid());
  const [betIndex, setBetIndex] = useState(0); // Default Bet 1 matching screenshot
  const [isSpinning, setIsSpinning] = useState(false);
  const [isTurbo, setIsTurbo] = useState(false);
  const [autoRemaining, setAutoRemaining] = useState(0);
  const [lastWin, setLastWin] = useState(0);
  const [comboStep, setComboStep] = useState(0);
  const [freeSpinsLeft, setFreeSpinsLeft] = useState(0);

  // Upper-right Golden Star Card dock state (golden light beams only — no flying stars)
  const [starActive, setStarActive] = useState(false);
  const [starImpactPulse, setStarImpactPulse] = useState(false);
  const [starCollectedCount, setStarCollectedCount] = useState(0);
  const [blessingBeams, setBlessingBeams] = useState<BlessingBeam[]>([]);
  const [starBannerText, setStarBannerText] = useState('');
  const [bigWinBanner, setBigWinBanner] = useState<{ label: string; amount: number } | null>(null);

  const [showBetSheet, setShowBetSheet] = useState(false);
  const [showBuyBonusModal, setShowBuyBonusModal] = useState(false);
  const [showInsufficientModal, setShowInsufficientModal] = useState(false);
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [muted, setMuted] = useState(false);

  const [topMenuOpen, setTopMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarPanel, setSidebarPanel] = useState<JiliDrawerPanelId>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [spinCount, setSpinCount] = useState(0);
  const [comboHits, setComboHits] = useState(0);
  const [highlights, setHighlights] = useState<{ id: number; amount: number; mult: number }[]>([]);

  const mountedRef = useRef(true);
  const balanceRef = useRef(balance);
  const freeSpinsRef = useRef(freeSpinsLeft);
  const betRef = useRef<number>(DELUXE_BET_LEVELS[0]);
  const isTurboRef = useRef(isTurbo);
  const autoRef = useRef(autoRemaining);
  const busyRef = useRef(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const starDockRef = useRef<HTMLDivElement | null>(null);
  const cellRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const bet = DELUXE_BET_LEVELS[betIndex];
  const isFreeGame = freeSpinsLeft > 0;
  const multLadder = isFreeGame ? DELUXE_FREE_MULTS : DELUXE_BASE_MULTS;
  const buyBonusCost = calculateBuyBonusCost(bet);
  const playerLevel = Math.floor(spinCount / 5);

  useEffect(() => {
    balanceRef.current = balance;
  }, [balance]);
  useEffect(() => {
    freeSpinsRef.current = freeSpinsLeft;
  }, [freeSpinsLeft]);
  useEffect(() => {
    betRef.current = bet;
  }, [bet]);
  useEffect(() => {
    isTurboRef.current = isTurbo;
  }, [isTurbo]);
  useEffect(() => {
    autoRef.current = autoRemaining;
  }, [autoRemaining]);

  useEffect(() => {
    mountedRef.current = true;
    preloadSuperAceAudio();
    return () => {
      mountedRef.current = false;
      stopSuperAceMusic(true);
      stopSuperAceVoice();
    };
  }, []);

  useEffect(() => {
    setSuperAceAudioState(muted, muted, muted);
  }, [muted]);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  }, []);

  const handleStartPlay = useCallback(() => {
    playSuperAceSfx('button');
    setShowPlayOverlay(false);
    if (!muted) startSuperAceMusic();
  }, [muted]);

  // Golden SVG blessing rays shooting from top-right Star Card dock directly onto Golden Cards
  const fireBlessingBeams = useCallback(
    (blessedCoords: { r: number; c: number }[], withSound = true) => {
      const stageEl = stageRef.current;
      const dockEl = starDockRef.current;
      if (!stageEl || !dockEl || blessedCoords.length === 0) return;

      const stageRect = stageEl.getBoundingClientRect();
      const dockRect = dockEl.getBoundingClientRect();
      const x1 = dockRect.left - stageRect.left + dockRect.width / 2;
      const y1 = dockRect.top - stageRect.top + dockRect.height / 2;

      const beams: BlessingBeam[] = blessedCoords.map(({ r, c }, idx) => {
        const cellEl = cellRefs.current.get(`${r}-${c}`);
        if (cellEl) {
          const cr = cellEl.getBoundingClientRect();
          return {
            id: `${r}-${c}-${Date.now()}-${idx}`,
            x1,
            y1,
            x2: cr.left - stageRect.left + cr.width / 2,
            y2: cr.top - stageRect.top + cr.height / 2,
          };
        }
        return {
          id: `${r}-${c}-${Date.now()}-${idx}`,
          x1,
          y1,
          x2: stageRect.width * (0.1 + c * 0.2),
          y2: stageRect.height * (0.42 + r * 0.11),
        };
      });

      setStarActive(true);
      setBlessingBeams(beams);
      if (withSound) playSuperAceSfx('lightningStrike');

      window.setTimeout(() => {
        if (mountedRef.current) {
          setBlessingBeams([]);
          setStarActive(false);
        }
      }, 980);
    },
    []
  );

  // Single subtle showcase beam once right after PLAY so users see the Star Card ray effect without repeating continuously
  useEffect(() => {
    if (showBoot || showPlayOverlay || showEventModal || isSpinning || busyRef.current || spinCount > 0) {
      return;
    }
    const goldenTargets = [
      { r: 1, c: 1 }, // Golden J
      { r: 2, c: 2 }, // Golden Q
      { r: 3, c: 3 }, // Golden Spade
    ];
    const initial = window.setTimeout(() => {
      if (mountedRef.current && !busyRef.current && spinCount === 0) {
        fireBlessingBeams(goldenTargets, false);
      }
    }, 600);
    return () => {
      window.clearTimeout(initial);
    };
  }, [fireBlessingBeams, isSpinning, showBoot, showEventModal, showPlayOverlay, spinCount]);

  const runSpinCycle = useCallback(
    async (options?: { purchasedFreeSpins?: boolean }) => {
      if (busyRef.current) return;
      const currentBet = betRef.current;
      const usingFreeSpin = freeSpinsRef.current > 0;
      const isBuyBonusEntry = Boolean(options?.purchasedFreeSpins);

      if (!usingFreeSpin && !isBuyBonusEntry && balanceRef.current < currentBet) {
        playSuperAceSfx('button');
        setAutoRemaining(0);
        setShowInsufficientModal(true);
        return;
      }

      busyRef.current = true;
      setIsSpinning(true);
      setBigWinBanner(null);
      setStarBannerText('');
      setStarImpactPulse(false);
      setBlessingBeams([]);
      setComboStep(0);

      if (isBuyBonusEntry) {
        setFreeSpinsLeft(DELUXE_FREE_SPINS_AWARDED);
        freeSpinsRef.current = DELUXE_FREE_SPINS_AWARDED;
      } else if (usingFreeSpin) {
        setFreeSpinsLeft((prev) => Math.max(0, prev - 1));
      } else {
        onUpdateBalance(-currentBet);
      }

      setSpinCount((s) => s + 1);
      playSuperAceSfx('spin');
      await sleep(isTurboRef.current ? 180 : 320);
      if (!mountedRef.current) return;

      const forceScatters = isBuyBonusEntry;
      // Natural casino probabilities — Star Card lights do NOT fire on every spin, and not every spin wins!
      const inFreeOrBuy = usingFreeSpin || isBuyBonusEntry;
      const forceStar = inFreeOrBuy && !forceScatters && Math.random() < 0.2;
      const hitRate = inFreeOrBuy ? 0.78 : 0.56;
      let currentGrid = createDeluxeRandomGrid(forceScatters, forceStar, Math.random, hitRate);
      setGrid(currentGrid);
      playSuperAceSfx('reelStop');

      // Exclusive Super Ace Deluxe: Only golden light beams shoot from the upper-right Star Card down onto the Golden Cards (no flying stars)
      const initialEval = evaluateDeluxeWays(currentGrid, currentBet, 1);
      if (initialEval.starCoords.length > 0) {
        setStarBannerText(language === 'bn' ? 'স্টার কার্ড সক্রিয়!' : 'STAR CARD!');
        setStarCollectedCount((prev) => prev + initialEval.starCoords.length);
        setStarImpactPulse(true);
        await sleep(isTurboRef.current ? 120 : 200);
        if (!mountedRef.current) return;

        const blessed = applyStarCardBlessing(currentGrid, 3);
        const blessedCoords: { r: number; c: number }[] = [];
        blessed.nextGrid.forEach((row, r) =>
          row.forEach((cell, c) => {
            if (cell.starBlessed) blessedCoords.push({ r, c });
          })
        );
        fireBlessingBeams(blessedCoords);
        currentGrid = blessed.nextGrid;
        setGrid(currentGrid);
        await sleep(isTurboRef.current ? 260 : 480);
        if (!mountedRef.current) return;
      }

      // Cascading elimination & multiplier ladder loop (×1..×10 or ×2..×20!)
      let step = 0;
      let roundWin = 0;
      const inFreeMode = usingFreeSpin || isBuyBonusEntry;

      for (let chain = 0; chain < 7; chain++) {
        const mult = getDeluxeMultiplier(step, inFreeMode);
        const evalRes = evaluateDeluxeWays(currentGrid, currentBet, mult);

        if (chain === 0 && evalRes.scatterCount >= 3 && !isBuyBonusEntry) {
          const addSpins = inFreeMode ? DELUXE_RETRIGGER_SPINS : DELUXE_FREE_SPINS_AWARDED;
          setFreeSpinsLeft((prev) => prev + addSpins);
          playSuperAceSfx('freeSpinTrigger');
          speakSuperAceFemaleCallout('Free Game');
        }

        if (evalRes.winningCoords.length === 0) break;

        setComboStep(Math.min(4, step));
        setComboHits((h) => h + 1);
        roundWin += evalRes.totalWin;
        setLastWin(Math.round(roundWin * 100) / 100);
        playSuperAceSfx('cascadeWin', step);

        const winKeys = new Set(evalRes.winningCoords.map(({ r, c }) => `${r}-${c}`));
        setGrid(
          currentGrid.map((row, r) =>
            row.map((cell, c) => ({ ...cell, isWinning: winKeys.has(`${r}-${c}`) }))
          )
        );
        await sleep(isTurboRef.current ? 220 : 420);
        if (!mountedRef.current) return;

        const cascade = runDeluxeCascade(currentGrid, evalRes.winningCoords);
        currentGrid = cascade.nextGrid;
        if (cascade.starTriggered) {
          setStarActive(true);
          setStarImpactPulse(true);
          setStarBannerText(language === 'bn' ? 'বিগ ওয়াইল্ড!' : 'STAR WILD!');
        }
        setGrid(currentGrid);
        await sleep(isTurboRef.current ? 200 : 340);
        if (!mountedRef.current) return;

        step++;
      }

      const finalWin = Math.round(roundWin * 100) / 100;
      if (finalWin > 0) {
        onUpdateBalance(finalWin);
        if (finalWin >= currentBet * 4) {
          setHighlights((prev) =>
            [{ id: Date.now(), amount: finalWin, mult: getDeluxeMultiplier(step, inFreeMode) }, ...prev].slice(
              0,
              12
            )
          );
        }
        if (finalWin >= currentBet * 15) {
          setBigWinBanner({ label: 'SUPER WIN', amount: finalWin });
          playSuperAceSfx('bigWin');
          speakSuperAceFemaleCallout('Super Win');
        } else if (finalWin >= currentBet * 8) {
          setBigWinBanner({ label: 'MEGA WIN', amount: finalWin });
          playSuperAceSfx('bigWin');
        } else if (finalWin >= currentBet * 4) {
          setBigWinBanner({ label: 'BIG WIN', amount: finalWin });
          playSuperAceSfx('cascadeWin', 2);
        }
      } else {
        setLastWin(0);
      }

      window.setTimeout(() => {
        if (mountedRef.current) {
          setStarActive(false);
          setStarImpactPulse(false);
          setStarBannerText('');
        }
      }, 650);

      setIsSpinning(false);
      busyRef.current = false;

      if (autoRef.current > 0 && mountedRef.current) {
        setAutoRemaining((prev) => Math.max(0, prev - 1));
      }
    },
    [fireBlessingBeams, language, onUpdateBalance]
  );

  // Autoplay runner
  useEffect(() => {
    if (showBoot || showPlayOverlay || showInsufficientModal || showBuyBonusModal) return;
    if (isSpinning || busyRef.current) return;
    if (autoRemaining > 0) {
      const t = window.setTimeout(() => {
        runSpinCycle();
      }, isTurbo ? 260 : 520);
      return () => window.clearTimeout(t);
    }
  }, [
    autoRemaining,
    isSpinning,
    isTurbo,
    runSpinCycle,
    showBoot,
    showBuyBonusModal,
    showInsufficientModal,
    showPlayOverlay,
  ]);

  const handleBuyBonusConfirm = () => {
    if (balance < buyBonusCost) {
      setShowBuyBonusModal(false);
      setShowInsufficientModal(true);
      return;
    }
    setShowBuyBonusModal(false);
    setShowPlayOverlay(false);
    onUpdateBalance(-buyBonusCost);
    playSuperAceSfx('freeSpinTrigger');
    runSpinCycle({ purchasedFreeSpins: true });
  };

  if (showBoot) {
    return (
      <SuperAceDeluxeBoot
        language={language}
        onContinue={() => {
          setShowBoot(false);
          setShowEventModal(true);
        }}
      />
    );
  }

  return (
    <div
      ref={stageRef}
      className="relative w-full h-full max-w-[440px] mx-auto overflow-hidden select-none text-white bg-[#0A0918]"
    >
      {/* === 1. Exact User-Provided Super Ace Deluxe Cabinet Screenshot Background === */}
      <img
        src={DELUXE_CABINET_IMAGE}
        alt="Super Ace Deluxe"
        draggable={false}
        className="pointer-events-none absolute left-0 w-full select-none object-fill"
        style={{
          top: `${-((CAB_TOP / CAB_H) * 100).toFixed(4)}%`,
          height: `${((CAB_H_FULL / CAB_H) * 100).toFixed(4)}%`,
        }}
      />

      {/* Top Pull Drawer matching original Super Ace */}
      <SuperAceTopPullDrawer
        isOpen={topMenuOpen}
        onOpenChange={setTopMenuOpen}
        language={language}
        balance={balance}
        isFullscreen={isFullscreen}
        currentGameId="super-ace-deluxe"
        onToggleFullscreen={handleToggleFullscreen}
        onOpenDeposit={onOpenDeposit}
        onOpenPromotions={onOpenPromotions}
        onSelectGame={onSelectGame}
        onBack={onClose}
      />

      {/* === 2. Pixel-Aligned Transparent Hotspots over Screenshot Controls === */}
      {/* Top Pull Tab */}
      <button
        type="button"
        onClick={() => setTopMenuOpen(true)}
        aria-label="Pull menu"
        className="absolute z-20 cursor-pointer"
        style={{
          left: '41%',
          top: '0%',
          width: '18%',
          height: `${toHPct(56).toFixed(3)}%`,
        }}
      />

      {/* Left-Edge JILI Drawer Tab */}
      <button
        type="button"
        onClick={() => {
          playSuperAceSfx('button');
          setSidebarPanel(null);
          setSidebarOpen(true);
        }}
        aria-label="Open JILI Menu"
        className="absolute z-20 cursor-pointer rounded-r-xl"
        style={{
          left: '0%',
          top: `${toYPct(146).toFixed(3)}%`,
          width: `${toXPct(56).toFixed(3)}%`,
          height: `${toHPct(112).toFixed(3)}%`,
        }}
      />

      {/* Left-Edge Settings Gear Tab */}
      <button
        type="button"
        onClick={() => {
          playSuperAceSfx('button');
          setShowRulesModal(true);
        }}
        aria-label="Game Settings and Info"
        className="absolute z-20 cursor-pointer rounded-r-xl"
        style={{
          left: '0%',
          top: `${toYPct(262).toFixed(3)}%`,
          width: `${toXPct(60).toFixed(3)}%`,
          height: `${toHPct(108).toFixed(3)}%`,
        }}
      />

      {/* Compact Event Button tucked neatly beside Pull Tab */}
      <button
        type="button"
        onClick={() => {
          playSuperAceSfx('button');
          setShowEventModal(true);
        }}
        aria-label="Open Tournament Event"
        className="absolute z-20 px-2 py-0.5 rounded-full bg-black/55 border border-[#F5D27B]/50 text-[#FFE24D] text-[10px] font-bold flex items-center gap-1 hover:bg-black/75 active:scale-95 transition-transform"
        style={{ left: '10%', top: '1.6%' }}
      >
        <Trophy className="w-3 h-3" />
        <span>{language === 'bn' ? 'ইভেন্ট' : 'Event'}</span>
      </button>

      {/* Top-Right BUY BONUS Ruby Gem Hotspot */}
      <button
        type="button"
        onClick={() => {
          playSuperAceSfx('button');
          setShowBuyBonusModal(true);
        }}
        aria-label="Buy Bonus"
        className="absolute z-20 rounded-full cursor-pointer active:scale-95 transition-transform"
        style={{
          left: `${toXPct(584).toFixed(3)}%`,
          top: `${toYPct(72).toFixed(3)}%`,
          width: `${toXPct(118).toFixed(3)}%`,
          height: `${toHPct(106).toFixed(3)}%`,
        }}
      />

      {/* === 3. Dynamic Multiplier Rail Overlay (shown cleanly during cascades or Free Game) === */}
      {(comboStep > 0 || isFreeGame) && (
        <div
          className="pointer-events-none absolute z-20 flex items-center rounded-full border-2 border-[#FFF1A6] px-1 overflow-hidden shadow-[0_0_16px_rgba(250,204,21,0.85)]"
          style={{
            left: `${toXPct(66).toFixed(3)}%`,
            top: `${toYPct(460).toFixed(3)}%`,
            width: `${toXPct(494).toFixed(3)}%`,
            height: `${toHPct(66).toFixed(3)}%`,
            background: 'linear-gradient(180deg, #E8B354 0%, #B8802B 48%, #8F5A12 100%)',
          }}
        >
          {multLadder.map((m, i) => {
            const isActive = i === comboStep;
            const isLast = i === multLadder.length - 1;
            return (
              <div
                key={m}
                className={`h-[82%] flex-1 flex items-center justify-center rounded-full font-display font-black transition-all duration-200 ${
                  isLast
                    ? isActive
                      ? 'bg-gradient-to-b from-[#FFEF78] via-[#F97316] to-[#B91C1C] text-white scale-105 text-sm shadow-[0_0_10px_rgba(255,220,40,0.95)]'
                      : 'bg-gradient-to-b from-[#FFE066] to-[#D97706] text-[#451A03] text-[13px]'
                    : isActive
                      ? 'bg-gradient-to-b from-[#FFF3A8] to-[#EA580C] text-[#451A03] scale-105 text-sm shadow-[0_0_10px_rgba(255,214,0,0.9)]'
                      : 'text-[#4A2607]/85 text-[13px]'
                }`}
              >
                ×{m}
              </div>
            );
          })}
        </div>
      )}

      {isFreeGame && (
        <div
          className="pointer-events-none absolute z-25 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-gradient-to-r from-[#B91C1C] via-[#EAB308] to-[#B91C1C] border border-[#FFF5C0] text-[10px] font-display font-black tracking-wider text-white shadow"
          style={{ top: `${toYPct(426).toFixed(3)}%` }}
        >
          FREE GAME • {freeSpinsLeft}
        </div>
      )}

      {/* === 4. Upper-Right Golden Star Card Target Dock (Exact screenshot position!) === */}
      <div
        ref={starDockRef}
        data-testid="star-card-dock"
        className="pointer-events-none absolute z-25 flex items-center justify-center"
        style={{
          left: `${toXPct(592).toFixed(3)}%`,
          top: `${toYPct(418).toFixed(3)}%`,
          width: `${toXPct(98).toFixed(3)}%`,
          height: `${toHPct(134).toFixed(3)}%`,
        }}
      >
        {/* Glow overlay + pop animation when stars land inside this slot */}
        {(starActive || starImpactPulse) && (
          <div
            className={`w-full h-full flex items-center justify-center ${
              starImpactPulse ? 'animate-deluxe-star-slot-pop' : 'scale-105'
            }`}
          >
            <DeluxeGoldenStarCard active className="w-full h-full" />
          </div>
        )}

        {/* Expanding Golden Impact Shockwave Ring */}
        {starImpactPulse && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 w-14 h-14 rounded-full border-[#FFF6A8] animate-deluxe-star-impact-ring"
            />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((ang) => (
              <span
                key={ang}
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 w-2.5 h-2.5 rounded-full bg-[#FFF7B0] shadow-[0_0_8px_#FACC15] animate-deluxe-star-spark"
                style={{ '--sp-ang': `${ang}deg` } as React.CSSProperties}
              />
            ))}
          </>
        )}

        {/* Collected Star Counter Pill */}
        {starCollectedCount > 0 && (
          <span className="absolute -top-2 -right-2 px-1.5 py-[1px] rounded-full bg-gradient-to-b from-[#FFEF78] to-[#D97706] border border-[#FFFCE0] text-[#3B1702] font-display font-black text-[9px] shadow-md leading-none">
            ★{starCollectedCount}
          </span>
        )}
      </div>

      {/* === 5. Exact 5×4 Emerald Felt Live Card Grid (Covers screenshot's static cards seamlessly) === */}
      <div
        className="absolute z-10 px-[1.8%] py-[0.9%] grid grid-cols-5 grid-rows-4 gap-x-[1.6%] gap-y-[1.15%]"
        style={{
          left: `${toXPct(4).toFixed(3)}%`,
          width: `${toXPct(712).toFixed(3)}%`,
          top: `${toYPct(590).toFixed(3)}%`,
          height: `${toHPct(702).toFixed(3)}%`,
          background:
            'linear-gradient(180deg, #0D5152 0%, #093E41 52%, #072D30 100%)',
        }}
      >
        {grid.map((row, r) =>
          row.map((cell, c) => (
            <div
              key={cell.uid}
              ref={(el) => {
                const k = `${r}-${c}`;
                if (el) cellRefs.current.set(k, el);
                else cellRefs.current.delete(k);
              }}
              className={`relative rounded-[4px] transition-all duration-150 ${
                cell.symbolId === 'scatter' ? 'overflow-visible z-20' : 'overflow-hidden'
              } ${
                cell.isWinning
                  ? 'ring-2 ring-[#FFFCE0] shadow-[0_0_16px_rgba(253,224,71,0.95)] scale-[1.04] z-30'
                  : cell.starBlessed
                    ? 'ring-2 ring-[#FFE86B] shadow-[0_0_14px_rgba(250,204,21,0.9)] z-20'
                    : cell.isGolden
                      ? 'shadow-[0_0_8px_rgba(250,204,21,0.45)]'
                      : ''
              } ${isSpinning ? 'opacity-85' : ''} ${
                cell.justTransformed ? 'animate-sa-card-flip' : ''
              }`}
            >
              <DeluxeCardFace cell={cell} />
            </div>
          ))
        )}
      </div>

      {/* === 6. Stylish Flying Stars & Golden Blessing Beam Layer === */}
      <div
        data-testid="flying-star-layer"
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
        aria-hidden="true"
      >
        {/* Multi-layered Golden Blessing Laser Beams shooting from the upper-right Star Card directly onto Golden Cards */}
        {blessingBeams.length > 0 && (
          <svg className="absolute inset-0 w-full h-full overflow-visible">
            <defs>
              <linearGradient id="dxStarBeamGrad" x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="35%" stopColor="#FFF59D" stopOpacity="0.98" />
                <stop offset="75%" stopColor="#FACC15" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.85" />
              </linearGradient>
              <radialGradient id="dxStarImpactGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="38%" stopColor="#FFF08A" stopOpacity="0.92" />
                <stop offset="75%" stopColor="#F59E0B" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </radialGradient>
            </defs>
            {blessingBeams.map((b, idx) => (
              <g key={b.id}>
                {/* Wide glowing golden aura ray */}
                <line
                  x1={b.x1}
                  y1={b.y1}
                  x2={b.x2}
                  y2={b.y2}
                  pathLength={100}
                  stroke="#FACC15"
                  strokeWidth="16"
                  strokeLinecap="round"
                  className="animate-deluxe-beam-glow"
                  style={{ animationDelay: `${idx * 65}ms` }}
                />
                {/* Bright electric gold beam */}
                <line
                  x1={b.x1}
                  y1={b.y1}
                  x2={b.x2}
                  y2={b.y2}
                  pathLength={100}
                  stroke="url(#dxStarBeamGrad)"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  className="animate-deluxe-beam-ray"
                  style={{ animationDelay: `${idx * 65}ms` }}
                />
                {/* Crisp white-gold inner lightning core */}
                <line
                  x1={b.x1}
                  y1={b.y1}
                  x2={b.x2}
                  y2={b.y2}
                  pathLength={100}
                  stroke="#FFFFFF"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  className="animate-deluxe-beam-ray"
                  style={{ animationDelay: `${idx * 65}ms` }}
                />
                {/* Radiant golden starburst impact directly on the target golden card */}
                <circle
                  cx={b.x2}
                  cy={b.y2}
                  r="32"
                  fill="url(#dxStarImpactGrad)"
                  className="animate-deluxe-beam-burst"
                  style={{ animationDelay: `${idx * 65 + 110}ms` }}
                />
                <circle
                  cx={b.x2}
                  cy={b.y2}
                  r="10"
                  fill="#FFFDE0"
                  className="animate-deluxe-beam-burst"
                  style={{ animationDelay: `${idx * 65 + 110}ms` }}
                />
              </g>
            ))}
          </svg>
        )}

        {/* Floating Star Callout Pill */}
        {starBannerText && (
          <div
            className="absolute left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-[#B45309] via-[#FACC15] to-[#B45309] border border-[#FFFBE0] text-[#3B1702] font-display font-black text-xs tracking-wide shadow-[0_0_20px_rgba(250,204,21,0.95)] animate-jaya-win-pop"
            style={{ top: `${toYPct(608).toFixed(3)}%` }}
          >
            ★ {starBannerText}
          </div>
        )}
      </div>

      {/* === 7. Live Numeric Patches & Interactive Hotspots over Screenshot Bottom Bar === */}
      {/* WIN numeric patch covering screenshot's static 0.00 */}
      <div
        className="pointer-events-none absolute z-20 flex items-center justify-center bg-[#0D323A]/95 rounded px-1"
        style={{
          left: `${toXPct(310).toFixed(3)}%`,
          top: `${toYPct(1322).toFixed(3)}%`,
          width: `${toXPct(118).toFixed(3)}%`,
          height: `${toHPct(40).toFixed(3)}%`,
        }}
      >
        <span className="font-display font-black text-xs sm:text-sm text-white tabular-nums leading-none">
          {lastWin.toFixed(2)}
        </span>
      </div>

      {/* Bet Button Hotspot */}
      <button
        type="button"
        onClick={() => {
          playSuperAceSfx('button');
          setShowBetSheet((v) => !v);
        }}
        aria-label={`Bet ${bet}`}
        className="absolute z-20 cursor-pointer rounded-full active:scale-95 transition-transform"
        style={{
          left: `${toXPct(172).toFixed(3)}%`,
          top: `${toYPct(1386).toFixed(3)}%`,
          width: `${toXPct(96).toFixed(3)}%`,
          height: `${toHPct(112).toFixed(3)}%`,
        }}
      />
      {bet !== 1 && (
        <div
          className="pointer-events-none absolute z-20 flex items-center justify-center bg-[#151226]/95 rounded px-1"
          style={{
            left: `${toXPct(178).toFixed(3)}%`,
            top: `${toYPct(1468).toFixed(3)}%`,
            width: `${toXPct(84).toFixed(3)}%`,
            height: `${toHPct(30).toFixed(3)}%`,
          }}
        >
          <span className="font-display font-bold text-[10px] text-white tabular-nums leading-none">
            Bet {bet}
          </span>
        </div>
      )}

      {/* Huge Glowing Golden JILI Spin Button Hotspot (clean — no white spinning ring overlay) */}
      <button
        type="button"
        disabled={isSpinning}
        onClick={() => runSpinCycle()}
        aria-label="Spin"
        className="absolute z-20 cursor-pointer rounded-full active:scale-95 transition-transform"
        style={{
          left: `${toXPct(272).toFixed(3)}%`,
          top: `${toYPct(1366).toFixed(3)}%`,
          width: `${toXPct(176).toFixed(3)}%`,
          height: `${toHPct(162).toFixed(3)}%`,
        }}
      />

      {/* Autoplay Hotspot */}
      <button
        type="button"
        onClick={() => {
          playSuperAceSfx('button');
          setAutoRemaining((prev) => (prev > 0 ? 0 : 10));
        }}
        aria-label="Autoplay"
        className="absolute z-20 cursor-pointer rounded-full active:scale-95 transition-transform flex items-center justify-center"
        style={{
          left: `${toXPct(458).toFixed(3)}%`,
          top: `${toYPct(1392).toFixed(3)}%`,
          width: `${toXPct(74).toFixed(3)}%`,
          height: `${toHPct(92).toFixed(3)}%`,
        }}
      >
        {autoRemaining > 0 && (
          <span className="px-1.5 py-0.5 rounded-full bg-[#B45309] border border-[#FFF5C0] font-display font-black text-[10px] text-white shadow">
            {autoRemaining}
          </span>
        )}
      </button>

      {/* Turbo Hotspot */}
      <button
        type="button"
        onClick={() => {
          playSuperAceSfx('button');
          setIsTurbo((v) => !v);
        }}
        aria-label="Turbo"
        className={`absolute z-20 cursor-pointer rounded-full active:scale-95 transition-transform ${
          isTurbo ? 'ring-2 ring-[#FFE24D] shadow-[0_0_16px_rgba(250,204,21,0.9)]' : ''
        }`}
        style={{
          left: `${toXPct(538).toFixed(3)}%`,
          top: `${toYPct(1400).toFixed(3)}%`,
          width: `${toXPct(74).toFixed(3)}%`,
          height: `${toHPct(86).toFixed(3)}%`,
        }}
      />

      {/* Mute Button over LV0 corner */}
      <button
        type="button"
        onClick={() => setMuted((m) => !m)}
        aria-label="Toggle sound"
        className="absolute z-20 flex items-center justify-center rounded bg-black/40 text-white/80 hover:text-[#FFE24D]"
        style={{
          left: `${toXPct(102).toFixed(3)}%`,
          top: `${toYPct(1514).toFixed(3)}%`,
          width: `${toXPct(38).toFixed(3)}%`,
          height: `${toHPct(34).toFixed(3)}%`,
        }}
      >
        {muted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
      </button>

      {/* Balance numeric patch covering screenshot's static 0.00 */}
      <div
        className="pointer-events-none absolute z-20 flex items-center justify-start bg-[#100F24]/95 rounded px-1"
        style={{
          left: `${toXPct(324).toFixed(3)}%`,
          top: `${toYPct(1516).toFixed(3)}%`,
          width: `${toXPct(168).toFixed(3)}%`,
          height: `${toHPct(36).toFixed(3)}%`,
        }}
      >
        <span className="font-display font-black text-xs sm:text-sm text-white tabular-nums leading-none">
          {balance.toFixed(2)}
        </span>
      </div>

      {/* === 8. PLAY Overlay matching Screenshot_20261220-202951 === */}
      {showPlayOverlay && (
        <div
          className="absolute inset-0 z-35 flex flex-col items-center justify-center gap-5 px-4"
          style={{
            background:
              'linear-gradient(180deg, rgba(4,12,18,0.68) 0%, rgba(5,31,34,0.86) 45%, rgba(5,16,24,0.88) 100%)',
          }}
        >
          <SuperAceDeluxeLogo size="lg" />
          <button
            type="button"
            onClick={handleStartPlay}
            className="relative overflow-hidden px-14 py-2.5 rounded-lg border-2 border-[#FFF3B0] font-display font-black text-2xl tracking-[0.06em] text-white shadow-[0_0_24px_rgba(250,204,21,0.75),0_8px_20px_rgba(0,0,0,0.65)] active:scale-95 transition-transform"
            style={{
              background: 'linear-gradient(180deg, #FDE047 0%, #F59E0B 48%, #B45309 100%)',
              textShadow: '0 2px 3px rgba(92,32,0,0.85)',
            }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/55 to-transparent -skew-x-12 animate-sul-light-sweep"
            />
            <span className="relative z-10">PLAY</span>
          </button>
        </div>
      )}

      {/* === 9. BIG / MEGA / SUPER WIN Overlay === */}
      {bigWinBanner && (
        <div
          onClick={() => setBigWinBanner(null)}
          className="absolute inset-0 z-40 bg-black/55 flex flex-col items-center justify-center cursor-pointer animate-jaya-win-pop"
        >
          <span className="font-display font-black text-4xl sul-win-title-mega tracking-tight">
            {bigWinBanner.label}
          </span>
          <span className="mt-1 font-display font-black text-3xl text-[#FFF6A8] sul-win-num-shadow tabular-nums">
            ৳{bigWinBanner.amount.toFixed(2)}
          </span>
        </div>
      )}

      {/* Bet Selector Popup */}
      {showBetSheet && (
        <div
          className="absolute inset-0 z-40 bg-black/60 flex items-end justify-center p-3"
          onClick={() => setShowBetSheet(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full rounded-xl border border-[#F5D27B]/60 bg-[#1B160C] p-3.5 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-2.5">
              <h4 className="font-display font-bold text-sm text-[#FDE047]">
                {language === 'bn' ? 'বেট নির্বাচন করুন' : 'Select Bet'}
              </h4>
              <button
                type="button"
                onClick={() => setShowBetSheet(false)}
                className="text-white/70 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {DELUXE_BET_LEVELS.map((val, idx) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setBetIndex(idx);
                    setShowBetSheet(false);
                    playSuperAceSfx('button');
                  }}
                  className={`py-2 rounded-lg font-display font-black text-sm border transition-all ${
                    idx === betIndex
                      ? 'bg-gradient-to-b from-[#FFE066] to-[#D97706] text-[#3B1702] border-[#FFF7B0]'
                      : 'bg-white/10 text-white border-white/15 hover:bg-white/20'
                  }`}
                >
                  ৳{val}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Buy Bonus Modal (42× bet) */}
      {showBuyBonusModal && (
        <div
          className="absolute inset-0 z-50 bg-black/72 flex items-center justify-center px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Buy Bonus"
        >
          <div className="w-full max-w-[320px] rounded-xl border border-[#F5D27B]/75 bg-gradient-to-b from-[#2B1D0F] to-[#140D07] p-4 text-center shadow-2xl">
            <h3 className="font-display font-black text-xl text-[#FFE24D]">BUY BONUS</h3>
            <p className="mt-2 text-xs text-white/90 leading-relaxed">
              {language === 'bn'
                ? `${DELUXE_FREE_SPINS_AWARDED}টি ফ্রি স্পিন চালু করুন (মাল্টিপ্লায়ার ×2 থেকে ×20 ও অতিরিক্ত স্টার কার্ড!)`
                : `Instant ${DELUXE_FREE_SPINS_AWARDED} Free Games with ×2 to ×20 multipliers & boosted Star Cards!`}
            </p>
            <div className="my-3 py-2 rounded-lg bg-black/45 border border-[#FACC15]/45 font-display font-black text-2xl text-[#FFE24D] tabular-nums">
              ৳{buyBonusCost.toFixed(2)}
              <span className="block text-[10px] font-bold text-white/70">
                ({DELUXE_BUY_BONUS_MULT}× Bet)
              </span>
            </div>
            <div className="flex gap-2 justify-center">
              <button
                type="button"
                onClick={() => setShowBuyBonusModal(false)}
                className="px-4 py-1.5 rounded-md bg-white/15 text-white text-sm font-bold"
              >
                {language === 'bn' ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleBuyBonusConfirm}
                className="px-6 py-1.5 rounded-md border border-[#D9F99D] text-white text-sm font-bold shadow"
                style={{
                  background: 'linear-gradient(180deg, #6CE335 0%, #24A11B 58%, #166510 100%)',
                }}
              >
                {language === 'bn' ? 'কিনুন' : 'Buy Now'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exact Insufficient Balance Dialog matching Screenshot_20261220-203012 */}
      {showInsufficientModal && (
        <div
          className="absolute inset-0 z-50 bg-black/70 flex items-center justify-center px-5"
          role="dialog"
          aria-modal="true"
          aria-label="Message"
        >
          <div className="w-full max-w-[310px] rounded-xl border border-[#8E7342]/75 bg-gradient-to-b from-[#2A2318] via-[#1C1812] to-[#171410] p-4 text-center shadow-[0_20px_50px_rgba(0,0,0,0.85)]">
            <h3 className="font-display font-bold text-lg text-[#FACC15] pb-2 border-b border-white/10">
              {language === 'bn' ? 'বার্তা' : 'Message'}
            </h3>
            <p className="py-7 text-sm font-semibold text-white/95">
              {language === 'bn' ? 'ব্যালেন্স পর্যাপ্ত নয়।' : 'Insufficient balance.'}
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowInsufficientModal(false);
                  playSuperAceSfx('button');
                }}
                className="px-8 py-1.5 rounded-md border border-[#D9F99D] text-white font-display font-bold text-sm shadow active:scale-95 transition-transform"
                style={{
                  background: 'linear-gradient(180deg, #6CE335 0%, #24A11B 58%, #166510 100%)',
                }}
              >
                {language === 'bn' ? 'নিশ্চিত করুন' : 'Confirm'}
              </button>
              {onOpenDeposit && (
                <button
                  type="button"
                  onClick={() => {
                    setShowInsufficientModal(false);
                    onOpenDeposit();
                  }}
                  className="px-4 py-1.5 rounded-md bg-gradient-to-b from-[#FFE066] to-[#D97706] text-[#3B1702] font-bold text-sm"
                >
                  {language === 'bn' ? 'ডিপোজিট' : 'Deposit'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Rules / Star Card Guide Modal */}
      {showRulesModal && (
        <div
          className="absolute inset-0 z-50 bg-black/75 flex items-center justify-center px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Game Rules"
        >
          <div className="w-full max-w-[336px] rounded-xl border border-[#F5D27B]/65 bg-[#1B160C] p-4 text-white shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <h3 className="font-display font-bold text-base text-[#FFE24D] flex items-center gap-1.5">
                <Info className="w-4 h-4" />
                <span>Super Ace Deluxe</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowRulesModal(false)}
                className="text-white/70 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="mt-3 space-y-2 text-xs text-white/90 leading-relaxed">
              <li>
                <strong className="text-[#FFE24D]">★ Star Card:</strong>{' '}
                {language === 'bn'
                  ? '২, ৩ ও ৪ নম্বর রিলে স্টার কার্ড এলে সেটি উড়ে গিয়ে উপরের স্টার কার্ডে বসে এবং সাধারণ কার্ডগুলোকে গোল্ডেন কার্ডে রূপান্তর করে।'
                  : 'Lands on reels 2, 3, and 4, flies stylishly into the top Star Card slot, and transforms regular cards into Golden Cards.'}
              </li>
              <li>
                <strong className="text-[#FFE24D]">×1 → ×10 (Free ×2 → ×20):</strong>{' '}
                {language === 'bn'
                  ? 'পরপর জয়ের সাথে মাল্টিপ্লায়ার বেস গেমে ×10 এবং ফ্রি গেমে ×20 পর্যন্ত বৃদ্ধি পায়।'
                  : 'Consecutive cascading wins climb up to ×10 in Base Game and ×20 in Free Game.'}
              </li>
              <li>
                <strong className="text-[#FFE24D]">Buy Bonus (42×):</strong>{' '}
                {language === 'bn'
                  ? 'সরাসরি ১০টি ফ্রি স্পিন ও অতিরিক্ত স্টার কার্ড চালু করতে পারবেন।'
                  : 'Instantly activate 10 Free Games with doubled multipliers and boosted Star Cards.'}
              </li>
            </ul>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 w-full py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-[#FFE24D]"
            >
              {language === 'bn' ? 'লবিতে ফিরে যান' : 'Back to Lobby'}
            </button>
          </div>
        </div>
      )}

      {/* Event Tournament Modal matching Screenshot_20261220-202937 */}
      <SuperAceDeluxeEventModal
        open={showEventModal}
        language={language}
        onAccept={() => {
          playSuperAceSfx('button');
          setShowEventModal(false);
        }}
        onClose={() => setShowEventModal(false)}
      />

      {/* JILI Sidebar Reuse */}
      <SuperAceJiliSidebar
        language={language}
        drawerOpen={sidebarOpen}
        activePanel={sidebarPanel}
        totalBet={bet}
        spinCount={spinCount}
        comboHits={comboHits}
        playerLevel={playerLevel}
        highlights={highlights}
        onCloseDrawer={() => {
          setSidebarOpen(false);
          setSidebarPanel(null);
        }}
        onSelectPanel={(p) => setSidebarPanel(p)}
        onAwardFreeSpins={(count) => setFreeSpinsLeft((prev) => prev + count)}
        onAwardBalance={(amount) => onUpdateBalance(amount)}
      />
    </div>
  );
};
