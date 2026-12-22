import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Apple,
  Bell,
  Bird,
  Cake,
  CheckCircle2,
  Crosshair,
  Gift,
  RotateCcw,
  Sparkles,
  Sprout,
  Star,
  Target,
  X,
  XCircle,
} from 'lucide-react';
import coinFlipThumb from '../../assets/images/thumb_coin_flip_arena_1797877252812.jpg';
import targetHuntThumb from '../../assets/images/thumb_target_hunt_1797877255310.jpg';
import pegDropThumb from '../../assets/images/thumb_peg_drop_1797877255227.jpg';
import royalWheelThumb from '../../assets/images/thumb_royal_wheel_1797877253453.jpg';
import {
  CASH_HUNT_ICONS,
  CRAZY_BONUS_WHEEL_SEGMENTS,
  FLAPPER_OFFSET_SEGMENTS,
  PACHINKO_LANES,
  PACHINKO_POCKETS,
  type BonusResolutionPayload,
  type BonusSpot,
  type CoinSide,
  type FlapperColor,
  type PendingBonusPayload,
} from './royalSpinConfig';
import { playBoostLockChime, playPegTick, playWheelLaunchWhoosh, playWheelStopFanfare } from './crazyTimeAudio';
import { playPracticeBonus, playServerBonus, type ServerGameState } from './royalSpinApi';

interface BonusRoundsPlayModalProps {
  pendingBonus: PendingBonusPayload | null;
  initialPracticeBonus?: BonusSpot;
  muted: boolean;
  onServerBonusResolved?: (resolution: BonusResolutionPayload, state: ServerGameState) => void;
  onClose: () => void;
}

const BONUS_TABS: Array<{ key: BonusSpot; label: string; accent: string; bg: string }> = [
  { key: 'COIN_FLIP', label: 'Coin Flip', accent: 'from-red-600 to-blue-600', bg: coinFlipThumb },
  { key: 'CASH_HUNT', label: 'Cash Hunt', accent: 'from-emerald-600 to-lime-600', bg: targetHuntThumb },
  { key: 'PACHINKO', label: 'Pachinko', accent: 'from-fuchsia-600 to-purple-700', bg: pegDropThumb },
  { key: 'CRAZY_TIME', label: 'Crazy Time', accent: 'from-amber-500 to-red-600', bg: royalWheelThumb },
];

const DEFAULT_PRACTICE_ICONS = Array.from({ length: 20 }, (_, i) => CASH_HUNT_ICONS[i % CASH_HUNT_ICONS.length]);

function CashHuntGlyph({ icon, className }: { icon: string; className?: string }) {
  switch (icon) {
    case 'star': return <Star className={className} />;
    case 'apple': return <Apple className={className} />;
    case 'duck': return <Bird className={className} />;
    case 'gift': return <Gift className={className} />;
    case 'bell': return <Bell className={className} />;
    case 'cupcake': return <Cake className={className} />;
    case 'cactus': return <Sprout className={className} />;
    default: return <Target className={className} />;
  }
}

function buildBonusWheelPaths(total: number, radius = 148, cx = 160, cy = 160): string[] {
  const slice = (2 * Math.PI) / total;
  const out: string[] = [];
  for (let i = 0; i < total; i++) {
    const start = i * slice - Math.PI / 2;
    const end = (i + 1) * slice - Math.PI / 2;
    const x1 = cx + radius * Math.cos(start);
    const y1 = cy + radius * Math.sin(start);
    const x2 = cx + radius * Math.cos(end);
    const y2 = cy + radius * Math.sin(end);
    out.push(`M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`);
  }
  return out;
}

export const BonusRoundsPlayModal: React.FC<BonusRoundsPlayModalProps> = ({
  pendingBonus,
  initialPracticeBonus = 'COIN_FLIP',
  muted,
  onServerBonusResolved,
  onClose,
}) => {
  const isPractice = !pendingBonus;
  const [practiceTab, setPracticeTab] = useState<BonusSpot>(initialPracticeBonus);
  const activeBonus: BonusSpot = pendingBonus ? pendingBonus.bonusType : practiceTab;

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [resolution, setResolution] = useState<BonusResolutionPayload | null>(null);

  const [selectedSide, setSelectedSide] = useState<CoinSide>('heads');
  const [coinFlipping, setCoinFlipping] = useState(false);
  const [practicePreviewMults, setPracticePreviewMults] = useState<{ heads: number; tails: number }>({
    heads: 12,
    tails: 25,
  });

  const [selectedTarget, setSelectedTarget] = useState<number | null>(null);
  const [selectedLane, setSelectedLane] = useState<number>(2);
  const [puckPos, setPuckPos] = useState<{ x: number; y: number } | null>(null);
  const [activeDropBanner, setActiveDropBanner] = useState<string>('');
  const [litPocketIdx, setLitPocketIdx] = useState<number | null>(null);

  const [selectedFlapper, setSelectedFlapper] = useState<FlapperColor>('green');
  const [bonusWheelAngle, setBonusWheelAngle] = useState<number>(0);
  const [wheelStepText, setWheelStepText] = useState<string>('');
  const rafRef = useRef<number | null>(null);
  const wheelAngleRef = useRef<number>(0);
  const timeoutIdsRef = useRef<number[]>([]);

  const wheelPaths = useMemo(() => buildBonusWheelPaths(CRAZY_BONUS_WHEEL_SEGMENTS.length), []);
  const cashHuntIcons = useMemo(() => pendingBonus?.cashHuntIcons ?? DEFAULT_PRACTICE_ICONS, [pendingBonus]);
  const pachinkoPockets = useMemo(() => pendingBonus?.pachinkoPockets ?? PACHINKO_POCKETS, [pendingBonus]);

  const clearAnimations = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    timeoutIdsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutIdsRef.current = [];
  };

  useEffect(() => () => clearAnimations(), []);

  const resetForPracticeReplay = () => {
    clearAnimations();
    setResolution(null);
    setErrorMsg('');
    setBusy(false);
    setCoinFlipping(false);
    setSelectedTarget(null);
    setPuckPos(null);
    setActiveDropBanner('');
    setLitPocketIdx(null);
    setWheelStepText('');
    setPracticePreviewMults({
      heads: [5, 7, 10, 15, 20, 25, 40][Math.floor(Math.random() * 7)],
      tails: [4, 8, 12, 20, 25, 50][Math.floor(Math.random() * 6)],
    });
  };

  const executeBonusCall = async (choice: string | number) => {
    if (pendingBonus) {
      const data = await playServerBonus(pendingBonus.bonusId, choice);
      return { res: data.resolution, nextState: data.state };
    }
    const res = await playPracticeBonus(activeBonus, choice);
    return { res, nextState: undefined };
  };

  const handlePlayCoinFlip = async (side: CoinSide) => {
    if (busy || resolution) return;
    setSelectedSide(side);
    setBusy(true);
    setErrorMsg('');
    setCoinFlipping(true);
    playWheelLaunchWhoosh(muted);
    try {
      const { res, nextState } = await executeBonusCall(side);
      const id = window.setTimeout(() => {
        setCoinFlipping(false);
        setResolution(res);
        setBusy(false);
        playWheelStopFanfare(muted, res.won);
        if (nextState && onServerBonusResolved) onServerBonusResolved(res, nextState);
      }, 1350);
      timeoutIdsRef.current.push(id);
    } catch (err) {
      setCoinFlipping(false);
      setBusy(false);
      setErrorMsg(err instanceof Error ? err.message : 'Unable to play Coin Flip.');
    }
  };

  const handlePickCashHunt = async (idx: number) => {
    if (busy || resolution) return;
    setSelectedTarget(idx);
    setBusy(true);
    setErrorMsg('');
    playPegTick(muted, 0.9);
    try {
      const { res, nextState } = await executeBonusCall(idx);
      const id = window.setTimeout(() => {
        setResolution(res);
        setBusy(false);
        playWheelStopFanfare(muted, true);
        if (nextState && onServerBonusResolved) onServerBonusResolved(res, nextState);
      }, 650);
      timeoutIdsRef.current.push(id);
    } catch (err) {
      setBusy(false);
      setSelectedTarget(null);
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reveal target.');
    }
  };

  const animatePachinkoDrops = (
    drops: NonNullable<BonusResolutionPayload['pachinko']>['drops'],
    onDone: () => void
  ) => {
    let dropIdx = 0;
    const playSingleDrop = () => {
      const drop = drops[dropIdx];
      if (!drop) return onDone();
      setActiveDropBanner(
        drop.pocketValue === 'DOUBLE'
          ? `Drop ${dropIdx + 1} · Heading to DOUBLE!`
          : dropIdx > 0
            ? `BONUS RE-DROP #${dropIdx + 1}!`
            : `Dropping from Lane ${drop.lane + 1}`
      );
      setLitPocketIdx(null);
      const waypoints = drop.waypoints;
      const totalSegs = waypoints.length - 1;
      const totalMs = totalSegs * 200;
      const startTime = performance.now();
      let lastRowSound = -1;

      const tick = (now: number) => {
        const progress = Math.max(0, Math.min(1, (now - startTime) / totalMs));
        const scaled = progress * totalSegs;
        const i = Math.max(0, Math.min(totalSegs - 1, Math.floor(scaled)));
        const localT = Math.max(0, Math.min(1, scaled - i));
        const a = waypoints[i];
        const b = waypoints[i + 1];
        if (a && b) {
          setPuckPos({
            x: a.x + (b.x - a.x) * localT,
            y: a.y + (b.y - a.y) * localT + Math.sin(localT * Math.PI) * -1.4,
          });
        }
        if (i !== lastRowSound) {
          lastRowSound = i;
          playPegTick(muted, 0.72);
        }
        if (progress < 1) {
          rafRef.current = window.requestAnimationFrame(tick);
        } else {
          setLitPocketIdx(drop.pocketIndex);
          if (drop.pocketValue === 'DOUBLE' && dropIdx < drops.length - 1) {
            setActiveDropBanner('DOUBLE! All pockets ×2 — Re-dropping!');
            playBoostLockChime(muted);
            const id = window.setTimeout(() => {
              dropIdx += 1;
              playSingleDrop();
            }, 900);
            timeoutIdsRef.current.push(id);
          } else {
            onDone();
          }
        }
      };
      rafRef.current = window.requestAnimationFrame(tick);
    };
    playSingleDrop();
  };

  const handleDropPachinko = async (lane: number) => {
    if (busy || resolution) return;
    setSelectedLane(lane);
    setBusy(true);
    setErrorMsg('');
    playWheelLaunchWhoosh(muted);
    try {
      const { res, nextState } = await executeBonusCall(lane);
      animatePachinkoDrops(res.pachinko?.drops ?? [], () => {
        setResolution(res);
        setBusy(false);
        setActiveDropBanner('');
        playWheelStopFanfare(muted, true);
        if (nextState && onServerBonusResolved) onServerBonusResolved(res, nextState);
      });
    } catch (err) {
      setBusy(false);
      setErrorMsg(err instanceof Error ? err.message : 'Unable to drop Pachinko puck.');
    }
  };

  const animateBonusWheelSteps = (
    steps: NonNullable<BonusResolutionPayload['crazyTime']>['spinSteps'],
    flapper: FlapperColor,
    onDone: () => void
  ) => {
    const sliceDeg = 360 / CRAZY_BONUS_WHEEL_SEGMENTS.length;
    const offset = FLAPPER_OFFSET_SEGMENTS[flapper];
    let stepIdx = 0;

    const runStep = () => {
      const step = steps[stepIdx];
      if (!step) return onDone();
      const pointerAngle = offset === 0 ? 0 : offset === 2 ? 30 : 330;
      const centerAngle = step.segmentIndex * sliceDeg + sliceDeg / 2;
      const desiredMod = (((pointerAngle - centerAngle) % 360) + 360) % 360;
      const startAngle = wheelAngleRef.current;
      const curMod = ((startAngle % 360) + 360) % 360;
      let delta = desiredMod - curMod;
      if (delta <= 0) delta += 360;
      const targetAngle = startAngle + 5 * 360 + delta;
      const durationMs = 2900;
      const startTime = performance.now();
      let lastPeg = Math.floor(startAngle / sliceDeg);
      setWheelStepText(stepIdx === 0 ? `Spinning toward ${flapper.toUpperCase()} flapper...` : `Respin #${stepIdx + 1} (${step.label} boost!)`);
      playWheelLaunchWhoosh(muted);

      const frame = (now: number) => {
        const t = Math.max(0, Math.min(1, (now - startTime) / durationMs));
        const eased = 1 - Math.pow(1 - t, 3.6);
        const ang = startAngle + (targetAngle - startAngle) * eased;
        wheelAngleRef.current = ang;
        setBonusWheelAngle(ang);
        const peg = Math.floor(ang / sliceDeg);
        if (peg !== lastPeg) {
          lastPeg = peg;
          playPegTick(muted, 0.8 - t * 0.25);
        }
        if (t < 1) {
          rafRef.current = window.requestAnimationFrame(frame);
        } else if ((step.value === 'DOUBLE' || step.value === 'TRIPLE') && stepIdx < steps.length - 1) {
          setWheelStepText(`${step.value}! Boosting all multipliers...`);
          playBoostLockChime(muted);
          const id = window.setTimeout(() => {
            stepIdx += 1;
            runStep();
          }, 850);
          timeoutIdsRef.current.push(id);
        } else {
          onDone();
        }
      };
      rafRef.current = window.requestAnimationFrame(frame);
    };
    runStep();
  };

  const handleSpinCrazyBonusWheel = async () => {
    if (busy || resolution) return;
    setBusy(true);
    setErrorMsg('');
    try {
      const { res, nextState } = await executeBonusCall(selectedFlapper);
      animateBonusWheelSteps(res.crazyTime?.spinSteps ?? [], selectedFlapper, () => {
        setResolution(res);
        setBusy(false);
        setWheelStepText('');
        playWheelStopFanfare(muted, true);
        if (nextState && onServerBonusResolved) onServerBonusResolved(res, nextState);
      });
    } catch (err) {
      setBusy(false);
      setErrorMsg(err instanceof Error ? err.message : 'Unable to spin bonus wheel.');
    }
  };

  const activeMeta = BONUS_TABS.find((t) => t.key === activeBonus) ?? BONUS_TABS[0];
  const headsDisplay = resolution?.coinFlip?.headsMultiplier ?? pendingBonus?.coinFlipPreview?.headsMultiplier ?? practicePreviewMults.heads;
  const tailsDisplay = resolution?.coinFlip?.tailsMultiplier ?? pendingBonus?.coinFlipPreview?.tailsMultiplier ?? practicePreviewMults.tails;

  return (
    <div
      data-testid="bonus-round-modal"
      data-bonus-type={activeBonus}
      role="dialog"
      aria-modal="true"
      aria-label={`${activeMeta.label} Bonus Round`}
      className="fixed inset-0 z-50 bg-black/82 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <div className="relative w-full max-w-3xl rounded-2xl overflow-hidden bg-[#121622] border-2 border-[#FACC15] shadow-[0_24px_80px_rgba(0,0,0,0.85)] text-white">
        <img src={activeMeta.bg} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-20" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0E1320]/80 via-[#101521]/92 to-[#0A0D14]/98" aria-hidden="true" />

        <div className="relative z-10 flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-amber-300/25">
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="w-5 h-5 text-[#FDE047] shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display font-black text-base sm:text-xl text-[#FEF08A] truncate">
                {activeMeta.label} {isPractice ? '· Practice Mode' : '· Live Bonus Round'}
              </h2>
              <p className="text-[11px] text-white/70 truncate">
                {isPractice
                  ? 'Try all 4 bonus rounds freely — virtual demo credits are not deducted'
                  : `Stake: ${pendingBonus.stake.toLocaleString()} Demo${pendingBonus.topSlotMatched ? ` · Top Slot ${pendingBonus.topSlotMultiplier}× Active!` : ''}`}
              </p>
            </div>
          </div>
          <button type="button" disabled={!isPractice && !resolution} onClick={onClose} aria-label="Close bonus round" className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 flex items-center justify-center shrink-0 transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        {isPractice && (
          <div className="relative z-10 px-4 sm:px-6 pt-3 flex items-center gap-1.5 overflow-x-auto">
            {BONUS_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  clearAnimations();
                  setPracticeTab(tab.key);
                  resetForPracticeReplay();
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-display font-bold whitespace-nowrap transition ${activeBonus === tab.key ? `bg-gradient-to-r ${tab.accent} text-white shadow` : 'bg-white/8 hover:bg-white/15 text-white/75'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        <div className="relative z-10 px-4 sm:px-6 py-5">
          {errorMsg && <div className="mb-3 px-3 py-2 rounded-lg bg-red-900/60 border border-red-400/50 text-xs text-red-100">{errorMsg}</div>}

          {activeBonus === 'COIN_FLIP' && (
            <div className="flex flex-col items-center gap-5">
              <div className="grid grid-cols-2 gap-4 w-full max-w-md">
                <button type="button" disabled={busy || Boolean(resolution)} onClick={() => handlePlayCoinFlip('heads')} className={`rounded-2xl p-4 border-2 transition-all flex flex-col items-center gap-1.5 ${selectedSide === 'heads' && (coinFlipping || resolution) ? 'border-amber-300 bg-gradient-to-b from-red-600/90 to-red-900/90 scale-[1.03]' : 'border-red-400/60 bg-gradient-to-b from-red-700/75 to-red-950/90 hover:border-amber-300 hover:scale-[1.02]'}`}>
                  <span className="text-[11px] font-bold tracking-wider uppercase text-red-100">HEADS · RED</span>
                  <span className="font-display font-black text-3xl text-[#FEF08A] tabular-nums">{headsDisplay}×</span>
                  <span className="text-[11px] text-white/80">{!resolution && !busy ? 'Tap to Flip Heads' : resolution?.coinFlip?.landedSide === 'heads' ? 'LANDED!' : ''}</span>
                </button>
                <button type="button" disabled={busy || Boolean(resolution)} onClick={() => handlePlayCoinFlip('tails')} className={`rounded-2xl p-4 border-2 transition-all flex flex-col items-center gap-1.5 ${selectedSide === 'tails' && (coinFlipping || resolution) ? 'border-amber-300 bg-gradient-to-b from-blue-600/90 to-blue-950/90 scale-[1.03]' : 'border-blue-400/60 bg-gradient-to-b from-blue-700/75 to-blue-950/90 hover:border-amber-300 hover:scale-[1.02]'}`}>
                  <span className="text-[11px] font-bold tracking-wider uppercase text-blue-100">TAILS · BLUE</span>
                  <span className="font-display font-black text-3xl text-[#FEF08A] tabular-nums">{tailsDisplay}×</span>
                  <span className="text-[11px] text-white/80">{!resolution && !busy ? 'Tap to Flip Tails' : resolution?.coinFlip?.landedSide === 'tails' ? 'LANDED!' : ''}</span>
                </button>
              </div>
              <div className={`w-28 h-28 rounded-full border-4 border-[#FDE047] flex flex-col items-center justify-center shadow-[0_10px_30px_rgba(0,0,0,0.65)] ${coinFlipping ? 'animate-spin bg-gradient-to-br from-red-500 via-amber-400 to-blue-600' : resolution?.coinFlip?.landedSide === 'heads' ? 'bg-gradient-to-b from-red-500 to-red-800' : resolution?.coinFlip?.landedSide === 'tails' ? 'bg-gradient-to-b from-blue-500 to-blue-800' : 'bg-gradient-to-b from-amber-300 via-amber-500 to-amber-800 text-[#231403]'}`}>
                <span className="font-display font-black text-lg uppercase tracking-wider drop-shadow">{coinFlipping ? '...' : resolution?.coinFlip ? resolution.coinFlip.landedSide : 'PICK'}</span>
                <span className="font-display font-extrabold text-sm tabular-nums">{coinFlipping ? 'FLIP' : resolution?.coinFlip ? `${resolution.coinFlip.landedSide === 'heads' ? headsDisplay : tailsDisplay}×` : 'H / T'}</span>
              </div>
            </div>
          )}

          {activeBonus === 'CASH_HUNT' && (
            <div className="space-y-3">
              <p className="text-center text-xs text-emerald-100/90 font-medium">
                {resolution ? 'All targets revealed! Your picked crosshair multiplier is highlighted in gold.' : 'Select any target on the shooting gallery wall to fire the golden crosshair!'}
              </p>
              <div className="grid grid-cols-5 gap-2 max-w-lg mx-auto">
                {cashHuntIcons.map((icon, idx) => {
                  const revealedMult = resolution?.cashHunt?.revealedGrid[idx];
                  const isPicked = selectedTarget === idx;
                  return (
                    <button key={idx} type="button" disabled={busy || Boolean(resolution)} onClick={() => handlePickCashHunt(idx)} aria-label={`Target ${idx + 1}`} className={`relative aspect-square rounded-xl border-2 flex flex-col items-center justify-center transition-all ${isPicked ? 'bg-gradient-to-b from-amber-400 to-amber-600 border-white text-[#231403] scale-105 z-10' : resolution ? 'bg-emerald-950/75 border-emerald-400/25 text-white/75' : 'bg-gradient-to-b from-emerald-800/85 to-emerald-950/95 border-emerald-300/45 hover:border-amber-300 hover:scale-105 text-emerald-200'}`}>
                      {revealedMult !== undefined ? (
                        <span className="font-display font-black text-base sm:text-lg tabular-nums">{revealedMult}×</span>
                      ) : (
                        <>
                          <CashHuntGlyph icon={icon} className="w-6 h-6 sm:w-7 sm:h-7" />
                          <span className="text-[9px] text-white/50 mt-0.5 tabular-nums">#{idx + 1}</span>
                        </>
                      )}
                      {isPicked && !resolution && <Crosshair className="absolute inset-0 m-auto w-10 h-10 text-red-600 animate-pulse" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeBonus === 'PACHINKO' && (
            <div className="space-y-3 max-w-xl mx-auto">
              <div className="flex items-center justify-between gap-2 text-xs text-fuchsia-100/90">
                <span>Pick a drop lane (1–6) for the energy puck:</span>
                {activeDropBanner && <span className="font-display font-bold text-[#FEF08A] animate-pulse">{activeDropBanner}</span>}
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {Array.from({ length: PACHINKO_LANES }, (_, lane) => (
                  <button key={lane} type="button" disabled={busy || Boolean(resolution)} onClick={() => handleDropPachinko(lane)} className={`py-2 rounded-lg font-display font-extrabold text-xs border transition ${selectedLane === lane && (busy || resolution) ? 'bg-fuchsia-500 border-amber-300 text-white shadow' : 'bg-fuchsia-900/60 hover:bg-fuchsia-600/80 border-fuchsia-300/40 text-fuchsia-100'} disabled:opacity-60`}>
                    Drop {lane + 1}
                  </button>
                ))}
              </div>
              <div className="relative w-full h-[250px] sm:h-[280px] rounded-xl overflow-hidden bg-gradient-to-b from-[#2A0E38] via-[#1B0A2B] to-[#0E071B] border-2 border-fuchsia-400/50">
                <div className="relative w-full h-[calc(100%-40px)]">
                  {Array.from({ length: 8 }, (_, row) => {
                    const pegs = row % 2 === 0 ? 9 : 8;
                    const offsetX = row % 2 === 0 ? 8 : 13.5;
                    const gapX = row % 2 === 0 ? 10.5 : 10.4;
                    const topPct = 14 + row * 9.8;
                    return Array.from({ length: pegs }, (_, col) => (
                      <span
                        key={`${row}-${col}`}
                        aria-hidden="true"
                        className="absolute -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-gradient-to-b from-[#FEF9C3] via-[#FACC15] to-[#B45309] shadow-[0_0_6px_rgba(250,204,21,0.65)]"
                        style={{ left: `${offsetX + col * gapX}%`, top: `${topPct}%` }}
                      />
                    ));
                  })}
                  {puckPos && (
                    <span
                      aria-hidden="true"
                      className="absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-gradient-to-b from-[#FEF08A] to-[#F472B6] border-2 border-white shadow-[0_0_16px_rgba(244,114,182,0.95)]"
                      style={{ left: `${puckPos.x}%`, top: `${Math.min(96, puckPos.y * 1.04)}%` }}
                    />
                  )}
                </div>
                <div className="absolute inset-x-0 bottom-0 grid grid-cols-12 h-10 border-t border-fuchsia-300/40">
                  {pachinkoPockets.map((pkt, idx) => {
                    const isDouble = pkt === 'DOUBLE';
                    const isLit = litPocketIdx === idx;
                    const factor = resolution?.pachinko ? Math.pow(2, resolution.pachinko.doubledCount) : 1;
                    return (
                      <div key={idx} className={`flex items-center justify-center text-[9px] sm:text-[10px] font-display font-black border-r border-white/15 last:border-r-0 ${isLit ? 'bg-amber-400 text-[#231403]' : isDouble ? 'bg-rose-700/90 text-[#FEF08A]' : 'bg-purple-950/90 text-white/90'}`}>
                        {isDouble ? 'DBL' : `${pkt * factor}×`}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeBonus === 'CRAZY_TIME' && (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <div className="relative w-[260px] h-[260px] sm:w-[290px] sm:h-[290px] shrink-0">
                {(['blue', 'green', 'yellow'] as const).map((flapper) => {
                  const isActive = selectedFlapper === flapper;
                  const posClass = flapper === 'blue' ? 'left-[22%] top-[2%] -rotate-[28deg]' : flapper === 'green' ? 'left-1/2 -translate-x-1/2 -top-[2%]' : 'right-[22%] top-[2%] rotate-[28deg]';
                  const colorHex = flapper === 'blue' ? '#3B82F6' : flapper === 'green' ? '#22C55E' : '#FACC15';
                  return (
                    <div key={flapper} className={`pointer-events-none absolute z-20 transition-transform ${posClass} ${isActive ? 'scale-125 drop-shadow-[0_0_10px_#FEF08A]' : 'opacity-60'}`}>
                      <svg width="26" height="28" viewBox="0 0 26 28">
                        <polygon points="13,27 2,3 24,3" fill={colorHex} stroke={isActive ? '#FFFFFF' : '#1F2937'} strokeWidth="2.5" />
                      </svg>
                    </div>
                  );
                })}
                <svg viewBox="0 0 320 320" className="w-full h-full drop-shadow-[0_12px_28px_rgba(0,0,0,0.75)]">
                  <g style={{ transform: `rotate(${bonusWheelAngle.toFixed(2)}deg)`, transformOrigin: '160px 160px' }}>
                    {CRAZY_BONUS_WHEEL_SEGMENTS.map((seg, i) => {
                      const sliceDeg = 360 / CRAZY_BONUS_WHEEL_SEGMENTS.length;
                      const midDeg = i * sliceDeg + sliceDeg / 2 - 90;
                      const rad = (midDeg * Math.PI) / 180;
                      const tx = 160 + 106 * Math.cos(rad);
                      const ty = 160 + 106 * Math.sin(rad);
                      return (
                        <g key={seg.index}>
                          <path d={wheelPaths[i]} fill={seg.color} stroke="#FEF08A" strokeWidth="1.2" />
                          <text x={tx} y={ty} fill={seg.textColor} fontSize={typeof seg.value === 'number' ? '11.5' : '8.2'} fontWeight="900" textAnchor="middle" dominantBaseline="middle" transform={`rotate(${midDeg}, ${tx}, ${ty})`}>{seg.label}</text>
                        </g>
                      );
                    })}
                    <circle cx="160" cy="160" r="148" fill="none" stroke="#FACC15" strokeWidth="7" />
                    <circle cx="160" cy="160" r="36" fill="#7F1D1D" stroke="#FDE047" strokeWidth="4" />
                    <text x="160" y="156" fill="#FEF08A" fontSize="10" fontWeight="900" textAnchor="middle">ROYAL</text>
                    <text x="160" y="169" fill="#FFFFFF" fontSize="9" fontWeight="800" textAnchor="middle">BONUS</text>
                  </g>
                </svg>
              </div>
              <div className="flex flex-col gap-3 w-full max-w-[240px]">
                <div className="text-xs text-white/80 font-medium">Choose your pointer flapper:</div>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { key: 'blue' as FlapperColor, label: 'Blue', cls: 'bg-blue-600 border-blue-200' },
                    { key: 'green' as FlapperColor, label: 'Green', cls: 'bg-emerald-600 border-emerald-200' },
                    { key: 'yellow' as FlapperColor, label: 'Yellow', cls: 'bg-amber-400 border-amber-100 text-[#231403]' },
                  ]).map((f) => (
                    <button key={f.key} type="button" disabled={busy || Boolean(resolution)} onClick={() => setSelectedFlapper(f.key)} className={`py-2 rounded-xl font-display font-black text-xs border-2 transition ${f.cls} ${selectedFlapper === f.key ? 'ring-2 ring-white scale-105' : 'opacity-65 hover:opacity-100'}`}>
                      {f.label}
                    </button>
                  ))}
                </div>
                <button type="button" disabled={busy || Boolean(resolution)} onClick={handleSpinCrazyBonusWheel} className="py-3 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:brightness-110 text-[#231403] font-display font-black text-sm shadow-lg transition disabled:opacity-50">
                  {busy ? 'SPINNING...' : resolution ? 'SPUN!' : 'SPIN BONUS WHEEL'}
                </button>
                {wheelStepText && <p className="text-xs text-[#FEF08A] font-display font-bold text-center">{wheelStepText}</p>}
              </div>
            </div>
          )}

          {resolution && (
            <div data-testid="bonus-resolution-banner" className={`mt-5 rounded-xl p-4 border-2 flex flex-col sm:flex-row items-center justify-between gap-3 ${resolution.won ? 'bg-emerald-950/85 border-emerald-400 text-emerald-50' : 'bg-red-950/85 border-red-400 text-red-50'}`}>
              <div className="flex items-center gap-3">
                {resolution.won ? <CheckCircle2 className="w-8 h-8 text-emerald-300 shrink-0" /> : <XCircle className="w-8 h-8 text-red-300 shrink-0" />}
                <div>
                  <div className="font-display font-black text-base sm:text-lg">
                    {resolution.won ? `${resolution.appliedMultiplier}× WIN · +${resolution.totalReturn.toLocaleString()} Demo` : 'No Match This Time'}
                  </div>
                  <div className="text-xs opacity-90">{resolution.detailLabel}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {isPractice && (
                  <button type="button" onClick={resetForPracticeReplay} className="px-3.5 py-2 rounded-lg bg-white/15 hover:bg-white/25 font-display font-bold text-xs flex items-center gap-1.5">
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Play Again</span>
                  </button>
                )}
                <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#231403] font-display font-black text-xs">
                  {isPractice ? 'Done' : 'Back to Wheel'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
