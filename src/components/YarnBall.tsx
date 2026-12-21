import React from 'react';

interface YarnBallProps {
  size?: number;
  /** Прогресс 0..1 для заполнения светящейся нити */
  progress?: number;
  /** Внешняя сила свечения (например, RMS аудио 0..1) */
  glow?: number;
  /** Подсветка при наведении / активности */
  active?: boolean;
  className?: string;
}

const RING_RADIUS = 46;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export const YarnBall: React.FC<YarnBallProps> = ({
  size = 96,
  progress = 0.5,
  glow,
  active = false,
  className = '',
}) => {
  const clamped = Math.max(0, Math.min(1, progress));
  const dashOffset = RING_CIRCUMFERENCE * (1 - clamped);
  const glowStyle: React.CSSProperties =
    typeof glow === 'number'
      ? ({'--yarn-glow': Math.max(0.25, Math.min(1.8, glow))} as React.CSSProperties)
      : {};

  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{width: size, height: size, ...glowStyle}}
    >
      {/* Радиальное свечение клубка */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-full transition-transform duration-300"
        style={{
          background:
            'radial-gradient(circle, rgba(255,217,138,0.42) 0%, rgba(231,183,100,0.16) 44%, transparent 72%)',
          transform: `scale(${active ? 1.12 : 1})`,
          opacity: 'calc(0.65 * var(--yarn-glow, var(--glow-strength, 1)))',
        }}
      />

      <svg
        width={size}
        height={size}
        viewBox="0 0 112 112"
        fill="none"
        aria-hidden="true"
        className="relative z-10 overflow-visible"
      >
        <defs>
          <radialGradient id="yarnCoreGrad" cx="42%" cy="38%" r="62%">
            <stop offset="0%" stopColor="#fff0c4" />
            <stop offset="48%" stopColor="#e7b764" />
            <stop offset="100%" stopColor="#6e4414" />
          </radialGradient>
        </defs>

        {/* Кольцо прогресса нити */}
        <circle
          cx="56"
          cy="56"
          r={RING_RADIUS}
          stroke="rgba(231,183,100,0.22)"
          strokeWidth="1.6"
          strokeDasharray="3 4"
        />
        <circle
          cx="56"
          cy="56"
          r={RING_RADIUS}
          stroke="url(#yarnCoreGrad)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 56 56)"
          className="transition-[stroke-dashoffset] duration-700"
        />

        {/* Тело клубка шерсти */}
        <circle cx="56" cy="56" r="35" fill="url(#yarnCoreGrad)" opacity="0.24" />
        <circle
          cx="56"
          cy="56"
          r="35"
          stroke="#f3d28c"
          strokeWidth="2"
        />

        {/* Витки шерстяной нити */}
        <g stroke="#ffd98a" strokeWidth="1.65" strokeLinecap="round">
          <path d="M25 47c18-10 42-6 61 12" opacity="0.95" />
          <path d="M22 57c20-12 45-7 66 10" opacity="0.82" />
          <path d="M26 68c19-10 41-5 59 9" opacity="0.68" />

          <path d="M37 28c-6 20-2 43 13 60" opacity="0.9" />
          <path d="M47 23c-7 21-3 46 11 65" opacity="0.78" />
          <path d="M58 22c-6 22-1 46 12 63" opacity="0.64" />

          <path d="M30 78c16-24 38-36 58-34" opacity="0.92" />
          <path d="M39 85c15-24 33-34 50-30" opacity="0.74" />
          <path d="M23 41c18 14 36 22 61 20" opacity="0.72" />
        </g>

        {/* Свободный кончик нити */}
        <path
          d="M56 91c12 4 24-2 31 5 4 4 8 2 12-1"
          stroke="#ffd98a"
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.85"
        />
      </svg>
    </div>
  );
};
