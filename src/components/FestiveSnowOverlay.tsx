import React, { useEffect, useState } from 'react';

type ParticleKind = 'snow' | 'flake' | 'tree' | 'envelope' | 'spark';

interface FestiveParticle {
  id: number;
  kind: ParticleKind;
  left: string;
  size: number;
  duration: string;
  delay: string;
  swayClass: string;
  opacity: number;
}

// Curated lightweight GPU-composited particle distribution (~26 particles)
// Keeps 60fps on budget Android phones while filling the screen richly.
const PARTICLES: FestiveParticle[] = [
  { id: 1, kind: 'tree', left: '6%', size: 22, duration: '9.5s', delay: '-1.2s', swayClass: 'animate-sul-sway-a', opacity: 0.92 },
  { id: 2, kind: 'snow', left: '12%', size: 6, duration: '6.8s', delay: '-3.1s', swayClass: 'animate-sul-sway-b', opacity: 0.85 },
  { id: 3, kind: 'flake', left: '19%', size: 13, duration: '8.4s', delay: '-0.6s', swayClass: 'animate-sul-sway-a', opacity: 0.8 },
  { id: 4, kind: 'spark', left: '25%', size: 11, duration: '7.2s', delay: '-4.2s', swayClass: 'animate-sul-sway-b', opacity: 0.9 },
  { id: 5, kind: 'tree', left: '34%', size: 26, duration: '11.2s', delay: '-5.8s', swayClass: 'animate-sul-sway-b', opacity: 0.9 },
  { id: 6, kind: 'snow', left: '41%', size: 5, duration: '6.2s', delay: '-2.0s', swayClass: 'animate-sul-sway-a', opacity: 0.78 },
  { id: 7, kind: 'envelope', left: '49%', size: 18, duration: '10.6s', delay: '-6.4s', swayClass: 'animate-sul-sway-a', opacity: 0.92 },
  { id: 8, kind: 'flake', left: '56%', size: 12, duration: '8.8s', delay: '-1.9s', swayClass: 'animate-sul-sway-b', opacity: 0.82 },
  { id: 9, kind: 'snow', left: '63%', size: 7, duration: '7.5s', delay: '-4.7s', swayClass: 'animate-sul-sway-a', opacity: 0.86 },
  { id: 10, kind: 'tree', left: '72%', size: 20, duration: '10.1s', delay: '-3.4s', swayClass: 'animate-sul-sway-a', opacity: 0.9 },
  { id: 11, kind: 'spark', left: '79%', size: 10, duration: '7.9s', delay: '-0.4s', swayClass: 'animate-sul-sway-b', opacity: 0.88 },
  { id: 12, kind: 'flake', left: '86%', size: 14, duration: '9.2s', delay: '-5.1s', swayClass: 'animate-sul-sway-a', opacity: 0.82 },
  { id: 13, kind: 'snow', left: '93%', size: 6, duration: '6.9s', delay: '-2.6s', swayClass: 'animate-sul-sway-b', opacity: 0.8 },
  { id: 14, kind: 'tree', left: '90%', size: 23, duration: '12.0s', delay: '-8.2s', swayClass: 'animate-sul-sway-b', opacity: 0.88 },
  { id: 15, kind: 'snow', left: '3%', size: 5, duration: '7.4s', delay: '-5.5s', swayClass: 'animate-sul-sway-a', opacity: 0.72 },
  { id: 16, kind: 'flake', left: '16%', size: 11, duration: '9.6s', delay: '-7.3s', swayClass: 'animate-sul-sway-b', opacity: 0.75 },
  { id: 17, kind: 'envelope', left: '29%', size: 16, duration: '11.4s', delay: '-2.8s', swayClass: 'animate-sul-sway-b', opacity: 0.88 },
  { id: 18, kind: 'snow', left: '45%', size: 6, duration: '6.5s', delay: '-0.9s', swayClass: 'animate-sul-sway-a', opacity: 0.82 },
  { id: 19, kind: 'spark', left: '53%', size: 10, duration: '8.1s', delay: '-5.9s', swayClass: 'animate-sul-sway-b', opacity: 0.86 },
  { id: 20, kind: 'tree', left: '61%', size: 19, duration: '9.8s', delay: '-7.7s', swayClass: 'animate-sul-sway-a', opacity: 0.9 },
  { id: 21, kind: 'snow', left: '68%', size: 5, duration: '7.1s', delay: '-1.4s', swayClass: 'animate-sul-sway-b', opacity: 0.74 },
  { id: 22, kind: 'flake', left: '75%', size: 15, duration: '8.7s', delay: '-6.1s', swayClass: 'animate-sul-sway-a', opacity: 0.82 },
  { id: 23, kind: 'snow', left: '83%', size: 6, duration: '6.4s', delay: '-3.9s', swayClass: 'animate-sul-sway-b', opacity: 0.8 },
  { id: 24, kind: 'tree', left: '15%', size: 18, duration: '11.6s', delay: '-9.1s', swayClass: 'animate-sul-sway-a', opacity: 0.86 },
];

const MiniChristmasTree: React.FC<{ size: number }> = ({ size }) => (
  <svg
    width={size}
    height={size * 1.18}
    viewBox="0 0 32 38"
    fill="none"
    aria-hidden="true"
  >
    <rect x="13.5" y="30" width="5" height="6" rx="1" fill="#7C3F18" />
    <path d="M16 14L4 31H28L16 14Z" fill="#0E8A46" />
    <path d="M16 9L6.5 23.5H25.5L16 9Z" fill="#16A34A" />
    <path d="M16 5L9.5 16.5H22.5L16 5Z" fill="#22C55E" />
    <path
      d="M16 1L17.4 4.2L20.8 4.5L18.2 6.8L19 10.1L16 8.3L13 10.1L13.8 6.8L11.2 4.5L14.6 4.2L16 1Z"
      fill="#FFE033"
    />
    <circle cx="12" cy="21" r="1.7" fill="#FF3B5C" />
    <circle cx="20" cy="25" r="1.7" fill="#FFE033" />
    <circle cx="11" cy="27.5" r="1.5" fill="#7DD3FC" />
    <circle cx="18.5" cy="18.5" r="1.4" fill="#FFE033" />
    <circle cx="15.5" cy="25.5" r="1.4" fill="#FF3B5C" />
  </svg>
);

const SnowflakeSvg: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M12 2V22M2 12H22M4.9 4.9L19.1 19.1M19.1 4.9L4.9 19.1M12 2L9.5 4.5M12 2L14.5 4.5M12 22L9.5 19.5M12 22L14.5 19.5M2 12L4.5 9.5M2 12L4.5 14.5M22 12L19.5 9.5M22 12L19.5 14.5"
      stroke="rgba(255,255,255,0.92)"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

const RedEnvelopeSvg: React.FC<{ size: number }> = ({ size }) => (
  <svg
    width={size}
    height={size * 1.24}
    viewBox="0 0 24 30"
    fill="none"
    aria-hidden="true"
  >
    <rect x="2" y="2" width="20" height="26" rx="3" fill="#E11D48" stroke="#FDE047" strokeWidth="1.4" />
    <path d="M2 8C7 14 17 14 22 8" stroke="#FDE047" strokeWidth="1.5" fill="#BE123C" />
    <circle cx="12" cy="13" r="3.6" fill="#FDE047" />
    <text x="12" y="15.1" textAnchor="middle" fontSize="6" fontWeight="900" fill="#9F1239">
      ৳
    </text>
  </svg>
);

const SparkStarSvg: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path
      d="M10 1L12.1 7.9L19 10L12.1 12.1L10 19L7.9 12.1L1 10L7.9 7.9L10 1Z"
      fill="#FFF275"
    />
  </svg>
);

interface FestiveSnowOverlayProps {
  active: boolean;
}

export const FestiveSnowOverlay: React.FC<FestiveSnowOverlayProps> = React.memo(({ active }) => {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  if (!active || hidden) return null;

  return (
    <div
      aria-hidden="true"
      className="festive-rain-layer fixed inset-0 z-[32] pointer-events-none overflow-hidden select-none"
    >
      {PARTICLES.map((p) => (
        <span
          key={p.id}
          className="animate-sul-fall absolute -top-10 will-change-transform"
          style={{
            left: p.left,
            opacity: p.opacity,
            animationDuration: p.duration,
            animationDelay: p.delay,
          }}
        >
          <span className={`block ${p.swayClass}`}>
            {p.kind === 'tree' && <MiniChristmasTree size={p.size} />}
            {p.kind === 'flake' && <SnowflakeSvg size={p.size} />}
            {p.kind === 'envelope' && <RedEnvelopeSvg size={p.size} />}
            {p.kind === 'spark' && <SparkStarSvg size={p.size} />}
            {p.kind === 'snow' && (
              <span
                className="block rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.95)]"
                style={{ width: p.size, height: p.size }}
              />
            )}
          </span>
        </span>
      ))}
    </div>
  );
});

FestiveSnowOverlay.displayName = 'FestiveSnowOverlay';
