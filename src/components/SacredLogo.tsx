import React from 'react';
import {ArtImage} from './ArtImage';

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
    <ArtImage
      src="./art/logo-sacred-dark-1280.webp"
      alt="Эмблема Код Арины"
      eager
      sizes="96px"
      width={size}
      height={size}
      style={{width: size, height: size}}
      className={`shrink-0 rounded-lg border border-[#E7B764]/25 object-cover ${className}`}
    />
  );
};
