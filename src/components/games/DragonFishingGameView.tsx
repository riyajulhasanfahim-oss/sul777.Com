import React, { useEffect, useRef, useState } from 'react';
import { Crosshair, Sparkles, Wallet, X } from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';
import { playArcadeSound } from '../../utils/gameEffects';
import { SoundToggleButton } from './ArcadeEffects';

interface DragonFishingGameViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onOpenDeposit: () => void;
  onClose: () => void;
}

interface FishEntity {
  id: number;
  name: string;
  x: number;
  y: number;
  vx: number;
  radius: number;
  mult: number;
  color: string;
  glow: string;
  isBoss?: boolean;
}

interface ShotEffect {
  id: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  hitText?: string;
  createdAt: number;
}

interface BubbleParticle {
  x: number;
  y: number;
  r: number;
  vy: number;
  alpha: number;
}

interface CoinBurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  createdAt: number;
}

const FISH_TYPES = [
  { name: 'Golden Dragon', radius: 30, mult: 25, color: '#FACC15', glow: '#F59E0B', isBoss: true },
  { name: 'Neon Shark', radius: 24, mult: 12, color: '#38BDF8', glow: '#0284C7' },
  { name: 'Ruby Koi', radius: 19, mult: 6, color: '#FB7185', glow: '#E11D48' },
  { name: 'Emerald Turtle', radius: 18, mult: 4, color: '#34D399', glow: '#059669' },
  { name: 'Pearl Fish', radius: 14, mult: 2, color: '#FDE047', glow: '#CA8A04' },
];

export const DragonFishingGameView: React.FC<DragonFishingGameViewProps> = ({
  game,
  language,
  balance,
  onUpdateBalance,
  onOpenDeposit,
  onClose,
}) => {
  const [cannonPower, setCannonPower] = useState(20);
  const [autoFire, setAutoFire] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [sessionWin, setSessionWin] = useState(0);
  const [muted, setMuted] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fishRef = useRef<FishEntity[]>([]);
  const shotsRef = useRef<ShotEffect[]>([]);
  const bubblesRef = useRef<BubbleParticle[]>([]);
  const particlesRef = useRef<CoinBurstParticle[]>([]);
  const cannonAngleRef = useRef<number>(-Math.PI / 2);
  const balanceRef = useRef(balance);
  const powerRef = useRef(cannonPower);
  const mutedRef = useRef(muted);
  balanceRef.current = balance;
  powerRef.current = cannonPower;
  mutedRef.current = muted;

  const spawnFish = (idSeed: number, width: number, height: number): FishEntity => {
    const t = FISH_TYPES[Math.floor(Math.random() * FISH_TYPES.length)];
    const fromLeft = Math.random() > 0.5;
    const speed = t.isBoss ? 1.15 : 1.3 + Math.random() * 1.4;
    return {
      id: idSeed,
      name: t.name,
      x: fromLeft ? -40 : width + 40,
      y: 44 + Math.random() * (height - 120),
      vx: fromLeft ? speed : -speed,
      radius: t.radius,
      mult: t.mult,
      color: t.color,
      glow: t.glow,
      isBoss: t.isBoss,
    };
  };

  const fireAtPoint = (targetX: number, targetY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (balanceRef.current < powerRef.current) {
      setStatusMsg(language === 'bn' ? 'ব্যালেন্স কম! ডিপোজিট করুন' : 'Low balance! Deposit to shoot');
      return;
    }

    onUpdateBalance(-powerRef.current);
    playArcadeSound('laser', mutedRef.current);
    const cx = canvas.width / 2;
    const cy = canvas.height - 20;
    cannonAngleRef.current = Math.atan2(targetY - cy, targetX - cx);

    // Check fish collision near target point
    let hitFish: FishEntity | null = null;
    for (const f of fishRef.current) {
      const dist = Math.hypot(f.x - targetX, f.y - targetY);
      if (dist <= f.radius + 20) {
        hitFish = f;
        break;
      }
    }

    let hitText = '';
    if (hitFish) {
      const catchChance = hitFish.isBoss ? 0.34 : hitFish.mult >= 10 ? 0.45 : 0.68;
      if (Math.random() <= catchChance) {
        const win = powerRef.current * hitFish.mult;
        onUpdateBalance(win);
        setSessionWin((w) => w + win);
        hitText = `+৳${win}`;
        playArcadeSound(hitFish.isBoss || win >= powerRef.current * 10 ? 'bigwin' : 'win', mutedRef.current);
        setStatusMsg(
          language === 'bn'
            ? `${hitFish.name} ধরা পড়েছে! +৳${win}`
            : `Caught ${hitFish.name}! +৳${win}`
        );

        // Spawn radiant coin burst particles at hit location
        const now = performance.now();
        for (let i = 0; i < 14; i++) {
          const angle = (i / 14) * Math.PI * 2 + Math.random() * 0.3;
          const speed = 1.4 + Math.random() * 2.5;
          particlesRef.current.push({
            x: hitFish.x,
            y: hitFish.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.6,
            color: i % 2 === 0 ? '#FACC15' : hitFish.color,
            createdAt: now,
          });
        }

        fishRef.current = fishRef.current.filter((item) => item.id !== hitFish!.id);
        fishRef.current.push(spawnFish(Date.now() + Math.random(), canvas.width, canvas.height));
      } else {
        hitText = 'HIT!';
      }
    }

    shotsRef.current.push({
      id: Date.now() + Math.random(),
      x1: cx,
      y1: cy,
      x2: targetX,
      y2: targetY,
      hitText,
      createdAt: performance.now(),
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    fishRef.current = Array.from({ length: 9 }, (_, i) =>
      spawnFish(i + 1, canvas.width, canvas.height)
    );
    fishRef.current.forEach((f, idx) => {
      f.x = 40 + ((idx * 55) % (canvas.width - 80));
    });

    bubblesRef.current = Array.from({ length: 22 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 1.5 + Math.random() * 3.5,
      vy: 0.35 + Math.random() * 0.65,
      alpha: 0.2 + Math.random() * 0.45,
    }));

    let rafId = 0;
    const render = (now: number) => {
      const w = canvas.width;
      const h = canvas.height;

      // Deep bioluminescent ocean gradient
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#053359');
      bg.addColorStop(0.55, '#031E38');
      bg.addColorStop(1, '#020E1E');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Shimmering underwater caustic light rays
      ctx.save();
      for (let i = 0; i < 5; i++) {
        const sway = Math.sin(now / 1200 + i) * 14;
        const rx = 45 + i * 90 + sway;
        const rayGrad = ctx.createLinearGradient(rx, 0, rx + 30, h * 0.88);
        rayGrad.addColorStop(0, 'rgba(56, 189, 248, 0.19)');
        rayGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(rx - 16, 0);
        ctx.lineTo(rx + 26, 0);
        ctx.lineTo(rx + 88, h * 0.88);
        ctx.lineTo(rx - 30, h * 0.88);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Rising bioluminescent ocean bubbles
      bubblesRef.current.forEach((b) => {
        b.y -= b.vy;
        if (b.y < -8) {
          b.y = h + 8;
          b.x = Math.random() * w;
        }
        ctx.save();
        ctx.strokeStyle = `rgba(186, 230, 253, ${b.alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(b.x + Math.sin(now / 500 + b.y / 20) * 1.5, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // Move & draw fishes
      fishRef.current = fishRef.current.map((f) => {
        const nextX = f.x + f.vx;
        const nextY = f.y + Math.sin(now / 450 + f.id) * 0.45;
        if (nextX < -70 || nextX > w + 70) {
          return spawnFish(Date.now() + Math.random(), w, h);
        }
        return { ...f, x: nextX, y: nextY };
      });

      fishRef.current.forEach((f) => {
        ctx.save();
        ctx.translate(f.x, f.y);
        if (f.vx < 0) ctx.scale(-1, 1);

        ctx.shadowColor = f.glow;
        ctx.shadowBlur = f.isBoss ? 24 : 12;

        // Golden Dragon aura ring & shimmering dorsal crest
        if (f.isBoss) {
          ctx.save();
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(0, 0, f.radius + 9, f.radius * 0.72 + 6, 0, 0, Math.PI * 2);
          ctx.stroke();

          // Crown horns
          ctx.fillStyle = '#FDE047';
          ctx.beginPath();
          ctx.moveTo(f.radius * 0.25, -f.radius * 0.52);
          ctx.lineTo(f.radius * 0.05, -f.radius * 0.95);
          ctx.lineTo(f.radius * 0.48, -f.radius * 0.48);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // Body
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, f.radius, f.radius * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();

        // Top fin shimmer
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.ellipse(0, -f.radius * 0.2, f.radius * 0.65, f.radius * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();

        // Tail
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.moveTo(-f.radius + 4, 0);
        ctx.lineTo(-f.radius - 13, -f.radius * 0.5);
        ctx.lineTo(-f.radius - 13, f.radius * 0.5);
        ctx.closePath();
        ctx.fill();

        // Eye
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.arc(f.radius * 0.48, -f.radius * 0.12, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Multiplier badge tag
        ctx.fillStyle = f.isBoss ? '#FDE047' : '#FEF08A';
        ctx.font = 'bold 10px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(f.isBoss ? `👑 ${f.mult}x` : `${f.mult}x`, f.x, f.y - f.radius * 0.78);
      });

      // Draw caught coin explosion particles
      particlesRef.current = particlesRef.current.filter((p) => now - p.createdAt < 650);
      particlesRef.current.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.06;
        const alpha = 1 - (now - p.createdAt) / 650;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Draw active twin-core plasma laser shots & expanding shockwave rings
      shotsRef.current = shotsRef.current.filter((s) => now - s.createdAt < 450);
      shotsRef.current.forEach((s) => {
        const progress = (now - s.createdAt) / 450;
        const alpha = 1 - progress;
        ctx.save();

        // Outer amber halo beam
        ctx.strokeStyle = `rgba(250, 204, 21, ${alpha * 0.85})`;
        ctx.lineWidth = 6;
        ctx.shadowColor = '#FACC15';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();

        // White-hot inner core beam
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();

        // Expanding cyan electric shockwave ring
        ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(s.x2, s.y2, 10 + progress * 28, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = `rgba(56, 189, 248, ${alpha * 0.45})`;
        ctx.beginPath();
        ctx.arc(s.x2, s.y2, 16 * (1 - progress * 0.4), 0, Math.PI * 2);
        ctx.fill();

        if (s.hitText) {
          ctx.fillStyle = s.hitText.startsWith('+') ? '#4ADE80' : '#FEF08A';
          ctx.font = 'bold 15px Outfit, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(s.hitText, s.x2, s.y2 - 14 - progress * 10);
        }
        ctx.restore();
      });

      // Bottom Golden Laser Cannon
      ctx.save();
      ctx.translate(w / 2, h - 16);
      ctx.rotate(cannonAngleRef.current + Math.PI / 2);
      ctx.fillStyle = '#F59E0B';
      ctx.shadowColor = '#FDE047';
      ctx.shadowBlur = 16;
      ctx.fillRect(-7, -28, 14, 28);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(-3, -28, 6, 22);
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    if (!autoFire) return;
    const timer = window.setInterval(() => {
      const target = fishRef.current[Math.floor(Math.random() * fishRef.current.length)];
      if (target && target.x > 30 && target.x < 390) {
        fireAtPoint(target.x, target.y);
      }
    }, 850);
    return () => window.clearInterval(timer);
  }, [autoFire]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    fireAtPoint((e.clientX - rect.left) * scaleX, (e.clientY - rect.top) * scaleY);
  };

  return (
    <div className="w-full max-w-lg rounded-2xl bg-[#03192C] text-white shadow-[0_0_40px_rgba(14,165,233,0.45)] border-2 border-cyan-400/60 overflow-hidden flex flex-col">
      {/* Glowing Header */}
      <div className="px-3.5 py-2.5 bg-gradient-to-r from-[#042F4B] via-[#07507A] to-[#042F4B] border-b border-cyan-400/35 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
          <span className="font-display font-extrabold text-sm sm:text-base text-cyan-100 drop-shadow-[0_0_8px_rgba(56,189,248,0.45)] truncate">
            {game.title}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <SoundToggleButton muted={muted} onToggle={() => setMuted((m) => !m)} />
          <button
            type="button"
            onClick={onOpenDeposit}
            className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 hover:brightness-110 text-white text-xs font-bold flex items-center gap-1 shadow-[0_0_12px_rgba(16,185,129,0.45)]"
          >
            <Wallet className="w-3.5 h-3.5" />
            <span className="tabular-nums">+ ৳{balance.toLocaleString()}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Interactive Ocean Canvas */}
      <div className="relative bg-[#020E1E]">
        <canvas
          ref={canvasRef}
          width={420}
          height={310}
          onClick={handleCanvasClick}
          className="w-full h-[290px] sm:h-[310px] block cursor-crosshair"
        />
        <div className="absolute top-2 left-2.5 px-2.5 py-1 rounded-md bg-black/55 border border-cyan-400/35 text-[11px] text-cyan-200 pointer-events-none">
          {language === 'bn' ? 'মাছের ওপর ট্যাপ করে গুলি করুন!' : 'Tap any fish to fire laser!'}
        </div>
        {sessionWin > 0 && (
          <div className="animate-jaya-win-pop absolute top-2 right-2.5 px-2.5 py-1 rounded-md bg-gradient-to-r from-emerald-500 to-green-600 text-white font-display font-bold text-xs tabular-nums shadow-[0_0_14px_rgba(16,185,129,0.75)] pointer-events-none">
            WIN ৳{sessionWin.toLocaleString()}
          </div>
        )}
      </div>

      {/* Cannon Controls */}
      <div className="p-3 bg-[#041F36] border-t border-cyan-400/35 space-y-2.5 shrink-0">
        {statusMsg && (
          <div className="rounded-lg bg-cyan-950/80 border border-cyan-400/40 px-3 py-1.5 text-center text-xs font-bold text-amber-300 shadow-[0_0_10px_rgba(34,211,238,0.2)]">
            {statusMsg}
          </div>
        )}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {[10, 20, 50, 100].map((pwr) => (
              <button
                key={pwr}
                type="button"
                onClick={() => {
                  setCannonPower(pwr);
                  playArcadeSound('chip', muted);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-display font-bold tabular-nums transition-all ${
                  cannonPower === pwr
                    ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#03192C] shadow-[0_0_12px_rgba(250,204,21,0.7)]'
                    : 'bg-white/10 text-cyan-100 hover:bg-white/20'
                }`}
              >
                ৳{pwr}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setAutoFire((a) => !a);
              playArcadeSound('chip', muted);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition-all ${
              autoFire
                ? 'bg-gradient-to-r from-emerald-400 to-green-500 border-emerald-200 text-[#03192C] shadow-[0_0_14px_rgba(52,211,153,0.75)]'
                : 'bg-white/10 border-cyan-400/40 text-cyan-100 hover:bg-white/15'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span>{autoFire ? 'AUTO ON' : 'AUTO LOCK'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
