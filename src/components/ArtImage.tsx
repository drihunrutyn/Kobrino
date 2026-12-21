import React from 'react';

interface ArtImageProps {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  sizes?: string;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
}

const WEBP_1280_RE = /^(.*)-1280\.webp$/;

export const ArtImage: React.FC<ArtImageProps> = ({
  src,
  alt,
  className = '',
  eager = false,
  sizes = '(max-width: 1024px) 100vw, 50vw',
  width,
  height,
  style,
}) => {
  const match = src.match(WEBP_1280_RE);
  if (!match) {
    return (
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        style={style}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className={className}
      />
    );
  }

  const base = match[1];
  return (
    <picture className="contents">
      <source
        type="image/avif"
        srcSet={`${base}-640.avif 640w, ${base}-1280.avif 1280w`}
        sizes={sizes}
      />
      <source
        type="image/webp"
        srcSet={`${base}-640.webp 640w, ${base}-1280.webp 1280w`}
        sizes={sizes}
      />
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        style={style}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={eager ? 'high' : undefined}
        className={className}
      />
    </picture>
  );
};
