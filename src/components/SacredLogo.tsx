import React from 'react';

interface SacredLogoProps {
  className?: string;
  size?: number;
}

/**
 * Лаконичный экслибрис «Код Арины» в эстетике тёмной избы:
 * тёплое тёмное поле, кремовый силуэт Арины в платке, золотая серьга и тонкая арка с нитью.
 */
export const SacredLogo: React.FC<SacredLogoProps> = ({className = '', size = 44}) => {
  return (
    <img
      src="./art/logo-sacred-dark.jpg"
      alt="Эмблема Код Арины"
      width={size}
      height={size}
      style={{width: size, height: size}}
      className={`shrink-0 rounded-lg border border-[#E7B764]/25 object-cover ${className}`}
    />
  );
};
