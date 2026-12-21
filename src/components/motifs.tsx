import React from 'react';

interface MotifProps {
  className?: string;
  size?: number;
}

const baseProps = (size: number, className: string) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.45,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  className,
});

/** Русская печь */
export const MotifStove: React.FC<MotifProps> = ({size = 24, className = ''}) => (
  <svg {...baseProps(size, className)}>
    <path d="M5 20h14M6 20v-8l2-2h8l2 2v8" />
    <path d="M9 10V4h6v6" />
    <path d="M9 20v-4a3 3 0 0 1 6 0v4" />
    <path d="M12 15.5c.8 1 .8 2 0 2.5-.8-.5-.8-1.5 0-2.5z" />
  </svg>
);

/** Прялка с колесом */
export const MotifSpinningWheel: React.FC<MotifProps> = ({size = 24, className = ''}) => (
  <svg {...baseProps(size, className)}>
    <circle cx="15" cy="11" r="5" />
    <circle cx="15" cy="11" r="1.2" />
    <path d="M15 6v10M10 11h10M11.5 7.5l7 7M18.5 7.5l-7 7" opacity="0.7" />
    <path d="M4 20l5-14 2 1-3 13" />
    <path d="M3 20h18M9 18l4-3" />
  </svg>
);

/** Светящееся веретено */
export const MotifSpindle: React.FC<MotifProps> = ({size = 24, className = ''}) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 2l1 4c2.8 3.2 2.8 8.8 0 12l-1 4-1-4c-2.8-3.2-2.8-8.8 0-12l1-4z" />
    <path d="M9.6 9.5l4.8 1.5M9.2 12.2l5.6 1.5M9.8 14.8l4.4 1.2" opacity="0.75" />
  </svg>
);

/** Подвесная зыбка */
export const MotifCradle: React.FC<MotifProps> = ({size = 24, className = ''}) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 2v4M12 6l-6 6M12 6l6 6" />
    <path d="M5 12h14l-1.5 5a2 2 0 0 1-1.9 1.5H8.4a2 2 0 0 1-1.9-1.5L5 12z" />
    <path d="M8 15h8M9 21c2 1 4 1 6 0" opacity="0.7" />
  </svg>
);

/** Резной сундук */
export const MotifChest: React.FC<MotifProps> = ({size = 24, className = ''}) => (
  <svg {...baseProps(size, className)}>
    <path d="M4 10h16v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9z" />
    <path d="M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4" />
    <path d="M10.5 10v3h3v-3M8 6v14M16 6v14" opacity="0.75" />
  </svg>
);

/** Старый дуб */
export const MotifOak: React.FC<MotifProps> = ({size = 24, className = ''}) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 21v-8M9 21h6" />
    <path d="M12 15c-4 0-7-2.2-7-5.5 0-2 1.2-3.4 2.8-4A4.5 4.5 0 0 1 12 3a4.5 4.5 0 0 1 4.2 2.5C17.8 6.1 19 7.5 19 9.5 19 12.8 16 15 12 15z" />
    <path d="M12 13l-2.5-2.5M12 12l2.5-2" opacity="0.65" />
  </svg>
);

/** Колодец с ведром */
export const MotifWell: React.FC<MotifProps> = ({size = 24, className = ''}) => (
  <svg {...baseProps(size, className)}>
    <path d="M5 10l7-5 7 5" />
    <path d="M7 10v5M17 10v5M12 7v6" />
    <rect x="6" y="15" width="12" height="5" rx="1" />
    <path d="M10.5 12.5h3v2.5h-3z" opacity="0.8" />
  </svg>
);

/** Домотканая торба */
export const MotifTorba: React.FC<MotifProps> = ({size = 24, className = ''}) => (
  <svg {...baseProps(size, className)}>
    <circle cx="12" cy="5.5" r="2.2" />
    <path d="M9.8 7.2L6.5 19a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2L14.2 7.2" />
    <path d="M7.6 13h8.8M7.1 16.5h9.8" opacity="0.7" />
  </svg>
);

/** Стол со свечой */
export const MotifCandle: React.FC<MotifProps> = ({size = 24, className = ''}) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 3c1.6 2 1.8 3.6 0 4.8-1.8-1.2-1.6-2.8 0-4.8z" />
    <path d="M10 10h4v9h-4z" />
    <path d="M7 19h10M8.5 19a3.5 3.5 0 0 1 7 0" opacity="0.75" />
  </svg>
);

/** Клубок шерсти с нитью */
export const MotifYarn: React.FC<MotifProps> = ({size = 24, className = ''}) => (
  <svg {...baseProps(size, className)}>
    <circle cx="11.5" cy="11.5" r="7.5" />
    <path d="M5.5 9c3.5 1 7.5 3 11 7M6.5 15c3.5-3.5 7-5 11.5-4.5M9.5 4.5c2 3.5 3 7.5 2 14" opacity="0.75" />
    <path d="M17.5 16c1.5 1.5 2 3 3.5 3.5" />
  </svg>
);

export const HOTSPOT_MOTIF: Record<string, React.FC<MotifProps>> = {
  'hs-pryalka': MotifSpinningWheel,
  'hs-table': MotifCandle,
  'hs-corner': MotifTorba,
  'hs-cradle': MotifCradle,
  'hs-chest': MotifChest,
  'hs-oak': MotifOak,
  'hs-well': MotifWell,
};
