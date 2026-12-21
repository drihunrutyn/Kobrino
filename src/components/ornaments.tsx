import React from 'react';
import {useReveal} from '../hooks/useReveal';

interface OrnamentProps {
  className?: string;
  size?: number;
}

/** Солярная розетка (восьмилучевой обережный знак избы) */
export const SolarRosette: React.FC<OrnamentProps> = ({className = '', size = 20}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.35"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
    <path d="M4.9 4.9l2.9 2.9M16.2 16.2l2.9 2.9M19.1 4.9l-2.9 2.9M7.8 16.2l-2.9 2.9" />
    <circle cx="12" cy="12" r="8.5" strokeDasharray="2 3" opacity="0.55" />
  </svg>
);

/** Стилізованная северная птица вышивки */
export const FolkBird: React.FC<OrnamentProps> = ({className = '', size = 24}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.35"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d="M4 17c4 0 8-2 11-5 2-2 4-4 7-4 2 0 3.5 1 4 2.5-1.5.2-2.5.8-3 1.8" />
    <path d="M26 10.5l3 .5-2.5 1.8" />
    <path d="M15 12c-3-4-8-6-11-5 2 3 5 5 8 6" />
    <path d="M14 15.5l-1.5 4.5M17.5 14.5l.5 5.5" />
    <path d="M10 19h5M16 20h4" />
  </svg>
);

/** Растительная веточка росписи */
export const FloralSprig: React.FC<OrnamentProps> = ({className = '', size = 28}) => (
  <svg
    width={size}
    height={size * 0.6}
    viewBox="0 0 40 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.25"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d="M2 12c9-2 18 2 27 0 3-.7 6-1 9-1" />
    <path d="M11 11c-2-5 1-8 5-7-1 4-2 6-5 7z" />
    <path d="M19 13c2 5 6 7 9 5-2-3-5-5-9-5z" />
    <path d="M26 11c1-4 4-6 7-5-1 3-3 5-7 5z" />
    <circle cx="38" cy="11" r="1.4" fill="currentColor" />
  </svg>
);

/** Гребенчатый разделитель */
export const CombDivider: React.FC<{className?: string}> = ({className = ''}) => (
  <svg
    viewBox="0 0 240 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.15"
    strokeLinecap="round"
    aria-hidden="true"
    className={`h-4 w-full max-w-[240px] ${className}`}
  >
    <path d="M4 8h92M144 8h92" opacity="0.6" />
    <path d="M104 8l6-5 6 5-6 5-6-5z" />
    <path d="M124 8l6-5 6 5-6 5-6-5z" />
    <circle cx="120" cy="8" r="2" fill="currentColor" />
    <path d="M96 5v6M144 5v6M28 6v4M52 6v4M188 6v4M212 6v4" opacity="0.45" />
  </svg>
);

/** Арочный резной уголок */
export const CornerArch: React.FC<{className?: string}> = ({className = ''}) => (
  <svg
    viewBox="0 0 42 42"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.15"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d="M2 40V14C2 7.4 7.4 2 14 2h26" opacity="0.7" />
    <path d="M7 34V16c0-5 4-9 9-9h18" opacity="0.38" />
    <path d="M6 6l5 5M14 2l3 3M2 14l3 3" opacity="0.65" />
    <circle cx="10.5" cy="10.5" r="2" opacity="0.85" />
  </svg>
);

/** Кружевная кайма по краю рамки */
export const LaceBorder: React.FC<{className?: string}> = ({className = ''}) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none flex items-center justify-center gap-3 text-[var(--thread-gold)] opacity-55 ${className}`}
  >
    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-current to-current/40" />
    <svg width="28" height="12" viewBox="0 0 28 12" fill="none" stroke="currentColor" strokeWidth="1.1">
      <path d="M1 6l5-4 5 4-5 4-5-4zM17 6l5-4 5 4-5 4-5-4z" />
      <circle cx="14" cy="6" r="1.4" fill="currentColor" />
    </svg>
    <span className="h-px flex-1 bg-gradient-to-l from-transparent via-current to-current/40" />
  </div>
);

/** Рамка-подзор с четырьмя кружевными уголками */
export const LaceFrame: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({children, className = ''}) => (
  <div className={`izba-frame relative rounded-xl ${className}`}>
    <CornerArch className="pointer-events-none absolute top-1.5 left-1.5 h-8 w-8 text-[var(--thread-gold)] opacity-60" />
    <CornerArch className="pointer-events-none absolute top-1.5 right-1.5 h-8 w-8 -scale-x-100 text-[var(--thread-gold)] opacity-60" />
    <CornerArch className="pointer-events-none absolute bottom-1.5 left-1.5 h-8 w-8 -scale-y-100 text-[var(--thread-gold)] opacity-60" />
    <CornerArch className="pointer-events-none absolute bottom-1.5 right-1.5 h-8 w-8 -scale-x-100 -scale-y-100 text-[var(--thread-gold)] opacity-60" />
    {children}
  </div>
);

/** Полноширинный орнаментальный разделитель с розеткой */
export const OrnamentDivider: React.FC<{className?: string; label?: string}> = ({
  className = '',
  label,
}) => (
  <div
    aria-hidden={!label}
    className={`flex items-center justify-center gap-3 text-[var(--thread-gold)] ${className}`}
  >
    <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[var(--thread-gold)]/45" />
    <FloralSprig size={28} className="hidden opacity-60 sm:block" />
    <SolarRosette size={18} className="opacity-85" />
    {label && <span className="font-ritual text-[11px] text-[var(--ink-accent)]">{label}</span>}
    <FloralSprig size={28} className="hidden -scale-x-100 opacity-60 sm:block" />
    <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[var(--thread-gold)]/45" />
  </div>
);

/** Кнопка с вышиваемой золотой строчкой при наведении */
export const StitchButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'gold' | 'ghost';
  }
> = ({children, className = '', variant = 'gold', type = 'button', ...rest}) => (
  <button
    type={type}
    {...rest}
    className={`stitch-btn relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-md px-4 py-2.5 font-ui text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--thread-gold)] disabled:opacity-50 ${
      variant === 'gold'
        ? 'bg-[#E7B764] text-[#14100D] hover:bg-[#F3D28C]'
        : 'border border-[#E7B764]/45 bg-[#1B140F]/80 text-[#F3D28C] hover:border-[#E7B764]'
    } ${className}`}
  >
    {children}
    <svg
      aria-hidden="true"
      viewBox="0 0 120 4"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-2 bottom-0.5 h-[2px] w-[calc(100%-16px)]"
    >
      <line
        x1="0"
        y1="2"
        x2="120"
        y2="2"
        stroke={variant === 'gold' ? '#1b130c' : '#f3d28c'}
        strokeWidth="1.5"
        strokeDasharray="6 4"
        className="stitch-btn-line"
        opacity="0.6"
      />
    </svg>
  </button>
);

/** Блок с проявлением вышивки при прокрутке (IntersectionObserver) */
export const RevealBlock: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({children, className = ''}) => {
  const {ref, visible} = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className={`reveal-stitch ${visible ? 'is-visible' : ''} ${className}`}>
      {children}
    </div>
  );
};
