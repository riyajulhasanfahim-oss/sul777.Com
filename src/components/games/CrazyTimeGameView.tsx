import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import {
  ArrowLeft,
  ChevronDown,
  History,
  LayoutGrid,
  LogIn,
  Menu,
  Play,
  Repeat,
  RotateCcw,
  Sparkles,
  Undo2,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { auth } from '../../firebase';
import royalStudioBg from '../../assets/images/royal_studio_bg_1797877252906.jpg';
import { GameItem, Language } from '../../types/jaya9';
import { playArcadeSound } from '../../utils/gameEffects';
import {
  playCountdownBeatTick,
  playPegTick,
  playTopSlotLockChime,
  playWheelLaunchWhoosh,
  playWheelStopFanfare,
  preloadStudioAudio,
  speakHostCallout,
  stopAllStudioAudio,
  stopHostSpeech,
  syncStudioMusicMode,
} from './crazyTimeAudio';
import {
  BONUS_SPOTS,
  CHIP_DENOMINATIONS,
  INITIAL_HISTORY,
  INITIAL_LIVE_WINNERS,
  LIVE_CHAT_MESSAGES,
  LiveWinnerEntry,
  MIN_BET,
  NUMBER_SPOTS,
  SPOT_META,
  TopSlotResult,
  WHEEL_SEGMENTS,
  computeTargetRotation,
  formatRoundClock,
  generateLiveWinners,
} from './crazyTimeEngine';
import {
  BETTING_DURATION_SEC,
  STARTING_DEMO_CREDITS,
  type BettingHistoryEntry,
  type BonusResolutionPayload,
  type BonusSpot,
  type PendingBonusPayload,
  type RoyalSpot,
} from './royalSpinConfig';
import {
  RoyalSpinApiError,
  createOrRefreshSession,
  requestNextRound,
  requestResetDemo,
  requestServerSpin,
  submitDoubleBets,
  submitGroupBet,
  submitRepeatBets,
  submitSpotBet,
  submitUndoBet,
  type ServerGameState,
} from './royalSpinApi';
import {
  BonusTicketCardArt,
  CrazyTimeStudioWheel,
  HistoryBadgeIcon,
  MultiBetOrb,
  NumberBetCardArt,
} from './CrazyTimeArtwork';
import {
  CrazyTimeLowBalanceModal,
  CrazyTimeOverheadResultBadge,
  CrazyTimeTopSlot,
} from './CrazyTimeOverlays';
import { CrazyTimeSplash } from './CrazyTimeSplash';
import { DemoGameLobbyModal } from './DemoGameLobbyModal';
import { BonusRoundsPlayModal } from './BonusRoundsPlayModal';
import { BettingHistoryDrawer } from './BettingHistoryDrawer';
import { PersonalHistoryPage } from './PersonalHistoryPage';
import { RoyalSpinAuthModal } from './RoyalSpinAuthModal';
import {
  DEFAULT_DYNAMIC_CONFIG,
  type RoyalSpinDynamicConfig,
} from './royalSpinConfig';
import {
  ensureRoyalSpinUserDoc,
  recordCompletedRoundAtomic,
  resetRoyalSpinDemoBalanceAtomic,
  subscribeGlobalConfig,
  subscribeRoyalSpinUser,
} from './royalSpinFirebase';

interface CrazyTimeGameViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onOpenDeposit?: () => void;
  onClose: () => void;
}

type UiRoundPhase = 'betting' | 'spinning' | 'zoom_reveal';
type HostBehavior = 'idle' | 'walk_in' | 'push' | 'watch' | 'celebrate';

interface DisplayOutcome {
  landedSpot: RoyalSpot;
  appliedMultiplier: number;
  topSlotMatched: boolean;
  topSlotMult: number;
  totalStaked: number;
  totalReturn: number;
  netProfit: number;
  won: boolean;
  pendingBonus: PendingBonusPayload | null;
}

const SPIN_DURATION_MS = 5000;
const SPIN_START_DELAY_MS = 120;
const ZOOM_TRIGGER_MS = 3500;
const ZOOM_REVEAL_MS = 3000;
const WHEEL_SPIN_MS = 4600;
const SLICE_DEG = 360 / WHEEL_SEGMENTS.length;
const STUDIO_BG_URL = royalStudioBg;

const EXTENDED_INITIAL_HISTORY: RoyalSpot[] = [
  ...INITIAL_HISTORY, '2', '1', '5', '1', 'COIN_FLIP', '1', '2', '1', 'PACHINKO', '1',
];

function formatCredits(amount: number): string {
  return Math.round(amount).toLocaleString('en-US');
}

function chipLabel(val: number): string {
  return val >= 1000 ? `${val / 1000}K` : String(val);
}

const CHIP_COLOR_MAP: Record<number, string> = {
  10: 'from-[#6B7280] via-[#4B5563] to-[#374151] border-[#E5E7EB]',
  20: 'from-[#0D9488] via-[#0F766E] to-[#115E59] border-[#CCFBF1]',
  50: 'from-[#2563EB] via-[#1D4ED8] to-[#1E3A8A] border-[#DBEAFE]',
  100: 'from-[#D97706] via-[#B45309] to-[#78350F] border-[#FEF3C7]',
  500: 'from-[#9333EA] via-[#7E22CE] to-[#581C87] border-[#F3E8FF]',
  1000: 'from-[#DC2626] via-[#B91C1C] to-[#7F1D1D] border-[#FEE2E2]',
  2500: 'from-[#FACC15] via-[#CA8A04] to-[#854D0E] border-[#FFFBEB] text-[#231403]',
};

export const CrazyTimeGameView: React.FC<CrazyTimeGameViewProps> = ({ language, onClose }) => {
  const skipSplash = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);

  const [sessionReady, setSessionReady] = useState(false);
  const [demoBalance, setDemoBalance] = useState<number>(STARTING_DEMO_CREDITS);
  const [roundNumber, setRoundNumber] = useState<number>(1);
  const [roundId, setRoundId] = useState<string>('');
  const [totalBet, setTotalBet] = useState<number>(0);
  const [canUndo, setCanUndo] = useState<boolean>(false);
  const [hasPreviousBets, setHasPreviousBets] = useState<boolean>(false);
  const [bets, setBets] = useState<Partial<Record<RoyalSpot, number>>>({});
  const [history, setHistory] = useState<RoyalSpot[]>([...EXTENDED_INITIAL_HISTORY]);
  const [bettingHistory, setBettingHistory] = useState<BettingHistoryEntry[]>([]);
  const [pendingBonus, setPendingBonus] = useState<PendingBonusPayload | null>(null);

  const [screen, setScreen] = useState<'splash' | 'live'>(skipSplash ? 'live' : 'splash');
  const [phase, setPhase] = useState<UiRoundPhase>('betting');
  const [isZoomingIn, setIsZoomingIn] = useState(false);
  const [hostState, setHostState] = useState<HostBehavior>('idle');
  const [hostCallout, setHostCallout] = useState<string>('');
  const [topSlotSpinning, setTopSlotSpinning] = useState(false);
  const [countdown, setCountdown] = useState<number>(BETTING_DURATION_SEC);
  const [chipValue, setChipValue] = useState<number>(50);
  const [chipRackOpen, setChipRackOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [lobbyOpen, setLobbyOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [personalHistoryOpen, setPersonalHistoryOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [practiceBonus, setPracticeBonus] = useState<BonusSpot | null>(null);
  const [lowBalanceOpen, setLowBalanceOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [fbUser, setFbUser] = useState<FirebaseUser | null>(auth.currentUser);
  const [liveConfig, setLiveConfig] = useState<RoyalSpinDynamicConfig>({
    ...DEFAULT_DYNAMIC_CONFIG,
    spotMultipliers: { ...DEFAULT_DYNAMIC_CONFIG.spotMultipliers },
    bonusEnabled: { ...DEFAULT_DYNAMIC_CONFIG.bonusEnabled },
  });
  const pendingSettlementRef = useRef<{
    roundId: string;
    roundNumber: number;
    bets: Partial<Record<RoyalSpot, number>>;
    totalStaked: number;
    landedSpot: RoyalSpot;
    topSlotSpot: RoyalSpot;
    topSlotMultiplier: number;
    topSlotMatched: boolean;
  } | null>(null);
  const fbUserRef = useRef<FirebaseUser | null>(fbUser);
  fbUserRef.current = fbUser;

  const [rotation, setRotation] = useState<number>(0);
  const [topSlot, setTopSlot] = useState<TopSlotResult>({ spot: 'COIN_FLIP', multiplier: 5 });
  const [outcome, setOutcome] = useState<DisplayOutcome | null>(null);
  const [toastMsg, setToastMsg] = useState<string>('');
  const [winBurstActive, setWinBurstActive] = useState(false);

  const [winnersCount, setWinnersCount] = useState<number>(1887);
  const [winnersTotal, setWinnersTotal] = useState<number>(690900);
  const [winnersList, setWinnersList] = useState<LiveWinnerEntry[]>([...INITIAL_LIVE_WINNERS]);
  const [chatIndex, setChatIndex] = useState<number>(0);
  const [clockText, setClockText] = useState<string>(() => formatRoundClock(new Date()));

  const roundSeedRef = useRef<number>(1);
  const roundIdRef = useRef<string>('');
  const serverClosesAtRef = useRef<number>(Date.now() + BETTING_DURATION_SEC * 1000);
  const serverClockOffsetRef = useRef<number>(0);
  const mutedRef = useRef<boolean>(muted);
  const phaseRef = useRef<UiRoundPhase>(phase);
  const rotationRef = useRef<number>(rotation);
  const targetAngleRef = useRef<number>(rotation);
  const betInFlightRef = useRef<boolean>(false);
  const spinInFlightRef = useRef<boolean>(false);
  const timersRef = useRef<number[]>([]);
  const rafRef = useRef<number | null>(null);
  const wheelSvgRef = useRef<SVGSVGElement | null>(null);
  const flapperRef = useRef<HTMLDivElement | null>(null);

  mutedRef.current = muted;
  phaseRef.current = phase;
  rotationRef.current = rotation;
  roundIdRef.current = roundId;

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearRoundTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    const id = window.setTimeout(() => setToastMsg(''), 2500);
    timersRef.current.push(id);
  }, []);

  const syncFromServer = useCallback((state: ServerGameState, updateCountdown = true) => {
    setDemoBalance(state.demoBalance);
    setRoundNumber(state.roundNumber);
    setRoundId(state.roundId);
    roundIdRef.current = state.roundId;
    setBets(state.bets);
    setTotalBet(state.totalBet);
    setCanUndo(state.canUndo);
    setHasPreviousBets(state.hasPreviousBets);
    setHistory(state.history);
    setBettingHistory(state.bettingHistory);
    if (state.topSlot) setTopSlot(state.topSlot);
    serverClockOffsetRef.current = state.serverNow - Date.now();
    serverClosesAtRef.current = state.bettingClosesAt;
    if (updateCountdown) setCountdown(state.countdownSec);
  }, []);

  useEffect(() => {
    let active = true;
    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      if (!active) return;
      setFbUser(nextUser);
      if (nextUser && nextUser.email) {
        void ensureRoyalSpinUserDoc(nextUser).catch(() => {});
        const idToken = await nextUser.getIdToken().catch(() => undefined);
        createOrRefreshSession(idToken)
          .then((state) => {
            if (!active) return;
            syncFromServer(state, true);
            setSessionReady(true);
          })
          .catch(() => {});
      } else {
        createOrRefreshSession()
          .then((state) => {
            if (!active) return;
            syncFromServer(state, true);
            setSessionReady(true);
          })
          .catch(() => {
            if (!active) return;
            showToast('Could not connect to game server.');
          });
      }
    });
    return () => {
      active = false;
      unsubAuth();
    };
  }, [showToast, syncFromServer]);

  // Live cross-device balance & global admin config sync
  useEffect(() => {
    const uid = fbUser?.uid;
    if (!uid) return;
    const unsubUser = subscribeRoyalSpinUser(
      uid,
      (profile) => {
        if (profile && phaseRef.current === 'betting') {
          setDemoBalance(profile.demoBalance);
        }
        if (profile && profile.status === 'suspended') {
          showToast('Account suspended by administrator.');
        }
      },
      () => {}
    );
    const unsubCfg = subscribeGlobalConfig(
      (cfg) => {
        setLiveConfig({
          minBet: cfg.minBet,
          maxBet: cfg.maxBet,
          bettingDurationSec: cfg.bettingDurationSec,
          spotMultipliers: { ...cfg.spotMultipliers },
          bonusEnabled: { ...cfg.bonusEnabled },
        });
      },
      () => {}
    );
    return () => {
      unsubUser();
      unsubCfg();
    };
  }, [fbUser?.uid, showToast]);

  const advanceToNextRound = useCallback(async () => {
    try {
      const nextState = await requestNextRound();
      syncFromServer(nextState, true);
      setOutcome(null);
      setWinBurstActive(false);
      setIsZoomingIn(false);
      setHostState('idle');
      setHostCallout('');
      setPhase('betting');
    } catch (err) {
      if (err instanceof RoyalSpinApiError && err.code === 'BONUS_PENDING') return;
      showToast(err instanceof Error ? err.message : 'Unable to start next round');
    }
  }, [showToast, syncFromServer]);

  const handleResetDemo = useCallback(async () => {
    try {
      clearRoundTimers();
      spinInFlightRef.current = false;
      const state = await requestResetDemo();
      syncFromServer(state, true);
      setPendingBonus(null);
      setOutcome(null);
      setWinBurstActive(false);
      setIsZoomingIn(false);
      setHostState('idle');
      setHostCallout('');
      setPhase('betting');
      setLowBalanceOpen(false);
      if (fbUserRef.current?.email) {
        void resetRoyalSpinDemoBalanceAtomic(fbUserRef.current).catch(() => {});
      }
      showToast('Demo credits reset to 10,000');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Reset failed');
    }
  }, [clearRoundTimers, showToast, syncFromServer]);

  useEffect(() => {
    document.body.dataset.state = screen === 'splash' ? 'title' : 'playing';
    return () => { delete document.body.dataset.state; };
  }, [screen]);

  useEffect(() => {
    void preloadStudioAudio();
    return () => {
      clearRoundTimers();
      stopAllStudioAudio();
    };
  }, [clearRoundTimers]);

  // Keep studio music loop locked to active game phase & countdown rhythm.
  useEffect(() => {
    if (screen !== 'live') {
      syncStudioMusicMode('off', muted);
      return;
    }
    if (pendingBonus || practiceBonus) {
      syncStudioMusicMode('bonus', muted, 0);
      return;
    }
    if (phase === 'betting') {
      const elapsed = Math.max(0, liveConfig.bettingDurationSec - countdown);
      syncStudioMusicMode('betting', muted, elapsed);
      return;
    }
    if (phase === 'spinning') {
      syncStudioMusicMode('spinning', muted, 0);
      return;
    }
    // Pause loop cleanly during zoom_reveal so the win/bonus sting hits crisp & clear.
    syncStudioMusicMode('off', muted);
  }, [screen, phase, pendingBonus, practiceBonus, muted, liveConfig.bettingDurationSec, countdown]);

  // Beat-synced pulse on the final 3 seconds of the 10-second betting countdown.
  const lastBeatSecRef = useRef<number>(-1);
  useEffect(() => {
    if (screen !== 'live' || phase !== 'betting' || pendingBonus || practiceBonus) {
      lastBeatSecRef.current = -1;
      return;
    }
    if (countdown >= 1 && countdown <= 3 && countdown !== lastBeatSecRef.current) {
      lastBeatSecRef.current = countdown;
      playCountdownBeatTick(muted, countdown);
    }
  }, [screen, phase, pendingBonus, practiceBonus, countdown, muted]);

  useEffect(() => {
    if (screen !== 'live') return;
    const clockId = window.setInterval(() => setClockText(formatRoundClock(new Date())), 1000);
    const chatId = window.setInterval(() => setChatIndex((i) => (i + 1) % LIVE_CHAT_MESSAGES.length), 5200);
    return () => { window.clearInterval(clockId); window.clearInterval(chatId); };
  }, [screen]);

  const runSmoothWheelPhysics = useCallback((startAngle: number, targetAngle: number) => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const startTime = performance.now();
    let lastPegIndex = Math.floor(startAngle / SLICE_DEG);
    let lastTickMs = 0;
    let flapperAngle = 0;
    let flapperVel = 0;

    const frame = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - startTime) / WHEEL_SPIN_MS));
      const eased = 1 - Math.pow(1 - t, 3.8);
      const currentAngle = startAngle + (targetAngle - startAngle) * eased;
      if (wheelSvgRef.current) wheelSvgRef.current.style.transform = `rotate(${currentAngle.toFixed(2)}deg)`;

      const pegIndex = Math.floor(currentAngle / SLICE_DEG);
      if (pegIndex !== lastPegIndex) {
        lastPegIndex = pegIndex;
        flapperVel = -(18 + (1 - t) * 8);
        if (now - lastTickMs >= 46) {
          lastTickMs = now;
          playPegTick(mutedRef.current, 0.85 - t * 0.25);
        }
      }
      flapperVel = (flapperVel - flapperAngle * 0.28) * 0.76;
      flapperAngle = Math.max(-28, Math.min(10, flapperAngle + flapperVel));
      if (flapperRef.current) flapperRef.current.style.transform = `translateX(-50%) rotate(${flapperAngle.toFixed(2)}deg)`;

      if (t < 1 || Math.abs(flapperAngle) > 0.25) {
        rafRef.current = window.requestAnimationFrame(frame);
      } else {
        rafRef.current = null;
        rotationRef.current = targetAngle;
        setRotation(targetAngle);
        if (flapperRef.current) flapperRef.current.style.transform = 'translateX(-50%) rotate(0deg)';
      }
    };
    rafRef.current = window.requestAnimationFrame(frame);
  }, []);

  const startSpinRound = useCallback(async () => {
    if (!sessionReady || phaseRef.current !== 'betting' || spinInFlightRef.current || !roundIdRef.current) return;
    spinInFlightRef.current = true;
    setChipRackOpen(false);
    setIsZoomingIn(false);
    setOutcome(null);
    setWinBurstActive(false);
    setPhase('spinning');
    setTopSlotSpinning(true);
    setHostState('walk_in');
    setHostCallout(language === 'bn' ? 'বেট বন্ধ! এখন ঘোরানো হচ্ছে...' : 'No more bets! Spinning...');
    speakHostCallout('No more bets! Spinning the Royal Spin wheel!', mutedRef.current);

    let spunState: ServerGameState;
    try {
      spunState = await requestServerSpin(roundIdRef.current);
    } catch (err) {
      spinInFlightRef.current = false;
      setPhase('betting');
      setHostState('idle');
      setTopSlotSpinning(false);
      showToast(err instanceof Error ? err.message : 'Spin request failed');
      return;
    }

    const roundResult = spunState.lastRoundResult;
    if (!roundResult) {
      spinInFlightRef.current = false;
      setPhase('betting');
      setHostState('idle');
      setTopSlotSpinning(false);
      return;
    }

    setTopSlot(roundResult.topSlot);
    scheduleTimer(() => {
      setHostState('push');
      playWheelLaunchWhoosh(mutedRef.current);
      const startAngle = rotationRef.current;
      const targetAngle = computeTargetRotation(startAngle, roundResult.landedSegmentIndex, WHEEL_SEGMENTS.length, 6);
      targetAngleRef.current = targetAngle;
      runSmoothWheelPhysics(startAngle, targetAngle);
    }, SPIN_START_DELAY_MS);

    scheduleTimer(() => {
      setHostState('watch');
      setTopSlotSpinning(false);
      playTopSlotLockChime(mutedRef.current);
      setHostCallout(`${SPOT_META[roundResult.topSlot.spot].label} ${roundResult.topSlot.multiplier}× Top Slot!`);
    }, 2400);

    scheduleTimer(() => {
      setIsZoomingIn(true);
      setHostCallout(language === 'bn' ? 'থামছে... দেখুন কী উঠছে!' : 'Slowing down...');
    }, ZOOM_TRIGGER_MS);

    scheduleTimer(() => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      rotationRef.current = targetAngleRef.current;
      setRotation(targetAngleRef.current);
      if (wheelSvgRef.current) wheelSvgRef.current.style.transform = `rotate(${targetAngleRef.current.toFixed(2)}deg)`;
      if (flapperRef.current) flapperRef.current.style.transform = 'translateX(-50%) rotate(0deg)';

      syncFromServer(spunState, false);
      setOutcome({
        landedSpot: roundResult.landedSpot,
        appliedMultiplier: roundResult.appliedMultiplier,
        topSlotMatched: roundResult.topSlotMatched,
        topSlotMult: roundResult.topSlot.multiplier,
        totalStaked: roundResult.totalStaked,
        totalReturn: roundResult.totalReturn,
        netProfit: roundResult.netProfit,
        won: roundResult.won,
        pendingBonus: spunState.pendingBonus,
      });
      setPhase('zoom_reveal');
      setHostState('celebrate');
      setIsZoomingIn(true);

      const label = SPOT_META[roundResult.landedSpot].label;
      if (spunState.pendingBonus) {
        setHostCallout(`${label} BONUS! Pick your bonus!`);
        setWinBurstActive(true);
        playWheelStopFanfare(mutedRef.current, true);
        speakHostCallout(`Bonus round unlocked! ${label}!`, mutedRef.current);
      } else if (roundResult.totalReturn > 0) {
        setWinBurstActive(true);
        setHostCallout(`${label}! +${formatCredits(roundResult.totalReturn)} Demo`);
        playWheelStopFanfare(mutedRef.current, SPOT_META[roundResult.landedSpot].isBonus);
        speakHostCallout(`It landed on ${label}! Winner!`, mutedRef.current);
      } else if (roundResult.totalStaked > 0) {
        setHostCallout(`Result: ${label} · Try next round`);
        playPegTick(mutedRef.current, 0.55);
        speakHostCallout(`It landed on ${label}.`, mutedRef.current);
      } else {
        setHostCallout(`Result: ${label} (${roundResult.appliedMultiplier}×)`);
        playPegTick(mutedRef.current, 0.45);
      }

      roundSeedRef.current += 1;
      const crowd = generateLiveWinners(roundSeedRef.current, roundResult.appliedMultiplier);
      setWinnersCount(crowd.count);
      setWinnersTotal(crowd.totalWon);
      setWinnersList(crowd.entries);
      spinInFlightRef.current = false;

      if (spunState.pendingBonus) {
        pendingSettlementRef.current = {
          roundId: roundResult.roundId,
          roundNumber: roundResult.roundNumber,
          bets: { ...spunState.bettingHistory[0]?.bets },
          totalStaked: roundResult.totalStaked,
          landedSpot: roundResult.landedSpot,
          topSlotSpot: roundResult.topSlot.spot,
          topSlotMultiplier: roundResult.topSlot.multiplier,
          topSlotMatched: roundResult.topSlotMatched,
        };
        scheduleTimer(() => setPendingBonus(spunState.pendingBonus), 1200);
      } else {
        if (fbUserRef.current?.email) {
          const histBets = spunState.bettingHistory[0]?.bets ?? {};
          void recordCompletedRoundAtomic(fbUserRef.current, {
            roundId: roundResult.roundId,
            roundNumber: roundResult.roundNumber,
            bets: histBets,
            totalStaked: roundResult.totalStaked,
            landedSpot: roundResult.landedSpot,
            topSlotSpot: roundResult.topSlot.spot,
            topSlotMultiplier: roundResult.topSlot.multiplier,
            topSlotMatched: roundResult.topSlotMatched,
            baseMultiplier: roundResult.baseMultiplier,
            appliedMultiplier: roundResult.appliedMultiplier,
            bonusPlayed: null,
            bonusDetail: null,
            totalReturn: roundResult.totalReturn,
            netProfit: roundResult.netProfit,
            status:
              roundResult.totalStaked === 0
                ? 'NO_BET'
                : roundResult.totalReturn > 0
                ? 'WIN'
                : 'LOSS',
            resultSignature: roundResult.resultSignature || 'unsigned',
          }).catch(() => {});
        }
        scheduleTimer(() => void advanceToNextRound(), ZOOM_REVEAL_MS);
      }
    }, SPIN_DURATION_MS);
  }, [advanceToNextRound, language, runSmoothWheelPhysics, scheduleTimer, sessionReady, showToast, syncFromServer]);

  const handleServerBonusResolved = useCallback((resolution: BonusResolutionPayload, nextState: ServerGameState) => {
    syncFromServer(nextState, false);
    if (resolution.won) setWinBurstActive(true);
    const snap = pendingSettlementRef.current;
    pendingSettlementRef.current = null;
    if (snap && fbUserRef.current?.email) {
      void recordCompletedRoundAtomic(fbUserRef.current, {
        roundId: snap.roundId,
        roundNumber: snap.roundNumber,
        bets: snap.bets,
        totalStaked: snap.totalStaked,
        landedSpot: snap.landedSpot,
        topSlotSpot: snap.topSlotSpot,
        topSlotMultiplier: snap.topSlotMultiplier,
        topSlotMatched: snap.topSlotMatched,
        baseMultiplier: resolution.baseMultiplier,
        appliedMultiplier: resolution.appliedMultiplier,
        bonusPlayed: resolution.bonusType,
        bonusDetail: resolution.detailLabel,
        totalReturn: resolution.totalReturn,
        netProfit: resolution.netProfit,
        status: resolution.won ? 'WIN' : 'LOSS',
        resultSignature: nextState.lastRoundResult?.resultSignature || 'bonus-resolved',
      }).catch(() => {});
    }
    setOutcome((prev) =>
      prev
        ? { ...prev, appliedMultiplier: resolution.appliedMultiplier, totalReturn: resolution.totalReturn, netProfit: resolution.netProfit, won: resolution.won, pendingBonus: null }
        : prev
    );
  }, [syncFromServer]);

  const handleCloseLiveBonusModal = useCallback(() => {
    setPendingBonus(null);
    void advanceToNextRound();
  }, [advanceToNextRound]);

  const handleWheelClick = useCallback(() => {
    if (phaseRef.current === 'betting' && sessionReady) void startSpinRound();
  }, [sessionReady, startSpinRound]);

  useEffect(() => {
    if (!sessionReady || screen !== 'live' || phase !== 'betting' || lowBalanceOpen || lobbyOpen || historyOpen || practiceBonus || pendingBonus) return;
    const id = window.setInterval(() => {
      const approxServerNow = Date.now() + serverClockOffsetRef.current;
      const remaining = Math.max(0, Math.ceil((serverClosesAtRef.current - approxServerNow) / 1000));
      setCountdown(remaining);
      if (remaining <= 0) {
        window.clearInterval(id);
        void startSpinRound();
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [sessionReady, screen, phase, lowBalanceOpen, lobbyOpen, historyOpen, practiceBonus, pendingBonus, startSpinRound]);

  const handleBetError = useCallback((err: unknown) => {
    if (err instanceof RoyalSpinApiError) {
      if (err.code === 'INSUFFICIENT_BALANCE') { setLowBalanceOpen(true); showToast('Balance too low'); return; }
      if (err.code === 'DUPLICATE_BET') { showToast('Duplicate bet blocked'); return; }
      if (err.code === 'BETTING_CLOSED' || err.code === 'ROUND_CLOSED') { showToast(language === 'bn' ? 'বেটিং বন্ধ আছে' : 'Betting closed for this round'); return; }
      showToast(err.message);
      return;
    }
    showToast('Unable to place bet');
  }, [language, showToast]);

  const handlePlaceSingle = async (spot: RoyalSpot) => {
    if (!sessionReady || !roundId || betInFlightRef.current) return;
    if (phase !== 'betting' || countdown <= 0) { showToast(language === 'bn' ? 'বেটিং বন্ধ আছে' : 'Betting closed'); return; }
    if (demoBalance < liveConfig.minBet || chipValue > demoBalance) { setLowBalanceOpen(true); showToast('Balance too low'); return; }
    betInFlightRef.current = true;
    try {
      const next = await submitSpotBet(roundId, spot, chipValue);
      playArcadeSound('chip', muted);
      syncFromServer(next, false);
      setChipRackOpen(false);
    } catch (err) {
      handleBetError(err);
    } finally {
      betInFlightRef.current = false;
    }
  };

  const handlePlaceGroup = async (spots: readonly RoyalSpot[]) => {
    if (!sessionReady || !roundId || betInFlightRef.current) return;
    if (phase !== 'betting' || countdown <= 0) { showToast(language === 'bn' ? 'বেটিং বন্ধ আছে' : 'Betting closed'); return; }
    if (demoBalance < spots.length * chipValue) { setLowBalanceOpen(true); showToast('Balance too low'); return; }
    betInFlightRef.current = true;
    try {
      const next = await submitGroupBet(roundId, spots, chipValue);
      playArcadeSound('chip', muted);
      syncFromServer(next, false);
      setChipRackOpen(false);
    } catch (err) {
      handleBetError(err);
    } finally {
      betInFlightRef.current = false;
    }
  };

  const handleUndo = async () => {
    if (!sessionReady || !roundId || phase !== 'betting' || !canUndo || betInFlightRef.current) return;
    betInFlightRef.current = true;
    try {
      const next = await submitUndoBet(roundId);
      playArcadeSound('chip', muted);
      syncFromServer(next, false);
    } catch (err) { handleBetError(err); } finally { betInFlightRef.current = false; }
  };

  const handleDouble = async () => {
    if (!sessionReady || !roundId || phase !== 'betting' || betInFlightRef.current) return;
    if (totalBet === 0) { showToast('Place a demo bet first'); return; }
    betInFlightRef.current = true;
    try {
      const next = await submitDoubleBets(roundId);
      playArcadeSound('chip', muted);
      syncFromServer(next, false);
    } catch (err) { handleBetError(err); } finally { betInFlightRef.current = false; }
  };

  const handleRepeat = async () => {
    if (!sessionReady || !roundId || phase !== 'betting' || betInFlightRef.current) return;
    if (!hasPreviousBets) { showToast('No previous bet'); return; }
    betInFlightRef.current = true;
    try {
      const next = await submitRepeatBets(roundId);
      playArcadeSound('chip', muted);
      syncFromServer(next, false);
    } catch (err) { handleBetError(err); } finally { betInFlightRef.current = false; }
  };

  const handleEnterLive = useCallback(() => setScreen('live'), []);

  const renderChipBadge = (spot: RoyalSpot) => {
    const amt = bets[spot] || 0;
    if (amt <= 0) return null;
    const label = amt >= 1000 ? `${(amt / 1000).toFixed(amt % 1000 === 0 ? 0 : 1)}K` : String(amt);
    return (
      <span className="pointer-events-none absolute top-1.5 right-1.5 z-10 min-w-[26px] h-[26px] px-1 rounded-full bg-gradient-to-b from-[#FFF3A8] via-[#EAB308] to-[#9A6304] border-2 border-white text-[#231403] font-display font-extrabold text-[10px] flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.65)] tabular-nums">
        {label}
      </span>
    );
  };

  const renderTopSlotBoostTag = (spot: RoyalSpot) => {
    if (!isSpinningView || topSlot.spot !== spot) return null;
    return (
      <span className="pointer-events-none absolute -top-2 right-1 z-20 px-1.5 py-0.5 rounded bg-amber-400 text-[#231403] font-display font-black text-[11px] leading-none shadow-md">
        {topSlot.multiplier}×
      </span>
    );
  };

  if (screen === 'splash') return <CrazyTimeSplash onComplete={handleEnterLive} onExit={onClose} />;
  if (personalHistoryOpen) return <PersonalHistoryPage onClose={() => setPersonalHistoryOpen(false)} />;

  const ringRadius = 21;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDuration = Math.max(1, liveConfig.bettingDurationSec || BETTING_DURATION_SEC);
  const ringProgress = phase === 'betting' ? Math.max(0, Math.min(1, countdown / ringDuration)) : 0;
  const ringDashOffset = ringCircumference * (1 - ringProgress);
  const ringColor = countdown > 5 ? '#22C55E' : countdown > 3 ? '#FACC15' : '#EF4444';
  const isSpinningView = phase === 'spinning' || phase === 'zoom_reveal';
  const bettingLocked = !sessionReady || phase !== 'betting' || countdown <= 0;
  const activeChat = LIVE_CHAT_MESSAGES[chatIndex];

  return (
    <div
      data-testid="crazy-time-live"
      data-phase={phase}
      data-round-id={roundId}
      onPointerDown={() => { if (!muted) void preloadStudioAudio(); }}
      className="relative w-full h-[100dvh] flex flex-col overflow-hidden bg-[#1A2E1A] text-white select-none"
    >
      <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden lg:flex-none lg:h-full" style={{ background: 'radial-gradient(ellipse 75% 88% at 50% 42%, #4A112E 0%, #17271E 58%, #0C1214 100%)' }}>
        <img src={STUDIO_BG_URL} alt="" aria-hidden="true" referrerPolicy="no-referrer" className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-85" draggable={false} />
        <div className="pointer-events-none absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(12,16,22,0.52) 0%, rgba(12,16,22,0.12) 42%, rgba(18,22,12,0.78) 84%, rgba(14,18,12,0.95) 100%)' }} aria-hidden="true" />

        {winBurstActive && (
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-10 animate-pulse" style={{ background: 'radial-gradient(circle at 50% 35%, rgba(250,204,21,0.22) 0%, rgba(16,185,129,0.1) 42%, transparent 72%)' }} />
        )}

        {/* Desktop Top Bar */}
        <div className="hidden lg:flex relative z-30 items-center justify-between gap-6 px-6 py-3">
          <div className="flex items-center gap-3">
            <button type="button" onClick={onClose} aria-label="Exit to main website" className="w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 border border-white/15 flex items-center justify-center transition">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="leading-tight">
              <span className="font-display font-black text-base text-[#FDE68A] tracking-wide">Royal Spin</span>
              <span className="mx-2 text-white/35">·</span>
              <span className="text-xs font-medium text-white/80">Round #{roundNumber} · Virtual Demo Credits (10 – 500,000)</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {fbUser ? (
              <button
                type="button"
                onClick={() => setPersonalHistoryOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-emerald-950/75 hover:bg-emerald-900/80 border border-emerald-400/35 text-xs font-bold text-emerald-200 flex items-center gap-1.5 whitespace-nowrap transition"
              >
                <User className="w-3.5 h-3.5" />
                <span>{fbUser.displayName?.split(' ')[0] || 'My Stats'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-amber-400/90 hover:bg-amber-300 text-[#231403] text-xs font-black flex items-center gap-1.5 whitespace-nowrap transition"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{language === 'bn' ? 'লগইন / সিঙ্ক' : 'Sign In / Sync'}</span>
              </button>
            )}
            <button type="button" onClick={() => setHistoryOpen(true)} aria-label="Open betting history" className="px-3 py-1.5 rounded-lg bg-black/45 hover:bg-black/65 border border-white/20 text-xs font-bold text-white/95 flex items-center gap-1.5 whitespace-nowrap transition">
              <History className="w-3.5 h-3.5 text-[#FDE68A]" />
              <span>History</span>
            </button>
            <button type="button" onClick={() => setPracticeBonus('COIN_FLIP')} className="px-3 py-1.5 rounded-lg bg-black/45 hover:bg-black/65 border border-amber-300/30 text-xs font-bold text-[#FEF08A] flex items-center gap-1.5 whitespace-nowrap transition">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Play Bonus Practice</span>
            </button>
            <button type="button" onClick={() => void handleResetDemo()} aria-label="Reset demo credits" className="px-3 py-1.5 rounded-lg bg-black/45 hover:bg-black/65 border border-white/15 text-xs font-semibold text-white/90 flex items-center gap-1.5 whitespace-nowrap transition">
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo</span>
            </button>
            <button type="button" onClick={() => { const next = !muted; setMuted(next); if (next) { stopAllStudioAudio(); stopHostSpeech(); } else { void preloadStudioAudio(); } }} aria-label={muted ? 'Unmute sound' : 'Mute sound'} className="w-9 h-9 rounded-lg bg-black/45 hover:bg-black/65 border border-white/15 flex items-center justify-center transition">
              {muted ? <VolumeX className="w-4 h-4 text-amber-300" /> : <Volume2 className="w-4 h-4 text-amber-300" />}
            </button>
            <span className="ml-2 text-xs font-display font-semibold text-white/75 tabular-nums"># {clockText}</span>
          </div>
        </div>

        {/* Studio Stage — Large centered wheel with no dealer/host */}
        <div className={`relative w-full shrink-0 overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:flex-1 lg:h-auto lg:min-h-0 lg:max-h-none ${isSpinningView ? 'h-[50%] min-h-[330px] max-h-[420px]' : 'h-[40%] min-h-[268px] max-h-[345px]'}`}>
          <div className="relative w-full h-full transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] origin-[50%_38%] lg:origin-[50%_24%]" style={{ transform: isZoomingIn ? 'scale(2.15) translateY(0%)' : 'scale(1) translateY(0%)' }}>
            <div className={`absolute z-10 left-1/2 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isSpinningView ? 'top-[62%] w-[262px] h-[262px] sm:w-[298px] sm:h-[298px] lg:top-[54%] lg:w-[445px] lg:h-[445px] xl:w-[495px] xl:h-[495px]' : 'top-[53%] w-[252px] h-[252px] sm:w-[278px] sm:h-[278px] lg:top-[50%] lg:w-[432px] lg:h-[432px] xl:w-[482px] xl:h-[482px]'}`} style={{ transform: isSpinningView && !isZoomingIn ? 'translate(-50%, -50%) perspective(860px) rotateX(14deg)' : 'translate(-50%, -50%) perspective(860px) rotateX(0deg)' }}>
              <CrazyTimeStudioWheel rotation={rotation} spinning={phase === 'spinning'} wheelSvgRef={wheelSvgRef} flapperRef={flapperRef} onClick={handleWheelClick} />
            </div>

            {phase === 'spinning' && (
              <div className="absolute left-0 right-0 top-7 lg:top-2 z-20 flex justify-center pointer-events-none transition-opacity duration-300 scale-90 lg:scale-100 origin-top">
                <CrazyTimeTopSlot spinning={topSlotSpinning} topSlot={topSlot} matched={false} />
              </div>
            )}
          </div>

          {isZoomingIn && <div className="pointer-events-none absolute inset-0 z-20" style={{ background: 'radial-gradient(circle at 50% 26%, transparent 24%, rgba(12,4,8,0.52) 78%)' }} aria-hidden="true" />}

          <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open Royal Spin menu" className="lg:hidden absolute top-0 left-1/2 -translate-x-1/2 z-30 w-14 h-6 rounded-b-md bg-[#121632]/90 hover:bg-[#1E244E] border-x border-b border-white/15 flex items-center justify-center text-[#D8DFF6]">
            <ChevronDown className="w-4 h-4 fill-current" />
          </button>

          <div className="hidden lg:flex flex-col gap-3 absolute left-6 top-2 z-20 w-[260px]">
            <div className="rounded-xl bg-black/48 border border-white/12 p-3 text-xs space-y-1.5 shadow-lg">
              <div className="flex items-center justify-between font-display font-bold text-[#FDE68A]">
                <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /><span className="tabular-nums">{winnersCount}</span><span className="text-white/80 ml-0.5">WON</span></span>
                <span className="tabular-nums">{formatCredits(winnersTotal)}</span>
              </div>
              <div className="space-y-1 max-h-[104px] overflow-hidden">
                {winnersList.slice(0, 5).map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between gap-2 text-[11px] text-white/90">
                    <span className="truncate text-white/75">{entry.user}</span>
                    <span className="font-display font-bold text-[#FFE875] tabular-nums">+{formatCredits(entry.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-xl bg-black/48 border border-white/12 p-3 text-xs shadow-lg">
              <div className="text-[10.5px] font-display font-bold text-[#FDE68A] mb-1">Live Studio Chat</div>
              <div className="text-[11.5px] leading-snug text-white/90"><span className="font-semibold text-[#EAD99F]">{activeChat.user}:</span> <span>{activeChat.text}</span></div>
            </div>
          </div>

          {phase === 'betting' && (
            <div className="lg:hidden pointer-events-none absolute left-1.5 bottom-1.5 z-20 w-[34%] max-w-[138px] flex flex-col overflow-hidden text-[9px] leading-[1.24] rounded-md bg-black/50 px-1.5 py-1">
              <div className="flex items-center gap-1 font-display font-bold text-[10px] whitespace-nowrap mb-0.5">
                <span className="tabular-nums text-white">{winnersCount}</span>
                <User className="w-2.5 h-2.5 fill-white text-white" />
                <span className="text-white/95">WON</span>
                <span className="text-[#FFE45C] tabular-nums ml-0.5">{formatCredits(winnersTotal)}</span>
              </div>
              <div className="space-y-[1px] overflow-hidden max-h-[48px]">
                {winnersList.slice(0, 3).map((entry) => (
                  <div key={entry.id} className="flex items-center gap-1 text-[9.5px] font-medium whitespace-nowrap truncate">
                    <span className="font-display font-bold text-white tabular-nums">{formatCredits(entry.amount)}</span>
                    <span className="text-white/85 truncate">{entry.user}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {phase === 'betting' && (
            <button type="button" onClick={() => void startSpinRound()} aria-label={`Spin now (${countdown}s remaining)`} className="absolute right-2.5 top-3.5 lg:right-8 lg:top-4 z-30 w-13 h-13 lg:w-[72px] lg:h-[72px] flex items-center justify-center focus:outline-none hover:scale-105 transition-transform">
              <svg viewBox="0 0 52 52" className="w-full h-full -rotate-90 drop-shadow-[0_3px_10px_rgba(0,0,0,0.75)]">
                <circle cx="26" cy="26" r={ringRadius} fill="rgba(0,0,0,0.42)" stroke="rgba(255,255,255,0.22)" strokeWidth="4.6" />
                <circle cx="26" cy="26" r={ringRadius} fill="none" stroke={ringColor} strokeWidth="4.6" strokeLinecap="round" strokeDasharray={ringCircumference} strokeDashoffset={ringDashOffset} className="transition-[stroke-dashoffset,stroke] duration-300 ease-linear" />
              </svg>
              <span data-testid="crazy-time-countdown" className="absolute font-display font-extrabold text-[22px] lg:text-[28px] text-white tabular-nums drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] leading-none">{countdown}</span>
            </button>
          )}

          {phase === 'spinning' && !isZoomingIn && (
            <div className="pointer-events-none absolute inset-x-0 bottom-2 lg:bottom-5 z-30 flex justify-center">
              <span className="font-display font-extrabold text-[15px] lg:text-[24px] tracking-[0.04em] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] uppercase">BETTING CLOSED · SPINNING</span>
            </div>
          )}

          {phase === 'zoom_reveal' && outcome && (
            <div className="absolute inset-x-0 bottom-4 z-30 flex flex-col items-center gap-2">
              <CrazyTimeOverheadResultBadge spot={outcome.landedSpot} multiplier={outcome.appliedMultiplier} topSlotMatched={outcome.topSlotMatched} topSlotMult={outcome.topSlotMult} totalReturn={outcome.totalReturn} />
              {!outcome.pendingBonus && outcome.totalStaked > 0 && !outcome.won && (
                <div className="px-3 py-1 rounded-full bg-red-950/90 border border-red-400/60 text-xs font-display font-bold text-red-100">No Win (-{formatCredits(outcome.totalStaked)} Demo)</div>
              )}
              {outcome.pendingBonus && (
                <button type="button" onClick={() => setPendingBonus(outcome.pendingBonus)} className="px-4 py-1.5 rounded-full bg-amber-400 hover:bg-amber-300 text-[#231403] font-display font-black text-xs shadow-lg animate-bounce transition">Play {SPOT_META[outcome.landedSpot].label} Bonus!</button>
              )}
            </div>
          )}

          <div className="lg:hidden pointer-events-none absolute inset-x-0 bottom-0 h-10 z-10" style={{ background: 'linear-gradient(0deg, #1E4627 0%, rgba(30,70,39,0.58) 55%, transparent 100%)' }} aria-hidden="true" />
        </div>

        {/* Betting Board + Controls */}
        <div className={`relative flex-1 min-h-0 flex flex-col lg:flex-none lg:shrink-0 lg:px-6 lg:pb-4 lg:pt-2 ${isSpinningView ? 'bg-gradient-to-b from-[#7E6316] via-[#8F701B] to-[#6B5412] lg:bg-none' : 'bg-gradient-to-b from-[#1E4627] via-[#2B5A2C] to-[#1D3E23] lg:bg-none'}`}>
          {!isSpinningView && (
            <div aria-label="Recent results" className="lg:hidden shrink-0 h-11 px-2.5 flex items-center justify-between gap-1 bg-black/22 border-b border-white/10">
              {history.slice(0, 7).map((spot, idx) => <HistoryBadgeIcon key={`${spot}-${idx}`} spot={spot} active={idx === 0} />)}
              <button type="button" onClick={() => setHistoryOpen(true)} aria-label="Open full history" className="w-8 h-8 rounded-full bg-white/12 hover:bg-white/25 flex items-center justify-center shrink-0">
                <History className="w-4 h-4 text-[#FDE68A]" />
              </button>
            </div>
          )}

          <div className="flex-1 min-h-0 flex flex-col lg:flex-row lg:items-end lg:justify-between lg:gap-4">
            <div className="hidden lg:flex flex-col gap-2 w-[215px] shrink-0 rounded-xl bg-black/55 border border-amber-300/20 p-3.5 shadow-xl">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-gradient-to-b from-[#991B1B] to-[#450A0A] border-2 border-[#FDE047] flex items-center justify-center font-display font-black text-[11px] text-[#FEF08A] shrink-0">RS</div>
                <div className="leading-tight">
                  <div className="font-display font-black text-sm text-[#FDE68A]">Royal Spin</div>
                  <div className="text-[10px] text-white/60">Round #{roundNumber} · Demo</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
                <div>
                  <div className="text-[10px] text-white/60 uppercase tracking-wide">Balance</div>
                  <div data-testid="crazy-time-balance-desktop" className="font-display font-extrabold text-sm text-[#FFE875] tabular-nums">{formatCredits(demoBalance)}</div>
                </div>
                <div>
                  <div className="text-[10px] text-white/60 uppercase tracking-wide">Total Bet</div>
                  <div data-testid="crazy-time-total-bet-desktop" className="font-display font-extrabold text-sm text-white tabular-nums">{formatCredits(totalBet)}</div>
                </div>
              </div>
            </div>

            <div className="flex-1 min-h-0 flex flex-col items-stretch justify-center px-2.5 py-2 lg:p-0 lg:max-w-[820px] lg:w-full">
              <div className={`flex-1 min-h-0 flex flex-col lg:flex-row gap-2 lg:gap-3 transition-all duration-500 origin-top lg:origin-bottom ${isSpinningView ? 'scale-[0.88] lg:scale-[0.94] opacity-65 pointer-events-none' : 'scale-100 opacity-100'}`}>
                <div className="relative flex-1 min-h-0 grid grid-cols-2 grid-rows-2 gap-1.5 lg:h-[172px]">
                  {NUMBER_SPOTS.map((spot) => {
                    const isWinner = phase === 'zoom_reveal' && outcome?.landedSpot === spot;
                    const isTopBoosted = isSpinningView && topSlot.spot === spot;
                    return (
                      <button key={spot} type="button" disabled={bettingLocked} onClick={() => void handlePlaceSingle(spot)} aria-label={`Bet on ${spot}, pays ${liveConfig.spotMultipliers[spot]}x`} className={`relative w-full h-full min-h-[60px] active:scale-[0.98] transition-transform focus:outline-none disabled:opacity-80 ${isWinner ? 'animate-ct-winner-pulse z-10' : isTopBoosted ? 'ring-2 ring-[#FEF08A] rounded-[3px]' : ''}`}>
                        <NumberBetCardArt spot={spot as '1' | '2' | '5' | '10'} paysLabel={`PAYS ${liveConfig.spotMultipliers[spot]}X`} />
                        {renderChipBadge(spot)}
                        {renderTopSlotBoostTag(spot)}
                      </button>
                    );
                  })}
                  {!isSpinningView && <MultiBetOrb variant="numbers" onClick={() => void handlePlaceGroup(NUMBER_SPOTS)} disabled={bettingLocked} label="Bet on all numbers (1, 2, 5, 10)" />}
                </div>
                <div className="relative flex-1 min-h-0 grid grid-cols-2 grid-rows-2 gap-1.5 lg:h-[172px]">
                  {BONUS_SPOTS.map((spot) => {
                    const isWinner = phase === 'zoom_reveal' && outcome?.landedSpot === spot;
                    const isTopBoosted = isSpinningView && topSlot.spot === spot;
                    const bonusKey = spot as BonusSpot;
                    const isBonusDisabled = !liveConfig.bonusEnabled[bonusKey];
                    return (
                      <button key={spot} type="button" disabled={bettingLocked || isBonusDisabled} onClick={() => void handlePlaceSingle(spot)} aria-label={`Bet on ${SPOT_META[spot].label} bonus game${isBonusDisabled ? ' (disabled)' : ''}`} className={`relative w-full h-full min-h-[60px] active:scale-[0.98] transition-transform focus:outline-none disabled:opacity-60 ${isWinner ? 'animate-ct-winner-pulse z-10' : isTopBoosted ? 'ring-2 ring-[#FEF08A] rounded-[3px]' : ''}`}>
                        <BonusTicketCardArt spot={spot as 'COIN_FLIP' | 'PACHINKO' | 'CASH_HUNT' | 'CRAZY_TIME'} />
                        {isBonusDisabled && (
                          <span className="absolute inset-0 bg-black/65 flex items-center justify-center rounded-[3px] text-[10px] font-display font-black text-rose-200 uppercase tracking-wider">Disabled</span>
                        )}
                        {renderChipBadge(spot)}
                        {renderTopSlotBoostTag(spot)}
                      </button>
                    );
                  })}
                  {!isSpinningView && <MultiBetOrb variant="bonus" onClick={() => { const activeBonuses = BONUS_SPOTS.filter((s) => liveConfig.bonusEnabled[s as BonusSpot]); if (activeBonuses.length === 0) { showToast('All bonus games are currently disabled'); return; } void handlePlaceGroup(activeBonuses); }} disabled={bettingLocked || BONUS_SPOTS.every((s) => !liveConfig.bonusEnabled[s as BonusSpot])} label="Bet on all active bonus games" />}
                </div>
              </div>

              <div className="hidden lg:flex items-center justify-center gap-2 mt-2.5 px-3 py-1.5 rounded-full bg-black/55 border border-white/12 shadow-xl">
                <button type="button" onClick={() => void handleRepeat()} disabled={bettingLocked || !hasPreviousBets} aria-label="Repeat previous bet" className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-[#FDE68A] transition disabled:opacity-45"><Repeat className="w-4 h-4" /></button>
                <button type="button" onClick={() => void handleUndo()} disabled={bettingLocked || !canUndo} aria-label="Undo last bet" className="px-2.5 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center gap-1 text-[11px] font-display font-bold text-white/90 transition disabled:opacity-45"><Undo2 className="w-3.5 h-3.5" /><span>UNDO</span></button>
                <div className="flex items-center gap-1.5 px-1">
                  {CHIP_DENOMINATIONS.map((val) => (
                    <button key={val} type="button" onClick={() => { playArcadeSound('chip', muted); setChipValue(val); }} aria-label={`Select chip ${val}`} className={`w-10 h-10 rounded-full bg-gradient-to-b ${CHIP_COLOR_MAP[val]} border-2 font-display font-extrabold text-[11px] tabular-nums transition-transform ${chipValue === val ? 'scale-115 ring-2 ring-[#FEF08A] shadow-[0_0_12px_rgba(253,224,71,0.8)]' : 'opacity-85 hover:opacity-100 hover:scale-105'}`}>{chipLabel(val)}</button>
                  ))}
                </div>
                <button type="button" onClick={() => void handleDouble()} disabled={bettingLocked || totalBet === 0} aria-label="Double all bets" className="px-3 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center gap-1 font-display font-extrabold text-xs text-[#FDE68A] transition disabled:opacity-45"><span>×2</span><span className="text-[10px]">DOUBLE</span></button>
              </div>
            </div>

            <div className="hidden lg:flex flex-col gap-2 w-[236px] shrink-0">
              <button type="button" onClick={() => setHistoryOpen(true)} aria-label="View full history and statistics" className="rounded-xl bg-black/55 hover:bg-black/70 border border-white/12 p-2 grid grid-cols-6 gap-1 justify-items-center shadow-xl transition">
                {history.slice(0, 18).map((spot, idx) => <div key={`mx-${spot}-${idx}`} className="scale-[0.82]"><HistoryBadgeIcon spot={spot} active={idx === 0} /></div>)}
              </button>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setLobbyOpen(true)} className="flex-1 h-10 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#115E59] hover:brightness-110 border border-emerald-300/35 font-display font-extrabold text-xs tracking-wider uppercase text-white flex items-center justify-center gap-2 shadow-lg transition"><LayoutGrid className="w-4 h-4" /><span>Lobby</span></button>
                <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open menu" className="w-10 h-10 rounded-xl bg-black/55 hover:bg-black/75 border border-white/15 flex items-center justify-center text-white transition"><Menu className="w-4 h-4" /></button>
              </div>
            </div>
          </div>

          {toastMsg && <div className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-40 px-4 py-1.5 rounded-lg bg-black/88 border border-amber-300/55 text-xs font-bold text-[#FEF08A] shadow-xl whitespace-nowrap">{toastMsg}</div>}
        </div>

        {/* Mobile Bottom Bar */}
        <div className="lg:hidden relative shrink-0 bg-gradient-to-b from-[#17361E] via-[#132C19] to-[#0D1E11] px-2.5 pt-1.5 pb-2 border-t border-white/10">
          {chipRackOpen && !isSpinningView && (
            <div className="absolute left-1/2 -translate-x-1/2 bottom-[92px] z-40 flex items-center gap-1.5 px-2.5 py-2 rounded-full bg-[#131C18]/96 border border-[#FDE047]/65 shadow-[0_8px_24px_rgba(0,0,0,0.75)]">
              {CHIP_DENOMINATIONS.map((val) => (
                <button key={val} type="button" onClick={() => { playArcadeSound('chip', muted); setChipValue(val); setChipRackOpen(false); }} className={`w-9 h-9 rounded-full bg-gradient-to-b ${CHIP_COLOR_MAP[val]} border-2 font-display font-extrabold text-[10px] tabular-nums transition-transform ${chipValue === val ? 'scale-115 ring-2 ring-[#FEF08A]' : 'opacity-90'}`}>{chipLabel(val)}</button>
              ))}
            </div>
          )}
          <div className="flex items-center justify-between gap-1.5">
            <button type="button" onClick={() => void handleRepeat()} disabled={bettingLocked || !hasPreviousBets} aria-label="Repeat previous bet" className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-amber-300/30 flex items-center justify-center text-[#FDE68A] active:scale-95 transition disabled:opacity-45"><Repeat className="w-5 h-5" /></button>
            {!isSpinningView ? (
              <>
                <div className="flex items-center gap-1">
                  <span className="text-[10px] font-display font-bold tracking-wide text-white/75">UNDO</span>
                  <button type="button" onClick={() => void handleUndo()} disabled={bettingLocked || !canUndo} aria-label="Undo last bet" className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-amber-300/30 flex items-center justify-center text-[#FDE68A] active:scale-95 transition disabled:opacity-45"><Undo2 className="w-5 h-5" /></button>
                </div>
                <button type="button" onClick={() => { playArcadeSound('chip', muted); setChipRackOpen((v) => !v); }} aria-label={`Select chip value, currently ${chipValue}`} className={`relative -mt-2 w-[60px] h-[60px] rounded-full bg-gradient-to-b ${CHIP_COLOR_MAP[chipValue]} border-[3px] shadow-[0_6px_16px_rgba(0,0,0,0.58)] active:scale-95 transition-transform flex items-center justify-center`}><span className="font-display font-extrabold text-[18px] tabular-nums leading-none drop-shadow">{chipLabel(chipValue)}</span></button>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => void handleDouble()} disabled={bettingLocked || totalBet === 0} aria-label="Double all bets" className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-amber-300/30 flex items-center justify-center font-display font-extrabold text-sm text-[#FDE68A] active:scale-95 transition disabled:opacity-45">×2</button>
                  <span className="text-[10px] font-display font-bold tracking-wide text-white/75">DOUBLE</span>
                </div>
              </>
            ) : (
              <div className="flex-1 text-center text-[11px] font-display font-semibold text-[#FEF08A] truncate">{hostCallout || 'Spinning...'}</div>
            )}
            <button type="button" onClick={() => setLobbyOpen(true)} aria-label="Open Demo Lobby" className="w-11 h-11 rounded-full bg-emerald-600/80 hover:bg-emerald-500 border border-emerald-300/45 flex items-center justify-center text-white active:scale-95 transition"><LayoutGrid className="w-5 h-5" /></button>
          </div>
          <div className="mt-1.5 text-[11px] leading-tight truncate"><span className="font-display font-semibold text-[#EAD99F]">{activeChat.user}:</span> <span className="font-medium text-white/95">{activeChat.text}</span></div>
          <div className="mt-1 space-y-[1px] text-[11px] leading-snug">
            <div className="flex items-center justify-between gap-2">
              <span><span className="text-white/85">Total Bet </span><strong data-testid="crazy-time-total-bet" className="font-display font-bold text-[#FFE875] tabular-nums">{formatCredits(totalBet)}</strong></span>
              <span className="text-white/65 font-display tabular-nums">R#{roundNumber} · {clockText}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span><span className="text-white/85">Demo </span><strong data-testid="crazy-time-balance" className="font-display font-bold text-[#FFE875] tabular-nums">{formatCredits(demoBalance)}</strong></span>
              <span className="truncate text-[10.5px]"><strong className="font-display font-bold text-white">Royal Spin </strong><span className="font-display font-semibold text-[#FFE875] tabular-nums">10 – 500,000</span></span>
            </div>
          </div>
        </div>
      </div>

      {lowBalanceOpen && <CrazyTimeLowBalanceModal timestamp={clockText} onResetDemo={() => void handleResetDemo()} onClose={() => setLowBalanceOpen(false)} />}
      {lobbyOpen && <DemoGameLobbyModal demoBalance={demoBalance} onResetDemo={() => void handleResetDemo()} onLaunchWheelShow={() => setLobbyOpen(false)} onPreviewBonus={(bonus) => { setLobbyOpen(false); setPracticeBonus(bonus); }} onClose={() => setLobbyOpen(false)} />}
      {pendingBonus && <BonusRoundsPlayModal pendingBonus={pendingBonus} muted={muted} onServerBonusResolved={handleServerBonusResolved} onClose={handleCloseLiveBonusModal} />}
      {!pendingBonus && practiceBonus && <BonusRoundsPlayModal pendingBonus={null} initialPracticeBonus={practiceBonus} muted={muted} onClose={() => setPracticeBonus(null)} />}
      {historyOpen && <BettingHistoryDrawer history={history} bettingHistory={bettingHistory} onClose={() => setHistoryOpen(false)} />}

      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 flex items-end lg:items-center justify-center">
          <div className="w-full max-w-md rounded-t-2xl lg:rounded-2xl bg-gradient-to-b from-[#172C22] to-[#121620] border-t-2 lg:border-2 border-[#EAB308] p-4 space-y-3 text-white shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-extrabold text-base text-[#FEF08A]">Royal Spin · Demo Studio</h2>
              <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => { const next = !muted; setMuted(next); if (next) { stopAllStudioAudio(); stopHostSpeech(); } else { void preloadStudioAudio(); } }} className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 flex items-center justify-center gap-2 text-xs font-bold">{muted ? <VolumeX className="w-4 h-4 text-amber-300" /> : <Volume2 className="w-4 h-4 text-amber-300" />}<span>{muted ? 'Unmute' : 'Mute'}</span></button>
              <button type="button" onClick={() => { setMenuOpen(false); if (phase === 'betting') void startSpinRound(); }} disabled={phase !== 'betting'} className="py-2.5 px-3 rounded-xl bg-emerald-600/85 hover:bg-emerald-500 border border-emerald-300/40 flex items-center justify-center gap-2 text-xs font-bold disabled:opacity-50"><Play className="w-4 h-4" /><span>Spin Now</span></button>
              <button type="button" onClick={() => { setMenuOpen(false); setHistoryOpen(true); }} className="py-2.5 px-3 rounded-xl bg-blue-700/80 hover:bg-blue-600 border border-blue-300/30 flex items-center justify-center gap-2 text-xs font-bold"><History className="w-4 h-4" /><span>Betting History</span></button>
              <button type="button" onClick={() => { setMenuOpen(false); setPersonalHistoryOpen(true); }} className="py-2.5 px-3 rounded-xl bg-emerald-700/80 hover:bg-emerald-600 border border-emerald-300/30 flex items-center justify-center gap-2 text-xs font-bold"><User className="w-4 h-4" /><span>My History Page</span></button>
              {!fbUser && (
                <button type="button" onClick={() => { setMenuOpen(false); setAuthModalOpen(true); }} className="py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#231403] flex items-center justify-center gap-2 text-xs font-black"><LogIn className="w-4 h-4" /><span>{language === 'bn' ? 'লগইন / অ্যাকাউন্ট' : 'Sign In / Sign Up'}</span></button>
              )}
              <button type="button" onClick={() => { setMenuOpen(false); setLobbyOpen(true); }} className="py-2.5 px-3 rounded-xl bg-purple-700/80 hover:bg-purple-600 border border-purple-300/30 flex items-center justify-center gap-2 text-xs font-bold"><LayoutGrid className="w-4 h-4" /><span>Game Lobby</span></button>
              <button type="button" onClick={() => { setMenuOpen(false); setPracticeBonus('COIN_FLIP'); }} className="py-2.5 px-3 rounded-xl bg-amber-600/85 hover:bg-amber-500 border border-amber-300/30 flex items-center justify-center gap-2 text-xs font-bold"><Sparkles className="w-4 h-4" /><span>Play Bonus Practice</span></button>
              <button type="button" onClick={() => { setMenuOpen(false); void handleResetDemo(); }} className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 flex items-center justify-center gap-2 text-xs font-bold"><RotateCcw className="w-4 h-4" /><span>Reset Credits</span></button>
            </div>
            <button type="button" onClick={() => { setMenuOpen(false); onClose(); }} className="w-full py-2.5 px-3 rounded-xl bg-red-700/80 hover:bg-red-600 border border-red-300/30 flex items-center justify-center gap-2 text-xs font-bold"><ArrowLeft className="w-4 h-4" /><span>Exit Game</span></button>
            <p className="text-[11px] text-center text-white/55">Virtual demo credits only. No real-money deposits or withdrawals.</p>
          </div>
        </div>
      )}

      {authModalOpen && (
        <RoyalSpinAuthModal
          language={language}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={(_user, msg) => {
            if (msg) showToast(msg);
            else showToast(language === 'bn' ? 'অ্যাকাউন্ট সিঙ্ক হয়েছে!' : 'Account synced!');
          }}
        />
      )}
    </div>
  );
};
