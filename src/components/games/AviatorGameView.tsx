import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  History,
  Menu,
  Minus,
  Plus,
  RotateCw,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Volume2,
  VolumeX,
  Wallet,
  X,
} from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';
import {
  playAviatorBetClick,
  playAviatorCashout,
  playAviatorFlyAway,
  playAviatorTakeoff,
  playCountdownBeat,
  playSplashIntro,
  startFlightEngineSound,
  stopAllAviatorAudio,
  stopFlightEngineSound,
  unlockAviatorAudio,
  updateFlightEnginePitch,
} from '../../utils/aviatorAudio';
import {
  AviatorScriptWordmark,
  AviatorStudioLogoEmblem,
  AviatorStudioSplash,
  generateRoundPlayers,
  LivePlayerBet,
  LivePlayersRows,
  MyBetRecord,
  PilotAvatar,
  TOP_WINS_DATA,
} from './AviatorStudioElements';

interface AviatorGameViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onOpenDeposit?: () => void;
  onClose: () => void;
}

type BetPanelState = {
  stake: number;
  queued: boolean;
  activeInRound: boolean;
  cashedOutAt: number | null;
  autoCashOut: boolean;
  autoTarget: number;
  autoplay: boolean;
};

type SparkParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
};

type StarDot = {
  x: number;
  y: number;
  size: number;
  speed: number;
  alpha: number;
  phase: number;
};

const INITIAL_HISTORY = [
  12.16, 11.0, 1.2, 1.85, 2.51, 9.33, 1.85, 1.75, 1.87, 3.42, 1.14, 15.8, 2.09, 1.48, 4.65, 1.92,
];

const STAR_FIELD: StarDot[] = Array.from({ length: 85 }, (_, i) => ({
  x: ((i * 73 + 17) % 1000) / 1000,
  y: ((i * 47 + 29) % 1000) / 1000,
  size: i % 4 === 0 ? 1.8 : i % 3 === 0 ? 1.25 : 0.85,
  speed: 0.015 + (i % 5) * 0.008,
  alpha: 0.32 + (i % 5) * 0.13,
  phase: i * 0.85,
}));

const getHistoryColorClass = (val: number) => {
  if (val >= 10) return 'text-[#F052F5]';
  if (val >= 2) return 'text-[#B57BFF]';
  return 'text-[#38BDF8]';
};

export const AviatorGameView: React.FC<AviatorGameViewProps> = ({
  language,
  balance,
  onUpdateBalance,
  onOpenDeposit,
  onClose,
}) => {
  // Stage 1: Authentic Aviator STUDIO Splash Screen (Screenshot 1 - 145659)
  const [showSplash, setShowSplash] = useState(true);
  const [splashProgress, setSplashProgress] = useState(10);

  // Discrete round phase states (NO 60fps React re-renders!)
  const [history, setHistory] = useState<number[]>(INITIAL_HISTORY);
  const [historyExpanded, setHistoryExpanded] = useState(false);
  const [phase, setPhase] = useState<'countdown' | 'flying' | 'crashed'>('countdown');
  const [countdownStep, setCountdownStep] = useState<1 | 2 | 3>(1);
  const [crashedMultiplier, setCrashedMultiplier] = useState<number>(1.0);
  const [lastToast, setLastToast] = useState<string>('');

  // Audio & menu controls
  const [muted, setMuted] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mechanicsOpen, setMechanicsOpen] = useState(false);
  const [clockText, setClockText] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  );

  // Dynamic Live Crowd & Multiplayer Players Feed
  const [feedTab, setFeedTab] = useState<'all' | 'my' | 'top'>('all');
  const [showPrevRound, setShowPrevRound] = useState(false);
  const [livePlayers, setLivePlayers] = useState<LivePlayerBet[]>(() => generateRoundPlayers(1, 34));
  const [prevRoundPlayers, setPrevRoundPlayers] = useState<LivePlayerBet[]>(() => {
    const seeded = generateRoundPlayers(0, 32);
    return seeded.map((p) =>
      p.targetCashout && p.targetCashout <= 4.4
        ? { ...p, cashedOutAt: p.targetCashout, win: Number((p.bet * p.targetCashout).toFixed(2)) }
        : p
    );
  });
  const [myBets, setMyBets] = useState<MyBetRecord[]>([]);
  const [totalCrowdTarget, setTotalCrowdTarget] = useState<number>(1492);
  const [activeCrowdCount, setActiveCrowdCount] = useState<number>(280);
  const [crowdTrend, setCrowdTrend] = useState<'rising' | 'falling' | 'idle'>('rising');
  const [totalWinBdt, setTotalWinBdt] = useState<number>(0);

  // Dual independent bet panels
  const [panel1, setPanel1] = useState<BetPanelState>({
    stake: 10,
    queued: false,
    activeInRound: false,
    cashedOutAt: null,
    autoCashOut: false,
    autoTarget: 2.0,
    autoplay: false,
  });

  const [panel2, setPanel2] = useState<BetPanelState>({
    stake: 10,
    queued: false,
    activeInRound: false,
    cashedOutAt: null,
    autoCashOut: false,
    autoTarget: 2.0,
    autoplay: false,
  });

  // High-speed DOM refs (updated directly in rAF at 60-120fps with ZERO React re-renders!)
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasSizeRef = useRef<{ w: number; h: number; dpr: number }>({ w: 380, h: 255, dpr: 1 });
  const multiplierTextRef = useRef<HTMLSpanElement | null>(null);
  const countdownBarRef = useRef<HTMLDivElement | null>(null);
  const cashout1TextRef = useRef<HTMLSpanElement | null>(null);
  const cashout2TextRef = useRef<HTMLSpanElement | null>(null);

  // Live simulation refs (always fresh inside rAF and click handlers)
  const liveMultRef = useRef<number>(1.0);
  const crashPointRef = useRef<number>(2.5);
  const roundNumRef = useRef<number>(1);
  const sparksRef = useRef<SparkParticle[]>([]);
  const starOffsetRef = useRef<number>(0);
  const flyAwayProgressRef = useRef<number>(0);
  const lastPlanePosRef = useRef<{ x: number; y: number }>({ x: 180, y: 120 });
  const livePlayersRef = useRef<LivePlayerBet[]>(livePlayers);
  const crowdTargetRef = useRef<number>(1492);

  const panel1Ref = useRef(panel1);
  const panel2Ref = useRef(panel2);
  const balanceRef = useRef(balance);
  const phaseRef = useRef(phase);
  const mutedRef = useRef(muted);
  const voiceRef = useRef(voiceEnabled);

  panel1Ref.current = panel1;
  panel2Ref.current = panel2;
  balanceRef.current = balance;
  phaseRef.current = phase;
  mutedRef.current = muted;
  voiceRef.current = voiceEnabled;
  livePlayersRef.current = livePlayers;
  crowdTargetRef.current = totalCrowdTarget;

  // Automatically unlock Web Audio on first user interaction anywhere inside Aviator
  useEffect(() => {
    const handleUnlock = () => {
      unlockAviatorAudio();
    };
    window.addEventListener('pointerdown', handleUnlock, { passive: true });
    window.addEventListener('touchstart', handleUnlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleUnlock);
      window.removeEventListener('touchstart', handleUnlock);
    };
  }, []);

  // Sync mute toggle cleanly with live flight engine sound
  useEffect(() => {
    if (muted) {
      stopAllAviatorAudio();
    } else if (!showSplash && phaseRef.current === 'flying') {
      startFlightEngineSound(false);
    }
  }, [muted, showSplash]);

  // Observe canvas container size ONCE instead of calling getBoundingClientRect() every rAF frame
  useEffect(() => {
    if (showSplash) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const updateSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = Math.max(280, Math.round(rect.width));
      const cssH = Math.max(200, Math.round(rect.height));
      canvasSizeRef.current = { w: cssW, h: cssH, dpr };
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [showSplash]);

  // Live clock tick
  useEffect(() => {
    const id = window.setInterval(() => {
      setClockText(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
      );
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  // Auto-hide toast after 2.4s
  useEffect(() => {
    if (!lastToast) return;
    const t = window.setTimeout(() => setLastToast(''), 2400);
    return () => window.clearTimeout(t);
  }, [lastToast]);

  // Splash Screen progress (~1.5s smooth auto-enter, or tap anywhere to skip)
  useEffect(() => {
    if (!showSplash) return;
    playSplashIntro(mutedRef.current);
    const start = performance.now();
    const duration = 1550;
    let raf = 0;

    const step = (now: number) => {
      const pct = Math.min(100, ((now - start) / duration) * 100);
      setSplashProgress(pct);
      if (pct >= 100) {
        setShowSplash(false);
        return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [showSplash]);

  // High-craft Vintage Red Aviator Studio Plane renderer
  const drawAviatorPlane = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    angleRad: number,
    timeSec: number,
    scale = 1
  ) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angleRad);
    ctx.scale(scale, scale);

    // Warm crimson engine aura
    const aura = ctx.createRadialGradient(4, 2, 2, 4, 2, 44);
    aura.addColorStop(0, 'rgba(255, 36, 36, 0.4)');
    aura.addColorStop(0.55, 'rgba(220, 38, 38, 0.14)');
    aura.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(4, 2, 44, 0, Math.PI * 2);
    ctx.fill();

    // Exhaust jet flame behind tail
    const exhaustGrad = ctx.createLinearGradient(-44, 6, -18, 4);
    exhaustGrad.addColorStop(0, 'rgba(251, 146, 60, 0)');
    exhaustGrad.addColorStop(0.55, 'rgba(251, 191, 36, 0.5)');
    exhaustGrad.addColorStop(1, 'rgba(254, 240, 138, 0.9)');
    ctx.fillStyle = exhaustGrad;
    ctx.beginPath();
    ctx.moveTo(-22, 2);
    ctx.lineTo(-42 - Math.sin(timeSec * 44) * 5, 6);
    ctx.lineTo(-22, 8);
    ctx.closePath();
    ctx.fill();

    // Sculpted crimson aircraft fuselage
    ctx.shadowColor = 'rgba(255, 32, 32, 0.6)';
    ctx.shadowBlur = 10;

    ctx.beginPath();
    ctx.moveTo(-34, 8);
    ctx.lineTo(-29, -12);
    ctx.lineTo(-22, -11);
    ctx.lineTo(-14, -2);
    ctx.lineTo(12, -9);
    ctx.quadraticCurveTo(24, -11, 30, -5);
    ctx.lineTo(41, -6);
    ctx.quadraticCurveTo(46, -5, 46, 2);
    ctx.quadraticCurveTo(46, 8, 38, 10);
    ctx.lineTo(22, 13);
    ctx.lineTo(-26, 12);
    ctx.closePath();

    const bodyGrad = ctx.createLinearGradient(-30, -12, 44, 14);
    bodyGrad.addColorStop(0, '#EF2323');
    bodyGrad.addColorStop(0.5, '#FF3434');
    bodyGrad.addColorStop(1, '#C41212');
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#120304';
    ctx.stroke();

    // Cockpit canopy glass
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.moveTo(4, -7);
    ctx.quadraticCurveTo(14, -11, 22, -6);
    ctx.lineTo(17, -3);
    ctx.lineTo(5, -3);
    ctx.closePath();
    ctx.fillStyle = '#0D131C';
    ctx.fill();
    ctx.strokeStyle = '#FCA5A5';
    ctx.lineWidth = 0.7;
    ctx.stroke();

    // Iconic black aerodynamic contour bands
    ctx.fillStyle = '#120405';
    ctx.beginPath();
    ctx.moveTo(-22, 4);
    ctx.lineTo(31, -3);
    ctx.lineTo(31, 0);
    ctx.lineTo(-21, 7);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-16, 8);
    ctx.lineTo(24, 2);
    ctx.lineTo(23, 4.5);
    ctx.lineTo(-15, 10);
    ctx.closePath();
    ctx.fill();

    // Ribbed lower wing
    ctx.beginPath();
    ctx.moveTo(-2, 4);
    ctx.lineTo(30, 1);
    ctx.lineTo(34, 13);
    ctx.quadraticCurveTo(22, 18, 4, 16);
    ctx.closePath();
    const wingGrad = ctx.createLinearGradient(0, 1, 34, 17);
    wingGrad.addColorStop(0, '#FF3D3D');
    wingGrad.addColorStop(1, '#B91C1C');
    ctx.fillStyle = wingGrad;
    ctx.fill();
    ctx.strokeStyle = '#120304';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.strokeStyle = '#120304';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(5, 8);
    ctx.lineTo(28, 5.5);
    ctx.moveTo(7, 11.5);
    ctx.lineTo(30, 9);
    ctx.moveTo(9, 14.5);
    ctx.lineTo(31, 12.2);
    ctx.stroke();

    // Nose engine cowling
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = '#120304';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(41, 1, 5.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // High-speed spinning propeller
    const spinOsc = Math.sin(timeSec * 56);
    ctx.save();
    ctx.translate(47, 1);
    ctx.strokeStyle = 'rgba(255, 168, 168, 0.52)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 3.0, 17, 0.14, 0, Math.PI * 2);
    ctx.stroke();

    const bladeLen = 13 + Math.abs(spinOsc) * 7;
    ctx.strokeStyle = '#FF3838';
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(-1, -bladeLen);
    ctx.lineTo(1, bladeLen);
    ctx.stroke();

    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-0.5, -bladeLen * 0.72);
    ctx.lineTo(0.5, bladeLen * 0.72);
    ctx.stroke();

    ctx.fillStyle = '#FF4D4D';
    ctx.beginPath();
    ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  };

  // Silky-smooth delta-time Canvas renderer (zero DOM reflows!)
  const drawCanvas = (
    mult: number,
    currentPhase: 'countdown' | 'flying' | 'crashed',
    elapsedSec: number,
    dtSec: number
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { w, h, dpr } = canvasSizeRef.current;
    const expectedW = Math.round(w * dpr);
    const expectedH = Math.round(h * dpr);
    if (canvas.width !== expectedW || canvas.height !== expectedH) {
      canvas.width = expectedW;
      canvas.height = expectedH;
    }
    const timeSec = performance.now() / 1000;

    ctx.save();
    try {
      ctx.scale(dpr, dpr);

    // 1. Midnight-blue starry sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, '#041422');
    skyGrad.addColorStop(0.58, '#030B14');
    skyGrad.addColorStop(1, '#000000');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Ambient altitude halo behind center while flying
    if (currentPhase === 'flying') {
      const glowColor =
        mult >= 10
          ? 'rgba(240, 82, 245, 0.17)'
          : mult >= 2
            ? 'rgba(168, 85, 247, 0.13)'
            : 'rgba(56, 189, 248, 0.11)';
      const centerGlow = ctx.createRadialGradient(w * 0.5, h * 0.48, 12, w * 0.5, h * 0.48, w * 0.55);
      centerGlow.addColorStop(0, glowColor);
      centerGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = centerGlow;
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle cockpit axis reference dots along left & bottom edge
    ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
    for (let x = 24; x < w - 12; x += 48) {
      ctx.beginPath();
      ctx.arc(x, h - 6, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let y = h - 32; y > 16; y -= 40) {
      ctx.beginPath();
      ctx.arc(7, y, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Smooth delta-time parallax drifting stars
    const speedFactor = currentPhase === 'flying' ? Math.min(4.6, 1.1 + elapsedSec * 0.38) : 0.35;
    starOffsetRef.current = (starOffsetRef.current + dtSec * 0.12 * speedFactor) % 10;

    for (let i = 0; i < STAR_FIELD.length; i++) {
      const s = STAR_FIELD[i];
      const sx = (((s.x - starOffsetRef.current * s.speed * 4.5) % 1) + 1) % 1;
      const sy = (((s.y + starOffsetRef.current * s.speed * 1.5) % 1) + 1) % 1;
      const twinkle = 0.5 + 0.5 * Math.sin(timeSec * 3.0 + s.phase);
      ctx.fillStyle = `rgba(226, 238, 255, ${s.alpha * (0.55 + twinkle * 0.45)})`;
      ctx.beginPath();
      ctx.arc(sx * w, sy * h, s.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Flight Curve & Plane (strictly clamped so Math.pow never produces NaN)
    const safeElapsed = Math.max(0, elapsedSec);
    const startX = 10;
    const startY = h - 10;
    const rawClimb = Math.max(0, Math.min(1, safeElapsed / 5.6));
    // Smooth cubic ease-out into natural altitude cruise
    const easedClimb = Math.max(0, Math.min(1, 1 - Math.pow(1 - rawClimb, 2.2)));
    const cruiseBlend = Math.max(0, Math.min(1, (safeElapsed - 3.6) / 2.0));
    const waveX = currentPhase === 'flying' ? Math.sin(safeElapsed * 1.85) * 14 * cruiseBlend : 0;
    const waveY = currentPhase === 'flying' ? Math.cos(safeElapsed * 2.15) * 11 * cruiseBlend : 0;

    const targetEndX = Math.max(
      startX + 4,
      startX + (w - 92) * (0.06 + easedClimb * 0.86) + waveX
    );
    const targetEndY = Math.max(
      24,
      Math.min(startY - 2, startY - (h - 68) * Math.pow(easedClimb, 1.05) + waveY)
    );

    if (currentPhase === 'flying' && Number.isFinite(targetEndX) && Number.isFinite(targetEndY)) {
      lastPlanePosRef.current = { x: targetEndX, y: targetEndY };

      if (Math.random() < 0.65) {
        sparksRef.current.push({
          x: targetEndX - 10,
          y: targetEndY + 5,
          vx: -95 - Math.random() * 110,
          vy: 20 + Math.random() * 65,
          life: 1,
          color: Math.random() > 0.45 ? '#FDE047' : '#EF4444',
          size: 1.4 + Math.random() * 1.6,
        });
      }

      const cpX = startX + (targetEndX - startX) * 0.58;
      const cpY = startY - (startY - targetEndY) * 0.14;

      // Translucent crimson under-curve fill
      const fillGrad = ctx.createLinearGradient(0, targetEndY, 0, startY);
      fillGrad.addColorStop(0, 'rgba(218, 12, 18, 0.74)');
      fillGrad.addColorStop(0.55, 'rgba(153, 8, 14, 0.52)');
      fillGrad.addColorStop(1, 'rgba(92, 4, 8, 0.38)');

      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(cpX, cpY, targetEndX, targetEndY);
      ctx.lineTo(targetEndX, startY);
      ctx.closePath();
      ctx.fillStyle = fillGrad;
      ctx.fill();

      // Luminous crimson flight trajectory stroke
      ctx.save();
      ctx.shadowColor = '#FF1E27';
      ctx.shadowBlur = 11;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(cpX, cpY, targetEndX, targetEndY);
      ctx.strokeStyle = '#FF1E27';
      ctx.lineWidth = 3.4;
      ctx.stroke();

      ctx.strokeStyle = '#FCA5A5';
      ctx.lineWidth = 1.0;
      ctx.stroke();
      ctx.restore();

      const pitchAngle = -0.22 + Math.sin(timeSec * 5.8) * 0.028;
      drawAviatorPlane(ctx, targetEndX + 20, targetEndY - 8, pitchAngle, timeSec, 1.04);
    } else if (currentPhase === 'crashed') {
      flyAwayProgressRef.current = Math.min(1.6, flyAwayProgressRef.current + dtSec * 3.1);
      const t = flyAwayProgressRef.current;
      if (t < 1.45) {
        const fx = lastPlanePosRef.current.x + 20 + t * t * 320;
        const fy = lastPlanePosRef.current.y - 8 - t * 200;
        drawAviatorPlane(ctx, fx, fy, -0.44, timeSec, Math.max(0.42, 1.04 - t * 0.42));
      }
    } else {
      // Countdown runway idle bobbing
      const idleBob = Math.sin(timeSec * 5.4) * 2.2;
      drawAviatorPlane(ctx, 56, h - 32 + idleBob, -0.06, timeSec, 0.92);
    }

    // 4. Delta-time particle trail updates
    const nextSparks: SparkParticle[] = [];
    for (let i = 0; i < sparksRef.current.length; i++) {
      const sp = sparksRef.current[i];
      sp.x += sp.vx * dtSec;
      sp.y += sp.vy * dtSec;
      sp.life -= dtSec * 2.4;
      if (sp.life > 0) {
        nextSparks.push(sp);
        ctx.save();
        ctx.globalAlpha = sp.life;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    sparksRef.current = nextSparks;
    } finally {
      ctx.restore();
    }
  };

  // Main continuous Aviator round loop (starts immediately after splash finishes)
  useEffect(() => {
    if (showSplash) return;

    let rafId = 0;
    let crowdIntervalId = 0;
    let isMounted = true;

    const startCountdown = () => {
      if (!isMounted) return;
      stopFlightEngineSound();
      roundNumRef.current += 1;
      const rNum = roundNumRef.current;

      if (livePlayersRef.current.length > 0) {
        setPrevRoundPlayers(livePlayersRef.current);
      }

      // Dynamic peak crowd size varies every round (1,120 -> 1,920 players)
      const peakCrowd = 1120 + Math.floor(Math.random() * 800);
      setTotalCrowdTarget(peakCrowd);
      crowdTargetRef.current = peakCrowd;

      // START OF ROUND: Users rapidly rise from ~160 up to peakCrowd!
      const initialCrowd = 150 + Math.floor(Math.random() * 140);
      setActiveCrowdCount(initialCrowd);
      setCrowdTrend('rising');
      setTotalWinBdt(0);

      // Prepare full round roster & reveal players progressively as they join!
      const fullRoster = generateRoundPlayers(rNum, 36);
      let revealedCount = 8;
      livePlayersRef.current = fullRoster.slice(0, revealedCount);
      setLivePlayers(fullRoster.slice(0, revealedCount));

      liveMultRef.current = 1.0;
      flyAwayProgressRef.current = 0;
      setPhase('countdown');
      setCountdownStep(1);

      // Auto-queue bets if Autoplay is active
      setPanel1((p) => ({
        ...p,
        activeInRound: false,
        cashedOutAt: null,
        queued: p.autoplay ? true : p.queued,
      }));
      setPanel2((p) => ({
        ...p,
        activeInRound: false,
        cashedOutAt: null,
        queued: p.autoplay ? true : p.queued,
      }));

      // Synchronized Beat 1 ("One")
      playCountdownBeat(1, mutedRef.current, voiceRef.current);

      let countdownStart: number | null = null;
      let lastFrameTs: number | null = null;
      const totalCountdownMs = 2850; // 950ms each for 1 -> 2 -> 3
      let lastSpokenStep: 1 | 2 | 3 = 1;

      // Rising player count & streaming player list during round start!
      let currentCrowd = initialCrowd;
      crowdIntervalId = window.setInterval(() => {
        if (!isMounted) return;
        const remainingGap = crowdTargetRef.current - currentCrowd;
        if (remainingGap > 0) {
          const surge = Math.max(45, Math.round(remainingGap * 0.24 + Math.random() * 75));
          currentCrowd = Math.min(crowdTargetRef.current, currentCrowd + surge);
          setActiveCrowdCount(currentCrowd);
        }
        if (revealedCount < fullRoster.length) {
          revealedCount = Math.min(fullRoster.length, revealedCount + 3);
          const slice = fullRoster.slice(0, revealedCount);
          livePlayersRef.current = slice;
          setLivePlayers(slice);
        }
      }, 190);

      const animateCountdown = (now: number) => {
        if (!isMounted) return;
        if (countdownStart === null) countdownStart = now;
        if (lastFrameTs === null) lastFrameTs = now;
        const dtSec = Math.min(0.05, Math.max(0.001, (now - lastFrameTs) / 1000));
        lastFrameTs = now;

        const elapsedMs = Math.max(0, now - countdownStart);
        const pct = Math.min(100, (elapsedMs / totalCountdownMs) * 100);
        if (countdownBarRef.current) {
          countdownBarRef.current.style.width = `${pct.toFixed(1)}%`;
        }

        const currentStep: 1 | 2 | 3 = elapsedMs < 950 ? 1 : elapsedMs < 1900 ? 2 : 3;
        if (currentStep !== lastSpokenStep) {
          lastSpokenStep = currentStep;
          setCountdownStep(currentStep);
          playCountdownBeat(currentStep, mutedRef.current, voiceRef.current);
        }

        drawCanvas(1.0, 'countdown', 0, dtSec);

        if (elapsedMs >= totalCountdownMs) {
          window.clearInterval(crowdIntervalId);
          setActiveCrowdCount(crowdTargetRef.current);
          livePlayersRef.current = fullRoster;
          setLivePlayers(fullRoster);
          startFlight(fullRoster);
          return;
        }
        rafId = requestAnimationFrame(animateCountdown);
      };

      rafId = requestAnimationFrame(animateCountdown);
    };

    const startFlight = (roundRoster: LivePlayerBet[]) => {
      if (!isMounted) return;

      // Exact takeoff sound + start continuous rising engine hum!
      playAviatorTakeoff(mutedRef.current);
      startFlightEngineSound(mutedRef.current);

      // Deduct queued bets & inject user rows at top of All Bets
      const p1 = panel1Ref.current;
      const p2 = panel2Ref.current;
      let deducted = 0;
      const userEntries: LivePlayerBet[] = [];

      if (p1.queued && balanceRef.current >= p1.stake) {
        deducted += p1.stake;
        setPanel1((prev) => ({ ...prev, queued: false, activeInRound: true, cashedOutAt: null }));
        userEntries.push({
          id: `user-p1-${roundNumRef.current}`,
          name: language === 'bn' ? 'আপনি (1)' : 'You (1)',
          avatarIdx: 0,
          bet: p1.stake,
          targetCashout: p1.autoCashOut ? p1.autoTarget : null,
          cashedOutAt: null,
          win: null,
          isUser: true,
        });
      } else if (p1.queued) {
        setPanel1((prev) => ({ ...prev, queued: false, activeInRound: false }));
      }

      if (p2.queued && balanceRef.current - deducted >= p2.stake) {
        deducted += p2.stake;
        setPanel2((prev) => ({ ...prev, queued: false, activeInRound: true, cashedOutAt: null }));
        userEntries.push({
          id: `user-p2-${roundNumRef.current}`,
          name: language === 'bn' ? 'আপনি (2)' : 'You (2)',
          avatarIdx: 1,
          bet: p2.stake,
          targetCashout: p2.autoCashOut ? p2.autoTarget : null,
          cashedOutAt: null,
          win: null,
          isUser: true,
        });
      } else if (p2.queued) {
        setPanel2((prev) => ({ ...prev, queued: false, activeInRound: false }));
      }

      if (deducted > 0) {
        onUpdateBalance(-deducted);
      }

      const activeRoster = [...userEntries, ...roundRoster];
      livePlayersRef.current = activeRoster;
      setLivePlayers(activeRoster);

      // Weighted realistic crash point (1.14x to 24.0x)
      const r = Math.random();
      const targetCrash =
        r < 0.22
          ? 1.15 + Math.random() * 0.48
          : r < 0.66
            ? 1.65 + Math.random() * 2.4
            : r < 0.9
              ? 4.05 + Math.random() * 5.8
              : 10.2 + Math.random() * 14.0;
      crashPointRef.current = Number(targetCrash.toFixed(2));

      setPhase('flying');
      setCrowdTrend('falling');
      let flightStart: number | null = null;
      let lastFrameTs: number | null = null;
      let lastFeedSyncTs: number | null = null;
      let simulatedWinAccum = 0;
      let remainingCrowd = crowdTargetRef.current + userEntries.length;

      const animateFlight = (now: number) => {
        if (!isMounted) return;
        if (flightStart === null) flightStart = now;
        if (lastFrameTs === null) lastFrameTs = now;
        if (lastFeedSyncTs === null) lastFeedSyncTs = now;

        const dtSec = Math.min(0.05, Math.max(0.001, (now - lastFrameTs) / 1000));
        lastFrameTs = now;

        const elapsed = Math.max(0, (now - flightStart) / 1000);
        const nextMult = Number((1 + elapsed * 0.35 + elapsed * elapsed * 0.085).toFixed(2));
        liveMultRef.current = nextMult;

        // Direct DOM updates at 60-120fps (ZERO React re-render overhead!)
        if (multiplierTextRef.current) {
          multiplierTextRef.current.textContent = `${nextMult.toFixed(2)}x`;
        }
        const cur1 = panel1Ref.current;
        if (cur1.activeInRound && cashout1TextRef.current) {
          cashout1TextRef.current.textContent = `${(cur1.stake * nextMult).toFixed(2)} BDT`;
        }
        const cur2 = panel2Ref.current;
        if (cur2.activeInRound && cashout2TextRef.current) {
          cashout2TextRef.current.textContent = `${(cur2.stake * nextMult).toFixed(2)} BDT`;
        }

        // Smoothly raise engine hum pitch as plane climbs
        updateFlightEnginePitch(nextMult, mutedRef.current);

        // Auto Cash Out Panel 1
        if (cur1.activeInRound && cur1.autoCashOut && nextMult >= cur1.autoTarget) {
          const payout = Number((cur1.stake * cur1.autoTarget).toFixed(2));
          onUpdateBalance(Math.round(payout));
          setPanel1((prev) => ({ ...prev, activeInRound: false, cashedOutAt: cur1.autoTarget }));
          playAviatorCashout(mutedRef.current);
          setLastToast(`+${payout.toFixed(2)} BDT (${cur1.autoTarget.toFixed(2)}x)`);
          setMyBets((prev) => [
            {
              id: `my-${Date.now()}-1`,
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              bet: cur1.stake,
              multiplier: cur1.autoTarget,
              win: payout,
              crashPoint: crashPointRef.current,
            },
            ...prev.slice(0, 29),
          ]);
          livePlayersRef.current = livePlayersRef.current.map((row) =>
            row.id === `user-p1-${roundNumRef.current}`
              ? { ...row, cashedOutAt: cur1.autoTarget, win: payout }
              : row
          );
        }

        // Auto Cash Out Panel 2
        if (cur2.activeInRound && cur2.autoCashOut && nextMult >= cur2.autoTarget) {
          const payout = Number((cur2.stake * cur2.autoTarget).toFixed(2));
          onUpdateBalance(Math.round(payout));
          setPanel2((prev) => ({ ...prev, activeInRound: false, cashedOutAt: cur2.autoTarget }));
          playAviatorCashout(mutedRef.current);
          setLastToast(`+${payout.toFixed(2)} BDT (${cur2.autoTarget.toFixed(2)}x)`);
          setMyBets((prev) => [
            {
              id: `my-${Date.now()}-2`,
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              bet: cur2.stake,
              multiplier: cur2.autoTarget,
              win: payout,
              crashPoint: crashPointRef.current,
            },
            ...prev.slice(0, 29),
          ]);
          livePlayersRef.current = livePlayersRef.current.map((row) =>
            row.id === `user-p2-${roundNumRef.current}`
              ? { ...row, cashedOutAt: cur2.autoTarget, win: payout }
              : row
          );
        }

        // END-OF-FLIGHT USER DROP: Players steadily cash out every 240ms so active count drops cleanly!
        if (now - lastFeedSyncTs >= 240) {
          lastFeedSyncTs = now;
          let changed = false;
          let newlyCashed = 0;

          const updatedRoster = livePlayersRef.current.map((row) => {
            if (row.isUser || row.cashedOutAt !== null || row.targetCashout === null) return row;
            if (nextMult >= row.targetCashout) {
              changed = true;
              newlyCashed += 1;
              const winAmt = Number((row.bet * row.targetCashout).toFixed(2));
              simulatedWinAccum += winAmt;
              return { ...row, cashedOutAt: row.targetCashout, win: winAmt };
            }
            return row;
          });

          // As flight advances toward later multipliers, users exit faster (authentic crowd curve!)
          const progressRatio = Math.min(1, (nextMult - 1) / Math.max(0.4, crashPointRef.current - 1));
          const minFloor = Math.max(45, Math.floor(crowdTargetRef.current * 0.08));
          const waveDrop =
            newlyCashed * (22 + Math.floor(Math.random() * 26)) +
            Math.floor((18 + progressRatio * 72) * (0.7 + Math.random() * 0.6));

          if (remainingCrowd > minFloor) {
            remainingCrowd = Math.max(minFloor, remainingCrowd - waveDrop);
            simulatedWinAccum += waveDrop * (42 + Math.random() * 88) * Math.min(nextMult, 8) * 0.32;
            setActiveCrowdCount(remainingCrowd);
            setTotalWinBdt(Number(simulatedWinAccum.toFixed(2)));
          }

          if (changed) {
            livePlayersRef.current = updatedRoster;
            setLivePlayers(updatedRoster);
          }
        }

        // Crash check -> FLEW AWAY!
        if (nextMult >= crashPointRef.current) {
          const finalCrash = crashPointRef.current;
          liveMultRef.current = finalCrash;
          playAviatorFlyAway(mutedRef.current);

          if (panel1Ref.current.activeInRound) {
            setMyBets((prev) => [
              {
                id: `my-${Date.now()}-l1`,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                bet: panel1Ref.current.stake,
                multiplier: null,
                win: 0,
                crashPoint: finalCrash,
              },
              ...prev.slice(0, 29),
            ]);
          }
          if (panel2Ref.current.activeInRound) {
            setMyBets((prev) => [
              {
                id: `my-${Date.now()}-l2`,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                bet: panel2Ref.current.stake,
                multiplier: null,
                win: 0,
                crashPoint: finalCrash,
              },
              ...prev.slice(0, 29),
            ]);
          }

          // Crash spark burst
          const pos = lastPlanePosRef.current;
          for (let k = 0; k < 20; k++) {
            const ang = (k / 20) * Math.PI * 2;
            const spd = 95 + Math.random() * 145;
            sparksRef.current.push({
              x: pos.x + 12,
              y: pos.y - 4,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              life: 1,
              color: k % 2 === 0 ? '#FF2626' : '#FDE047',
              size: 1.8 + Math.random() * 1.8,
            });
          }

          // Round ended -> active count drops cleanly to 0 before next round climbs again!
          setActiveCrowdCount(0);
          setCrowdTrend('idle');
          setCrashedMultiplier(finalCrash);
          setPhase('crashed');
          setHistory((prev) => [finalCrash, ...prev.slice(0, 23)]);
          setPanel1((prev) => ({ ...prev, activeInRound: false }));
          setPanel2((prev) => ({ ...prev, activeInRound: false }));

          let crashStart: number | null = null;
          let crashFrameTs: number | null = null;
          const animateCrash = (tNow: number) => {
            if (!isMounted) return;
            if (crashStart === null) crashStart = tNow;
            if (crashFrameTs === null) crashFrameTs = tNow;
            const cDt = Math.min(0.05, Math.max(0.001, (tNow - crashFrameTs) / 1000));
            crashFrameTs = tNow;
            drawCanvas(finalCrash, 'crashed', elapsed, cDt);
            if (tNow - crashStart < 2100) {
              rafId = requestAnimationFrame(animateCrash);
            } else {
              startCountdown();
            }
          };
          rafId = requestAnimationFrame(animateCrash);
          return;
        }

        drawCanvas(nextMult, 'flying', elapsed, dtSec);
        rafId = requestAnimationFrame(animateFlight);
      };

      rafId = requestAnimationFrame(animateFlight);
    };

    startCountdown();

    return () => {
      isMounted = false;
      cancelAnimationFrame(rafId);
      clearInterval(crowdIntervalId);
      stopAllAviatorAudio();
    };
  }, [showSplash]);

  // Instant zero-lag manual BET / CANCEL / CASH OUT handler
  const handlePanelAction = (
    panelIdx: 1 | 2,
    state: BetPanelState,
    setState: React.Dispatch<React.SetStateAction<BetPanelState>>
  ) => {
    unlockAviatorAudio();

    // Active in flying round -> Instant CASH OUT using exact liveMultRef!
    if (phaseRef.current === 'flying' && state.activeInRound) {
      const cashMult = liveMultRef.current;
      const win = Number((state.stake * cashMult).toFixed(2));
      onUpdateBalance(Math.round(win));
      setTotalWinBdt((w) => Number((w + win).toFixed(2)));
      playAviatorCashout(mutedRef.current);
      setState((prev) => ({
        ...prev,
        activeInRound: false,
        cashedOutAt: cashMult,
      }));
      setMyBets((prev) => [
        {
          id: `my-${Date.now()}-${panelIdx}`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          bet: state.stake,
          multiplier: cashMult,
          win,
          crashPoint: crashPointRef.current,
        },
        ...prev.slice(0, 29),
      ]);

      const userId = `user-p${panelIdx}-${roundNumRef.current}`;
      const nextRoster = livePlayersRef.current.map((row) =>
        row.id === userId ? { ...row, cashedOutAt: cashMult, win } : row
      );
      livePlayersRef.current = nextRoster;
      setLivePlayers(nextRoster);

      setLastToast(
        language === 'bn'
          ? `${cashMult.toFixed(2)}x-এ +${win.toFixed(2)} BDT জিতেছেন!`
          : `Cashed out +${win.toFixed(2)} BDT at ${cashMult.toFixed(2)}x!`
      );
      return;
    }

    // Cancel queued bet
    if (state.queued) {
      playAviatorBetClick(mutedRef.current);
      setState((prev) => ({ ...prev, queued: false }));
      return;
    }

    // Queue bet for upcoming flight
    if (balanceRef.current < state.stake) {
      setLastToast(
        language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই! অনুগ্রহ করে ডিপোজিট করুন।' : 'Insufficient BDT balance!'
      );
      return;
    }

    playAviatorBetClick(mutedRef.current);
    setState((prev) => ({ ...prev, queued: true }));
  };

  const displayedPlayers = useMemo(() => {
    const source = showPrevRound ? prevRoundPlayers : livePlayers;
    return [...source].sort((a, b) => {
      if (a.isUser && !b.isUser) return -1;
      if (!a.isUser && b.isUser) return 1;
      return b.bet - a.bet;
    });
  }, [livePlayers, prevRoundPlayers, showPrevRound]);

  // Dual Bet Card matching Screenshot 2
  const renderBetPanel = (
    idx: 1 | 2,
    state: BetPanelState,
    setState: React.Dispatch<React.SetStateAction<BetPanelState>>
  ) => {
    const isCashoutReady = phase === 'flying' && state.activeInRound;
    const isQueued = state.queued;
    const cashoutRef = idx === 1 ? cashout1TextRef : cashout2TextRef;

    return (
      <div className="rounded-2xl bg-[#121417] border border-white/[0.08] p-2.5 space-y-2 shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
        <div className="grid grid-cols-12 gap-2 items-stretch">
          {/* Left Stake Stepper & Quick Chips */}
          <div className="col-span-6 flex flex-col justify-between gap-1.5">
            <div className="flex items-center justify-between bg-[#08090B] border border-white/10 rounded-full px-2 py-1.5">
              <button
                type="button"
                disabled={state.activeInRound}
                onClick={() => {
                  unlockAviatorAudio();
                  playAviatorBetClick(muted);
                  setState((p) => ({ ...p, stake: Math.max(10, p.stake - 10) }));
                }}
                aria-label="Decrease stake"
                className="w-7 h-7 rounded-full bg-white/[0.08] hover:bg-white/20 flex items-center justify-center text-white disabled:opacity-35 transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-display font-bold text-sm text-white tabular-nums">
                {state.stake.toFixed(2)}
              </span>
              <button
                type="button"
                disabled={state.activeInRound}
                onClick={() => {
                  unlockAviatorAudio();
                  playAviatorBetClick(muted);
                  setState((p) => ({ ...p, stake: Math.min(10000, p.stake + 10) }));
                }}
                aria-label="Increase stake"
                className="w-7 h-7 rounded-full bg-white/[0.08] hover:bg-white/20 flex items-center justify-center text-white disabled:opacity-35 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-1">
              {[
                { label: '50', val: 50 },
                { label: '200', val: 200 },
                { label: '1K', val: 1000 },
                { label: '10K', val: 10000 },
              ].map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  disabled={state.activeInRound}
                  onClick={() => {
                    unlockAviatorAudio();
                    playAviatorBetClick(muted);
                    setState((p) => ({ ...p, stake: chip.val }));
                  }}
                  className={`py-1 rounded-full text-[11px] font-display font-semibold tabular-nums transition-colors border ${
                    state.stake === chip.val
                      ? 'bg-white/20 border-white/25 text-white'
                      : 'bg-[#090A0C] border-white/[0.06] text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right Big Green BET / Red CANCEL / Amber CASH OUT Button */}
          <div className="col-span-6">
            <button
              type="button"
              onClick={() => handlePanelAction(idx, state, setState)}
              className={`relative overflow-hidden w-full h-full min-h-[68px] rounded-2xl font-display font-bold flex flex-col items-center justify-center active:scale-[0.98] transition-all border ${
                isCashoutReady
                  ? 'bg-gradient-to-b from-[#F59E0B] via-[#EA580C] to-[#C2410C] text-white border-amber-300 shadow-[0_0_24px_rgba(245,158,11,0.55)]'
                  : isQueued
                    ? 'bg-gradient-to-b from-[#E11D48] to-[#9F1239] text-white border-rose-400/60 shadow-[0_0_16px_rgba(225,29,72,0.4)]'
                    : 'bg-gradient-to-b from-[#46B800] via-[#3AA300] to-[#2D8200] text-white border-[#6EE324]/50 shadow-[0_4px_16px_rgba(58,163,0,0.38)]'
              }`}
            >
              {isCashoutReady && (
                <div
                  className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-jaya-shimmer pointer-events-none"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 text-xs uppercase tracking-wider font-extrabold leading-tight">
                {isCashoutReady ? 'CASH OUT' : isQueued ? 'CANCEL' : 'BET'}
              </span>
              {isCashoutReady ? (
                <span
                  key="cashout-amt"
                  translate="no"
                  ref={(el) => {
                    cashoutRef.current = el;
                    if (el) {
                      el.textContent = `${(state.stake * liveMultRef.current).toFixed(2)} BDT`;
                    }
                  }}
                  className="relative z-10 text-base sm:text-lg font-extrabold tabular-nums leading-tight mt-0.5"
                />
              ) : (
                <span
                  key="bet-amt"
                  className="relative z-10 text-base sm:text-lg font-extrabold tabular-nums leading-tight mt-0.5"
                >
                  {isQueued
                    ? phase === 'flying'
                      ? 'Next Round'
                      : 'Waiting...'
                    : `${state.stake.toFixed(2)} BDT`}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Bottom Autoplay & Auto Cash Out Pills */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              unlockAviatorAudio();
              playAviatorBetClick(muted);
              setState((p) => ({ ...p, autoplay: !p.autoplay }));
            }}
            className={`py-1.5 px-3 rounded-full text-xs font-medium flex items-center justify-center gap-1.5 border transition-colors ${
              state.autoplay
                ? 'bg-[#3AA300]/25 border-[#4ADE80]/60 text-emerald-200'
                : 'bg-[#2A2C31] border-white/[0.06] text-slate-200 hover:bg-[#35383E]'
            }`}
          >
            <RotateCw className={`w-3.5 h-3.5 ${state.autoplay ? 'animate-spin' : ''}`} />
            <span>Autoplay</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                unlockAviatorAudio();
                playAviatorBetClick(muted);
                setState((p) => ({ ...p, autoCashOut: !p.autoCashOut }));
              }}
              className={`flex-1 py-1.5 px-2.5 rounded-full text-xs font-medium border transition-colors truncate ${
                state.autoCashOut
                  ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                  : 'bg-[#2A2C31] border-white/[0.06] text-slate-200 hover:bg-[#35383E]'
              }`}
            >
              Auto Cash Out
            </button>
            {state.autoCashOut && (
              <input
                type="number"
                step="0.1"
                min="1.1"
                max="100"
                value={state.autoTarget}
                onChange={(e) =>
                  setState((p) => ({
                    ...p,
                    autoTarget: Math.max(1.1, Number(e.target.value) || 2.0),
                  }))
                }
                aria-label="Auto cash out multiplier"
                className="w-13 py-1 px-1.5 rounded-full bg-[#090A0C] border border-amber-400/50 text-xs text-center text-white font-display font-bold tabular-nums"
              />
            )}
          </div>
        </div>
      </div>
    );
  };

  // Stage 1: Full-screen Aviator STUDIO Splash Screen
  if (showSplash) {
    return (
      <AviatorStudioSplash
        progress={splashProgress}
        onSkip={() => {
          unlockAviatorAudio();
          setShowSplash(false);
        }}
      />
    );
  }

  return (
    <div className="w-full h-[100dvh] bg-[#040B12] text-white flex flex-col overflow-hidden select-none">
      <div className="w-full max-w-[520px] mx-auto h-full flex flex-col bg-[#040B12] relative border-x border-white/[0.04]">
        {/* Top Sticky Aviator Header */}
        <header className="h-11 px-3 bg-[#061522] border-b border-white/[0.07] flex items-center justify-between gap-2 shrink-0 z-20">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                stopAllAviatorAudio();
                onClose();
              }}
              aria-label={language === 'bn' ? 'ফিরে যান' : 'Back to Home'}
              className="w-7 h-7 rounded-lg bg-white/[0.06] hover:bg-white/15 flex items-center justify-center text-slate-200 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <AviatorScriptWordmark className="text-[22px]" />
          </div>

          <span className="text-xs font-display font-medium text-slate-200/90 tabular-nums">
            {clockText}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (onOpenDeposit) {
                  stopAllAviatorAudio();
                  onOpenDeposit();
                }
              }}
              className="flex items-center gap-1 font-display font-bold text-xs sm:text-sm tabular-nums hover:brightness-110 transition-all"
              title={language === 'bn' ? 'ডিপোজিট করুন' : 'Deposit'}
            >
              <span className="text-[#4ADE80]">
                {balance.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </span>
              <span className="text-white/90 font-semibold">BDT</span>
            </button>
            <button
              type="button"
              onClick={() => {
                unlockAviatorAudio();
                setMuted((m) => !m);
              }}
              aria-label={muted ? 'Unmute Sound' : 'Mute Sound'}
              className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center text-slate-200 transition-colors"
            >
              {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Aviator Menu"
              className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-white/90 transition-colors"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* Multiplier History Strip + Expandable Chevron */}
        <div className="relative bg-[#040E18] border-b border-white/[0.06] shrink-0 z-20">
          <div className="px-2.5 h-8 flex items-center gap-2">
            <div className="flex-1 flex items-center gap-3 overflow-x-auto no-scrollbar pr-2">
              {history.map((val, i) => (
                <span
                  key={`${i}-${val}`}
                  className={`font-display font-bold text-xs tabular-nums shrink-0 ${getHistoryColorClass(
                    val
                  )}`}
                >
                  {val.toFixed(2)}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setHistoryExpanded((e) => !e)}
              aria-label="Toggle round history"
              className="w-7 h-6 rounded-md bg-white/[0.06] hover:bg-white/15 flex items-center justify-center text-slate-300 shrink-0 transition-colors"
            >
              {historyExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>

          {historyExpanded && (
            <div className="px-3 pb-3 pt-2 bg-[#071522] border-t border-white/10 shadow-2xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  {language === 'bn' ? 'সাম্প্রতিক রাউন্ড হিস্ট্রি' : 'Round History'}
                </span>
                <span className="text-[10px] text-slate-400">
                  {history.length} {language === 'bn' ? 'রাউন্ড' : 'rounds'}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {history.map((val, i) => (
                  <span
                    key={`exp-${i}-${val}`}
                    className={`px-2 py-0.5 rounded-full bg-black/45 border border-white/10 font-display font-bold text-[11px] tabular-nums ${getHistoryColorClass(
                      val
                    )}`}
                  >
                    {val.toFixed(2)}x
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Slide-down Settings Menu */}
        {menuOpen && (
          <div className="absolute top-11 right-2.5 z-40 w-60 rounded-2xl bg-[#0B1722] border border-white/15 shadow-2xl p-2.5 space-y-1.5 animate-jaya-win-pop">
            <button
              type="button"
              onClick={() => {
                unlockAviatorAudio();
                setMuted((m) => !m);
              }}
              className="w-full px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/10 flex items-center justify-between text-xs font-medium"
            >
              <span className="flex items-center gap-2">
                {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
                <span>{language === 'bn' ? 'সাউন্ড ইফেক্ট' : 'Sound Effects'}</span>
              </span>
              <span className={muted ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                {muted ? 'OFF' : 'ON'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setVoiceEnabled((v) => !v)}
              className="w-full px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/10 flex items-center justify-between text-xs font-medium"
            >
              <span>{language === 'bn' ? '১-২-৩ ভয়েস কাউন্টডাউন' : '1-2-3 Voice Countdown'}</span>
              <span className={voiceEnabled ? 'text-emerald-400 font-bold' : 'text-slate-400 font-bold'}>
                {voiceEnabled ? 'ON' : 'OFF'}
              </span>
            </button>

            {onOpenDeposit && (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  stopAllAviatorAudio();
                  onOpenDeposit();
                }}
                className="w-full px-3 py-2 rounded-xl bg-[#38A800]/20 hover:bg-[#38A800]/30 border border-[#4ADE80]/30 flex items-center gap-2 text-xs font-bold text-emerald-300"
              >
                <Wallet className="w-4 h-4" />
                <span>{language === 'bn' ? 'ব্যালেন্স ডিপোজিট করুন' : 'Deposit BDT'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setMechanicsOpen(true);
              }}
              className="w-full px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/10 flex items-center gap-2 text-xs font-medium text-slate-200"
            >
              <ShieldCheck className="w-4 h-4 text-[#4ADE80]" />
              <span>Game Mechanics</span>
            </button>

            <button
              type="button"
              onClick={() => {
                stopAllAviatorAudio();
                onClose();
              }}
              className="w-full px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/25 flex items-center gap-2 text-xs font-bold text-rose-300"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{language === 'bn' ? 'হোম পেইজে ফিরুন' : 'Back to Home'}</span>
            </button>
          </div>
        )}

        {/* Scrollable Full-Screen Body */}
        <div className="flex-1 overflow-y-auto no-scrollbar">
          {/* Starry Night-Sky Flight Arena */}
          <div className="relative h-[255px] sm:h-[280px] w-full overflow-hidden bg-[#030C16]">
            <canvas ref={canvasRef} className="w-full h-full block" />

            {/* Center Dynamic Overlay: 1 -> 2 -> 3 Countdown OR Live 60fps Multiplier OR FLEW AWAY! */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-4 text-center">
              {phase === 'countdown' && (
                <div className="flex flex-col items-center">
                  <span className="text-[11px] uppercase tracking-[0.22em] text-sky-300/90 font-display font-bold mb-1">
                    {language === 'bn' ? 'ফ্লাইট শুরু হচ্ছে...' : 'GET READY FOR TAKEOFF'}
                  </span>
                  <div
                    key={countdownStep}
                    className="w-20 h-20 rounded-full border-2 border-[#FF2626]/85 bg-black/55 backdrop-blur-xs flex items-center justify-center shadow-[0_0_32px_rgba(255,38,38,0.5)] animate-jaya-win-pop"
                  >
                    <span className="font-display font-black text-5xl text-white tabular-nums drop-shadow-[0_0_16px_rgba(255,38,38,0.8)]">
                      {countdownStep}
                    </span>
                  </div>
                  <div className="mt-3 w-40 h-1.5 rounded-full bg-white/15 overflow-hidden">
                    <div
                      ref={countdownBarRef}
                      className="h-full rounded-full bg-gradient-to-r from-[#DC2626] via-[#FF3838] to-[#FACC15]"
                      style={{ width: '0%' }}
                    />
                  </div>
                </div>
              )}

              {phase === 'flying' && (
                <span
                  key="flying-mult"
                  translate="no"
                  ref={(el) => {
                    multiplierTextRef.current = el;
                    if (el) {
                      el.textContent = `${liveMultRef.current.toFixed(2)}x`;
                    }
                  }}
                  className="font-display font-extrabold text-[54px] sm:text-[64px] leading-none text-white tabular-nums tracking-tight drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)]"
                />
              )}

              {phase === 'crashed' && (
                <div className="flex flex-col items-center animate-jaya-win-pop">
                  <span className="text-sm sm:text-base font-display font-extrabold uppercase tracking-[0.18em] text-[#FF3B3B] drop-shadow">
                    FLEW AWAY!
                  </span>
                  <span className="font-display font-extrabold text-[52px] sm:text-[62px] leading-none text-[#FF2626] tabular-nums mt-1 drop-shadow-[0_4px_22px_rgba(255,38,38,0.55)]">
                    {crashedMultiplier.toFixed(2)}x
                  </span>
                </div>
              )}
            </div>

            {lastToast && (
              <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1 rounded-full bg-[#38A800] border border-[#86EFAC]/50 text-white text-xs font-bold shadow-lg whitespace-nowrap animate-jaya-win-pop">
                {lastToast}
              </div>
            )}
          </div>

          {/* Dual Independent Bet Controls */}
          <div className="px-2.5 pt-2.5 pb-3 space-y-2.5 bg-[#05070A]">
            {renderBetPanel(1, panel1, setPanel1)}
            {renderBetPanel(2, panel2, setPanel2)}
          </div>

          {/* Live Multiplayer Players Table Section */}
          <section className="px-2.5 pt-1 pb-4 bg-[#05070A]">
            {/* Segmented Tab Bar */}
            <div className="bg-[#14161A] border border-white/[0.06] rounded-full p-0.5 grid grid-cols-3 text-xs font-semibold">
              {(
                [
                  { id: 'all', label: 'All Bets' },
                  { id: 'my', label: 'My Bets' },
                  { id: 'top', label: 'Top Wins' },
                ] as const
              ).map((tab) => {
                const active = feedTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFeedTab(tab.id)}
                    className={`py-1.5 rounded-full transition-colors ${
                      active
                        ? 'bg-[#2C2F36] text-white font-bold shadow-xs'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {feedTab === 'all' && (
              <>
                <div className="mt-3 mb-2 px-1 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs sm:text-sm font-display font-bold text-white tabular-nums">
                      Total Bets {totalCrowdTarget.toLocaleString()}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold tabular-nums ${
                        crowdTrend === 'rising'
                          ? 'text-emerald-400'
                          : crowdTrend === 'falling'
                            ? 'text-amber-300'
                            : 'text-slate-400'
                      }`}
                    >
                      {crowdTrend === 'rising' && <TrendingUp className="w-3.5 h-3.5" />}
                      {crowdTrend === 'falling' && <TrendingDown className="w-3.5 h-3.5" />}
                      <span>
                        {activeCrowdCount.toLocaleString()}{' '}
                        {language === 'bn' ? 'খেলছে' : 'playing'}
                      </span>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPrevRound((p) => !p)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium flex items-center gap-1 border transition-colors shrink-0 ${
                      showPrevRound
                        ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                        : 'bg-[#17191E] border-white/10 text-slate-200 hover:bg-[#22252C]'
                    }`}
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>Previous Round</span>
                  </button>
                </div>

                <div className="grid grid-cols-12 px-2 py-1.5 text-[11px] text-slate-400 border-b border-white/[0.06]">
                  <span className="col-span-4">Player</span>
                  <span className="col-span-5 text-center">Bet BDT &nbsp; X</span>
                  <span className="col-span-3 text-right">Win BDT</span>
                </div>

                {/* Memoized Live Players Rows */}
                <LivePlayersRows rows={displayedPlayers} />
              </>
            )}

            {feedTab === 'my' && (
              <div className="mt-2">
                <div className="grid grid-cols-12 px-2 py-1.5 text-[11px] text-slate-400 border-b border-white/[0.06]">
                  <span className="col-span-3">Time</span>
                  <span className="col-span-4 text-center">Bet BDT</span>
                  <span className="col-span-2 text-center">X</span>
                  <span className="col-span-3 text-right">Win BDT</span>
                </div>
                {myBets.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-400">
                    {language === 'bn'
                      ? 'এখনো কোনো বেট প্লেস করেননি। উপরের সবুজ BET বাটনে ক্লিক করে খেলা শুরু করুন!'
                      : 'No bets placed yet this session. Tap BET above to join the next takeoff!'}
                  </div>
                ) : (
                  <div className="divide-y divide-white/[0.05]">
                    {myBets.map((item) => (
                      <div
                        key={item.id}
                        className={`grid grid-cols-12 items-center px-2 py-2 text-xs tabular-nums ${
                          item.win > 0 ? 'bg-[#173413]' : 'bg-[#0C0E12]'
                        }`}
                      >
                        <span className="col-span-3 text-slate-300">{item.time}</span>
                        <span className="col-span-4 text-center text-white font-medium">
                          {item.bet.toFixed(2)}
                        </span>
                        <span className="col-span-2 text-center">
                          {item.multiplier ? (
                            <span className="px-1.5 py-0.5 rounded-full bg-[#3EA609] text-white text-[10px] font-bold">
                              {item.multiplier.toFixed(2)}x
                            </span>
                          ) : (
                            <span className="text-rose-400 text-[10px] font-bold">
                              {item.crashPoint.toFixed(2)}x
                            </span>
                          )}
                        </span>
                        <span
                          className={`col-span-3 text-right font-display font-bold ${
                            item.win > 0 ? 'text-emerald-300' : 'text-slate-500'
                          }`}
                        >
                          {item.win > 0 ? item.win.toFixed(2) : '0.00'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {feedTab === 'top' && (
              <div className="mt-2 divide-y divide-white/[0.05]">
                {TOP_WINS_DATA.map((item) => (
                  <div
                    key={item.id}
                    className="px-2.5 py-2 bg-[#0E1319] flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <PilotAvatar idx={item.avatarIdx} />
                      <div className="min-w-0">
                        <div className="font-semibold text-white truncate">{item.name}</div>
                        <div className="text-[10px] text-slate-400 tabular-nums">
                          Bet {item.bet.toLocaleString()} BDT · Max {item.roundMax.toFixed(2)}x
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 tabular-nums">
                      <span className="px-2 py-0.5 rounded-full bg-[#3EA609] text-white font-display font-bold text-[10px]">
                        {item.multiplier.toFixed(2)}x
                      </span>
                      <span className="font-display font-bold text-emerald-300 text-xs">
                        {item.win.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Authentic Game Mechanics Footer Strip */}
            <div className="mt-4 pt-3 pb-1 px-1 border-t border-white/[0.08] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <ShieldCheck className="w-4 h-4 text-[#4ADE80] shrink-0" />
                <button
                  type="button"
                  onClick={() => setMechanicsOpen(true)}
                  className="underline underline-offset-2 hover:text-white transition-colors"
                >
                  Game Mechanics
                </button>
                <span className="text-slate-400 text-[11px]">Version 1.0.1</span>
              </div>
              <AviatorStudioLogoEmblem size="sm" />
            </div>
          </section>
        </div>

        {/* Sticky Bottom Live Summary Bar */}
        <footer className="h-12 px-3.5 bg-[#050608] border-t border-white/10 flex items-center justify-between shrink-0 z-20">
          <div className="leading-tight">
            <div className="text-[10px] text-slate-400">Total Bets</div>
            <div className="font-display font-bold text-sm text-white tabular-nums flex items-center gap-1.5">
              <span>
                {activeCrowdCount.toLocaleString()}/{totalCrowdTarget.toLocaleString()}
              </span>
              {crowdTrend === 'rising' && (
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              )}
              {crowdTrend === 'falling' && (
                <TrendingDown className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              )}
            </div>
          </div>
          <div className="leading-tight text-right">
            <div className="text-[10px] text-slate-400">Total Win BDT</div>
            <div className="font-display font-bold text-sm text-white tabular-nums">
              {totalWinBdt.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </div>
          </div>
        </footer>

        {/* Game Mechanics Modal */}
        {mechanicsOpen && (
          <div className="absolute inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-sm rounded-2xl bg-[#0C1520] border border-white/15 p-4 space-y-3 shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#4ADE80]" />
                  <h3 className="font-display font-bold text-sm text-white">
                    Aviator Studio · Game Mechanics
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setMechanicsOpen(false)}
                  className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {language === 'bn'
                  ? 'প্রতিটি রাউন্ডে ১-২-৩ কাউন্টডাউনের পর প্লেন উড্ডয়ন শুরু করে এবং মাল্টিপ্লায়ার বাড়তে থাকে। প্লেন উড়ে যাওয়ার আগেই CASH OUT বাটনে চাপ দিলে আপনার বেটের সাথে বর্তমান মাল্টিপ্লায়ার গুণ হয়ে ব্যালেন্সে যোগ হবে।'
                  : 'After the 1-2-3 countdown, the plane takes off and the multiplier climbs continuously. Tap CASH OUT before the plane flies away to lock in your stake multiplied by the current odds.'}
              </p>
              <button
                type="button"
                onClick={() => setMechanicsOpen(false)}
                className="w-full py-2 rounded-xl bg-[#38A800] hover:bg-[#44C400] text-white font-display font-bold text-xs"
              >
                {language === 'bn' ? 'বুঝেছি' : 'Got It'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
