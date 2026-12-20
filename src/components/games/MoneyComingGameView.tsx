import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  Coins,
  FileText,
  Info,
  RotateCw,
  Settings,
  Volume2,
  VolumeX,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';
import {
  getMoneyComingMusicEnergy,
  playMoneyComingCometZap,
  playMoneyComingSfx,
  playMoneyComingTierUpgrade,
  preloadMoneyComingMusic,
  setMoneyComingMuted,
  startMoneyComingMusic,
  stopMoneyComingMusic,
} from '../../utils/moneyComingAudio';
import { WinBurstBanner } from './ArcadeEffects';
import {
  MONEY_COMING_SKIP_BOOT_KEY,
  MoneyComingBootStage,
  MoneyComingEventModal,
  MoneyComingLoadingScreens,
  MoneyComingLogoSvg,
  MoneyComingPlayOverlay,
} from './MoneyComingBootSequence';
import {
  MONEY_COMING_BET_TIERS,
  MoneyComingRoyalOrnaments,
} from './MoneyComingRoyalOrnaments';
import { MoneyComingWinCelebration } from './MoneyComingWinCelebration';
import { JiliDrawerPanelId, SuperAceJiliSidebar } from './SuperAceJiliSidebar';
import { SuperAceTopPullDrawer } from './SuperAceTopPullDrawer';

interface MoneyComingGameViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onOpenDeposit?: () => void;
  onOpenPromotions?: () => void;
  onSelectGame?: (game: GameItem) => void;
  onClose: () => void;
}

interface SpinHistoryItem {
  id: number;
  time: string;
  bet: number;
  reels: [string, string, string, string];
  win: number;
}

// Exact 8 Lucky Wheel segments for standard bets (Bet 1 / 5 / 10)
const WHEEL_SEGMENTS = [
  { label: '1,000', value: 1000, color: '#F2CA46', gradTo: '#C98A1A', textColor: '#1C1917', isRed: false },
  { label: '50', value: 50, color: '#18A832', gradTo: '#095B1A', textColor: '#F8FAFC', isRed: false },
  { label: '200', value: 200, color: '#F2CA46', gradTo: '#C98A1A', textColor: '#1C1917', isRed: false },
  { label: '2,000', value: 2000, color: '#D91E18', gradTo: '#7A0A08', textColor: '#FEF08A', isRed: true },
  { label: '500', value: 500, color: '#F2CA46', gradTo: '#C98A1A', textColor: '#1C1917', isRed: false },
  { label: '100', value: 100, color: '#18A832', gradTo: '#095B1A', textColor: '#F8FAFC', isRed: false },
  { label: '300', value: 300, color: '#F2CA46', gradTo: '#C98A1A', textColor: '#1C1917', isRed: false },
  { label: '150', value: 150, color: '#18A832', gradTo: '#095B1A', textColor: '#F8FAFC', isRed: false },
];

// High-Stakes Red LED Super Wheel segments for Bet 50 / Bet 100 (matching Screenshots 083630–083708)
const SUPER_WHEEL_SEGMENTS = [
  { label: '10,000', value: 10000, color: '#F2CA46', gradTo: '#C98A1A', textColor: '#1C1917', isRed: false },
  { label: '3,000', value: 3000, color: '#18A832', gradTo: '#095B1A', textColor: '#F8FAFC', isRed: false },
  { label: '50,000', value: 50000, color: '#F2CA46', gradTo: '#C98A1A', textColor: '#1C1917', isRed: false },
  { label: '1,000', value: 1000, color: '#18A832', gradTo: '#095B1A', textColor: '#F8FAFC', isRed: false },
  { label: '5,000', value: 5000, color: '#F2CA46', gradTo: '#C98A1A', textColor: '#1C1917', isRed: false },
  { label: '100,000', value: 100000, color: '#D91E18', gradTo: '#7A0A08', textColor: '#FEF08A', isRed: true },
  { label: '20,000', value: 20000, color: '#F2CA46', gradTo: '#C98A1A', textColor: '#1C1917', isRed: false },
  { label: '2,000', value: 2000, color: '#18A832', gradTo: '#095B1A', textColor: '#F8FAFC', isRed: false },
];

const SUPER_WHEEL_LED_ANGLES = Array.from({ length: 16 }, (_, i) => i * 22.5);

interface FloatingWinPop {
  id: number;
  text: string;
  subText?: string;
  accent: 'gold' | 'blue' | 'crimson';
}

interface ActiveEquationPlaque {
  leftValue: string;
  operator: '+' | '×';
  mode: 'respin' | 'scatter' | 'mult' | 'win';
  rightText: string;
  badgeText?: string;
}

const LEFT_REEL_VALUES = ['0', '1', '5', '10', '00'];
const MID_REEL_VALUES = ['0', '1', '2', '5'];
const RIGHT_REEL_VALUES = ['0', '1', '5', '00'];
const BONUS_REEL_VALUES = ['2x', '5x', '10x', 'SCATTER', 'ALL RESPIN', '—'];

const BET_STEPS = [1, 5, 10, 50, 100];

// Perimeter chase light coordinates around the outer cabinet frame (28 LEDs)
const PERIMETER_BULBS: Array<{ left: string; top: string }> = [
  // Top edge (left -> right)
  { left: '8%', top: '0.8%' },
  { left: '22%', top: '0.8%' },
  { left: '36%', top: '0.8%' },
  { left: '50%', top: '0.8%' },
  { left: '64%', top: '0.8%' },
  { left: '78%', top: '0.8%' },
  { left: '92%', top: '0.8%' },
  // Right edge (top -> bottom)
  { left: '98.5%', top: '12%' },
  { left: '98.5%', top: '26%' },
  { left: '98.5%', top: '40%' },
  { left: '98.5%', top: '54%' },
  { left: '98.5%', top: '68%' },
  { left: '98.5%', top: '82%' },
  { left: '98.5%', top: '94%' },
  // Bottom edge (right -> left)
  { left: '86%', top: '99%' },
  { left: '72%', top: '99%' },
  { left: '58%', top: '99%' },
  { left: '44%', top: '99%' },
  { left: '30%', top: '99%' },
  { left: '16%', top: '99%' },
  { left: '4%', top: '99%' },
  // Left edge (bottom -> top)
  { left: '1.5%', top: '88%' },
  { left: '1.5%', top: '74%' },
  { left: '1.5%', top: '60%' },
  { left: '1.5%', top: '46%' },
  { left: '1.5%', top: '32%' },
  { left: '1.5%', top: '18%' },
  { left: '1.5%', top: '6%' },
];

export const MoneyComingGameView: React.FC<MoneyComingGameViewProps> = ({
  language,
  balance,
  onUpdateBalance,
  onOpenDeposit,
  onOpenPromotions,
  onSelectGame,
  onClose,
}) => {
  const [bootStage, setBootStage] = useState<MoneyComingBootStage>('jili_splash');
  const [topMenuOpen, setTopMenuOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Left JILI Drawer (Screenshot 150429) & Left Settings Rail (Screenshot 150433)
  const [jiliDrawerOpen, setJiliDrawerOpen] = useState(false);
  const [jiliActivePanel, setJiliActivePanel] = useState<JiliDrawerPanelId>(null);
  const [settingsDrawerOpen, setSettingsDrawerOpen] = useState(false);
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [betMenuOpen, setBetMenuOpen] = useState(false);

  // Insufficient Balance Modal matching Screenshot 150423
  const [insufficientModalOpen, setInsufficientModalOpen] = useState(false);

  // Entrance & Bet-Tier Crown Upgrade Lighting Burst triggers
  const [entranceFlashKey, setEntranceFlashKey] = useState(0);
  const [showEntranceBeams, setShowEntranceBeams] = useState(false);
  const [tierUpgradeKey, setTierUpgradeKey] = useState(0);
  const [isTierUpgrading, setIsTierUpgrading] = useState(false);
  const [tierBannerLabel, setTierBannerLabel] = useState('');

  // Slot State (initial reels match Screenshots 150359: 5/1, 0/1, 5/1 & ALL RESPIN / SCATTER)
  const [betIndex, setBetIndex] = useState(2); // Bet 10 -> Royal King Crown
  const [reels, setReels] = useState<[string, string, string, string]>(['1', '1', '1', 'SCATTER']);
  const [upperReels, setUpperReels] = useState<[string, string, string]>(['5', '0', '5']);
  const [isSpinning, setIsSpinning] = useState(false);
  const [autoplay, setAutoplay] = useState(false);
  const [wheelSpinning, setWheelSpinning] = useState(false);
  const [lastWin, setLastWin] = useState(0);
  const [turbo, setTurbo] = useState(false);
  const [bannerText, setBannerText] = useState('');
  const [muted, setMuted] = useState(false);
  const [freeSpinsLeft, setFreeSpinsLeft] = useState(0);

  // Floating Rising Win Numbers, Blazing Fire Comet Trail, Live Equation Plaque & Full-Screen BIG/MEGA WIN Overlay
  const [floatingWins, setFloatingWins] = useState<FloatingWinPop[]>([]);
  const [cometKey, setCometKey] = useState(0);
  const [showComet, setShowComet] = useState(false);
  const [activePlaque, setActivePlaque] = useState<ActiveEquationPlaque | null>(null);
  const [bigWinCelebration, setBigWinCelebration] = useState<{
    id: number;
    amount: number;
    bet: number;
  } | null>(null);

  // Stats for JILI Sidebar & Spin History
  const [totalBetWagered, setTotalBetWagered] = useState(0);
  const [spinCount, setSpinCount] = useState(0);
  const [comboHits, setComboHits] = useState(0);
  const [highlights, setHighlights] = useState<Array<{ id: number; amount: number; mult: number }>>([]);
  const [spinHistory, setSpinHistory] = useState<SpinHistoryItem[]>([]);

  // High-FPS Beat-Synced Lighting & Continuous Wheel Rotation Refs (Zero React re-renders!)
  const wheelRotorRef = useRef<HTMLDivElement | null>(null);
  const wheelAngleRef = useRef<number>(12);
  const wheelBoostVelRef = useRef<number>(0);
  const beatGlowRef = useRef<HTMLDivElement | null>(null);
  const archGlowRef = useRef<HTMLDivElement | null>(null);
  const unlockGlowRef = useRef<HTMLDivElement | null>(null);
  const crownBeatRef = useRef<HTMLDivElement | null>(null);
  const bulbRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const musicStartedRef = useRef(false);

  const autoTimerRef = useRef<number | null>(null);
  const spinTimerRef = useRef<number | null>(null);
  const wheelTimerRef = useRef<number | null>(null);
  const beamTimerRef = useRef<number | null>(null);
  const tierTimerRef = useRef<number | null>(null);
  const cometTimerRef = useRef<number | null>(null);
  const plaqueTimerRef = useRef<number | null>(null);
  const floatIdRef = useRef(1);

  const bet = BET_STEPS[betIndex];
  const currentTier = MONEY_COMING_BET_TIERS[betIndex] || MONEY_COMING_BET_TIERS[0];
  const isSuperWheel = bet >= 50;
  const activeWheelSegments = isSuperWheel ? SUPER_WHEEL_SEGMENTS : WHEEL_SEGMENTS;
  const unlocked2x5x = bet >= 1;
  const unlockedScatter = bet >= 5;

  // Spawn rising glowing 3D gold win number above the reels ("উপরে ভেসে উঠবে সংখ্যা")
  const spawnFloatingWin = useCallback(
    (text: string, subText?: string, accent: 'gold' | 'blue' | 'crimson' = 'gold') => {
      const id = floatIdRef.current++;
      setFloatingWins((prev) => [...prev.slice(-4), { id, text, subText, accent }]);
      window.setTimeout(() => {
        setFloatingWins((prev) => prev.filter((item) => item.id !== id));
      }, 1800);
    },
    []
  );

  // Trigger Fiery Golden Energy Comet Streak (matching Screenshot 083702)
  const triggerCometSweep = useCallback(() => {
    setCometKey((k) => k + 1);
    setShowComet(true);
    playMoneyComingCometZap();
    if (cometTimerRef.current) window.clearTimeout(cometTimerRef.current);
    cometTimerRef.current = window.setTimeout(() => {
      setShowComet(false);
    }, 1150);
  }, []);

  // Show Live Glowing Equation Plaque (1,000 + RESPIN or 500 + SUPER SCATTER)
  const showEquationPlaque = useCallback((plaque: ActiveEquationPlaque, durationMs = 2600) => {
    setActivePlaque(plaque);
    if (plaqueTimerRef.current) window.clearTimeout(plaqueTimerRef.current);
    plaqueTimerRef.current = window.setTimeout(() => {
      setActivePlaque(null);
    }, durationMs);
  }, []);

  // Trigger Grand Entrance Lighting Sweep ("টোকার সাথে সাথে আকর্ষণীয় লাইটিং ইফেক্ট দিয়ে ঢুকবে")
  const triggerEntranceLighting = useCallback(() => {
    setEntranceFlashKey((k) => k + 1);
    setShowEntranceBeams(true);
    if (beamTimerRef.current) window.clearTimeout(beamTimerRef.current);
    beamTimerRef.current = window.setTimeout(() => {
      setShowEntranceBeams(false);
    }, 1500);
  }, []);

  // Preload Money Coming's single MP3 & strictly silence Super Ace audio when Money Coming opens
  useEffect(() => {
    preloadMoneyComingMusic();
    return () => {
      stopMoneyComingMusic();
      musicStartedRef.current = false;
      if (autoTimerRef.current) window.clearTimeout(autoTimerRef.current);
      if (spinTimerRef.current) window.clearTimeout(spinTimerRef.current);
      if (wheelTimerRef.current) window.clearTimeout(wheelTimerRef.current);
      if (beamTimerRef.current) window.clearTimeout(beamTimerRef.current);
      if (tierTimerRef.current) window.clearTimeout(tierTimerRef.current);
      if (cometTimerRef.current) window.clearTimeout(cometTimerRef.current);
      if (plaqueTimerRef.current) window.clearTimeout(plaqueTimerRef.current);
    };
  }, []);

  // Sync mute state cleanly with Money Coming MP3 & SFX
  useEffect(() => {
    setMoneyComingMuted(muted);
    if (!muted && musicStartedRef.current) {
      startMoneyComingMusic();
    }
  }, [muted]);

  // Start the user's Money Coming MP3 as soon as user interacts or enters the cabinet
  const ensureMusicPlaying = useCallback(() => {
    musicStartedRef.current = true;
    setMoneyComingMuted(muted);
    if (!muted) {
      startMoneyComingMusic();
    }
  }, [muted]);

  // Handle changing Bet Tier -> upgrades Crown & Machine Wings with royal fanfare + lighting burst!
  const handleSelectBetTier = useCallback(
    (newIdx: number) => {
      ensureMusicPlaying();
      const isUp = newIdx >= betIndex;
      setBetIndex(newIdx);
      setBetMenuOpen(false);
      playMoneyComingTierUpgrade(newIdx, isUp);
      triggerEntranceLighting();

      // Spin wheel briefly with celebratory burst when upgrading crown
      wheelBoostVelRef.current = Math.max(wheelBoostVelRef.current, 210 + newIdx * 55);
      setTierUpgradeKey((k) => k + 1);
      setIsTierUpgrading(true);
      const tierInfo = MONEY_COMING_BET_TIERS[newIdx] || MONEY_COMING_BET_TIERS[0];
      setTierBannerLabel(language === 'bn' ? tierInfo.nameBn : tierInfo.nameEn);

      if (tierTimerRef.current) window.clearTimeout(tierTimerRef.current);
      tierTimerRef.current = window.setTimeout(() => {
        setIsTierUpgrading(false);
        setTierBannerLabel('');
      }, 1750);
    },
    [betIndex, ensureMusicPlaying, language, triggerEntranceLighting]
  );

  // Unlock & start Money Coming MP3 on first pointer tap anywhere inside Money Coming
  useEffect(() => {
    if (bootStage === 'jili_splash') return;
    const handleUnlock = () => {
      ensureMusicPlaying();
    };
    window.addEventListener('pointerdown', handleUnlock, { passive: true, once: true });
    return () => {
      window.removeEventListener('pointerdown', handleUnlock);
    };
  }, [bootStage, ensureMusicPlaying]);

  // 60fps Beat-Synced Revolving Perimeter Lights + Royal Crown Pulse + Smooth Lucky Wheel Loop
  useEffect(() => {
    if (bootStage === 'jili_splash' || bootStage === 'loading') return;

    let rafId = 0;
    let lastTs: number | null = null;
    let chasePhase = 0;

    const animateLightsAndWheel = (now: number) => {
      if (lastTs === null) lastTs = now;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      // Read live beat energy (0..1) from the user's Money Coming MP3
      const liveEnergy = getMoneyComingMusicEnergy();
      const synthPulse = 0.5 + 0.5 * Math.sin(now * 0.0085);
      const beat = liveEnergy > 0.03 ? Math.min(1, liveEnergy * 1.45) : synthPulse * 0.42;

      // 1. Revolve 28 perimeter bulbs continuously around the entire cabinet ("চারপাশ দিয়ে লাইট ঘুরে যাবে")
      const chaseSpeed = 14 + beat * 19 + (wheelBoostVelRef.current > 30 ? 24 : 0);
      chasePhase = (chasePhase + dt * chaseSpeed) % PERIMETER_BULBS.length;

      for (let i = 0; i < PERIMETER_BULBS.length; i++) {
        const el = bulbRefs.current[i];
        if (!el) continue;
        const d1 = Math.min(
          Math.abs(i - chasePhase),
          PERIMETER_BULBS.length - Math.abs(i - chasePhase)
        );
        const opp = (chasePhase + PERIMETER_BULBS.length / 2) % PERIMETER_BULBS.length;
        const d2 = Math.min(
          Math.abs(i - opp),
          PERIMETER_BULBS.length - Math.abs(i - opp)
        );
        const dist = Math.min(d1, d2);
        const intensity = Math.max(0.18, 1 - dist / 4.2);
        const boosted = Math.min(1, intensity * (0.68 + beat * 0.58));
        el.style.opacity = boosted.toFixed(2);
        el.style.transform = `translate(-50%, -50%) scale(${(0.75 + boosted * 0.68).toFixed(2)})`;
      }

      // 2. Pulse cabinet spotlight aura, gold wheel arch, Bet unlock glow & Royal Crown to MP3 beat!
      if (beatGlowRef.current) {
        beatGlowRef.current.style.opacity = (0.22 + beat * 0.64).toFixed(2);
      }
      if (archGlowRef.current) {
        archGlowRef.current.style.opacity = (0.36 + beat * 0.64).toFixed(2);
      }
      if (unlockGlowRef.current) {
        unlockGlowRef.current.style.filter = `brightness(${(0.95 + beat * 0.36).toFixed(2)})`;
      }
      if (crownBeatRef.current) {
        const crownScale = 1 + beat * 0.085;
        crownBeatRef.current.style.transform = `translateX(-50%) scale(${crownScale.toFixed(3)})`;
      }

      // 3. Smooth continuous Lucky Wheel rotation (always spinning visibly + high-speed boost on spins/SCATTER/bet upgrades!)
      const idleDegPerSec = 26 + beat * 18;
      if (wheelBoostVelRef.current > 0) {
        wheelBoostVelRef.current *= Math.pow(0.26, dt);
        if (wheelBoostVelRef.current < 1.2) {
          wheelBoostVelRef.current = 0;
        }
      }
      const totalDegPerSec = idleDegPerSec + wheelBoostVelRef.current;
      wheelAngleRef.current = (wheelAngleRef.current + totalDegPerSec * dt) % 360000;

      if (wheelRotorRef.current) {
        wheelRotorRef.current.style.transform = `rotate(${wheelAngleRef.current.toFixed(2)}deg)`;
      }

      rafId = window.requestAnimationFrame(animateLightsAndWheel);
    };

    rafId = window.requestAnimationFrame(animateLightsAndWheel);
    return () => window.cancelAnimationFrame(rafId);
  }, [bootStage]);

  const handleToggleFullscreen = () => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.();
        setIsFullscreen(true);
      } else {
        document.exitFullscreen?.();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  const handleBootStageDone = useCallback(
    (next: 'loading' | 'play_overlay') => {
      if (next === 'loading') {
        try {
          if (window.localStorage.getItem(MONEY_COMING_SKIP_BOOT_KEY) === '1') {
            setBootStage('play_overlay');
            triggerEntranceLighting();
            return;
          }
        } catch {
          // ignore storage errors
        }
      }
      if (next === 'play_overlay') {
        triggerEntranceLighting();
      }
      setBootStage(next);
    },
    [triggerEntranceLighting]
  );

  const triggerWheelBonus = useCallback(
    (
      baseWinAmt: number,
      baseMult: number,
      spinBet: number,
      currentReels: [string, string, string, string]
    ) => {
      setWheelSpinning(true);
      wheelBoostVelRef.current = 1150;
      playMoneyComingSfx('spin');
      triggerEntranceLighting();
      triggerCometSweep();

      const segments = spinBet >= 50 ? SUPER_WHEEL_SEGMENTS : WHEEL_SEGMENTS;
      const segIdx = Math.floor(Math.random() * segments.length);
      const chosen = segments[segIdx];

      showEquationPlaque(
        {
          leftValue: baseWinAmt.toLocaleString('en-US'),
          operator: '+',
          mode: 'scatter',
          rightText: '...',
          badgeText: spinBet >= 50 ? 'SUPER SCATTER' : 'SCATTER',
        },
        3600
      );

      spawnFloatingWin(
        spinBet >= 50 ? 'SUPER SCATTER!' : 'LUCKY WHEEL!',
        baseWinAmt > 0 ? `+${baseWinAmt.toLocaleString('en-US')}` : undefined,
        'crimson'
      );

      wheelTimerRef.current = window.setTimeout(() => {
        const wheelBonus = Math.min(
          spinBet * 40,
          Math.max(spinBet * 4, Math.round((chosen.value / (spinBet >= 50 ? 25 : 8)) * Math.max(1, baseMult)))
        );
        const totalWin = baseWinAmt + wheelBonus;
        onUpdateBalance(totalWin);
        setLastWin(totalWin);
        setWheelSpinning(false);
        setComboHits((c) => c + 1);

        showEquationPlaque(
          {
            leftValue: baseWinAmt.toLocaleString('en-US'),
            operator: '+',
            mode: 'scatter',
            rightText: wheelBonus.toLocaleString('en-US'),
            badgeText: spinBet >= 50 ? 'SUPER SCATTER' : 'SCATTER',
          },
          3200
        );

        spawnFloatingWin(
          `+${totalWin.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
          `WHEEL ${chosen.label}`,
          'gold'
        );

        setHighlights((prev) => [
          { id: Date.now(), amount: totalWin, mult: Math.max(2, Math.round(totalWin / Math.max(1, spinBet))) },
          ...prev.slice(0, 19),
        ]);
        setSpinHistory((prev) => [
          {
            id: Date.now(),
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            bet: spinBet,
            reels: currentReels,
            win: totalWin,
          },
          ...prev.slice(0, 24),
        ]);
        // Only trigger full-screen BIG/MEGA/SUPER WIN celebration for big wins >= 1,000!
        if (totalWin >= 1000) {
          setBannerText(
            language === 'bn'
              ? `লাকি হুইল! ${totalWin.toLocaleString('en-US')} জিতেছেন!`
              : `LUCKY WHEEL! Won ${totalWin.toLocaleString('en-US')}`
          );
          setBigWinCelebration({ id: Date.now(), amount: totalWin, bet: spinBet });
        } else {
          playMoneyComingSfx('win');
          setBannerText('');
        }
      }, 1750);
    },
    [language, onUpdateBalance, showEquationPlaque, spawnFloatingWin, triggerCometSweep, triggerEntranceLighting]
  );

  const handleSpin = useCallback(
    (isFreeRespin = false, carriedWin = 0) => {
      if (bootStage !== 'playing' || isSpinning || wheelSpinning || bigWinCelebration) return;
      ensureMusicPlaying();
      setBetMenuOpen(false);
      setSettingsDrawerOpen(false);
      setJiliDrawerOpen(false);

      const useFreeSpin = isFreeRespin || freeSpinsLeft > 0;
      if (!useFreeSpin && balance < bet) {
        setAutoplay(false);
        playMoneyComingSfx('button');
        setInsufficientModalOpen(true);
        return;
      }

      if (freeSpinsLeft > 0 && !isFreeRespin) {
        setFreeSpinsLeft((f) => Math.max(0, f - 1));
      } else if (!isFreeRespin) {
        onUpdateBalance(-bet);
        setTotalBetWagered((t) => t + bet);
        setLastWin(0);
        setActivePlaque(null);
      }

      setSpinCount((c) => c + 1);
      setBannerText('');
      setIsSpinning(true);
      wheelBoostVelRef.current = Math.max(wheelBoostVelRef.current, 190);
      playMoneyComingSfx('spin');

      const spinDuration = turbo ? 260 : 620;

      spinTimerRef.current = window.setTimeout(() => {
        const r1 = LEFT_REEL_VALUES[Math.floor(Math.random() * LEFT_REEL_VALUES.length)];
        const r2 = MID_REEL_VALUES[Math.floor(Math.random() * MID_REEL_VALUES.length)];
        const r3 = RIGHT_REEL_VALUES[Math.floor(Math.random() * RIGHT_REEL_VALUES.length)];
        const r4 = BONUS_REEL_VALUES[Math.floor(Math.random() * BONUS_REEL_VALUES.length)];

        const u1 = LEFT_REEL_VALUES[Math.floor(Math.random() * LEFT_REEL_VALUES.length)];
        const u2 = MID_REEL_VALUES[Math.floor(Math.random() * MID_REEL_VALUES.length)];
        const u3 = RIGHT_REEL_VALUES[Math.floor(Math.random() * RIGHT_REEL_VALUES.length)];

        const nextReels: [string, string, string, string] = [r1, r2, r3, r4];
        setReels(nextReels);
        setUpperReels([u1, u2, u3]);
        setIsSpinning(false);
        playMoneyComingSfx('reelStop');

        const combinedDigits = Number(`${r1}${r2}${r3}`.replace(/^0+/, '') || '0');
        const betFactor = Math.max(1, bet / 5);
        const baseWin = Math.min(bet * 35, Math.round((combinedDigits / 10) * betFactor));

        if (r4 === 'SCATTER' && unlockedScatter) {
          triggerWheelBonus(baseWin + carriedWin, betFactor, bet, nextReels);
          return;
        }

        if (r4 === 'ALL RESPIN' && unlocked2x5x) {
          const accum = baseWin + carriedWin;
          if (accum > 0) setLastWin(accum);
          triggerCometSweep();
          triggerEntranceLighting();
          showEquationPlaque(
            {
              leftValue: (accum || bet * 5).toLocaleString('en-US'),
              operator: '+',
              mode: 'respin',
              rightText: '0',
              badgeText: 'RESPIN',
            },
            2400
          );
          spawnFloatingWin(
            accum > 0 ? `+${accum.toLocaleString('en-US')}` : 'ALL RESPIN!',
            'FREE RESPIN ⚡',
            'blue'
          );
          setBannerText(
            language === 'bn' ? 'ALL RESPIN! ফ্রি রিস্পিন চলছে...' : 'ALL RESPIN! Free re-spin...'
          );
          spinTimerRef.current = window.setTimeout(() => handleSpin(true, accum), 680);
          return;
        }

        let mult = 1;
        if (unlocked2x5x) {
          if (r4 === '2x') mult = 2;
          if (r4 === '5x') mult = 5;
          if (r4 === '10x') mult = 10;
        }

        const finalWin = baseWin * mult + carriedWin;
        setSpinHistory((prev) => [
          {
            id: Date.now(),
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            bet,
            reels: nextReels,
            win: finalWin,
          },
          ...prev.slice(0, 24),
        ]);

        if (finalWin > 0) {
          onUpdateBalance(finalWin);
          setLastWin(finalWin);
          if (mult > 1) setComboHits((c) => c + 1);

          // Float gleaming win number upward above the reels & launch comet streak!
          triggerCometSweep();
          spawnFloatingWin(
            `+${finalWin.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            mult > 1 ? `${mult}× MULTIPLIER` : undefined,
            'gold'
          );

          if (mult > 1 || carriedWin > 0) {
            showEquationPlaque(
              {
                leftValue: (carriedWin > 0 ? carriedWin : baseWin).toLocaleString('en-US'),
                operator: mult > 1 && carriedWin === 0 ? '×' : '+',
                mode: carriedWin > 0 ? 'respin' : 'mult',
                rightText:
                  mult > 1 && carriedWin === 0
                    ? `${mult}x`
                    : (baseWin * mult).toLocaleString('en-US'),
                badgeText: carriedWin > 0 ? 'RESPIN WIN' : `${mult}× BONUS`,
              },
              2600
            );
          }

          if (finalWin >= bet * 4) {
            setHighlights((prev) => [
              { id: Date.now(), amount: finalWin, mult: Math.max(mult, Math.round(finalWin / Math.max(1, bet))) },
              ...prev.slice(0, 19),
            ]);
          }

          // Full-screen BIG WIN / MEGA WIN / SUPER WIN celebration ONLY when win is >= 1,000!
          if (finalWin >= 1000) {
            triggerEntranceLighting();
            setBannerText(language === 'bn' ? 'অভিনন্দন! বড় জয়!' : 'BIG WIN!');
            setBigWinCelebration({ id: Date.now(), amount: finalWin, bet });
          } else {
            playMoneyComingSfx('win');
            setBannerText('');
          }
        } else {
          setBannerText('');
        }
      }, spinDuration);
    },
    [
      balance,
      bet,
      bigWinCelebration,
      bootStage,
      ensureMusicPlaying,
      freeSpinsLeft,
      isSpinning,
      language,
      onUpdateBalance,
      showEquationPlaque,
      spawnFloatingWin,
      triggerCometSweep,
      triggerEntranceLighting,
      triggerWheelBonus,
      turbo,
      unlocked2x5x,
      unlockedScatter,
      wheelSpinning,
    ]
  );

  // Autoplay loop (pauses cleanly while BIG/MEGA WIN celebration overlay is active)
  useEffect(() => {
    if (
      !autoplay ||
      bootStage !== 'playing' ||
      isSpinning ||
      wheelSpinning ||
      insufficientModalOpen ||
      bigWinCelebration !== null
    ) {
      return;
    }
    autoTimerRef.current = window.setTimeout(() => {
      handleSpin(false);
    }, turbo ? 460 : 940);
    return () => {
      if (autoTimerRef.current) window.clearTimeout(autoTimerRef.current);
    };
  }, [
    autoplay,
    bigWinCelebration,
    bootStage,
    handleSpin,
    insufficientModalOpen,
    isSpinning,
    turbo,
    wheelSpinning,
  ]);

  // STAGES 1 & 2: JILI Black Splash (15:03:15) -> Crimson Mosaic 10000x Loading (15:03:27)
  if (bootStage === 'jili_splash' || bootStage === 'loading') {
    return (
      <MoneyComingLoadingScreens
        stage={bootStage}
        language={language}
        balance={balance}
        isFullscreen={isFullscreen}
        topMenuOpen={topMenuOpen}
        muted={muted}
        onTopMenuOpenChange={setTopMenuOpen}
        onToggleFullscreen={handleToggleFullscreen}
        onStageDone={handleBootStageDone}
        onBack={onClose}
        onOpenDeposit={onOpenDeposit}
        onOpenPromotions={onOpenPromotions}
        onSelectGame={onSelectGame}
      />
    );
  }

  // STAGES 3, 4 & LIVE GAMEPLAY: Full-Screen Authentic JILI Money Coming Cabinet
  return (
    <div
      className="w-full h-[100dvh] sm:w-auto sm:aspect-[45/88] mx-auto relative overflow-hidden select-none text-white flex flex-col justify-between"
      style={{
        backgroundColor: '#3D0A04',
        backgroundImage: `
          radial-gradient(circle at 50% 44%, rgba(217, 74, 24, 0.5) 0%, rgba(112, 18, 8, 0.72) 52%, rgba(36, 4, 2, 0.98) 100%),
          repeating-linear-gradient(90deg, rgba(251, 146, 60, 0.16) 0px, rgba(251, 146, 60, 0.16) 7px, rgba(0, 0, 0, 0.3) 7px, rgba(0, 0, 0, 0.3) 10px),
          repeating-linear-gradient(0deg, rgba(253, 186, 116, 0.15) 0px, rgba(253, 186, 116, 0.15) 7px, rgba(0, 0, 0, 0.32) 7px, rgba(0, 0, 0, 0.32) 10px)
        `,
      }}
    >
      {/* ==================== REVOLVING PERIMETER LIGHTING SYSTEM ("চারপাশ দিয়ে লাইট ঘুরে যাবে") ==================== */}
      {/* Sweeping Conic Gold-Emerald Border Comet Orbiting the Entire Cabinet */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
        <div
          className="absolute -inset-[45%] animate-mc-perimeter-spin opacity-65"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg, rgba(254,240,138,0.85) 18deg, rgba(74,222,128,0.65) 36deg, transparent 62deg, transparent 180deg, rgba(250,204,21,0.88) 198deg, rgba(249,115,22,0.55) 216deg, transparent 245deg)',
            maskImage:
              'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskImage:
              'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            maskComposite: 'exclude',
            WebkitMaskComposite: 'xor',
            padding: '4px',
          }}
        />
        {/* 28 Chasing Perimeter Bulbs Synced to Super Ace Music Beat */}
        {PERIMETER_BULBS.map((pt, idx) => (
          <span
            key={idx}
            ref={(el) => {
              bulbRefs.current[idx] = el;
            }}
            className="absolute w-2.5 h-2.5 rounded-full pointer-events-none"
            style={{
              left: pt.left,
              top: pt.top,
              background:
                idx % 2 === 0
                  ? 'radial-gradient(circle, #FFFBEB 0%, #FACC15 50%, rgba(245,158,11,0) 100%)'
                  : 'radial-gradient(circle, #ECFDF5 0%, #4ADE80 50%, rgba(16,185,129,0) 100%)',
              boxShadow:
                idx % 2 === 0
                  ? '0 0 10px rgba(250,204,21,0.95)'
                  : '0 0 10px rgba(74,222,128,0.9)',
              transform: 'translate(-50%, -50%)',
            }}
          />
        ))}
      </div>

      {/* Beat-Reactive Ambient Stage Spotlight Aura Behind Wheel */}
      <div
        ref={beatGlowRef}
        className="pointer-events-none absolute inset-x-0 top-[14%] h-[52%] z-[5] transition-opacity duration-75"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(254, 240, 138, 0.44) 0%, rgba(245, 158, 11, 0.22) 38%, rgba(22, 163, 74, 0.14) 62%, transparent 80%)',
          opacity: 0.4,
        }}
        aria-hidden="true"
      />

      {/* ==================== GRAND ENTRANCE LIGHTING EFFECT ("টোকার সাথে সাথে আকর্ষণীয় লাইটিং ইফেক্ট") ==================== */}
      {showEntranceBeams && (
        <div
          key={entranceFlashKey}
          className="pointer-events-none absolute inset-0 z-[35] overflow-hidden"
          aria-hidden="true"
        >
          {/* Radiant Gold-Emerald Starburst Flash */}
          <div
            className="absolute inset-0 animate-mc-entrance-flash"
            style={{
              background:
                'radial-gradient(circle at 50% 44%, rgba(255,253,231,0.92) 0%, rgba(250,204,21,0.58) 32%, rgba(34,197,94,0.32) 58%, transparent 78%)',
            }}
          />
          {/* Sweeping Left Golden Concert Spotlight */}
          <div
            className="absolute -top-8 left-[6%] w-40 h-[125%] origin-top animate-mc-beam-left"
            style={{
              background:
                'linear-gradient(180deg, rgba(254,249,195,0.85) 0%, rgba(250,204,21,0.35) 55%, transparent 100%)',
              clipPath: 'polygon(42% 0%, 58% 0%, 100% 100%, 0% 100%)',
            }}
          />
          {/* Sweeping Right Emerald-Gold Concert Spotlight */}
          <div
            className="absolute -top-8 right-[6%] w-40 h-[125%] origin-top animate-mc-beam-right"
            style={{
              background:
                'linear-gradient(180deg, rgba(236,253,245,0.8) 0%, rgba(74,222,128,0.34) 52%, transparent 100%)',
              clipPath: 'polygon(42% 0%, 58% 0%, 100% 100%, 0% 100%)',
            }}
          />
        </div>
      )}

      {/* Top JILI Pull-Down Navigation Bar */}
      <SuperAceTopPullDrawer
        language={language}
        balance={balance}
        currentGameId="money-coming"
        isFullscreen={isFullscreen}
        isOpen={topMenuOpen}
        onOpenChange={setTopMenuOpen}
        onToggleFullscreen={handleToggleFullscreen}
        onBack={onClose}
        onHome={onClose}
        onOpenDeposit={onOpenDeposit}
        onOpenPromotions={onOpenPromotions}
        onSelectGame={onSelectGame}
      />

      {/* Left Edge JILI & Settings Tabs (exact match to Screenshots 150359 / 150423) */}
      {!jiliDrawerOpen && !settingsDrawerOpen && (
        <div className="absolute left-0 top-[6.5%] z-20 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => {
              ensureMusicPlaying();
              playMoneyComingSfx('button');
              setSettingsDrawerOpen(false);
              setJiliDrawerOpen(true);
            }}
            aria-label="Open JILI Menu"
            className="relative w-7 h-16 rounded-r-xl bg-gradient-to-b from-[#4B3D1F] via-[#2B2311] to-[#1A150A] border border-l-0 border-[#C6A253]/85 shadow-[0_4px_12px_rgba(0,0,0,0.85)] flex items-center justify-center hover:brightness-125 active:scale-95 transition-all cursor-pointer"
          >
            <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-red-600 border border-red-200 shadow-[0_0_8px_rgba(239,68,68,0.9)]" />
            <span
              className="font-serif font-black text-[12px] tracking-widest text-[#F5D37A]"
              style={{ writingMode: 'vertical-rl' }}
            >
              JILI
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              ensureMusicPlaying();
              playMoneyComingSfx('button');
              setJiliDrawerOpen(false);
              setSettingsDrawerOpen(true);
            }}
            aria-label="Open Settings Bar"
            className="w-7 h-11 rounded-r-xl bg-gradient-to-b from-[#4B3D1F] via-[#2B2311] to-[#1A150A] border border-l-0 border-[#C6A253]/85 shadow-[0_4px_12px_rgba(0,0,0,0.85)] flex items-center justify-center text-[#F5D37A] hover:brightness-125 active:scale-95 transition-all cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ==================== LEFT JILI SIDEBAR DRAWER (EXACT MATCH TO SCREENSHOT 150429) ==================== */}
      <SuperAceJiliSidebar
        language={language}
        drawerOpen={jiliDrawerOpen}
        activePanel={jiliActivePanel}
        totalBet={totalBetWagered}
        spinCount={spinCount}
        comboHits={comboHits}
        playerLevel={Math.min(5, Math.floor(spinCount / 12))}
        highlights={highlights}
        onCloseDrawer={() => setJiliDrawerOpen(false)}
        onSelectPanel={(panel) => setJiliActivePanel(panel)}
        onAwardFreeSpins={(count) => {
          setFreeSpinsLeft((f) => f + count);
          setBannerText(
            language === 'bn' ? `+${count} ফ্রি স্পিন যুক্ত হয়েছে!` : `+${count} Free Spins Added!`
          );
        }}
        onAwardBalance={(amt) => onUpdateBalance(amt)}
      />

      {/* ==================== LEFT SETTINGS VERTICAL BAR (EXACT MATCH TO SCREENSHOT 150433) ==================== */}
      {settingsDrawerOpen && (
        <div className="absolute inset-y-0 left-0 z-30 flex items-start">
          <div className="h-full w-[68px] bg-[#16181D]/92 backdrop-blur-md border-r border-white/10 shadow-[6px_0_24px_rgba(0,0,0,0.85)] flex flex-col items-center pt-3 gap-4">
            {/* Top Golden Gear Header */}
            <Settings className="w-6 h-6 text-[#D8B44C] drop-shadow" />

            {/* (i) Game Rules / Paytable Button */}
            <button
              type="button"
              onClick={() => {
                playMoneyComingSfx('button');
                setInfoModalOpen(true);
              }}
              aria-label="Paytable & Info"
              className="w-12 h-12 rounded-full bg-black/55 border border-white/15 hover:border-amber-300/60 flex items-center justify-center text-slate-200 hover:text-white active:scale-95 transition-all cursor-pointer"
            >
              <Info className="w-6 h-6" />
            </button>

            {/* Spin History Log Button */}
            <button
              type="button"
              onClick={() => {
                playMoneyComingSfx('button');
                setHistoryModalOpen(true);
              }}
              aria-label="Spin History"
              className="w-12 h-12 rounded-full bg-black/55 border border-white/15 hover:border-amber-300/60 flex items-center justify-center text-slate-200 hover:text-white active:scale-95 transition-all cursor-pointer"
            >
              <FileText className="w-6 h-6" />
            </button>

            {/* Sound & Money Coming Music Toggle Button */}
            <button
              type="button"
              onClick={() => {
                setMuted((m) => {
                  const nextMuted = !m;
                  setMoneyComingMuted(nextMuted);
                  if (!nextMuted) {
                    musicStartedRef.current = true;
                    startMoneyComingMusic();
                    playMoneyComingSfx('button');
                  }
                  return nextMuted;
                });
              }}
              aria-label="Toggle Sound"
              className={`w-12 h-12 rounded-full border flex items-center justify-center active:scale-95 transition-all cursor-pointer ${
                muted
                  ? 'bg-rose-950/75 border-rose-400/50 text-rose-300'
                  : 'bg-black/55 border-amber-300/45 text-slate-100 hover:text-white'
              }`}
            >
              {muted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
            </button>
          </div>

          {/* Right-protruding "<" Collapse Handle (exact match to Screenshot 150433) */}
          <button
            type="button"
            onClick={() => {
              playMoneyComingSfx('button');
              setSettingsDrawerOpen(false);
            }}
            aria-label="Collapse Settings"
            className="mt-[13vh] w-6 h-14 rounded-r-xl bg-gradient-to-b from-[#4B3D1F] via-[#2B2311] to-[#1A150A] border border-l-0 border-[#C6A253]/85 shadow-lg flex items-center justify-center text-[#F5D37A] hover:brightness-125 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 stroke-[3]" />
          </button>
        </div>
      )}

      {/* ==================== MAIN MONEY COMING CABINET STAGE (EXACT MATCH TO SCREENSHOT 150359) ==================== */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-end pb-1 px-0">
        {/* Celebratory Royal Crown Tier Banner when Bet changes */}
        {tierBannerLabel && (
          <div
            key={`banner-${tierUpgradeKey}`}
            className="pointer-events-none absolute top-[9%] left-1/2 -translate-x-1/2 z-40 px-4 py-1 rounded-full bg-gradient-to-r from-[#7C2D12]/95 via-[#B45309]/95 to-[#7C2D12]/95 border border-[#FEF08A] shadow-[0_0_24px_rgba(250,204,21,0.85)] whitespace-nowrap animate-jaya-win-pop"
          >
            <span className="font-display font-black text-xs tracking-wider uppercase text-[#FEF9C3]">
              👑 {tierBannerLabel} · Bet {bet}
            </span>
          </div>
        )}

        <div className="relative w-full flex flex-col items-center">
          {/* GOLD-ARCHED DIAMOND-TUFTED QUILTED EMERALD WHEEL HOUSING + DYNAMIC KING CROWN & WINGS */}
          <div
            className={`relative w-[92%] max-w-[385px] pt-3 pb-4 px-3 rounded-t-[195px] rounded-b-[10px] bg-gradient-to-b ${currentTier.archBorderClass} p-[4px] transition-all duration-300`}
            style={{
              boxShadow: `0 0 ${26 + betIndex * 8}px ${currentTier.archGlowColor}, 0 12px 28px rgba(0,0,0,0.85)`,
            }}
          >
            {/* Dynamic Progressive King Crown, Wings & Jeweled Machine Attachments */}
            <MoneyComingRoyalOrnaments
              tierIndex={betIndex}
              upgradeKey={tierUpgradeKey}
              isUpgrading={isTierUpgrading}
              crownRef={crownBeatRef}
            />

            {/* Beat-synced Luminous Outer Gold Arch Rim */}
            <div
              ref={archGlowRef}
              className="pointer-events-none absolute -inset-1 rounded-t-[200px] rounded-b-[12px] border-2 border-[#FEF08A]/85 transition-opacity duration-75"
              style={{ boxShadow: `0 0 28px ${currentTier.archGlowColor}` }}
              aria-hidden="true"
            />

            {/* Quilted Emerald Tufted Interior */}
            <div
              className="relative w-full pt-3 pb-4 px-2.5 rounded-t-[190px] rounded-b-[6px] flex flex-col items-center overflow-hidden border-2 border-[#6B4308] shadow-[inset_0_0_26px_rgba(0,0,0,0.82)]"
              style={{
                backgroundColor: '#0A6E24',
                backgroundImage: `
                  radial-gradient(circle at 50% 42%, rgba(34, 197, 94, 0.36) 0%, rgba(5, 46, 22, 0.92) 86%),
                  repeating-linear-gradient(45deg, rgba(2, 44, 14, 0.55) 0px, rgba(2, 44, 14, 0.55) 2px, transparent 2px, transparent 22px),
                  repeating-linear-gradient(-45deg, rgba(2, 44, 14, 0.55) 0px, rgba(2, 44, 14, 0.55) 2px, transparent 2px, transparent 22px)
                `,
              }}
            >
              {/* Top Diamond Pointer with $ (Upgrades to Crimson Ruby on Bet 50 / Bet 100!) */}
              <div
                className={`absolute top-0 left-1/2 -translate-x-1/2 z-30 w-9 h-9 rotate-45 -translate-y-2 border-[2.5px] border-[#FEF08A] shadow-[0_4px_14px_rgba(0,0,0,0.85)] flex items-center justify-center transition-colors duration-300 ${
                  isSuperWheel
                    ? 'bg-gradient-to-b from-[#EF4444] via-[#B91C1C] to-[#450A0A]'
                    : 'bg-gradient-to-b from-[#22C55E] via-[#15803D] to-[#052E16]'
                }`}
              >
                <span className="-rotate-45 font-display font-black text-base text-[#FEF08A] drop-shadow">
                  $
                </span>
              </div>

              {/* 8-Segment Golden-Green-Ruby Lucky Wheel (Upgrades to Luminous Red LED Super Wheel at Bet 50 / 100!) */}
              <div
                className={`relative w-[248px] h-[248px] sm:w-[266px] sm:h-[266px] rounded-full p-2.5 border-[4px] border-[#FACC15] transition-all duration-300 ${
                  isSuperWheel
                    ? 'bg-gradient-to-b from-[#DC2626] via-[#991B1B] to-[#450A0A] shadow-[0_0_26px_rgba(239,68,68,0.85),0_10px_28px_rgba(0,0,0,0.85),inset_0_0_12px_rgba(0,0,0,0.75)]'
                    : 'bg-gradient-to-b from-[#166534] via-[#14532D] to-[#052E16] shadow-[0_10px_28px_rgba(0,0,0,0.85),inset_0_0_12px_rgba(0,0,0,0.75)]'
                }`}
              >
                {/* Super Wheel 16 Glowing White-Gold Marquee LEDs (Bet 50/100) vs 6 Ruby Studs (Standard) */}
                {isSuperWheel
                  ? SUPER_WHEEL_LED_ANGLES.map((deg, idx) => (
                      <span
                        key={deg}
                        className="absolute w-2 h-2 rounded-full bg-[#FFFBEB] z-20 animate-jaya-bulb"
                        style={{
                          left: `${50 + 47.4 * Math.sin((deg * Math.PI) / 180)}%`,
                          top: `${50 - 47.4 * Math.cos((deg * Math.PI) / 180)}%`,
                          transform: 'translate(-50%, -50%)',
                          animationDelay: `${(idx % 4) * 0.22}s`,
                          boxShadow: '0 0 8px #FFFFFF, 0 0 14px #FCA5A5',
                        }}
                      />
                    ))
                  : [36, 90, 144, 216, 270, 324].map((deg) => (
                      <span
                        key={deg}
                        className="absolute w-2.5 h-2.5 rotate-45 bg-gradient-to-br from-[#FDE047] via-[#F97316] to-[#B91C1C] border border-[#FEF9C3] shadow-[0_0_6px_rgba(250,204,21,0.9)] z-20"
                        style={{
                          left: `${50 + 47.2 * Math.sin((deg * Math.PI) / 180)}%`,
                          top: `${50 - 47.2 * Math.cos((deg * Math.PI) / 180)}%`,
                          transform: 'translate(-50%, -50%) rotate(45deg)',
                        }}
                      />
                    ))}

                <div className="relative w-full h-full rounded-full overflow-hidden border-[3px] border-[#EAB308] shadow-inner">
                  <div
                    ref={wheelRotorRef}
                    className="w-full h-full will-change-transform"
                    style={{ transformOrigin: 'center center' }}
                  >
                    <svg
                      viewBox="0 0 200 200"
                      className="w-full h-full block"
                    >
                      <defs>
                        {activeWheelSegments.map((seg, i) => (
                          <radialGradient key={`wg-${i}`} id={`mcWheelGrad${i}`} cx="50%" cy="50%" r="65%">
                            <stop offset="0%" stopColor={seg.color} />
                            <stop offset="100%" stopColor={seg.gradTo} />
                          </radialGradient>
                        ))}
                      </defs>
                      {activeWheelSegments.map((seg, i) => {
                        const angle = 360 / activeWheelSegments.length;
                        const startDeg = i * angle - angle / 2 - 90;
                        const endDeg = startDeg + angle;
                        const startRad = (startDeg * Math.PI) / 180;
                        const endRad = (endDeg * Math.PI) / 180;
                        const x1 = 100 + 100 * Math.cos(startRad);
                        const y1 = 100 + 100 * Math.sin(startRad);
                        const x2 = 100 + 100 * Math.cos(endRad);
                        const y2 = 100 + 100 * Math.sin(endRad);
                        const midAngle = i * angle;

                        return (
                          <g key={seg.label}>
                            <path
                              d={`M100,100 L${x1},${y1} A100,100 0 0,1 ${x2},${y2} Z`}
                              fill={`url(#mcWheelGrad${i})`}
                              stroke="#B47A18"
                              strokeWidth="1.6"
                            />
                            <text
                              x="100"
                              y="34"
                              fill={seg.textColor}
                              stroke={seg.isRed ? '#5C0707' : 'none'}
                              strokeWidth={seg.isRed ? '1.2' : '0'}
                              paintOrder="stroke"
                              fontFamily="Outfit, sans-serif"
                              fontWeight="900"
                              fontSize={seg.label.length >= 6 ? '13' : seg.label.length >= 5 ? '15' : '18'}
                              textAnchor="middle"
                              transform={`rotate(${midAngle} 100 100)`}
                            >
                              {seg.label}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  {/* Glossy Wheel Specular Highlight */}
                  <div
                    className="pointer-events-none absolute inset-0 rounded-full"
                    style={{
                      background:
                        'radial-gradient(circle at 38% 28%, rgba(255,255,255,0.28) 0%, transparent 45%)',
                    }}
                  />

                  {/* Central 3D Embossed $ Medallion Hub (Upgrades to Crimson Ruby Hub on Bet 50 / Bet 100!) */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-[68px] h-[68px] rounded-full bg-gradient-to-b from-[#FFFDE7] via-[#EAB308] to-[#854D0E] border-[3.5px] border-[#FEF08A] shadow-[0_0_18px_rgba(0,0,0,0.85)] flex items-center justify-center">
                      <div
                        className={`w-[52px] h-[52px] rounded-full border-2 flex items-center justify-center shadow-inner transition-colors duration-300 ${
                          isSuperWheel
                            ? 'border-[#FEF08A]/85 bg-gradient-to-b from-[#EF4444] via-[#B91C1C] to-[#7F1D1D]'
                            : 'border-[#78350F]/80 bg-gradient-to-b from-[#FDE047] via-[#CA8A04] to-[#78350F]'
                        }`}
                      >
                        <span
                          className="font-display font-black text-[34px] leading-none text-[#FEF08A]"
                          style={{ textShadow: '0 2px 3px rgba(69,26,3,0.95)' }}
                        >
                          $
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Money Coming Logo Strip Overlapping Arch Bottom */}
          <div className="-mt-7 z-20 pointer-events-none">
            <MoneyComingLogoSvg className="w-[218px] sm:w-[235px]" />
          </div>

          {/* LIVE EQUATION PLAQUE (1,000 + RESPIN / 500 + SUPER SCATTER) OR BET UNLOCK PLAQUES */}
          <div
            ref={unlockGlowRef}
            className="w-full -mt-1.5 bg-gradient-to-b from-[#8A1812] via-[#5E0E0A] to-[#420906] border-y-[3px] border-[#EAB308] px-2.5 py-1.5 space-y-1 shadow-[0_6px_20px_rgba(0,0,0,0.75)] relative overflow-hidden"
          >
            {/* Shimmer sweep across active bar */}
            <div
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-amber-200/25 to-transparent animate-jaya-shimmer"
              aria-hidden="true"
            />

            {activePlaque ? (
              /* Active Win Calculation Banner matching Screenshots 083636 (RESPIN lightning) & 083708 (SUPER SCATTER) */
              <div className="relative h-[54px] rounded-[6px] border-2 border-[#FEF08A] bg-gradient-to-r from-[#2D1A06] via-[#452408] to-[#2D1A06] shadow-[0_0_20px_rgba(250,204,21,0.55)] flex items-center justify-between overflow-hidden px-3 animate-jaya-win-pop">
                {/* Left Ornate Emerald Arrow Crest */}
                <span className="w-3 h-3 rotate-45 bg-gradient-to-br from-[#4ADE80] to-[#15803D] border border-[#FEF08A] shrink-0" />

                {/* Left Base Win Amount */}
                <div className="flex-1 text-center">
                  <span
                    className="font-display font-black text-[28px] leading-none tabular-nums bg-gradient-to-b from-[#FFFDE7] via-[#FDE047] to-[#D97706] bg-clip-text text-transparent"
                    style={{ filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.9))' }}
                  >
                    {activePlaque.leftValue}
                  </span>
                </div>

                {/* Center Embossed Gold + / × Operator */}
                <span
                  className="font-display font-black text-[28px] leading-none text-[#FEF08A] px-2"
                  style={{ textShadow: '0 2px 4px #451A03' }}
                >
                  {activePlaque.operator}
                </span>

                {/* Right Bonus Panel: Electric Lightning RESPIN or Blazing Crimson SUPER SCATTER */}
                <div
                  className={`relative flex-1 h-full -mr-3 px-3 flex flex-col items-center justify-center overflow-hidden ${
                    activePlaque.mode === 'respin'
                      ? 'bg-gradient-to-r from-[#1D4ED8]/75 via-[#2563EB]/90 to-[#1E3A8A]/90'
                      : activePlaque.mode === 'scatter'
                      ? 'bg-gradient-to-r from-[#991B1B]/85 via-[#DC2626]/95 to-[#7F1D1D]/90'
                      : 'bg-gradient-to-r from-[#7C2D12]/80 via-[#B45309]/90 to-[#78350F]/85'
                  }`}
                >
                  {activePlaque.badgeText && (
                    <span
                      className="relative z-20 font-display font-black text-[10px] tracking-wider uppercase text-[#FEF08A] leading-none mb-0.5"
                      style={{ textShadow: '0 1.5px 2px #000' }}
                    >
                      {activePlaque.badgeText}
                    </span>
                  )}
                  <span
                    className="relative z-20 font-display font-black text-[26px] leading-none tabular-nums bg-gradient-to-b from-[#FFFFFF] via-[#FEF08A] to-[#F59E0B] bg-clip-text text-transparent"
                    style={{ filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.9))' }}
                  >
                    {activePlaque.rightText}
                  </span>

                  {/* Electric White-Blue Lightning Energy Surge on RESPIN (matching Screenshot 083636!) */}
                  {activePlaque.mode === 'respin' && (
                    <div
                      className="pointer-events-none absolute inset-x-1 bottom-0.5 h-7 rounded-full blur-[3px] animate-mc-respin-zap"
                      style={{
                        background:
                          'radial-gradient(ellipse at center, #FFFFFF 0%, #BAE6FD 42%, rgba(56,189,248,0) 80%)',
                      }}
                      aria-hidden="true"
                    />
                  )}
                </div>

                {/* Right Ornate Emerald Arrow Crest */}
                <span className="relative z-20 w-3 h-3 rotate-45 bg-gradient-to-br from-[#4ADE80] to-[#15803D] border border-[#FEF08A] shrink-0 ml-1" />
              </div>
            ) : (
              <>
                {/* Top Plaque: Bet 5 unlock SCATTER */}
                <div
                  className={`relative rounded-[5px] px-3 py-0.5 border flex items-center justify-center gap-2 text-[13px] font-bold transition-all ${
                    unlockedScatter
                      ? 'bg-gradient-to-r from-[#593E18] via-[#8F682A] to-[#593E18] border-[#FDE047] text-white shadow-[0_0_12px_rgba(250,204,21,0.45)]'
                      : 'bg-[#3D2912]/85 border-[#A6813A]/75 text-slate-200/85'
                  }`}
                >
                  <span style={{ textShadow: '0 1px 2px #000' }}>Bet</span>
                  <span className="font-display font-black text-base text-[#FDE047]" style={{ textShadow: '0 1px 2px #000' }}>
                    5
                  </span>
                  <span style={{ textShadow: '0 1px 2px #000' }}>unlock</span>
                  <span
                    className={`px-2 py-0.5 rounded-full border border-[#FEF08A] text-[10px] font-black text-[#FEF08A] shadow ${
                      isSuperWheel
                        ? 'bg-gradient-to-b from-[#EF4444] to-[#7F1D1D]'
                        : 'bg-gradient-to-b from-[#22C55E] to-[#14532D]'
                    }`}
                  >
                    {isSuperWheel ? 'SUPER SCATTER' : 'SCATTER'}
                  </span>
                </div>

                {/* Bottom Plaque: Bet 1 unlock 2x 5x RESPIN */}
                <div className="relative rounded-[5px] px-3 py-0.5 border-2 border-[#FEF08A] bg-gradient-to-r from-[#A17222] via-[#E5B84B] to-[#A17222] text-white flex items-center justify-center gap-1.5 text-[13px] font-extrabold shadow-[0_0_16px_rgba(250,204,21,0.55)]">
                  <span style={{ textShadow: '0 1.5px 2px #000' }}>Bet</span>
                  <span className="font-display font-black text-base text-[#FEF08A]" style={{ textShadow: '0 1.5px 2px #000' }}>
                    1
                  </span>
                  <span style={{ textShadow: '0 1.5px 2px #000' }}>unlock</span>
                  <span className="px-2 py-0.5 rounded-full bg-gradient-to-b from-[#22C55E] to-[#065F46] border border-[#FEF08A] text-[10px] font-black text-[#FEF08A] shadow">
                    2x
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-gradient-to-b from-[#A855F7] to-[#581C87] border border-[#FEF08A] text-[10px] font-black text-[#FEF08A] shadow">
                    5x
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-gradient-to-b from-[#38BDF8] to-[#1D4ED8] border border-[#FEF08A] text-[10px] font-black text-[#FEF08A] shadow">
                    RESPIN
                  </span>
                </div>
              </>
            )}
          </div>

          {/* 3 GLOSSY CYLINDRICAL EMERALD NUMBER REELS + 4TH GOLDEN SPECIAL REEL */}
          <div className="relative w-full p-1.5 bg-gradient-to-b from-[#FDE047] via-[#B47A16] to-[#6B4308] border-b-[3px] border-[#FEF08A] shadow-[0_12px_28px_rgba(0,0,0,0.9)]">
            {/* FLOATING RISING WIN NUMBERS ABOVE REELS ("উপরে ভেসে উঠবে সংখ্যা") */}
            <div className="pointer-events-none absolute inset-x-0 -top-6 z-40 overflow-visible" aria-hidden="true">
              {floatingWins.map((fw) => (
                <div
                  key={fw.id}
                  className="absolute left-1/2 top-0 flex flex-col items-center whitespace-nowrap animate-mc-float-win"
                >
                  <span
                    className={`font-display font-black text-[34px] sm:text-[40px] leading-none tabular-nums bg-clip-text text-transparent ${
                      fw.accent === 'blue'
                        ? 'bg-gradient-to-b from-[#FFFFFF] via-[#93C5FD] to-[#2563EB]'
                        : fw.accent === 'crimson'
                        ? 'bg-gradient-to-b from-[#FFFFFF] via-[#FEF08A] to-[#EF4444]'
                        : 'bg-gradient-to-b from-[#FFFFFF] via-[#FEF08A] to-[#D97706]'
                    }`}
                    style={{
                      WebkitTextStroke: '1.4px #451A03',
                      filter:
                        'drop-shadow(0 3px 0 #451A03) drop-shadow(0 0 18px rgba(250,204,21,0.95))',
                    }}
                  >
                    {fw.text}
                  </span>
                  {fw.subText && (
                    <span className="mt-0.5 px-2.5 py-0.5 rounded-full bg-black/75 border border-[#FEF08A] font-display font-extrabold text-[11px] tracking-wider uppercase text-[#FEF9C3] shadow-lg">
                      {fw.subText}
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* BLAZING GOLDEN-FIRE ENERGY COMET STREAK SWEEPING BELOW REELS (Screenshot 083702) */}
            {showComet && (
              <div
                key={`comet-${cometKey}`}
                className="pointer-events-none absolute -bottom-7 inset-x-0 h-14 z-[35] overflow-visible flex items-center justify-center"
                aria-hidden="true"
              >
                <div
                  className="w-[78%] h-7 rounded-full animate-mc-comet-sweep"
                  style={{
                    background:
                      'linear-gradient(90deg, #FFFFFF 0%, #FEF08A 25%, #FB923C 55%, rgba(239,68,68,0.4) 80%, transparent 100%)',
                    boxShadow:
                      '0 0 24px #FFFFFF, 0 0 38px #FACC15, 0 0 58px rgba(249,115,22,0.9)',
                    filter: 'blur(2px)',
                  }}
                />
              </div>
            )}

            <div className="grid grid-cols-4 gap-[3px] bg-[#1A0E04] p-[3px] rounded-[5px]">
              {reels.slice(0, 3).map((val, idx) => (
                <div
                  key={idx}
                  className="relative overflow-hidden h-[112px] sm:h-[122px] rounded-[3px] bg-gradient-to-b from-[#043616] via-[#1FC14B] to-[#042E12] border border-[#14532D] flex flex-col items-center justify-between py-1 shadow-[inset_0_16px_16px_rgba(0,0,0,0.7),inset_0_-16px_16px_rgba(0,0,0,0.75)]"
                >
                  {/* Cylindrical Glass Specular Sheen */}
                  <div
                    className="pointer-events-none absolute inset-x-0 top-[36%] h-[22%] bg-gradient-to-b from-white/30 via-white/10 to-transparent"
                    aria-hidden="true"
                  />

                  <div className={`w-full h-full flex flex-col items-center justify-between ${isSpinning ? 'animate-mc-reel-blur opacity-85' : ''}`}>
                    {/* Upper Curved Reel Digit */}
                    <span
                      className="font-display font-black text-[28px] leading-none text-[#EAB308]/85 scale-y-75 -mt-2 tabular-nums"
                      style={{ textShadow: '0 2px 3px rgba(0,0,0,0.85)' }}
                    >
                      {upperReels[idx]}
                    </span>

                    {/* Primary Center Payline Digit */}
                    <span
                      className="relative z-10 font-display font-black text-[48px] sm:text-[52px] leading-none text-[#FEF08A] tabular-nums"
                      style={{
                        textShadow: '0 3px 0 #854D0E, 0 5px 10px rgba(0,0,0,0.9)',
                      }}
                    >
                      {val}
                    </span>
                  </div>
                </div>
              ))}

              {/* 4th Metallic Golden Special Bonus Reel (ALL RESPIN / SUPER SCATTER / 2x / 5x / 10x) */}
              <div className="relative overflow-hidden h-[112px] sm:h-[122px] rounded-[3px] bg-gradient-to-b from-[#6B4A14] via-[#F5D67B] to-[#6B4A14] border-l-[3px] border-[#FACC15] flex flex-col items-center justify-between py-1 px-1 text-center shadow-[inset_0_16px_14px_rgba(0,0,0,0.55),inset_0_-16px_14px_rgba(0,0,0,0.6)]">
                <div className={`w-full h-full flex flex-col items-center justify-between ${isSpinning ? 'animate-mc-reel-blur opacity-85' : ''}`}>
                  {/* Curved Upper ALL RESPIN Badge */}
                  <div className="w-[88%] rounded-b-full bg-gradient-to-b from-[#1D4ED8] to-[#0F2A6B] border border-[#FEF08A] py-0.5 leading-none shadow -mt-1.5">
                    <div className="font-display font-black text-[9px] text-[#FEF08A]">ALL</div>
                    <div className="font-display font-extrabold text-[9px] text-white">RESPIN</div>
                  </div>

                  {/* Active Special Reel Symbol (Fiery Red-Gold SUPER SCATTER at Bet 50/100!) */}
                  {reels[3] === 'SCATTER' ? (
                    <div
                      className={`w-[68px] h-[56px] rounded-t-full border-2 border-[#FEF08A] flex flex-col items-center justify-center shadow-lg -mb-1 ${
                        isSuperWheel
                          ? 'bg-gradient-to-b from-[#EF4444] via-[#B91C1C] to-[#7F1D1D] shadow-[0_0_16px_rgba(239,68,68,0.85)]'
                          : 'bg-gradient-to-b from-[#22C55E] via-[#15803D] to-[#052E16]'
                      }`}
                    >
                      <span className="text-[11px] font-black text-[#FEF08A] leading-none">$</span>
                      <span className="font-display font-black text-[9px] text-white tracking-tight mt-0.5">
                        SCATTER
                      </span>
                    </div>
                  ) : reels[3] === 'ALL RESPIN' ? (
                    <div className="w-14 h-14 rounded-full bg-gradient-to-b from-[#38BDF8] to-[#1E3A8A] border-2 border-[#FEF08A] flex flex-col items-center justify-center leading-none shadow-lg mb-1">
                      <span className="font-display font-black text-[10px] text-[#FEF08A]">ALL</span>
                      <span className="font-display font-extrabold text-[9px] text-white">RESPIN</span>
                    </div>
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-gradient-to-b from-[#C026D3] to-[#581C87] border-2 border-[#FEF08A] flex flex-col items-center justify-center leading-none shadow-lg mb-1">
                      <span className="font-display font-black text-lg text-[#FEF08A]">
                        {reels[3]}
                      </span>
                      {reels[3] !== '—' && (
                        <span className="font-display font-bold text-[8px] text-white">WIN</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== BOTTOM JILI CONTROL CONSOLE (EXACT MATCH TO SCREENSHOTS 150359 / 150429 / 150433) ==================== */}
      <div className="relative z-10 px-4 pb-2 pt-2 bg-gradient-to-t from-black/95 via-[#240603]/85 to-transparent shrink-0">
        {/* WIN Readout Row — Clean JILI counter for small wins, celebratory WinBurstBanner only for big wins >= 1,000 */}
        <div className="min-h-[30px] mb-1.5 flex items-center justify-center">
          {lastWin >= 1000 ? (
            <WinBurstBanner
              amount={lastWin}
              label={bannerText || (language === 'bn' ? 'অভিনন্দন!' : 'BIG WIN!')}
            />
          ) : (
            <div className="flex items-center gap-6 font-display font-bold text-sm">
              <span className="text-[#FACC15] tracking-wider">WIN</span>
              <span
                className={`tabular-nums text-base font-extrabold transition-colors ${
                  lastWin > 0 ? 'text-[#FEF08A] drop-shadow-[0_0_8px_rgba(250,204,21,0.75)]' : 'text-white'
                }`}
              >
                {lastWin.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              {freeSpinsLeft > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-600/90 border border-lime-200 text-[10px] font-black text-white">
                  FREE ×{freeSpinsLeft}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Quick Bet Popover — Selecting higher bet upgrades the Royal Crown & Machine with fanfare & lighting! */}
        {betMenuOpen && bootStage === 'playing' && (
          <div className="absolute left-3 bottom-24 z-30 rounded-xl bg-[#19130A]/95 border border-[#EAB308] p-2.5 shadow-[0_10px_34px_rgba(0,0,0,0.9)] flex flex-col gap-2">
            <div className="text-[10px] font-display font-bold uppercase tracking-wider text-[#FACC15] px-1">
              {language === 'bn' ? 'বেট বাড়ান · রাজকীয় মুকুট আনলক করুন' : 'Select Bet · Upgrade Royal Crown'}
            </div>
            <div className="flex items-center gap-1.5">
              {BET_STEPS.map((val, idx) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleSelectBetTier(idx)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-display font-extrabold tabular-nums transition-all flex flex-col items-center gap-0.5 cursor-pointer ${
                    idx === betIndex
                      ? 'bg-gradient-to-b from-[#FEF08A] via-[#F59E0B] to-[#B45309] text-[#1C0A02] shadow-[0_0_12px_rgba(250,204,21,0.7)] scale-105'
                      : 'bg-white/10 text-amber-100 hover:bg-white/20'
                  }`}
                >
                  <span className="text-[10px] leading-none">
                    {idx === 0 ? '★' : idx === 1 ? '♛' : idx === 2 ? '👑' : idx === 3 ? '🦅' : '💎'}
                  </span>
                  <span>{val}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Controls Row: Bet Coin Stack | Giant 3D Lime-Emerald JILI Spin Button | Autoplay | Turbo */}
        <div className="max-w-[330px] mx-auto flex items-center justify-between gap-2">
          {/* Bet Selector Button */}
          <button
            type="button"
            disabled={isSpinning || bootStage !== 'playing'}
            onClick={() => {
              ensureMusicPlaying();
              playMoneyComingSfx('button');
              setBetMenuOpen((o) => !o);
            }}
            className="flex flex-col items-center gap-0.5 active:scale-95 transition-transform disabled:opacity-60 cursor-pointer"
          >
            <div className="w-11 h-11 rounded-full bg-gradient-to-b from-[#B47A20] via-[#7C4D10] to-[#3B2106] border-2 border-[#EAB308] shadow-lg flex items-center justify-center text-[#FEF08A]">
              <Coins className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-display font-bold text-slate-200 tabular-nums">
              Bet {bet}
            </span>
          </button>

          {/* Giant 3D Glossy Lime-Emerald JILI Spin Button (exact match to Screenshot 150359) */}
          <button
            type="button"
            onClick={() => handleSpin(false)}
            disabled={isSpinning || wheelSpinning || bootStage !== 'playing' || bigWinCelebration !== null}
            className="relative w-[82px] h-[82px] rounded-full bg-gradient-to-b from-[#A3E635] via-[#22C55E] to-[#14532D] border-[4px] border-[#FACC15] shadow-[0_6px_0_#92400E,0_0_28px_rgba(74,222,128,0.65),inset_0_4px_6px_rgba(255,255,255,0.55)] flex items-center justify-center active:translate-y-1 transition-all disabled:opacity-75 cursor-pointer"
          >
            <div className="w-[62px] h-[62px] rounded-full border-[3px] border-[#DCFCE7]/70 flex items-center justify-center shadow-inner">
              <span
                className="font-serif font-black text-xl tracking-wide bg-gradient-to-b from-[#FFFDE7] via-[#FACC15] to-[#B45309] bg-clip-text text-transparent"
                style={{ filter: 'drop-shadow(0 1.5px 1.5px rgba(0,0,0,0.9))' }}
              >
                {isSpinning ? '...' : 'JILI'}
              </span>
            </div>
          </button>

          {/* Autoplay & Turbo Buttons + Subtle Hint Label */}
          <div className="flex flex-col items-end">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={bootStage !== 'playing'}
                onClick={() => {
                  ensureMusicPlaying();
                  playMoneyComingSfx('button');
                  setAutoplay((a) => !a);
                }}
                aria-label="Toggle Autoplay"
                className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer shadow-lg ${
                  autoplay
                    ? 'bg-emerald-600 border-[#FEF08A] text-white shadow-[0_0_14px_rgba(52,211,153,0.8)]'
                    : 'bg-gradient-to-b from-[#C98E26] via-[#8A5612] to-[#4A2B07] border-[#FACC15] text-[#FEF08A]'
                }`}
              >
                <RotateCw className={`w-4 h-4 ${autoplay ? 'animate-spin' : ''}`} />
              </button>

              <button
                type="button"
                disabled={bootStage !== 'playing'}
                onClick={() => {
                  ensureMusicPlaying();
                  playMoneyComingSfx('button');
                  setTurbo((t) => !t);
                }}
                aria-label="Toggle Turbo"
                className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer shadow-lg ${
                  turbo
                    ? 'bg-[#FACC15] border-white text-[#230503] shadow-[0_0_16px_rgba(250,204,21,0.9)]'
                    : 'bg-gradient-to-b from-[#C98E26] via-[#8A5612] to-[#4A2B07] border-[#FACC15] text-[#FEF08A]'
                }`}
              >
                <Zap className="w-4 h-4 fill-current" />
              </button>
            </div>
            <span className="mt-1 text-[10px] text-slate-300/75 font-medium">
              {turbo ? 'Turbo ON' : autoplay ? 'Autoplay ON' : 'Tap to autoplay'}
            </span>
          </div>
        </div>

        {/* Authentic JILI Bottom Footer Strip: v_12_41 | LV 0 Balance | Green Wi-Fi */}
        <div className="mt-1.5 pt-1 flex items-center justify-between text-[11px]">
          <span className="text-[10px] font-mono text-slate-300/80">v_12_41</span>

          <div className="flex items-center gap-2 font-display">
            <span className="px-1.5 py-0.5 rounded bg-white/15 border border-white/25 text-[9px] font-extrabold text-slate-200 tracking-wide">
              LV {Math.min(5, Math.floor(spinCount / 12))}
            </span>
            <span className="text-[#F5C542] font-bold">Balance</span>
            <span className="text-white font-extrabold tabular-nums text-xs">
              {balance.toFixed(2)}
            </span>
          </div>

          <Wifi className="w-4 h-4 text-[#4ADE80] shrink-0" />
        </div>
      </div>

      {/* ==================== MESSAGE MODAL: INSUFFICIENT BALANCE (EXACT MATCH TO SCREENSHOT 150423) ==================== */}
      {insufficientModalOpen && (
        <div className="absolute inset-0 z-50 bg-black/55 flex items-center justify-center px-6">
          <div className="w-full max-w-[330px] rounded-[6px] bg-gradient-to-b from-[#2B2C2F] via-[#222326] to-[#191A1D] border border-[#6E6755] shadow-[0_14px_40px_rgba(0,0,0,0.92)] overflow-hidden animate-jaya-win-pop">
            <div className="py-2.5 px-4 bg-[#18181A] border-b border-white/10 text-center">
              <h3 className="font-display font-bold text-lg text-[#F5C542]">Message</h3>
            </div>
            <div className="px-6 py-10 text-center">
              <p className="text-sm sm:text-base font-medium text-white">Insufficient balance.</p>
            </div>
            <div className="pb-4 px-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  playMoneyComingSfx('button');
                  setInsufficientModalOpen(false);
                }}
                className="w-[126px] py-2 rounded-[4px] bg-gradient-to-b from-[#55D658] via-[#20992D] to-[#13611C] border border-[#BBF7D0]/85 text-white font-display font-bold text-sm shadow-[0_3px_14px_rgba(34,197,94,0.45),inset_0_1.5px_0_rgba(255,255,255,0.45)] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
              >
                Confirm
              </button>
              {onOpenDeposit && (
                <button
                  type="button"
                  onClick={() => {
                    playMoneyComingSfx('button');
                    setInsufficientModalOpen(false);
                    onOpenDeposit();
                  }}
                  className="px-3.5 py-2 rounded-[4px] bg-gradient-to-b from-[#FACC15] to-[#B45309] border border-[#FEF08A] text-[#1C0A02] font-display font-extrabold text-xs shadow hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                >
                  {language === 'bn' ? 'ডিপোজিট' : 'Deposit'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== PAYTABLE / INFO MODAL (FROM SETTINGS "(i)" BUTTON) ==================== */}
      {infoModalOpen && (
        <div className="absolute inset-0 z-50 bg-black/75 flex items-center justify-center px-4">
          <div className="w-full max-w-[350px] rounded-xl bg-[#18140C] border border-[#A68942] shadow-2xl overflow-hidden animate-jaya-win-pop">
            <div className="px-4 py-3 border-b border-amber-500/30 flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-[#F5D37A]">
                Money Coming · {language === 'bn' ? 'খেলার নিয়ম' : 'Game Rules'}
              </h3>
              <button
                type="button"
                onClick={() => setInfoModalOpen(false)}
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-amber-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-2.5 text-xs text-amber-100/90 leading-relaxed">
              <p>
                <strong className="text-[#FACC15]">3 Green Number Reels:</strong> Numbers read directly left-to-right to form your payout!
              </p>
              <p>
                <strong className="text-[#4ADE80]">Bet 1 Unlock:</strong> Activates <span className="text-emerald-300 font-bold">2x</span>, <span className="text-purple-300 font-bold">5x</span>, and <span className="text-sky-300 font-bold">ALL RESPIN</span> on the 4th Golden Reel.
              </p>
              <p>
                <strong className="text-[#FACC15]">Bet 5+ Unlock:</strong> Activates <span className="text-emerald-300 font-bold">SCATTER</span> Lucky Wheel (up to 2,000×) and <span className="text-fuchsia-300 font-bold">10x WIN</span>!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ==================== SPIN HISTORY LOG MODAL (FROM SETTINGS DOC BUTTON) ==================== */}
      {historyModalOpen && (
        <div className="absolute inset-0 z-50 bg-black/75 flex items-center justify-center px-4">
          <div className="w-full max-w-[350px] max-h-[70vh] rounded-xl bg-[#18140C] border border-[#A68942] shadow-2xl flex flex-col overflow-hidden animate-jaya-win-pop">
            <div className="px-4 py-3 border-b border-amber-500/30 flex items-center justify-between shrink-0">
              <h3 className="font-display font-bold text-base text-[#F5D37A]">
                {language === 'bn' ? 'স্পিন হিস্ট্রি' : 'Spin History'}
              </h3>
              <button
                type="button"
                onClick={() => setHistoryModalOpen(false)}
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-amber-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 overflow-y-auto space-y-1.5 text-xs">
              {spinHistory.length === 0 ? (
                <p className="py-8 text-center text-slate-400">
                  {language === 'bn' ? 'এখনো কোনো স্পিন করা হয়নি।' : 'No spins recorded yet.'}
                </p>
              ) : (
                spinHistory.map((item) => (
                  <div
                    key={item.id}
                    className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 flex items-center justify-between tabular-nums"
                  >
                    <div>
                      <div className="font-bold text-amber-200">
                        [{item.reels.slice(0, 3).join(' · ')}] · {item.reels[3]}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {item.time} · Bet {item.bet}
                      </div>
                    </div>
                    <span
                      className={`font-display font-extrabold ${
                        item.win > 0 ? 'text-emerald-400' : 'text-slate-400'
                      }`}
                    >
                      {item.win > 0 ? `+${item.win}` : '0'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* FULL-SCREEN BIG WIN / MEGA WIN / SUPER WIN CELEBRATION OVERLAY (Screenshots 083630 & 083647) */}
      {bigWinCelebration && (
        <MoneyComingWinCelebration
          key={bigWinCelebration.id}
          amount={bigWinCelebration.amount}
          bet={bigWinCelebration.bet}
          onComplete={() => setBigWinCelebration(null)}
        />
      )}

      {/* STAGE 3 OVERLAY: Dimmed Money Coming + Glowing Gold PLAY Button (15:03:38) */}
      {bootStage === 'play_overlay' && (
        <MoneyComingPlayOverlay
          onPlay={() => {
            ensureMusicPlaying();
            playMoneyComingSfx('entrance');
            triggerEntranceLighting();
            setBootStage('event_modal');
          }}
        />
      )}

      {/* STAGE 4 OVERLAY: JILI Event SLOT_Tournament Popup Modal (15:03:52) */}
      {bootStage === 'event_modal' && (
        <MoneyComingEventModal
          language={language}
          muted={muted}
          onAccept={() => {
            ensureMusicPlaying();
            playMoneyComingSfx('entrance');
            triggerEntranceLighting();
            setBootStage('playing');
          }}
          onClose={() => {
            ensureMusicPlaying();
            playMoneyComingSfx('button');
            triggerEntranceLighting();
            setBootStage('playing');
          }}
        />
      )}
    </div>
  );
};
