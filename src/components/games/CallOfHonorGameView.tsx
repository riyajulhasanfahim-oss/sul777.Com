import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Coins,
  Crosshair,
  History,
  Info,
  Menu,
  Minus,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { Language } from '../../types/jaya9';
import { playCallOfHonorSfx, setCallOfHonorMuted } from '../../utils/callOfHonorAudio';
import {
  COH_BASE_MULTIPLIERS,
  COH_BET_OPTIONS,
  COH_BUY_FEATURE_MULTIPLIER,
  COH_COL_HEIGHTS,
  COH_FREESPIN_MULTIPLIERS,
  COH_INITIAL_COINS,
  COH_PAYABLE_SYMBOLS,
  COH_SYMBOL_META,
  COH_TOTAL_WAYS,
  CohCell,
  CohSavedProgress,
  CohSpinHistoryEntry,
  CohSymbolId,
  createInitialShowcaseGrid,
  evaluateCohGrid,
  generateCohGrid,
  getDefaultCohProgress,
  loadCohProgress,
  pickWeightedSymbol,
  resolveCohCascade,
  saveCohProgress,
} from './callOfHonorEngine';
import {
  COH_ASSET_PATHS,
  CohSymbolTile,
  CohTacticalRifleRailSvg,
} from './CallOfHonorSymbols';

interface CallOfHonorGameViewProps {
  language: Language;
  onClose: () => void;
}

type DrawerTab = 'history' | 'paytable' | 'settings';

const SPIN_STRIP_LENGTH = 8;
const COH_MAX_AMMO = 12;
const COH_CUSTOM_BALANCE_PRESETS = [500, 1000, 5000, 10000, 50000, 100000] as const;

function formatCoins(value: number): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function buildSpinStrip(colIdx: number): CohCell[] {
  return Array.from({ length: SPIN_STRIP_LENGTH }, (_, idx) => ({
    uid: `strip-${colIdx}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    symbol: pickWeightedSymbol(colIdx, { allowScatter: true }),
    isGoldFramed: colIdx >= 1 && colIdx <= 3 && idx % 4 === 1,
  }));
}

export const CallOfHonorGameView: React.FC<CallOfHonorGameViewProps> = ({
  language,
  onClose,
}) => {
  const isBn = language === 'bn';

  // Saved local demo state
  const [progress, setProgress] = useState<CohSavedProgress>(() => loadCohProgress());
  const [grid, setGrid] = useState<CohCell[][]>(() => createInitialShowcaseGrid());
  const [spinningCols, setSpinningCols] = useState<boolean[]>([false, false, false, false, false]);
  const [winningKeys, setWinningKeys] = useState<Set<string>>(() => new Set());
  const [scatterHighlightKeys, setScatterHighlightKeys] = useState<Set<string>>(() => new Set());

  // Spin cycle & visuals
  const [isSpinning, setIsSpinning] = useState(false);
  const [autoplay, setAutoplay] = useState(false);
  const [cascadeStep, setCascadeStep] = useState(0);
  const [currentWin, setCurrentWin] = useState(0);
  const [cascadeCallout, setCascadeCallout] = useState<{
    amount: number;
    mult: number;
    wilds: number;
  } | null>(null);
  const [lossShake, setLossShake] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [tickerIdx, setTickerIdx] = useState(0);

  // Modals / Overlays
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('history');
  const [buyModalOpen, setBuyModalOpen] = useState(false);
  const [customBalanceModalOpen, setCustomBalanceModalOpen] = useState(false);
  const [customBalanceInput, setCustomBalanceInput] = useState(() =>
    String(loadCohProgress().coins)
  );
  const [customBalanceError, setCustomBalanceError] = useState<string | null>(null);
  const [bigWinOverlay, setBigWinOverlay] = useState<{
    amount: number;
    tier: 'BIG WIN' | 'MEGA WIN' | 'HONOR VICTORY';
  } | null>(null);
  const [freeSpinBanner, setFreeSpinBanner] = useState<{
    mode: 'triggered' | 'summary';
    spins: number;
    totalWin?: number;
  } | null>(null);

  // Tactical Gun Shooting State
  const [ammo, setAmmo] = useState(COH_MAX_AMMO);
  const [isReloading, setIsReloading] = useState(false);
  const [gunRecoil, setGunRecoil] = useState(false);
  const [muzzleFlashKey, setMuzzleFlashKey] = useState(0);
  const [activeShotKey, setActiveShotKey] = useState<string | null>(null);
  const [bulletMarkKeys, setBulletMarkKeys] = useState<Set<string>>(() => new Set());
  const [shotRewardKeys, setShotRewardKeys] = useState<Set<string>>(() => new Set());
  const [shotBonusPopup, setShotBonusPopup] = useState<{ key: string; amount: number } | null>(
    null
  );
  const [tracerLine, setTracerLine] = useState<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    id: number;
  } | null>(null);

  const cabinetRef = useRef<HTMLDivElement | null>(null);
  const rifleMuzzleRef = useRef<HTMLDivElement | null>(null);
  const cellElementMapRef = useRef<Map<string, HTMLButtonElement>>(new Map());

  // Sync mute state on mount & toggle
  useEffect(() => {
    setCallOfHonorMuted(progress.muted);
  }, [progress.muted]);

  // Persist demo progress to localStorage whenever core fields change
  useEffect(() => {
    saveCohProgress(progress);
  }, [progress]);

  // Lifecycle safety refs
  const isMountedRef = useRef(true);
  const timeoutsRef = useRef<Set<number>>(new Set());
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const isSpinningRef = useRef(isSpinning);
  isSpinningRef.current = isSpinning;
  const autoplayRef = useRef(autoplay);
  autoplayRef.current = autoplay;

  const scheduleTimeout = useCallback((fn: () => void, ms: number): number => {
    const id = window.setTimeout(() => {
      timeoutsRef.current.delete(id);
      if (isMountedRef.current) fn();
    }, ms);
    timeoutsRef.current.add(id);
    return id;
  }, []);

  const sleep = useCallback(
    (ms: number) =>
      new Promise<void>((resolve) => {
        scheduleTimeout(resolve, ms);
      }),
    [scheduleTimeout]
  );

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      timeoutsRef.current.forEach((id) => window.clearTimeout(id));
      timeoutsRef.current.clear();
    };
  }, []);

  // Rotate tactical ticker hints while idle
  useEffect(() => {
    const interval = window.setInterval(() => {
      setTickerIdx((prev) => (prev + 1) % 3);
    }, 4200);
    return () => window.clearInterval(interval);
  }, []);

  // Prebuild vertical reel strips for smooth CSS spin animation
  const spinStrips = useMemo(
    () => [0, 1, 2, 3, 4].map((c) => buildSpinStrip(c)),
    [progress.totalSpins]
  );

  const currentBet = COH_BET_OPTIONS[progress.betIndex] ?? COH_BET_OPTIONS[0];
  const buyFeatureCost = Number((currentBet * COH_BUY_FEATURE_MULTIPLIER).toFixed(2));
  const inFreeSpins = progress.freeSpinsRemaining > 0;
  const activeMultTrack = inFreeSpins ? COH_FREESPIN_MULTIPLIERS : COH_BASE_MULTIPLIERS;
  const activeMultiplier =
    activeMultTrack[Math.min(cascadeStep, activeMultTrack.length - 1)];

  const tickerText = useMemo(() => {
    if (statusMessage) return statusMessage;
    if (inFreeSpins) {
      return isBn
        ? `ফ্রি স্পিন মোড সক্রিয় • বাকি ${progress.freeSpinsRemaining} টি স্পিন • মাল্টিপ্লায়ার x2-x10`
        : `FREE SPINS ACTIVE • ${progress.freeSpinsRemaining} SPINS LEFT • x2–x10 MULTIPLIER`;
    }
    const hintsBn = [
      '৩ বা তার বেশি SCATTER সক্রিয় করবে ১০+ ফ্রি স্পিন',
      'সোনালি ফ্রেমের প্রতীক জয়ী হলে WILD-এ রূপান্তরিত হয়',
      'প্রতিটি ক্যাসকেড জয়ে মাল্টিপ্লায়ার বাড়ে (x1 → x2 → x3 → x5)',
    ];
    const hintsEn = [
      '3+ SCATTER symbols trigger 10 or more FREE SPINS',
      'Gold-Plated symbols transform into WILD on winning cascades',
      'Consecutive cascades climb multiplier up to x5 (x10 in Free Spins)',
    ];
    return isBn ? hintsBn[tickerIdx] : hintsEn[tickerIdx];
  }, [inFreeSpins, isBn, progress.freeSpinsRemaining, statusMessage, tickerIdx]);

  const handleToggleMute = () => {
    const nextMuted = !progress.muted;
    setCallOfHonorMuted(nextMuted);
    if (!nextMuted) playCallOfHonorSfx('button');
    setProgress((prev) => ({ ...prev, muted: nextMuted }));
  };

  const handleToggleTurbo = () => {
    playCallOfHonorSfx('button');
    setProgress((prev) => ({ ...prev, turbo: !prev.turbo }));
  };

  const handleAdjustBet = (dir: -1 | 1) => {
    if (isSpinning || inFreeSpins) return;
    playCallOfHonorSfx('button');
    setProgress((prev) => {
      const nextIdx = Math.max(0, Math.min(COH_BET_OPTIONS.length - 1, prev.betIndex + dir));
      return { ...prev, betIndex: nextIdx };
    });
  };

  const handleRefillCoins = () => {
    playCallOfHonorSfx('win', 1);
    setStatusMessage(
      isBn
        ? `+${COH_INITIAL_COINS.toLocaleString()} ভার্চুয়াল কয়েন যোগ হয়েছে`
        : `+${COH_INITIAL_COINS.toLocaleString()} Virtual Coins Refilled`
    );
    setProgress((prev) => ({
      ...prev,
      coins: Number((prev.coins + COH_INITIAL_COINS).toFixed(2)),
    }));
  };

  const handleResetProgress = () => {
    playCallOfHonorSfx('button');
    const fresh = getDefaultCohProgress();
    setProgress(fresh);
    setGrid(createInitialShowcaseGrid());
    setCurrentWin(0);
    setCascadeStep(0);
    setWinningKeys(new Set());
    setScatterHighlightKeys(new Set());
    setBulletMarkKeys(new Set());
    setShotRewardKeys(new Set());
    setAmmo(COH_MAX_AMMO);
    setAutoplay(false);
    setStatusMessage(isBn ? 'ডেমো প্রগ্রেস রিসেট হয়েছে' : 'Demo progress reset');
  };

  const openCustomBalanceEditor = () => {
    playCallOfHonorSfx('button');
    setAutoplay(false);
    setCustomBalanceInput(String(progress.coins));
    setCustomBalanceError(null);
    setCustomBalanceModalOpen(true);
  };

  const handleApplyCustomBalance = (mode: 'set' | 'add') => {
    const parsed = Number(customBalanceInput.trim());
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 99999999) {
      setCustomBalanceError(
        isBn
          ? '০ থেকে ৯,৯৯,৯৯,৯৯৯ এর মধ্যে সঠিক সংখ্যা দিন'
          : 'Enter a valid amount between 0 and 99,999,999'
      );
      return;
    }

    const nextCoins =
      mode === 'add'
        ? Math.min(99999999, Number((progress.coins + parsed).toFixed(2)))
        : Number(parsed.toFixed(2));

    playCallOfHonorSfx('win', 1);
    setProgress((prev) => ({ ...prev, coins: nextCoins }));
    setCustomBalanceError(null);
    setCustomBalanceModalOpen(false);
    setStatusMessage(
      isBn
        ? `কাস্টম ব্যালেন্স সেট হয়েছে: ${formatCoins(nextCoins)} কয়েন`
        : `Custom balance updated: ${formatCoins(nextCoins)} Coins`
    );
  };

  const handleReloadAmmo = useCallback(() => {
    if (isReloading) return;
    setIsReloading(true);
    playCallOfHonorSfx('reload');
    setStatusMessage(isBn ? 'ম্যাগাজিন রিলোড হচ্ছে...' : 'RELOADING AMMO MAGAZINE...');
    scheduleTimeout(() => {
      setAmmo(COH_MAX_AMMO);
      setIsReloading(false);
      setStatusMessage(
        isBn ? 'অস্ত্র প্রস্তুত! টার্গেটে ট্যাপ করে গুলি করুন' : 'WEAPON READY! TAP ANY SYMBOL TO SHOOT'
      );
    }, 520);
  }, [isBn, isReloading, scheduleTimeout]);

  const handleFireAtCell = useCallback(
    (colIdx: number, rowIdx: number) => {
      if (isSpinningRef.current || isReloading) return;
      if (ammo <= 0) {
        handleReloadAmmo();
        return;
      }

      const cellKey = `${colIdx}-${rowIdx}`;
      const targetCell = grid[colIdx]?.[rowIdx];

      playCallOfHonorSfx('gunshot');
      setAmmo((prev) => {
        const remaining = Math.max(0, prev - 1);
        if (remaining === 0) {
          scheduleTimeout(() => {
            handleReloadAmmo();
          }, 260);
        }
        return remaining;
      });

      setGunRecoil(false);
      requestAnimationFrame(() => {
        if (isMountedRef.current) {
          setGunRecoil(true);
          setMuzzleFlashKey((k) => k + 1);
        }
      });
      scheduleTimeout(() => setGunRecoil(false), 230);

      setActiveShotKey(cellKey);
      scheduleTimeout(() => {
        setActiveShotKey((curr) => (curr === cellKey ? null : curr));
      }, 340);

      setBulletMarkKeys((prev) => {
        const next = new Set(prev);
        next.add(cellKey);
        return next;
      });

      // Compute tracer line from muzzle to clicked symbol cell
      const cabEl = cabinetRef.current;
      const muzEl = rifleMuzzleRef.current;
      const cellEl = cellElementMapRef.current.get(cellKey);
      if (cabEl && muzEl && cellEl) {
        const cabRect = cabEl.getBoundingClientRect();
        const muzRect = muzEl.getBoundingClientRect();
        const cellRect = cellEl.getBoundingClientRect();
        const shotId = Date.now() + Math.random();
        setTracerLine({
          x1: muzRect.left - cabRect.left + muzRect.width * 0.5,
          y1: muzRect.top - cabRect.top + muzRect.height * 0.5,
          x2: cellRect.left - cabRect.left + cellRect.width * 0.5,
          y2: cellRect.top - cabRect.top + cellRect.height * 0.5,
          id: shotId,
        });
        scheduleTimeout(() => {
          setTracerLine((curr) => (curr && curr.id === shotId ? null : curr));
        }, 160);
      }

      // Bonus virtual coins when shooting unlooted Supply Crate, Carbine, or Gold-Framed tile
      if (
        targetCell &&
        !shotRewardKeys.has(cellKey) &&
        (targetCell.symbol === 'CRATE' ||
          targetCell.symbol === 'CARBINE' ||
          targetCell.isGoldFramed)
      ) {
        const bet = COH_BET_OPTIONS[progressRef.current.betIndex] ?? COH_BET_OPTIONS[0];
        const bonusFactor = targetCell.symbol === 'CRATE' || targetCell.isGoldFramed ? 0.5 : 0.25;
        const bonus = Number(Math.max(0.1, bet * bonusFactor).toFixed(2));

        setShotRewardKeys((prev) => {
          const next = new Set(prev);
          next.add(cellKey);
          return next;
        });

        playCallOfHonorSfx('crateHit');
        setProgress((prev) => ({
          ...prev,
          coins: Number((prev.coins + bonus).toFixed(2)),
        }));
        setShotBonusPopup({ key: cellKey, amount: bonus });
        scheduleTimeout(() => {
          setShotBonusPopup((curr) => (curr && curr.key === cellKey ? null : curr));
        }, 780);
        setStatusMessage(
          isBn
            ? `টার্গেট হিট! +${formatCoins(bonus)} বোনাস কয়েন অর্জিত`
            : `DIRECT HIT! +${formatCoins(bonus)} BONUS COINS`
        );
      } else {
        setStatusMessage(
          isBn
            ? `গুলি ফায়ার হয়েছে! (${Math.max(0, ammo - 1)}/${COH_MAX_AMMO} বুলেট বাকি)`
            : `SHOT FIRED! (${Math.max(0, ammo - 1)}/${COH_MAX_AMMO} ROUNDS LEFT)`
        );
      }
    },
    [ammo, grid, handleReloadAmmo, isBn, isReloading, scheduleTimeout, shotRewardKeys]
  );

  const handleRifleQuickFire = () => {
    if (isSpinning || isReloading) return;
    // Prefer an unlooted Crate, Carbine, or Gold tile; otherwise pick random tile
    const priorityTargets: Array<{ col: number; row: number }> = [];
    const fallbackTargets: Array<{ col: number; row: number }> = [];
    grid.forEach((colCells, c) => {
      colCells.forEach((cell, r) => {
        const key = `${c}-${r}`;
        fallbackTargets.push({ col: c, row: r });
        if (
          !shotRewardKeys.has(key) &&
          (cell.symbol === 'CRATE' || cell.symbol === 'CARBINE' || cell.isGoldFramed)
        ) {
          priorityTargets.push({ col: c, row: r });
        }
      });
    });

    const pool = priorityTargets.length > 0 ? priorityTargets : fallbackTargets;
    if (pool.length === 0) return;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    handleFireAtCell(picked.col, picked.row);
  };

  const executeSpin = useCallback(
    async (options?: { featureBuy?: boolean }) => {
      if (isSpinningRef.current) return;

      const snapshot = progressRef.current;
      const bet = COH_BET_OPTIONS[snapshot.betIndex] ?? COH_BET_OPTIONS[0];
      const isFeatureBuy = Boolean(options?.featureBuy);
      const isFree = !isFeatureBuy && snapshot.freeSpinsRemaining > 0;
      const spinCost = isFeatureBuy
        ? Number((bet * COH_BUY_FEATURE_MULTIPLIER).toFixed(2))
        : isFree
        ? 0
        : bet;

      if (snapshot.coins < spinCost) {
        setAutoplay(false);
        playCallOfHonorSfx('loss');
        setLossShake(true);
        setStatusMessage(
          isBn
            ? 'অপর্যাপ্ত ভার্চুয়াল কয়েন — মেনু থেকে বিনামূল্যে রিফিল করুন'
            : 'Insufficient virtual coins — tap Refill Coins for free'
        );
        scheduleTimeout(() => setLossShake(false), 450);
        return;
      }

      isSpinningRef.current = true;
      setIsSpinning(true);
      setWinningKeys(new Set());
      setScatterHighlightKeys(new Set());
      setBulletMarkKeys(new Set());
      setShotRewardKeys(new Set());
      setShotBonusPopup(null);
      setAmmo(COH_MAX_AMMO);
      setCascadeCallout(null);
      setBigWinOverlay(null);
      setFreeSpinBanner(null);
      setLossShake(false);
      setCurrentWin(0);
      setCascadeStep(0);
      setStatusMessage(
        isFeatureBuy
          ? isBn
            ? 'এয়ারস্ট্রাইক ফিচার সক্রিয় হচ্ছে...'
            : 'CALLING AIRSTRIKE FEATURE...'
          : isFree
          ? isBn
            ? `ফ্রি স্পিন চলছে (${snapshot.freeSpinsRemaining} বাকি)`
            : `FREE SPIN SALVO (${snapshot.freeSpinsRemaining} LEFT)`
          : isBn
          ? 'রিল ঘুরছে...'
          : 'SPINNING REELS...'
      );

      // Deduct virtual coin bet & consume free spin if applicable
      setProgress((prev) => ({
        ...prev,
        coins: Number((prev.coins - spinCost).toFixed(2)),
        freeSpinsRemaining: isFree ? Math.max(0, prev.freeSpinsRemaining - 1) : prev.freeSpinsRemaining,
        totalSpins: prev.totalSpins + 1,
      }));

      playCallOfHonorSfx('spin');

      // Start all 5 columns spinning
      setSpinningCols([true, true, true, true, true]);

      // Generate target result board
      const goldChance = isFree ? 0.3 : 0.21;
      let workingGrid = generateCohGrid({
        guaranteeScatters: isFeatureBuy ? 3 : 0,
        goldChance,
      });

      const isTurbo = snapshot.turbo;
      const baseSpinWait = isTurbo ? 190 : 380;
      const staggerDelay = isTurbo ? 75 : 140;

      await sleep(baseSpinWait);
      if (!isMountedRef.current) return;

      // Reveal target grid behind staggered stop locks
      setGrid(workingGrid);

      for (let colIdx = 0; colIdx < 5; colIdx++) {
        await sleep(staggerDelay);
        if (!isMountedRef.current) return;
        setSpinningCols((prev) => {
          const next = [...prev];
          next[colIdx] = false;
          return next;
        });
        playCallOfHonorSfx('reelStop', colIdx);
      }

      await sleep(isTurbo ? 90 : 150);
      if (!isMountedRef.current) return;

      // Evaluate cascade loop
      let stepIdx = 0;
      let totalSpinWin = 0;
      let maxMultiplierReached: number = isFree
        ? COH_FREESPIN_MULTIPLIERS[0]
        : COH_BASE_MULTIPLIERS[0];
      let highestWinSymbol: CohSymbolId | undefined;
      let triggeredFreeSpinsTotal = 0;
      const multScale = isFree ? COH_FREESPIN_MULTIPLIERS : COH_BASE_MULTIPLIERS;

      while (isMountedRef.current) {
        const currentMult = multScale[Math.min(stepIdx, multScale.length - 1)];
        maxMultiplierReached = Math.max(maxMultiplierReached, currentMult);
        setCascadeStep(stepIdx);

        const evaluation = evaluateCohGrid(workingGrid, bet, currentMult);

        if (evaluation.totalWin <= 0) {
          // Check scatters when cascade chain settles
          if (evaluation.scatterCount >= 3) {
            const scatterKeys = new Set(
              evaluation.scatterCoords.map((sc) => `${sc.col}-${sc.row}`)
            );
            setScatterHighlightKeys(scatterKeys);
            playCallOfHonorSfx('scatter');
            const awarded = 10 + Math.max(0, evaluation.scatterCount - 3) * 2;
            triggeredFreeSpinsTotal += awarded;
            setStatusMessage(
              isBn
                ? `${evaluation.scatterCount}x SCATTER! +${awarded} ফ্রি স্পিন অর্জিত!`
                : `${evaluation.scatterCount}x SCATTER! +${awarded} FREE SPINS AWARDED!`
            );
            await sleep(isTurbo ? 450 : 850);
          }
          break;
        }

        // Winning step!
        if (!highestWinSymbol && evaluation.lineDetails[0]) {
          highestWinSymbol = evaluation.lineDetails[0].symbol;
        }
        totalSpinWin = Number((totalSpinWin + evaluation.totalWin).toFixed(2));
        setCurrentWin(totalSpinWin);
        setWinningKeys(evaluation.winningCellKeys);

        playCallOfHonorSfx('win', stepIdx);

        const { nextGrid, wildTransformCount } = resolveCohCascade(
          workingGrid,
          evaluation.winningCellKeys,
          goldChance
        );

        setCascadeCallout({
          amount: evaluation.totalWin,
          mult: currentMult,
          wilds: wildTransformCount,
        });

        setStatusMessage(
          isBn
            ? `ক্যাসকেড x${currentMult} • +${formatCoins(evaluation.totalWin)} কয়েন${
                wildTransformCount > 0 ? ` • ${wildTransformCount} WILD` : ''
              }`
            : `CASCADE x${currentMult} • +${formatCoins(evaluation.totalWin)} COINS${
                wildTransformCount > 0 ? ` • ${wildTransformCount} WILD` : ''
              }`
        );

        await sleep(isTurbo ? 340 : 620);
        if (!isMountedRef.current) return;

        if (wildTransformCount > 0) {
          playCallOfHonorSfx('wildTransform', stepIdx);
        } else {
          playCallOfHonorSfx('cascade', stepIdx);
        }

        setWinningKeys(new Set());
        workingGrid = nextGrid;
        setGrid(workingGrid);
        stepIdx += 1;

        await sleep(isTurbo ? 220 : 380);
      }

      if (!isMountedRef.current) return;

      const latestProgress = progressRef.current;
      const updatedFreeSpinsRemaining =
        latestProgress.freeSpinsRemaining + triggeredFreeSpinsTotal;
      const updatedFreeSpinWinTotal = isFree
        ? Number((latestProgress.freeSpinTotalWin + totalSpinWin).toFixed(2))
        : triggeredFreeSpinsTotal > 0
        ? 0
        : latestProgress.freeSpinTotalWin;

      const triggeredBigWin = totalSpinWin >= bet * 8;
      // Win or loss visual & audio feedback
      if (totalSpinWin > 0) {
        if (triggeredBigWin) {
          const tier: 'BIG WIN' | 'MEGA WIN' | 'HONOR VICTORY' =
            totalSpinWin >= bet * 25
              ? 'HONOR VICTORY'
              : totalSpinWin >= bet * 15
              ? 'MEGA WIN'
              : 'BIG WIN';
          playCallOfHonorSfx('bigWin');
          setBigWinOverlay({ amount: totalSpinWin, tier });
        } else {
          playCallOfHonorSfx('coinTick', 1);
        }
      } else if (triggeredFreeSpinsTotal === 0) {
        // Explicit subtle loss feedback
        playCallOfHonorSfx('loss');
        setLossShake(true);
        setStatusMessage(
          isBn ? 'কোনো মিল হয়নি — পরবর্তী স্পিন চেষ্টা করুন' : 'NO MATCH — READY FOR NEXT SALVO'
        );
        scheduleTimeout(() => setLossShake(false), 420);
      }

      // Record spin result into local history
      const historyEntry: CohSpinHistoryEntry = {
        id: `spin-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        timestamp: Date.now(),
        bet: isFree ? 0 : spinCost,
        win: totalSpinWin,
        net: Number((totalSpinWin - spinCost).toFixed(2)),
        maxMultiplier: maxMultiplierReached,
        cascades: stepIdx,
        isFreeSpin: isFree,
        triggeredFreeSpins: triggeredFreeSpinsTotal,
        highlightSymbol: highestWinSymbol,
      };

      setProgress((prev) => ({
        ...prev,
        coins: Number((prev.coins + totalSpinWin).toFixed(2)),
        freeSpinsRemaining: prev.freeSpinsRemaining + triggeredFreeSpinsTotal,
        freeSpinTotalWin:
          isFree && prev.freeSpinsRemaining === 0 && triggeredFreeSpinsTotal === 0
            ? 0
            : updatedFreeSpinWinTotal,
        totalWins: totalSpinWin > 0 ? prev.totalWins + 1 : prev.totalWins,
        biggestWin: Math.max(prev.biggestWin, totalSpinWin),
        history: [historyEntry, ...prev.history].slice(0, 40),
      }));

      // Free spins trigger or completion banner
      if (triggeredFreeSpinsTotal > 0) {
        setAutoplay(false);
        setFreeSpinBanner({
          mode: 'triggered',
          spins: triggeredFreeSpinsTotal,
        });
      } else if (isFree && updatedFreeSpinsRemaining === 0) {
        setAutoplay(false);
        setFreeSpinBanner({
          mode: 'summary',
          spins: 0,
          totalWin: updatedFreeSpinWinTotal,
        });
      }

      setCascadeCallout(null);
      setIsSpinning(false);
      isSpinningRef.current = false;

      // Auto-continue Free Spins or Autoplay smoothly after short pause
      if (updatedFreeSpinsRemaining > 0 && triggeredFreeSpinsTotal === 0) {
        scheduleTimeout(() => {
          if (!isSpinningRef.current && progressRef.current.freeSpinsRemaining > 0) {
            executeSpin();
          }
        }, isTurbo ? 420 : 820);
      } else if (autoplayRef.current && !triggeredBigWin && triggeredFreeSpinsTotal === 0) {
        scheduleTimeout(() => {
          if (autoplayRef.current && !isSpinningRef.current) {
            executeSpin();
          }
        }, isTurbo ? 380 : 750);
      }
    },
    [isBn, scheduleTimeout, sleep]
  );

  // Trigger autoplay spin immediately when enabled while idle
  const handleToggleAutoplay = () => {
    playCallOfHonorSfx('button');
    const next = !autoplay;
    setAutoplay(next);
    if (next && !isSpinning && !menuOpen && !buyModalOpen) {
      executeSpin();
    }
  };

  const handleConfirmBuyFeature = () => {
    if (progress.coins < buyFeatureCost || isSpinning) return;
    setBuyModalOpen(false);
    executeSpin({ featureBuy: true });
  };

  return (
    <div
      className="relative w-full h-[100dvh] flex items-center justify-center bg-[#070B08] overflow-hidden select-none"
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
    >
      {/* Desktop lateral atmospheric backdrop */}
      <div
        className="hidden sm:block absolute inset-0 bg-cover bg-center opacity-25 blur-xl scale-110 pointer-events-none"
        style={{ backgroundImage: `url('${COH_ASSET_PATHS.battlefieldBg}')` }}
      />

      {/* Mobile-First Tactical Slot Cabinet Shell */}
      <div
        ref={cabinetRef}
        className="relative w-full max-w-[440px] h-[100dvh] sm:h-[96dvh] sm:max-h-[880px] sm:rounded-3xl sm:border-2 sm:border-[#9E7B2F]/70 sm:shadow-[0_24px_80px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col bg-[#141A12]"
      >
        {/* Bullet Tracer SVG Overlay */}
        {tracerLine && (
          <svg
            className="absolute inset-0 w-full h-full z-40 pointer-events-none"
            aria-hidden="true"
          >
            <line
              x1={tracerLine.x1}
              y1={tracerLine.y1}
              x2={tracerLine.x2}
              y2={tracerLine.y2}
              stroke="#FDE047"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.9"
            />
            <line
              x1={tracerLine.x1}
              y1={tracerLine.y1}
              x2={tracerLine.x2}
              y2={tracerLine.y2}
              stroke="#FFFFFF"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
        )}
        {/* Full Battlefield Background */}
        <div
          className="absolute inset-0 bg-cover bg-center pointer-events-none"
          style={{ backgroundImage: `url('${COH_ASSET_PATHS.battlefieldBg}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-[#0B0F0A]/90 pointer-events-none" />

        {/* Subtle Rising Battlefield Embers */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[14, 28, 47, 68, 84].map((leftPct, i) => (
            <span
              key={leftPct}
              className="animate-coh-ember-rise absolute bottom-24 w-1.5 h-1.5 rounded-full bg-amber-400/75 blur-[0.5px]"
              style={{
                left: `${leftPct}%`,
                animationDelay: `${i * 0.7}s`,
                animationDuration: `${3.2 + (i % 3) * 0.6}s`,
              }}
            />
          ))}
        </div>

        {/* Top Utility Strip (Back, Ways Plaque, Mute/Unmute) */}
        <header className="relative z-20 shrink-0 px-2.5 pt-2 pb-1 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              playCallOfHonorSfx('button');
              onClose();
            }}
            aria-label={isBn ? 'ফিরে যান' : 'Back to Lobby'}
            className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-black/55 hover:bg-black/75 border border-[#C69C3E]/55 text-amber-100 flex items-center justify-center gap-1 backdrop-blur-sm active:scale-95 transition-transform"
          >
            <ArrowLeft className="w-4 h-4 text-amber-300" />
            <span className="text-[11px] font-bold hidden xs:inline">
              {isBn ? 'লবি' : 'Lobby'}
            </span>
          </button>

          {/* Center Ways Plaque */}
          <div className="flex flex-col items-center">
            <div className="px-4 py-1 rounded-t-md rounded-b-sm bg-gradient-to-b from-[#495138] via-[#2F3724] to-[#1D2316] border-2 border-[#D4A645] shadow-[0_3px_10px_rgba(0,0,0,0.7)]">
              <div className="text-[11px] font-display font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-b from-[#FFF3A1] to-[#E59E1B] drop-shadow-[0_1px_1px_rgba(0,0,0,0.85)]">
                {COH_TOTAL_WAYS} {isBn ? 'উপায়' : 'WAYS'}
              </div>
            </div>
            <span className="text-[9px] font-display font-bold tracking-[0.22em] text-amber-200/85 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] uppercase mt-0.5">
              CALL OF HONOR
            </span>
          </div>

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={progress.muted ? 'Unmute Sound' : 'Mute Sound'}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-black/55 hover:bg-black/75 border border-[#C69C3E]/55 text-amber-200 flex items-center justify-center backdrop-blur-sm active:scale-95 transition-transform"
          >
            {progress.muted ? (
              <VolumeX className="w-4 h-4 text-rose-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-amber-300" />
            )}
          </button>
        </header>

        {/* Main Stepped 5-Column Citadel Slot Grid */}
        <section
          aria-label="5-Column Slot Grid"
          className={`relative z-20 flex-1 min-h-0 px-2 flex flex-col justify-center ${
            lossShake ? 'animate-coh-loss-nudge' : ''
          }`}
        >
          {/* Stepped 5-Column Outer Military Frame */}
          <div className="relative w-full max-h-[390px] aspect-[5/4.2] mx-auto flex items-center justify-center gap-[3px] sm:gap-1">
            {COH_COL_HEIGHTS.map((colHeight, colIdx) => {
              const colCells = grid[colIdx] ?? [];
              const isColSpinning = spinningCols[colIdx];
              // Height percentages create authentic [3, 4, 5, 4, 3] citadel steps
              const heightPct = colHeight === 5 ? '100%' : colHeight === 4 ? '82%' : '64%';

              return (
                <div
                  key={`col-${colIdx}`}
                  style={{ height: heightPct }}
                  className="relative flex-1 rounded-lg p-[3px] bg-gradient-to-b from-[#6F7B55] via-[#414B30] to-[#272F1C] border border-[#C99B3B]/80 shadow-[0_6px_16px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.2)] flex flex-col overflow-hidden"
                >
                  {/* Inner dark armored well */}
                  <div className="relative w-full h-full rounded-[5px] bg-[#141A11]/95 overflow-hidden p-[2px]">
                    {isColSpinning ? (
                      <div className="animate-coh-reel-spin w-full flex flex-col gap-[3px]">
                        {spinStrips[colIdx].map((stripCell) => (
                          <div
                            key={stripCell.uid}
                            className="w-full aspect-square shrink-0 opacity-95"
                          >
                            <CohSymbolTile cell={stripCell} compact />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="w-full h-full flex flex-col gap-[3px]">
                        {colCells.map((cell, rowIdx) => {
                          const cellKey = `${colIdx}-${rowIdx}`;
                          return (
                            <button
                              key={cell.uid}
                              ref={(el) => {
                                if (el) {
                                  cellElementMapRef.current.set(cellKey, el);
                                } else {
                                  cellElementMapRef.current.delete(cellKey);
                                }
                              }}
                              type="button"
                              onClick={() => handleFireAtCell(colIdx, rowIdx)}
                              aria-label={`Shoot ${cell.symbol} at column ${colIdx + 1} row ${rowIdx + 1}`}
                              className="relative flex-1 min-h-0 w-full cursor-crosshair focus:outline-none active:scale-95 transition-transform"
                            >
                              <CohSymbolTile
                                cell={cell}
                                isWinning={winningKeys.has(cellKey)}
                                isScatterHighlight={scatterHighlightKeys.has(cellKey)}
                                isShotHit={activeShotKey === cellKey}
                                hasBulletMark={bulletMarkKeys.has(cellKey)}
                              />
                              {shotBonusPopup?.key === cellKey && (
                                <span className="animate-coh-float-bonus absolute left-1/2 top-1/2 z-40 px-2 py-0.5 rounded-md bg-amber-300 text-[#261102] font-display font-black text-[11px] shadow-md pointer-events-none whitespace-nowrap">
                                  +{formatCoins(shotBonusPopup.amount)}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Floating Cascade Win Callout Pill */}
            {cascadeCallout && (
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 z-30 flex justify-center pointer-events-none">
                <div className="px-4 py-1.5 rounded-xl bg-gradient-to-b from-[#FFF3A1] via-[#F2A51A] to-[#8C4504] border-2 border-yellow-100 shadow-[0_8px_24px_rgba(0,0,0,0.85)] text-center animate-coh-reel-land">
                  <div className="font-display font-black text-base sm:text-lg text-[#2C1002] leading-tight tabular-nums">
                    +{formatCoins(cascadeCallout.amount)}
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#4A1C03]">
                    {cascadeCallout.mult}x {isBn ? 'ক্যাসকেড জয়' : 'CASCADE WIN'}
                    {cascadeCallout.wilds > 0 ? ` • +${cascadeCallout.wilds} WILD` : ''}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Middle Row: Buy Feature + Multiplier Crest + Tactical Rifle Silhouette */}
        <section className="relative z-20 shrink-0 px-2.5 pt-1 pb-1.5 flex items-end justify-between gap-2">
          {/* Buy Free Spins Feature Button (Virtual Coins) */}
          <button
            type="button"
            disabled={isSpinning || inFreeSpins}
            onClick={() => {
              playCallOfHonorSfx('button');
              setBuyModalOpen(true);
            }}
            className="min-h-[44px] px-3 py-1.5 rounded-lg bg-gradient-to-b from-[#C7934B] via-[#8E561D] to-[#4E2A09] hover:brightness-110 disabled:opacity-50 border-2 border-[#E6B86A] shadow-[0_4px_12px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,244,200,0.5)] text-left active:scale-95 transition-all"
          >
            <div className="font-display font-black text-xs sm:text-sm text-[#FFF2B2] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] leading-tight">
              {isBn ? 'ফিচার কিনুন' : 'BUY FEATURE'}
            </div>
            <div className="text-[10px] font-bold text-amber-200/90 tabular-nums leading-tight">
              {formatCoins(buyFeatureCost)} {isBn ? 'কয়েন' : 'Coins'}
            </div>
          </button>

          {/* Center Bronze/Gold Multiplier Crest */}
          <div className="relative flex flex-col items-center -mb-1 z-30">
            <div
              className={`px-5 py-1.5 rounded-xl bg-gradient-to-b from-[#697040] via-[#3A4021] to-[#1D2110] border-2 shadow-[0_0_20px_rgba(245,158,11,0.45),inset_0_1px_2px_rgba(255,248,180,0.45)] transition-transform duration-200 ${
                cascadeStep > 0 || inFreeSpins
                  ? 'border-[#FDE047] scale-105'
                  : 'border-[#C99B3B]'
              }`}
            >
              <span className="font-display font-black text-2xl sm:text-[26px] leading-none text-transparent bg-clip-text bg-gradient-to-b from-[#FFF8B8] via-[#F7B52C] to-[#A15609] drop-shadow-[0_2px_2px_rgba(0,0,0,0.9)] tabular-nums">
                x{activeMultiplier}
              </span>
            </div>
            {/* Decorative winged star pedestal */}
            <div className="w-16 h-2.5 bg-gradient-to-b from-[#C79A3B] to-[#594213] rounded-b-full border-x border-b border-yellow-200/60 flex items-center justify-center">
              <span className="w-2 h-2 rotate-45 bg-yellow-200 block" />
            </div>
          </div>

          {/* Right Foreground Interactive Tactical Rifle Trigger */}
          <button
            type="button"
            disabled={isSpinning || isReloading}
            onClick={handleRifleQuickFire}
            aria-label={isBn ? 'গুলি চালান' : 'Fire Rifle'}
            className="relative w-[114px] sm:w-[130px] h-[52px] -mr-2 flex items-end justify-end group active:scale-95 transition-transform cursor-pointer focus:outline-none disabled:opacity-60"
          >
            {/* Muzzle anchor + animated flash */}
            <div
              ref={rifleMuzzleRef}
              className="absolute left-2 top-3.5 w-3 h-3 pointer-events-none z-30"
            >
              {muzzleFlashKey > 0 && gunRecoil && (
                <div
                  key={muzzleFlashKey}
                  className="animate-coh-muzzle-flash w-10 h-10 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, #FFFFFF 0%, #FEF08A 35%, #F97316 70%, transparent 100%)',
                  }}
                />
              )}
            </div>

            <div className={`w-full h-full ${gunRecoil ? 'animate-coh-gun-recoil' : ''}`}>
              <CohTacticalRifleRailSvg />
            </div>

            {/* Interactive Fire & Ammo Badge */}
            <div className="absolute bottom-0.5 right-2.5 z-30 px-2 py-0.5 rounded-md bg-gradient-to-b from-amber-500 to-amber-700 border border-yellow-200/80 shadow-md flex items-center gap-1">
              <Crosshair className="w-3 h-3 text-[#241002]" />
              <span className="font-display font-black text-[9px] text-[#241002] tabular-nums leading-none">
                {isReloading
                  ? isBn
                    ? 'রিলোড'
                    : 'RELOAD'
                  : `${isBn ? 'গুলি' : 'FIRE'} ${ammo}/${COH_MAX_AMMO}`}
              </span>
            </div>
          </button>
        </section>

        {/* Gold Rule & Status Ticker */}
        <div className="relative z-20 shrink-0 mx-2 mb-1.5 px-3 py-1.5 rounded-md bg-gradient-to-r from-[#8D5A0D] via-[#D89D24] to-[#8D5A0D] border-y-2 border-[#FCE38A] shadow-[0_3px_10px_rgba(0,0,0,0.75)] text-center">
          <p className="text-[11px] sm:text-xs font-bold text-[#251002] drop-shadow-[0_1px_0_rgba(255,244,180,0.65)] truncate">
            {tickerText}
          </p>
        </div>

        {/* 3-Cell Virtual Coin HUD Bar */}
        <section className="relative z-20 shrink-0 px-2 pb-1.5 grid grid-cols-3 gap-1.5">
          {/* Interactive Virtual Balance (Tap to Set Custom Balance) */}
          <button
            type="button"
            onClick={openCustomBalanceEditor}
            aria-label={isBn ? 'কাস্টম ব্যালেন্স সেট করুন' : 'Set Custom Balance'}
            className="px-2 py-1.5 rounded-md bg-[#131712]/95 hover:bg-[#1B2219] border border-[#6E7A56] hover:border-amber-300 flex items-center gap-1.5 min-w-0 text-left transition-colors active:scale-95"
          >
            <Wallet className="w-4 h-4 text-amber-400 shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-[9px] uppercase tracking-wider text-stone-300 leading-none flex items-center justify-between gap-1">
                <span>{isBn ? 'কয়েন' : 'COINS'}</span>
                <Pencil className="w-2.5 h-2.5 text-amber-300 shrink-0" />
              </div>
              <div className="text-xs sm:text-sm font-display font-bold text-white tabular-nums truncate">
                {formatCoins(progress.coins)}
              </div>
            </div>
          </button>

          {/* Bet Amount */}
          <div className="px-2 py-1.5 rounded-md bg-[#131712]/95 border border-[#4D563E] flex items-center gap-1.5 min-w-0">
            <Coins className="w-4 h-4 text-amber-400 shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-[9px] uppercase tracking-wider text-stone-400 leading-none">
                {isBn ? 'বেট' : 'BET'}
              </div>
              <div className="text-xs sm:text-sm font-display font-bold text-amber-200 tabular-nums truncate">
                {formatCoins(currentBet)}
              </div>
            </div>
          </div>

          {/* Current Win */}
          <div className="px-2 py-1.5 rounded-md bg-[#131712]/95 border border-[#4D563E] flex items-center gap-1.5 min-w-0">
            <Trophy className="w-4 h-4 text-yellow-400 shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-[9px] uppercase tracking-wider text-stone-400 leading-none">
                {isBn ? 'জয়' : 'WIN'}
              </div>
              <div
                className={`text-xs sm:text-sm font-display font-bold tabular-nums truncate ${
                  currentWin > 0 ? 'text-yellow-300' : 'text-white'
                }`}
              >
                {formatCoins(currentWin)}
              </div>
            </div>
          </div>
        </section>

        {/* Camo Bottom Control Dock */}
        <footer
          className="relative z-20 shrink-0 px-2 pt-2 pb-3 border-t border-[#4B553B]/70 flex items-center justify-between gap-1.5"
          style={{
            backgroundColor: '#192017',
            backgroundImage:
              'radial-gradient(circle at 20% 35%, rgba(65, 79, 52, 0.55) 0%, transparent 45%), radial-gradient(circle at 80% 70%, rgba(49, 61, 39, 0.6) 0%, transparent 50%)',
          }}
        >
          {/* Turbo */}
          <button
            type="button"
            onClick={handleToggleTurbo}
            aria-label={isBn ? 'টার্বো স্পিন' : 'Turbo Spin'}
            aria-pressed={progress.turbo}
            className={`min-w-[44px] min-h-[44px] rounded-full border-2 flex flex-col items-center justify-center transition-all active:scale-95 ${
              progress.turbo
                ? 'bg-amber-500/20 border-amber-300 text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.45)]'
                : 'bg-black/40 border-[#6A713C] text-[#C8B86A] hover:border-amber-300'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span className="text-[8px] font-bold leading-none mt-0.5">
              {isBn ? 'দ্রুত' : 'TURBO'}
            </span>
          </button>

          {/* Decrease Bet */}
          <button
            type="button"
            disabled={isSpinning || inFreeSpins || progress.betIndex <= 0}
            onClick={() => handleAdjustBet(-1)}
            aria-label={isBn ? 'বেট কমান' : 'Decrease Bet'}
            className="min-w-[44px] min-h-[44px] rounded-full border-2 border-[#6A713C] bg-black/45 text-amber-200 hover:border-amber-300 disabled:opacity-35 flex items-center justify-center active:scale-95 transition-all"
          >
            <Minus className="w-5 h-5 stroke-[2.5]" />
          </button>

          {/* Primary Bronze/Gold SPIN Trigger */}
          <button
            type="button"
            disabled={isSpinning}
            onClick={() => executeSpin()}
            aria-label="Spin"
            className={`relative min-w-[82px] h-[64px] px-4 rounded-xl border-2 flex flex-col items-center justify-center transition-all active:scale-95 ${
              isSpinning
                ? 'bg-gradient-to-b from-[#49371E] to-[#23190C] border-amber-600/60 opacity-85'
                : 'bg-gradient-to-b from-[#8A6D3B] via-[#59421E] to-[#2F210C] border-[#FDE047] shadow-[0_0_22px_rgba(250,204,21,0.45),inset_0_1px_2px_rgba(255,250,205,0.6)] hover:brightness-110'
            }`}
          >
            {inFreeSpins ? (
              <>
                <span className="text-[9px] font-bold uppercase tracking-wider text-yellow-200 leading-none">
                  {isBn ? 'ফ্রি স্পিন' : 'FREE'}
                </span>
                <span className="font-display font-black text-xl text-white tabular-nums leading-tight">
                  {progress.freeSpinsRemaining}
                </span>
              </>
            ) : (
              <span className="font-display font-black text-xl tracking-wider text-transparent bg-clip-text bg-gradient-to-b from-[#FFF9C4] via-[#F7B52C] to-[#B4630B] drop-shadow-[0_2px_2px_rgba(0,0,0,0.9)]">
                SPIN
              </span>
            )}
          </button>

          {/* Increase Bet */}
          <button
            type="button"
            disabled={isSpinning || inFreeSpins || progress.betIndex >= COH_BET_OPTIONS.length - 1}
            onClick={() => handleAdjustBet(1)}
            aria-label={isBn ? 'বেট বাড়ান' : 'Increase Bet'}
            className="min-w-[44px] min-h-[44px] rounded-full border-2 border-[#6A713C] bg-black/45 text-amber-200 hover:border-amber-300 disabled:opacity-35 flex items-center justify-center active:scale-95 transition-all"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </button>

          {/* Autoplay */}
          <button
            type="button"
            onClick={handleToggleAutoplay}
            aria-label={isBn ? 'অটো স্পিন' : 'Autoplay'}
            aria-pressed={autoplay}
            className={`min-w-[44px] min-h-[44px] rounded-full border-2 flex flex-col items-center justify-center transition-all active:scale-95 ${
              autoplay
                ? 'bg-emerald-500/25 border-emerald-400 text-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.45)]'
                : 'bg-black/40 border-[#6A713C] text-[#C8B86A] hover:border-amber-300'
            }`}
          >
            <RefreshCw className={`w-4 h-4 ${autoplay ? 'animate-spin' : ''}`} />
            <span className="text-[8px] font-bold leading-none mt-0.5">
              {autoplay ? (isBn ? 'চালু' : 'STOP') : isBn ? 'অটো' : 'AUTO'}
            </span>
          </button>

          {/* Menu Drawer Trigger */}
          <button
            type="button"
            onClick={() => {
              playCallOfHonorSfx('button');
              setAutoplay(false);
              setMenuOpen(true);
            }}
            aria-label={isBn ? 'মেনু ও ইতিহাস' : 'Menu and History'}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-black/45 border border-[#6A713C] text-amber-100 hover:border-amber-300 flex items-center justify-center active:scale-95 transition-all"
          >
            <Menu className="w-5 h-5" />
          </button>
        </footer>

        {/* Buy Feature Confirmation Modal (Virtual Coins Only) */}
        {buyModalOpen && (
          <div className="absolute inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-[340px] rounded-2xl bg-gradient-to-b from-[#2A3321] to-[#13180F] border-2 border-[#D4A645] p-5 shadow-2xl">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-300" />
                  <h2 className="font-display font-black text-lg text-amber-200">
                    {isBn ? 'ফ্রি স্পিন ফিচার কিনুন' : 'BUY FREE SPINS'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setBuyModalOpen(false)}
                  className="w-8 h-8 rounded-lg bg-white/10 text-stone-300 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-stone-200 leading-relaxed mb-4">
                {isBn
                  ? `৫০× বর্তমান বেট (${formatCoins(buyFeatureCost)} ভার্চুয়াল কয়েন) ব্যবহার করে তাৎক্ষণিক ৩+ স্ক্যাটার এবং ১০টি ফ্রি স্পিন চালু করুন।`
                  : `Activate instant 3+ SCATTER landing and 10 Free Spins with x2–x10 cascade multipliers using ${formatCoins(
                      buyFeatureCost
                    )} virtual coins.`}
              </p>
              <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-black/45 border border-white/10 mb-4 text-xs">
                <span className="text-stone-400">
                  {isBn ? 'আপনার কয়েন:' : 'Your Virtual Coins:'}
                </span>
                <span className="font-display font-bold text-amber-300 tabular-nums">
                  {formatCoins(progress.coins)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setBuyModalOpen(false)}
                  className="min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-stone-200"
                >
                  {isBn ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="button"
                  disabled={progress.coins < buyFeatureCost}
                  onClick={handleConfirmBuyFeature}
                  className="min-h-[44px] rounded-xl bg-gradient-to-b from-[#F59E0B] to-[#B45309] disabled:opacity-40 border border-yellow-200/70 text-xs font-black text-[#261102]"
                >
                  {isBn ? 'নিশ্চিত করুন' : 'Confirm'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Free Spins Trigger / Summary Overlay */}
        {freeSpinBanner && (
          <div
            onClick={() => setFreeSpinBanner(null)}
            className="absolute inset-0 z-40 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
          >
            <div className="w-full max-w-[330px] rounded-2xl bg-gradient-to-b from-[#5B3B0E] via-[#2B200D] to-[#13160E] border-2 border-[#FDE047] p-6 text-center shadow-[0_0_50px_rgba(250,204,21,0.4)] animate-coh-reel-land">
              <Sparkles className="w-10 h-10 text-yellow-300 mx-auto mb-2" />
              <h2 className="font-display font-black text-2xl text-transparent bg-clip-text bg-gradient-to-b from-[#FFF9C4] to-[#F59E0B] mb-1">
                {freeSpinBanner.mode === 'triggered'
                  ? isBn
                    ? 'ফ্রি স্পিন অর্জিত!'
                    : 'FREE SPINS UNLOCKED!'
                  : isBn
                  ? 'ফ্রি স্পিন সম্পন্ন!'
                  : 'FREE SPINS COMPLETE!'}
              </h2>
              <p className="text-sm font-bold text-amber-100 mb-3 tabular-nums">
                {freeSpinBanner.mode === 'triggered'
                  ? isBn
                    ? `${freeSpinBanner.spins} টি ফ্রি স্পিন (মাল্টিপ্লায়ার x2 → x10)`
                    : `${freeSpinBanner.spins} Free Spins • x2 to x10 Multipliers`
                  : isBn
                  ? `মোট জয়: ${formatCoins(freeSpinBanner.totalWin ?? 0)} কয়েন`
                  : `Total Won: ${formatCoins(freeSpinBanner.totalWin ?? 0)} Coins`}
              </p>
              <span className="inline-block px-4 py-1.5 rounded-lg bg-amber-400 text-[#261102] text-xs font-black">
                {isBn ? 'ট্যাপ করে চালিয়ে যান' : 'TAP TO CONTINUE'}
              </span>
            </div>
          </div>
        )}

        {/* Big Win Celebration Overlay */}
        {bigWinOverlay && (
          <div
            onClick={() => setBigWinOverlay(null)}
            className="absolute inset-0 z-40 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
          >
            <div className="w-full max-w-[330px] rounded-2xl bg-gradient-to-b from-[#69420D] via-[#2B1D0A] to-[#12160D] border-2 border-[#FDE047] p-6 text-center shadow-[0_0_60px_rgba(250,204,21,0.55)] animate-coh-reel-land">
              <Trophy className="w-12 h-12 text-yellow-300 mx-auto mb-2 drop-shadow-[0_0_12px_rgba(253,224,71,0.8)]" />
              <div className="font-display font-black text-2xl tracking-wider text-transparent bg-clip-text bg-gradient-to-b from-[#FFF9C4] via-[#FACC15] to-[#D97706]">
                {bigWinOverlay.tier}
              </div>
              <div className="font-display font-black text-3xl text-white mt-2 mb-3 tabular-nums drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                +{formatCoins(bigWinOverlay.amount)}
              </div>
              <div className="text-[11px] font-bold text-amber-200/90 uppercase tracking-widest">
                {isBn ? 'ভার্চুয়াল কয়েন জয় • ট্যাপ করুন' : 'VIRTUAL COINS WON • TAP TO CLOSE'}
              </div>
            </div>
          </div>
        )}

        {/* Tactical Menu Drawer (History, Paytable, Settings & Refill) */}
        {menuOpen && (
          <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex flex-col justify-end sm:justify-center sm:p-4">
            <div className="w-full h-[84%] sm:h-[88%] rounded-t-2xl sm:rounded-2xl bg-[#151B13] border-t-2 sm:border-2 border-[#C99B3B] flex flex-col overflow-hidden shadow-2xl">
              {/* Header */}
              <div className="px-4 py-3 bg-[#1D251A] border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-amber-400" />
                  <h2 className="font-display font-black text-base text-amber-200">
                    {isBn ? 'কল অফ অনার — ডেমো কমান্ড' : 'CALL OF HONOR • DEMO'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close Menu"
                  className="min-w-[40px] min-h-[40px] rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Tabs */}
              <div className="grid grid-cols-3 border-b border-white/10 bg-[#10150E]">
                {(
                  [
                    { id: 'history', icon: History, labelBn: 'ইতিহাস', labelEn: 'History' },
                    { id: 'paytable', icon: Info, labelBn: 'পে-টেবিল', labelEn: 'Paytable' },
                    { id: 'settings', icon: Coins, labelBn: 'কয়েন ও সেটিংস', labelEn: 'Coins' },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = drawerTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        playCallOfHonorSfx('button');
                        setDrawerTab(tab.id);
                      }}
                      className={`min-h-[44px] flex items-center justify-center gap-1.5 text-xs font-bold border-b-2 transition-colors ${
                        active
                          ? 'border-amber-400 text-amber-300 bg-amber-400/10'
                          : 'border-transparent text-stone-400 hover:text-stone-200'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{isBn ? tab.labelBn : tab.labelEn}</span>
                    </button>
                  );
                })}
              </div>

              {/* Drawer Body */}
              <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
                {drawerTab === 'history' && (
                  <>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="p-2.5 rounded-xl bg-black/40 border border-white/10 text-center">
                        <div className="text-[10px] text-stone-400 uppercase">
                          {isBn ? 'মোট স্পিন' : 'Spins'}
                        </div>
                        <div className="font-display font-bold text-sm text-white tabular-nums">
                          {progress.totalSpins}
                        </div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-black/40 border border-white/10 text-center">
                        <div className="text-[10px] text-stone-400 uppercase">
                          {isBn ? 'জয়' : 'Wins'}
                        </div>
                        <div className="font-display font-bold text-sm text-emerald-300 tabular-nums">
                          {progress.totalWins}
                        </div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-black/40 border border-white/10 text-center">
                        <div className="text-[10px] text-stone-400 uppercase">
                          {isBn ? 'সর্বোচ্চ জয়' : 'Best Win'}
                        </div>
                        <div className="font-display font-bold text-sm text-amber-300 tabular-nums">
                          {formatCoins(progress.biggestWin)}
                        </div>
                      </div>
                    </div>

                    {progress.history.length === 0 ? (
                      <div className="py-10 text-center text-xs text-stone-400">
                        {isBn
                          ? 'এখনো কোনো স্পিন রেকর্ড নেই। খেলতে SPIN চাপুন।'
                          : 'No spins recorded yet. Press SPIN to start.'}
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {progress.history.map((item) => (
                          <div
                            key={item.id}
                            className="px-3 py-2 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between text-xs"
                          >
                            <div>
                              <div className="font-bold text-stone-200 flex items-center gap-1.5">
                                <span>
                                  {item.isFreeSpin
                                    ? isBn
                                      ? 'ফ্রি স্পিন'
                                      : 'Free Spin'
                                    : `${isBn ? 'বেট' : 'Bet'} ${formatCoins(item.bet)}`}
                                </span>
                                {item.cascades > 1 && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px]">
                                    x{item.maxMultiplier}
                                  </span>
                                )}
                                {item.triggeredFreeSpins > 0 && (
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px]">
                                    +{item.triggeredFreeSpins} FS
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-stone-400">
                                {new Date(item.timestamp).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                  second: '2-digit',
                                })}
                              </div>
                            </div>
                            <div
                              className={`font-display font-bold tabular-nums ${
                                item.win > 0 ? 'text-amber-300' : 'text-stone-500'
                              }`}
                            >
                              {item.win > 0 ? `+${formatCoins(item.win)}` : '0.00'}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {drawerTab === 'paytable' && (
                  <div className="space-y-3">
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs text-amber-100 leading-relaxed">
                      <div className="font-bold text-amber-300 mb-1">
                        {isBn ? '৭২০ উপায় ও গোল্ড ফ্রেম নিয়ম' : '720 Ways & Gold Frame Rules'}
                      </div>
                      {isBn
                        ? 'বাম থেকে ডানে ৩, ৪ বা ৫টি সংলগ্ন কলামে একই প্রতীক মিললে জয় হয়। মাঝের কলামগুলোর সোনালি ফ্রেমযুক্ত প্রতীক জয়ী হলে WILD-এ রূপান্তরিত হয়।'
                        : 'Match identical symbols across 3, 4, or 5 adjacent columns from left to right. Winning Gold-Plated tiles in columns 2–4 transform into WILD on the next cascade.'}
                    </div>

                    <div className="space-y-2">
                      {COH_PAYABLE_SYMBOLS.map((symId) => {
                        const meta = COH_SYMBOL_META[symId];
                        return (
                          <div
                            key={symId}
                            className="p-2.5 rounded-xl bg-black/45 border border-white/10 flex items-center gap-3"
                          >
                            <div className="w-11 h-11 shrink-0">
                              <CohSymbolTile
                                cell={{ uid: `pt-${symId}`, symbol: symId, isGoldFramed: false }}
                                compact
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-xs font-bold text-white truncate">
                                {isBn ? meta.nameBn : meta.nameEn}
                              </div>
                              <div className="text-[11px] text-amber-300/90 tabular-nums mt-0.5">
                                3×: {meta.payouts[3]}x &nbsp;•&nbsp; 4×: {meta.payouts[4]}x
                                &nbsp;•&nbsp; 5×: {meta.payouts[5]}x
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {drawerTab === 'settings' && (
                  <div className="space-y-3">
                    <div className="p-3 rounded-xl bg-black/45 border border-white/10 text-xs text-stone-300 leading-relaxed">
                      {isBn
                        ? 'এটি সম্পূর্ণ বিনোদনমূলক ভার্চুয়াল কয়েন ডেমো গেম। কোনো আসল টাকা জমা, উত্তোলন বা জুয়া নেই। আপনার অগ্রগতি ব্রাউজারে সংরক্ষিত থাকে।'
                        : 'Virtual Coins Demo Mode only. No real-money deposits, withdrawals, or cash gambling. Progress is saved locally on your device.'}
                    </div>

                    <button
                      type="button"
                      onClick={handleToggleMute}
                      className="w-full min-h-[46px] px-4 rounded-xl bg-black/50 border border-white/15 flex items-center justify-between text-xs font-bold text-white"
                    >
                      <span>{isBn ? 'সাউন্ড ইফেক্ট' : 'Sound Effects'}</span>
                      <span className={progress.muted ? 'text-rose-400' : 'text-emerald-300'}>
                        {progress.muted
                          ? isBn
                            ? 'বন্ধ (Muted)'
                            : 'Muted'
                          : isBn
                          ? 'চালু (Active)'
                          : 'Active'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        openCustomBalanceEditor();
                      }}
                      className="w-full min-h-[46px] px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-[#251002] font-black text-xs flex items-center justify-center gap-2"
                    >
                      <Pencil className="w-4 h-4" />
                      <span>
                        {isBn ? 'কাস্টম ব্যালেন্স সেট করুন' : 'Set Custom Virtual Balance'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleRefillCoins}
                      className="w-full min-h-[46px] px-4 rounded-xl bg-black/50 hover:bg-black/70 border border-amber-400/40 text-amber-200 font-bold text-xs flex items-center justify-center gap-2"
                    >
                      <Coins className="w-4 h-4" />
                      <span>
                        {isBn
                          ? `+${COH_INITIAL_COINS.toLocaleString()} ভার্চুয়াল কয়েন যোগ করুন`
                          : `Add +${COH_INITIAL_COINS.toLocaleString()} Virtual Coins`}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleResetProgress}
                      className="w-full min-h-[46px] px-4 rounded-xl bg-rose-950/60 hover:bg-rose-900/60 border border-rose-500/40 text-rose-200 font-bold text-xs flex items-center justify-center gap-2"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>{isBn ? 'ডেমো প্রগ্রেস রিসেট করুন' : 'Reset Demo Progress'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Custom Virtual Balance Editor Modal */}
        {customBalanceModalOpen && (
          <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-[350px] rounded-2xl bg-gradient-to-b from-[#263020] to-[#12170F] border-2 border-[#D4A645] p-5 shadow-2xl">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-amber-300" />
                  <h2 className="font-display font-black text-base sm:text-lg text-amber-200">
                    {isBn ? 'কাস্টম ব্যালেন্স সেট করুন' : 'SET CUSTOM BALANCE'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setCustomBalanceModalOpen(false)}
                  aria-label="Close"
                  className="w-8 h-8 rounded-lg bg-white/10 text-stone-300 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-[11px] text-stone-300 mb-3 leading-relaxed">
                {isBn
                  ? 'আপনার পছন্দমতো ভার্চুয়াল কয়েন ব্যালেন্স লিখুন বা নিচের প্রিসেট বাছাই করুন।'
                  : 'Enter any virtual demo coin balance below or pick a quick preset.'}
              </p>

              <div className="mb-3">
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={99999999}
                  step="any"
                  value={customBalanceInput}
                  onChange={(e) => {
                    setCustomBalanceInput(e.target.value);
                    if (customBalanceError) setCustomBalanceError(null);
                  }}
                  placeholder={isBn ? 'যেমন: 50000' : 'e.g. 50000'}
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-black/60 border-2 border-[#7E6733] focus:border-amber-300 focus:outline-none font-display font-bold text-base text-amber-200 tabular-nums"
                />
                {customBalanceError && (
                  <p className="text-[11px] text-rose-400 mt-1.5 font-semibold">
                    {customBalanceError}
                  </p>
                )}
              </div>

              {/* Quick Presets */}
              <div className="grid grid-cols-3 gap-1.5 mb-4">
                {COH_CUSTOM_BALANCE_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      playCallOfHonorSfx('button');
                      setCustomBalanceInput(String(preset));
                      setCustomBalanceError(null);
                    }}
                    className="min-h-[36px] rounded-lg bg-black/45 hover:bg-amber-500/20 border border-white/15 hover:border-amber-300 text-xs font-display font-bold text-amber-100 tabular-nums transition-colors"
                  >
                    {preset.toLocaleString()}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleApplyCustomBalance('add')}
                  className="min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-xs font-bold text-amber-200"
                >
                  {isBn ? '+ যোগ করুন' : '+ Add Amount'}
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyCustomBalance('set')}
                  className="min-h-[44px] rounded-xl bg-gradient-to-b from-[#F59E0B] to-[#B45309] border border-yellow-200/70 text-xs font-black text-[#261102]"
                >
                  {isBn ? 'ব্যালেন্স সেট করুন' : 'Set Balance'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
