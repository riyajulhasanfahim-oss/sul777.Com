import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  Menu,
  Play,
  Repeat,
  RotateCcw,
  Undo2,
  User,
  Volume2,
  VolumeX,
  Wallet,
  X,
} from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';
import { playArcadeSound } from '../../utils/gameEffects';
import {
  playPegTick,
  playTopSlotLockChime,
  playWheelLaunchWhoosh,
  playWheelStopFanfare,
  speakHostCallout,
  stopHostSpeech,
} from './crazyTimeAudio';
import {
  BONUS_SPOTS,
  BetActionRecord,
  CHIP_DENOMINATIONS,
  CrazyBets,
  CrazySpot,
  INITIAL_HISTORY,
  INITIAL_LIVE_WINNERS,
  LIVE_CHAT_MESSAGES,
  LiveWinnerEntry,
  MIN_BET,
  NUMBER_SPOTS,
  RoundOutcome,
  SPOT_META,
  TopSlotResult,
  WHEEL_SEGMENTS,
  calculateTotalBet,
  computeTargetRotation,
  doubleAllBets,
  evaluateRoundOutcome,
  formatRoundClock,
  generateLiveWinners,
  pickTopSlot,
  placeGroupBet,
  placeSpotBet,
  repeatPreviousBets,
  rollBonusMultiplier,
  undoLastBet,
} from './crazyTimeEngine';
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

interface CrazyTimeGameViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onOpenDeposit?: () => void;
  onClose: () => void;
}

type RoundPhase = 'betting' | 'spinning' | 'zoom_reveal';
type HostBehavior = 'idle' | 'walk_in' | 'push' | 'watch' | 'celebrate';

const BETTING_DURATION_SEC = 15;
const SPIN_DURATION_MS = 4800;
const ZOOM_TRIGGER_MS = 3350; // Start dramatic overhead zoom-in during final deceleration!
const ZOOM_REVEAL_MS = 3200;

function formatBdt(amount: number): string {
  return `BDT ${Math.round(amount).toLocaleString('en-US')}`;
}

export const CrazyTimeGameView: React.FC<CrazyTimeGameViewProps> = ({
  language,
  balance,
  onUpdateBalance,
  onOpenDeposit,
  onClose,
}) => {
  const skipSplash = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);

  const [screen, setScreen] = useState<'splash' | 'live'>(skipSplash ? 'live' : 'splash');
  const [phase, setPhase] = useState<RoundPhase>('betting');
  const [isZoomingIn, setIsZoomingIn] = useState(false);
  const [hostState, setHostState] = useState<HostBehavior>('idle');
  const [hostCallout, setHostCallout] = useState<string>('');
  const [topSlotSpinning, setTopSlotSpinning] = useState(false);
  const [countdown, setCountdown] = useState<number>(BETTING_DURATION_SEC);
  const [chipValue, setChipValue] = useState<number>(10);
  const [chipRackOpen, setChipRackOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [lowBalanceOpen, setLowBalanceOpen] = useState(false);
  const [muted, setMuted] = useState(false);

  const [bets, setBets] = useState<CrazyBets>({});
  const [undoStack, setUndoStack] = useState<BetActionRecord[][]>([]);
  const [previousBets, setPreviousBets] = useState<CrazyBets>({});

  const [rotation, setRotation] = useState<number>(0);
  const [history, setHistory] = useState<CrazySpot[]>([...INITIAL_HISTORY]);
  const [topSlot, setTopSlot] = useState<TopSlotResult>({ spot: 'COIN_FLIP', multiplier: 5 });
  const [outcome, setOutcome] = useState<RoundOutcome | null>(null);
  const [toastMsg, setToastMsg] = useState<string>('');

  const [winnersCount, setWinnersCount] = useState<number>(1887);
  const [winnersTotal, setWinnersTotal] = useState<number>(690900);
  const [winnersList, setWinnersList] = useState<LiveWinnerEntry[]>([...INITIAL_LIVE_WINNERS]);
  const [chatIndex, setChatIndex] = useState<number>(0);
  const [clockText, setClockText] = useState<string>(() => formatRoundClock(new Date()));

  const roundSeedRef = useRef<number>(1);
  const betsRef = useRef<CrazyBets>(bets);
  const balanceRef = useRef<number>(balance);
  const mutedRef = useRef<boolean>(muted);
  const phaseRef = useRef<RoundPhase>(phase);
  const timersRef = useRef<number[]>([]);
  const pegTickTimeoutRef = useRef<number | null>(null);

  betsRef.current = bets;
  balanceRef.current = balance;
  mutedRef.current = muted;
  phaseRef.current = phase;

  const totalBet = calculateTotalBet(bets);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearRoundTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (pegTickTimeoutRef.current) {
      window.clearTimeout(pegTickTimeoutRef.current);
      pegTickTimeoutRef.current = null;
    }
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    const id = window.setTimeout(() => setToastMsg(''), 2200);
    timersRef.current.push(id);
  }, []);

  // Automatically show exact Evolution LOW BALANCE modal when entering live table with balance < MIN_BET
  useEffect(() => {
    if (screen === 'live' && balance < MIN_BET) {
      setLowBalanceOpen(true);
    }
  }, [screen, balance]);

  // Mirror state for automated checks
  useEffect(() => {
    document.body.dataset.state = screen === 'splash' ? 'title' : 'playing';
    return () => {
      delete document.body.dataset.state;
    };
  }, [screen]);

  // Cleanup all timers & speech on unmount
  useEffect(() => {
    return () => {
      clearRoundTimers();
      stopHostSpeech();
    };
  }, [clearRoundTimers]);

  // Live clock & chat messages
  useEffect(() => {
    if (screen !== 'live') return;
    const clockId = window.setInterval(() => {
      setClockText(formatRoundClock(new Date()));
    }, 1000);
    const chatId = window.setInterval(() => {
      setChatIndex((i) => (i + 1) % LIVE_CHAT_MESSAGES.length);
    }, 5200);
    return () => {
      window.clearInterval(clockId);
      window.clearInterval(chatId);
    };
  }, [screen]);

  /**
   * Realistic decelerating peg flapper ticks synchronized to the 4.8s wheel spin curve.
   */
  const startRealisticPegTicks = useCallback(() => {
    const startMs = performance.now();
    const runNextTick = () => {
      const elapsed = performance.now() - startMs;
      if (elapsed >= SPIN_DURATION_MS - 120 || phaseRef.current === 'betting') {
        pegTickTimeoutRef.current = null;
        return;
      }
      const p = elapsed / SPIN_DURATION_MS;
      // Fast clicks (~70ms) during launch easing smoothly to tense slow clicks (~440ms) right before stopping
      const intervalMs = 68 + Math.pow(p, 2.35) * 380;
      playPegTick(mutedRef.current, 0.9 - p * 0.35);
      pegTickTimeoutRef.current = window.setTimeout(runNextTick, intervalMs);
    };
    pegTickTimeoutRef.current = window.setTimeout(runNextTick, 120);
  }, []);

  const startSpinRound = useCallback(() => {
    if (phaseRef.current !== 'betting') return;

    // Require balance to play manually? Auto-show LOW BALANCE if user tries to spin with 0 balance.
    if (balanceRef.current < MIN_BET && calculateTotalBet(betsRef.current) === 0) {
      setLowBalanceOpen(true);
    }

    const roundBets = { ...betsRef.current };
    const staked = calculateTotalBet(roundBets);

    if (staked > 0) {
      if (staked > balanceRef.current) {
        setLowBalanceOpen(true);
        setBets({});
        setUndoStack([]);
      } else {
        onUpdateBalance(-staked);
        setPreviousBets(roundBets);
      }
    }

    setChipRackOpen(false);
    setIsZoomingIn(false);
    setOutcome(null);
    setPhase('spinning');
    setTopSlotSpinning(true);

    // HOST CHOREOGRAPHY Step 1: Walk up to wheel rim & announce no more bets
    setHostState('walk_in');
    setHostCallout(language === 'bn' ? 'বেট বন্ধ! এখন ঘোরানো হচ্ছে...' : 'No more bets! Here we go!');
    speakHostCallout('No more bets! Spinning the Crazy Time wheel!', mutedRef.current);

    // Roll Top Slot & target wheel segment
    const nextTopSlot = pickTopSlot();
    setTopSlot(nextTopSlot);

    const winningSegIndex = Math.floor(Math.random() * WHEEL_SEGMENTS.length);
    const winningSeg = WHEEL_SEGMENTS[winningSegIndex];
    const bonusMult = SPOT_META[winningSeg.spot].isBonus
      ? rollBonusMultiplier(winningSeg.spot)
      : undefined;

    // HOST CHOREOGRAPHY Step 2: Push wheel with arm follow-through + launch sound
    scheduleTimer(() => {
      setHostState('push');
      playWheelLaunchWhoosh(mutedRef.current);
      setRotation((prev) =>
        computeTargetRotation(prev, winningSegIndex, WHEEL_SEGMENTS.length, 6)
      );
      startRealisticPegTicks();
    }, 320);

    // HOST CHOREOGRAPHY Step 3: Step slightly back and watch the Top Slot lock
    scheduleTimer(() => {
      setHostState('watch');
      setTopSlotSpinning(false);
      playTopSlotLockChime(mutedRef.current);
      setHostCallout(
        `${SPOT_META[nextTopSlot.spot].label} ${nextTopSlot.multiplier}× Top Slot!`
      );
    }, 2150);

    // CAMERA CHOREOGRAPHY: Dramatic top-down overhead zoom-in during final deceleration!
    scheduleTimer(() => {
      setIsZoomingIn(true);
      setHostCallout(language === 'bn' ? 'থামছে... দেখুন কী উঠছে!' : 'Slowing down...');
    }, ZOOM_TRIGGER_MS);

    // WHEEL STOP: Lock final result in zoomed overhead view + celebration fanfare
    scheduleTimer(() => {
      const activeRoundBets = staked <= balanceRef.current ? roundBets : {};
      const result = evaluateRoundOutcome(
        activeRoundBets,
        winningSeg.spot,
        nextTopSlot,
        bonusMult
      );

      setOutcome(result);
      setPhase('zoom_reveal');
      setHostState('celebrate');
      setIsZoomingIn(true);
      setHistory((prev) => [winningSeg.spot, ...prev.slice(0, 7)]);

      const label = SPOT_META[winningSeg.spot].label;
      setHostCallout(
        result.totalReturn > 0
          ? language === 'bn'
            ? `${label} উঠেছে! অভিনন্দন +${formatBdt(result.totalReturn)}!`
            : `It's ${label}! Congratulations!`
          : language === 'bn'
            ? `ফলাফল: ${label} (${result.appliedMultiplier}×)`
            : `Landed on ${label}!`
      );
      speakHostCallout(
        result.totalReturn > 0 ? `It landed on ${label}! Winner!` : `It landed on ${label}.`,
        mutedRef.current
      );
      playWheelStopFanfare(mutedRef.current, SPOT_META[winningSeg.spot].isBonus);

      roundSeedRef.current += 1;
      const crowd = generateLiveWinners(roundSeedRef.current, result.appliedMultiplier);
      setWinnersCount(crowd.count);
      setWinnersTotal(crowd.totalWon);
      setWinnersList(crowd.entries);

      if (result.totalReturn > 0) {
        onUpdateBalance(result.totalReturn);
      }

      // Return smoothly back to full studio view for the next betting round
      scheduleTimer(() => {
        setBets({});
        setUndoStack([]);
        setOutcome(null);
        setIsZoomingIn(false);
        setHostState('idle');
        setHostCallout('');
        setCountdown(BETTING_DURATION_SEC);
        setPhase('betting');
      }, ZOOM_REVEAL_MS);
    }, SPIN_DURATION_MS);
  }, [language, onUpdateBalance, scheduleTimer, startRealisticPegTicks]);

  // Live 1-second betting countdown loop (only pauses when LOW BALANCE modal is covering screen)
  useEffect(() => {
    if (screen !== 'live' || phase !== 'betting' || lowBalanceOpen) return;
    const id = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          window.setTimeout(() => startSpinRound(), 80);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [screen, phase, lowBalanceOpen, startSpinRound]);

  const handlePlaceSingle = (spot: CrazySpot) => {
    if (balance < MIN_BET) {
      setLowBalanceOpen(true);
      return;
    }
    if (phase !== 'betting') {
      showToast(language === 'bn' ? 'বেটিং বন্ধ আছে' : 'Betting closed');
      return;
    }
    const res = placeSpotBet(bets, undoStack, spot, chipValue, balance);
    if (!res.placed) {
      setLowBalanceOpen(true);
      return;
    }
    playArcadeSound('chip', muted);
    setBets(res.bets);
    setUndoStack(res.undoStack);
    setChipRackOpen(false);
  };

  const handlePlaceGroup = (spots: readonly CrazySpot[]) => {
    if (balance < MIN_BET) {
      setLowBalanceOpen(true);
      return;
    }
    if (phase !== 'betting') {
      showToast(language === 'bn' ? 'বেটিং বন্ধ আছে' : 'Betting closed');
      return;
    }
    const res = placeGroupBet(bets, undoStack, spots, chipValue, balance);
    if (!res.placed) {
      setLowBalanceOpen(true);
      return;
    }
    playArcadeSound('chip', muted);
    setBets(res.bets);
    setUndoStack(res.undoStack);
    setChipRackOpen(false);
  };

  const handleUndo = () => {
    if (phase !== 'betting') return;
    const res = undoLastBet(bets, undoStack);
    if (!res.undone) return;
    playArcadeSound('chip', muted);
    setBets(res.bets);
    setUndoStack(res.undoStack);
  };

  const handleDouble = () => {
    if (phase !== 'betting') return;
    const res = doubleAllBets(bets, undoStack, balance);
    if (!res.doubled) {
      if (totalBet > 0) setLowBalanceOpen(true);
      else showToast(language === 'bn' ? 'আগে চিপ বসান!' : 'Place a bet first!');
      return;
    }
    playArcadeSound('chip', muted);
    setBets(res.bets);
    setUndoStack(res.undoStack);
  };

  const handleRepeat = () => {
    if (phase !== 'betting') return;
    if (balance < MIN_BET) {
      setLowBalanceOpen(true);
      return;
    }
    const res = repeatPreviousBets(previousBets, balance);
    if (!res.repeated) {
      showToast(language === 'bn' ? 'আগের বেট নেই' : 'No previous bet');
      return;
    }
    playArcadeSound('chip', muted);
    setBets(res.bets);
    setUndoStack(res.undoStack);
  };

  const handleEnterLive = useCallback(() => {
    setScreen('live');
  }, []);

  const renderChipBadge = (spot: CrazySpot) => {
    const amt = bets[spot] || 0;
    if (amt <= 0) return null;
    const label =
      amt >= 1000 ? `${(amt / 1000).toFixed(amt % 1000 === 0 ? 0 : 1)}k` : String(amt);
    return (
      <span className="pointer-events-none absolute top-1.5 right-1.5 z-10 min-w-[28px] h-7 px-1 rounded-full bg-gradient-to-b from-[#FFF3A8] via-[#EAB308] to-[#9A6304] border-2 border-white text-[#231403] font-display font-extrabold text-[10px] flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.6)] tabular-nums">
        {label}
      </span>
    );
  };

  if (screen === 'splash') {
    return <CrazyTimeSplash onComplete={handleEnterLive} onExit={onClose} />;
  }

  // Countdown SVG ring (bright GREEN when > 5s, amber/yellow at <= 5s matching Screenshot_20261221-104704)
  const ringRadius = 21;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringProgress =
    phase === 'betting' ? Math.max(0, countdown / BETTING_DURATION_SEC) : 0;
  const ringDashOffset = ringCircumference * (1 - ringProgress);
  const ringColor = countdown > 5 ? '#22C55E' : '#FACC15';

  const isSpinningView = phase === 'spinning' || phase === 'zoom_reveal';
  const activeChat = LIVE_CHAT_MESSAGES[chatIndex];

  // Host body animation class based on real human choreography phase
  const hostMotionClass =
    hostState === 'walk_in'
      ? 'animate-ct-host-walkin'
      : hostState === 'push'
        ? 'animate-ct-host-push'
        : hostState === 'watch'
          ? 'animate-ct-host-watch'
          : hostState === 'celebrate'
            ? 'animate-ct-host-celebrate'
            : 'animate-ct-host-idle';

  return (
    <div
      data-testid="crazy-time-live"
      data-phase={phase}
      className="relative w-full max-w-[460px] mx-auto h-[100dvh] flex flex-col overflow-hidden bg-[#9B7E21] text-white select-none shadow-2xl"
    >
      {/* ZONE 1: Top Live Studio Stage (expands gracefully during spinning & zooms from above on stop!) */}
      <div
        className={`relative w-full shrink-0 overflow-hidden transition-all duration-700 ease-out ${
          isSpinningView
            ? 'h-[47%] min-h-[300px] max-h-[395px]'
            : 'h-[35%] min-h-[225px] max-h-[296px]'
        }`}
        style={{
          background:
            'radial-gradient(ellipse 68% 92% at 52% 52%, #7D2345 0%, #3E0F28 54%, #1C0612 100%)',
        }}
      >
        {/* Left emerald carnival arch glow (seamlessly blends behind the host) */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-[52%]"
          style={{
            background:
              'radial-gradient(ellipse 100% 98% at 18% 48%, #15803D 0%, #0E5A2B 52%, rgba(20,58,34,0.35) 78%, transparent 100%)',
          }}
          aria-hidden="true"
        />

        {/* Right real studio Pachinko neon wall + marquee bulbs */}
        <img
          src="/assets/crazy-time-right-wall.png"
          alt=""
          className="pointer-events-none absolute right-0 top-0 h-full w-[26%] object-cover object-right opacity-85"
          style={{
            WebkitMaskImage:
              'linear-gradient(270deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.8) 58%, transparent 100%)',
            maskImage:
              'linear-gradient(270deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.8) 58%, transparent 100%)',
          }}
          draggable={false}
        />

        {/* Studio Camera Rig (tilts back for Top Slot, then zooms sharply overhead onto the 12 o'clock flapper!) */}
        <div
          className="relative w-full h-full transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] origin-[56%_37%]"
          style={{
            transform: isZoomingIn
              ? 'scale(2.25) translateY(0%)'
              : 'scale(1) translateY(0%)',
          }}
        >
          {/* Photorealistic Male Studio Host with lifelike choreography (seamlessly blended into left emerald arch!) */}
          <div
            data-testid="crazy-time-host"
            data-host-state={hostState}
            className={`pointer-events-none absolute left-0 bottom-0 z-10 w-[29%] h-[94%] flex items-end justify-start origin-bottom ${hostMotionClass}`}
            style={{
              WebkitMaskImage:
                'linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 56%, rgba(0,0,0,0.4) 80%, transparent 100%)',
              maskImage:
                'linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 56%, rgba(0,0,0,0.4) 80%, transparent 100%)',
            }}
          >
            <img
              src="/assets/crazy-time-host.png"
              alt="Crazy Time Host"
              className="h-full w-auto max-w-none object-contain object-left-bottom drop-shadow-[4px_6px_14px_rgba(0,0,0,0.65)]"
              style={{
                WebkitMaskImage:
                  'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.92) 6%, rgba(0,0,0,1) 100%)',
                maskImage:
                  'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.92) 6%, rgba(0,0,0,1) 100%)',
              }}
              draggable={false}
            />
          </div>

          {/* Golden dual-reel Top Slot marquee (centered right over the wheel, clear of the host's face; hides smoothly during overhead zoom!) */}
          {phase === 'spinning' && (
            <div className="absolute left-[29%] right-[3%] top-6 z-20 flex justify-center pointer-events-none transition-opacity duration-300">
              <CrazyTimeTopSlot
                spinning={topSlotSpinning}
                topSlot={topSlot}
                matched={false}
              />
            </div>
          )}

          {/* Single Giant Live Spinning 54-slice Crazy Time Wheel (NO duplicate Tailwind translate utilities!) */}
          <div
            className={`absolute left-[56%] z-10 transition-all duration-700 ease-out ${
              isSpinningView
                ? 'top-[69%] w-[246px] h-[246px] sm:w-[264px] sm:h-[264px]'
                : 'top-[54%] w-[212px] h-[212px] sm:w-[228px] sm:h-[228px]'
            }`}
            style={{
              transform:
                isSpinningView && !isZoomingIn
                  ? 'translate(-50%, -50%) perspective(720px) rotateX(18deg)'
                  : 'translate(-50%, -50%) perspective(720px) rotateX(0deg)',
            }}
          >
            <CrazyTimeStudioWheel
              rotation={rotation}
              spinning={phase === 'spinning'}
              onClick={() => {
                if (phase === 'betting') startSpinRound();
              }}
            />
          </div>
        </div>

        {/* Overhead Zoom-In Spotlight Vignette + Magnified Result Pill */}
        {isZoomingIn && (
          <div
            className="pointer-events-none absolute inset-0 z-20"
            style={{
              background:
                'radial-gradient(circle at 52% 28%, transparent 24%, rgba(16,4,8,0.52) 78%)',
            }}
            aria-hidden="true"
          />
        )}

        {/* Top-center dark navy pull drawer tab (opens quick menu) */}
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open Crazy Time menu"
          className="absolute top-0 left-1/2 -translate-x-1/2 z-30 w-14 h-6 rounded-b-md bg-[#121632]/90 hover:bg-[#1E244E] border-x border-b border-white/15 flex items-center justify-center text-[#D8DFF6]"
        >
          <ChevronDown className="w-4 h-4 fill-current" />
        </button>

        {/* Bottom stage fade into golden betting area */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-11 z-10"
          style={{
            background:
              'linear-gradient(0deg, #8F721B 0%, rgba(143,114,27,0.68) 55%, transparent 100%)',
          }}
          aria-hidden="true"
        />

        {/* Host live caption chip during spin (placed safely below the host's face/torso!) */}
        {hostCallout && phase === 'spinning' && (
          <div className="pointer-events-none absolute left-2 bottom-2.5 z-30 max-w-[164px] px-2.5 py-1 rounded-lg bg-black/72 border border-[#FDE047]/60 text-[10px] font-bold text-[#FEF08A] leading-tight shadow-lg">
            {hostCallout}
          </div>
        )}

        {/* Compact translucent Live Winners overlay (leaves male host face & torso clearly visible!) */}
        {phase === 'betting' && (
          <div className="pointer-events-none absolute left-2 bottom-2 z-20 w-[44%] flex flex-col overflow-hidden text-[10px] leading-[1.28] drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] rounded-md bg-black/32 px-1.5 py-1">
            <div className="flex items-center gap-1 font-display font-bold text-[10px] whitespace-nowrap mb-0.5">
              <span className="tabular-nums text-white">{winnersCount}</span>
              <User className="w-2.5 h-2.5 fill-white text-white" />
              <span className="text-white/95 tracking-wide">WON</span>
              <span className="text-[#FFE45C] tabular-nums ml-0.5">
                {formatBdt(winnersTotal)}
              </span>
            </div>
            <div className="space-y-[1px] overflow-hidden max-h-[54px]">
              {winnersList.slice(0, 4).map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center gap-1 text-[9.5px] font-medium whitespace-nowrap truncate"
                >
                  <span className="font-display font-bold text-white tabular-nums">
                    {formatBdt(entry.amount)}
                  </span>
                  <span className="text-white/85 truncate">{entry.user}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top-right GREEN/YELLOW countdown ring (shown during betting phase) */}
        {phase === 'betting' && (
          <button
            type="button"
            onClick={() => startSpinRound()}
            aria-label={`Spin now (${countdown}s remaining)`}
            className="absolute right-2.5 top-3.5 z-30 w-13 h-13 flex items-center justify-center focus:outline-none"
          >
            <svg
              viewBox="0 0 52 52"
              className="w-full h-full -rotate-90 drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]"
            >
              <circle
                cx="26"
                cy="26"
                r={ringRadius}
                fill="rgba(0,0,0,0.34)"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="4.6"
              />
              <circle
                cx="26"
                cy="26"
                r={ringRadius}
                fill="none"
                stroke={ringColor}
                strokeWidth="4.6"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringDashOffset}
                className="transition-all duration-300 ease-linear"
              />
            </svg>
            <span
              data-testid="crazy-time-countdown"
              className="absolute font-display font-extrabold text-[22px] text-white tabular-nums drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] leading-none"
            >
              {countdown}
            </span>
          </button>
        )}

        {/* "NEXT GAME SOON" centered crisp overlay during spin (matches Screenshot_20261221-104721) */}
        {phase === 'spinning' && !isZoomingIn && (
          <div className="pointer-events-none absolute inset-x-0 bottom-5 z-30 flex justify-center">
            <span className="font-display font-extrabold text-[20px] tracking-[0.04em] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] uppercase">
              NEXT GAME SOON
            </span>
          </div>
        )}

        {/* Overhead zoomed-in landing reveal pill right under the top diamond flapper */}
        {phase === 'zoom_reveal' && outcome && (
          <div className="pointer-events-none absolute inset-x-0 bottom-5 z-30 flex flex-col items-center gap-1.5">
            <CrazyTimeOverheadResultBadge
              spot={outcome.landedSpot}
              multiplier={outcome.appliedMultiplier}
              topSlotMatched={outcome.topSlotMatched}
              topSlotMult={topSlot.multiplier}
              totalReturn={outcome.totalReturn}
            />
          </div>
        )}
      </div>

      {/* ZONE 2: History Ribbon + 2x2 Number Cards + 2x2 Bonus Game Tickets */}
      <div className="relative flex-1 min-h-0 flex flex-col bg-gradient-to-b from-[#9E8121] via-[#AA8D27] to-[#987B1E]">
        {/* History Results Ribbon (hidden cleanly while spinning for overhead camera space) */}
        {!isSpinningView && (
          <div
            aria-label="Recent results"
            className="shrink-0 h-11 px-2.5 flex items-center justify-between gap-1 bg-gradient-to-b from-[#8A6E18]/90 to-[#A38523]/75 border-b border-black/10"
          >
            {history.slice(0, 8).map((spot, idx) => (
              <HistoryBadgeIcon key={`${spot}-${idx}`} spot={spot} active={idx === 0} />
            ))}
          </div>
        )}

        {/* Betting Grid Container (compacts & dims gracefully during spin like Screenshot_20261221-104721) */}
        <div
          className={`flex-1 min-h-0 px-2.5 py-2 flex flex-col gap-2 transition-all duration-500 origin-top ${
            isSpinningView
              ? 'scale-[0.88] opacity-60 pointer-events-none'
              : 'scale-100 opacity-100'
          }`}
        >
          {/* 2x2 Number Bet Cards with centered Multi-Bet Orb */}
          <div className="relative flex-1 min-h-0 grid grid-cols-2 grid-rows-2 gap-1.5">
            {NUMBER_SPOTS.map((spot) => {
              const isWinner = phase === 'zoom_reveal' && outcome?.landedSpot === spot;
              const isTopBoosted = isSpinningView && topSlot.spot === spot;
              return (
                <button
                  key={spot}
                  type="button"
                  onClick={() => handlePlaceSingle(spot)}
                  aria-label={`Bet on ${spot}, pays ${spot}x`}
                  className={`relative w-full h-full min-h-[60px] active:scale-[0.98] transition-transform focus:outline-none ${
                    isWinner
                      ? 'animate-ct-winner-pulse z-10'
                      : isTopBoosted
                        ? 'ring-2 ring-[#FEF08A] rounded-[3px]'
                        : ''
                  }`}
                >
                  <NumberBetCardArt
                    spot={spot as '1' | '2' | '5' | '10'}
                    paysLabel={`PAYS ${spot}X`}
                  />
                  {renderChipBadge(spot)}
                </button>
              );
            })}

            {!isSpinningView && (
              <MultiBetOrb
                variant="numbers"
                onClick={() => handlePlaceGroup(NUMBER_SPOTS)}
                disabled={phase !== 'betting'}
                label="Bet on all numbers (1, 2, 5, 10)"
              />
            )}
          </div>

          {/* 2x2 Bonus Game Tickets with centered Multi-Bet Orb */}
          <div className="relative flex-1 min-h-0 grid grid-cols-2 grid-rows-2 gap-1.5">
            {BONUS_SPOTS.map((spot) => {
              const isWinner = phase === 'zoom_reveal' && outcome?.landedSpot === spot;
              const isTopBoosted = isSpinningView && topSlot.spot === spot;
              return (
                <button
                  key={spot}
                  type="button"
                  onClick={() => handlePlaceSingle(spot)}
                  aria-label={`Bet on ${SPOT_META[spot].label} bonus game`}
                  className={`relative w-full h-full min-h-[60px] active:scale-[0.98] transition-transform focus:outline-none ${
                    isWinner
                      ? 'animate-ct-winner-pulse z-10'
                      : isTopBoosted
                        ? 'ring-2 ring-[#FEF08A] rounded-[3px]'
                        : ''
                  }`}
                >
                  <BonusTicketCardArt
                    spot={spot as 'COIN_FLIP' | 'PACHINKO' | 'CASH_HUNT' | 'CRAZY_TIME'}
                  />
                  {renderChipBadge(spot)}
                </button>
              );
            })}

            {!isSpinningView && (
              <MultiBetOrb
                variant="bonus"
                onClick={() => handlePlaceGroup(BONUS_SPOTS)}
                disabled={phase !== 'betting'}
                label="Bet on all 4 bonus games"
              />
            )}
          </div>
        </div>

        {/* Transient status toast */}
        {toastMsg && (
          <div className="pointer-events-none absolute top-12 left-1/2 -translate-x-1/2 z-40 px-3 py-1 rounded-full bg-black/80 border border-[#FDE047]/65 text-[11px] font-bold text-[#FEF08A] shadow-lg whitespace-nowrap">
            {toastMsg}
          </div>
        )}
      </div>

      {/* ZONE 3: Bottom Golden Action Bar + Live Chat Line + Footer */}
      <div className="relative shrink-0 bg-gradient-to-b from-[#967819] via-[#8B6F15] to-[#745B0E] px-2.5 pt-1.5 pb-2">
        {/* Pop-up Chip Rack Selector */}
        {chipRackOpen && !isSpinningView && (
          <div className="absolute left-1/2 -translate-x-1/2 bottom-[92px] z-40 flex items-center gap-1.5 px-2.5 py-2 rounded-full bg-[#3D2E08]/95 border border-[#FDE047]/70 shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
            {CHIP_DENOMINATIONS.map((val) => {
              const selected = chipValue === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    playArcadeSound('chip', muted);
                    setChipValue(val);
                    setChipRackOpen(false);
                  }}
                  className={`w-10 h-10 rounded-full font-display font-extrabold text-[11px] border-2 border-dashed transition-transform tabular-nums ${
                    selected
                      ? 'bg-gradient-to-b from-[#FFF3A8] to-[#D99B26] text-[#281A04] border-white scale-110 shadow-[0_0_10px_rgba(253,224,71,0.85)]'
                      : 'bg-[#7A6126] text-[#FFF7DA] border-[#EAD085]/70 hover:scale-105'
                  }`}
                >
                  {val >= 1000 ? `${val / 1000}k` : val}
                </button>
              );
            })}
          </div>
        )}

        {/* Action Strip (full 5 controls during betting, Repeat + Menu only while spinning like Screenshot_20261221-104721) */}
        <div className="flex items-center justify-between gap-1.5">
          <button
            type="button"
            onClick={handleRepeat}
            disabled={phase !== 'betting'}
            aria-label="Repeat previous bet"
            className="w-11 h-11 rounded-full bg-gradient-to-b from-[#8A7021] to-[#6E5713] border border-[#C6A74E]/75 flex items-center justify-center text-[#EAD38D] hover:brightness-110 active:scale-95 transition disabled:opacity-50"
          >
            <Repeat className="w-5 h-5" />
          </button>

          {!isSpinningView ? (
            <>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-display font-bold tracking-wide text-[#EBD699]">
                  UNDO
                </span>
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={phase !== 'betting' || undoStack.length === 0}
                  aria-label="Undo last bet"
                  className="w-11 h-11 rounded-full bg-gradient-to-b from-[#8A7021] to-[#6E5713] border border-[#C6A74E]/75 flex items-center justify-center text-[#EAD38D] hover:brightness-110 active:scale-95 transition disabled:opacity-50"
                >
                  <Undo2 className="w-5 h-5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  playArcadeSound('chip', muted);
                  setChipRackOpen((v) => !v);
                }}
                aria-label={`Select chip value, currently ${chipValue}`}
                className="relative -mt-2 w-[62px] h-[62px] rounded-full bg-gradient-to-b from-[#E5D39F] via-[#C3AC6E] to-[#8F7739] p-[5px] border-2 border-[#FFF3C4]/80 shadow-[0_6px_16px_rgba(0,0,0,0.48)] active:scale-95 transition-transform"
              >
                <div className="w-full h-full rounded-full border-[5px] border-dashed border-[#A88E4A]/90 bg-gradient-to-b from-[#D9C488] to-[#B09856] flex items-center justify-center">
                  <span className="font-display font-extrabold text-[19px] text-[#5F4B1B] tabular-nums leading-none">
                    {chipValue >= 1000 ? `${chipValue / 1000}k` : chipValue}
                  </span>
                </div>
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleDouble}
                  disabled={phase !== 'betting' || totalBet === 0}
                  aria-label="Double all bets"
                  className="w-11 h-11 rounded-full bg-gradient-to-b from-[#8A7021] to-[#6E5713] border border-[#C6A74E]/75 flex items-center justify-center font-display font-extrabold text-sm text-[#EAD38D] hover:brightness-110 active:scale-95 transition disabled:opacity-50"
                >
                  ×2
                </button>
                <span className="text-[10px] font-display font-bold tracking-wide text-[#EBD699]">
                  DOUBLE
                </span>
              </div>
            </>
          ) : (
            <div className="flex-1 text-center text-[11px] font-display font-semibold text-[#FEF08A]/85 truncate">
              {hostCallout || 'Spinning...'}
            </div>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Game menu"
            className="w-11 h-11 rounded-full bg-gradient-to-b from-[#8A7021] to-[#6E5713] border border-[#C6A74E]/75 flex items-center justify-center text-white hover:brightness-110 active:scale-95 transition"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        {/* Live Chat Ticker Line */}
        <div className="mt-1.5 text-[11.5px] leading-tight truncate">
          <span className="font-display font-semibold text-[#EAD99F]">
            {activeChat.user}:
          </span>{' '}
          <span className="font-medium text-white">{activeChat.text}</span>
        </div>

        {/* Two-Row Footer */}
        <div className="mt-1 space-y-[1px] text-[11px] leading-snug">
          <div className="flex items-center justify-between gap-2">
            <span>
              <span className="text-white/95">Total Bet </span>
              <strong
                data-testid="crazy-time-total-bet"
                className="font-display font-bold text-[#FFE875] tabular-nums"
              >
                {formatBdt(totalBet)}
              </strong>
            </span>
            <span className="text-[#EAD89D] font-display tabular-nums">
              # {clockText}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span>
              <span className="text-white/95">Balance </span>
              <strong
                data-testid="crazy-time-balance"
                className="font-display font-bold text-[#FFE875] tabular-nums"
              >
                {formatBdt(balance)}
              </strong>
            </span>
            <span className="truncate">
              <strong className="font-display font-bold text-white">Crazy Time </strong>
              <span className="font-display font-semibold text-[#FFE875] tabular-nums">
                BDT 10 – 500,000
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Exact Evolution LOW BALANCE modal */}
      {lowBalanceOpen && (
        <CrazyTimeLowBalanceModal
          timestamp={clockText}
          onClose={() => setLowBalanceOpen(false)}
        />
      )}

      {/* Compact In-Game Quick Menu Sheet */}
      {menuOpen && (
        <div className="absolute inset-0 z-50 bg-black/60 flex items-end justify-center">
          <div className="w-full rounded-t-2xl bg-gradient-to-b from-[#3E0810] to-[#240308] border-t-2 border-[#EAB308] p-4 space-y-3 text-white shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-extrabold text-base text-[#FEF08A]">
                Crazy Time • SUL777
              </h2>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = !muted;
                  setMuted(next);
                  if (next) stopHostSpeech();
                }}
                className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 flex items-center justify-center gap-2 text-xs font-bold"
              >
                {muted ? (
                  <VolumeX className="w-4 h-4 text-amber-300" />
                ) : (
                  <Volume2 className="w-4 h-4 text-amber-300" />
                )}
                <span>
                  {muted
                    ? language === 'bn'
                      ? 'সাউন্ড চালু'
                      : 'Unmute'
                    : language === 'bn'
                      ? 'সাউন্ড বন্ধ'
                      : 'Mute'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  if (phase === 'betting') startSpinRound();
                }}
                disabled={phase !== 'betting'}
                className="py-2.5 px-3 rounded-xl bg-emerald-600/85 hover:bg-emerald-500 border border-emerald-300/40 flex items-center justify-center gap-2 text-xs font-bold disabled:opacity-50"
              >
                <Play className="w-4 h-4" />
                <span>{language === 'bn' ? 'এখনই ঘোরান' : 'Spin Now'}</span>
              </button>

              {onOpenDeposit && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenDeposit();
                  }}
                  className="py-2.5 px-3 rounded-xl bg-[#ED6E0A] hover:bg-[#d96207] flex items-center justify-center gap-2 text-xs font-bold"
                >
                  <Wallet className="w-4 h-4" />
                  <span>{language === 'bn' ? 'ডিপোজিট' : 'Deposit'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setBets({});
                  setUndoStack([]);
                }}
                disabled={phase !== 'betting' || totalBet === 0}
                className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 flex items-center justify-center gap-2 text-xs font-bold disabled:opacity-50"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{language === 'bn' ? 'বেট মুছুন' : 'Clear Bets'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] border border-red-300/35 flex items-center justify-center gap-2 text-xs font-display font-extrabold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{language === 'bn' ? 'লবিতে ফিরুন' : 'Back to Lobby'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
