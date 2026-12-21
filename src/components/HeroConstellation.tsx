import React, {useEffect, useState} from 'react';
import {YarnBall} from './YarnBall';

interface HeroConstellationProps {
  heroId: string;
  heroName: string;
  unlocked: boolean;
  className?: string;
}

const svgCache = new Map<string, string>();

export const HeroConstellation: React.FC<HeroConstellationProps> = ({
  heroId,
  heroName,
  unlocked,
  className = '',
}) => {
  const [svgMarkup, setSvgMarkup] = useState<string>(() => svgCache.get(heroId) || '');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const cached = svgCache.get(heroId);
    if (cached) {
      setSvgMarkup(cached);
      setFailed(false);
      return;
    }

    let cancelled = false;
    setFailed(false);
    fetch(`./art/constellation/${encodeURIComponent(heroId)}.svg`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((text) => {
        if (cancelled) return;
        const normalized = text
          .replace(/<svg\b/, `<svg class="constellation-svg h-full w-full ${unlocked ? 'is-spinning' : ''}"`)
          .replace(/\swidth="[^"]*"/, '')
          .replace(/\sheight="[^"]*"/, '');
        svgCache.set(heroId, normalized);
        setSvgMarkup(normalized);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [heroId]);

  const rendered = unlocked
    ? svgMarkup.replace('constellation-svg', 'constellation-svg is-spinning')
    : svgMarkup;

  return (
    <div
      className={`relative flex aspect-[3/4] w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#17100a] via-[#1b130c] to-[#120d08] p-3 ${className}`}
      role="img"
      aria-label={`Созвездие из нитей: ${heroName}`}
    >
      {/* Тонкое свечение за созвездием */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 42%, rgba(255,217,138,0.16) 0%, transparent 72%)',
        }}
      />

      {failed ? (
        <div className="flex flex-col items-center gap-3 text-center text-[#B3A48D]">
          <YarnBall size={72} progress={unlocked ? 1 : 0.45} />
          <span className="font-ui text-xs">Узор нити временно недоступен</span>
        </div>
      ) : rendered ? (
        <div
          className="relative z-10 h-[82%] w-full [&_svg]:h-full [&_svg]:w-full"
          // Локальные доверенные SVG, сгенерированные скриптом scripts/build-constellations.mjs
          dangerouslySetInnerHTML={{__html: rendered}}
        />
      ) : (
        <div className="font-ui text-xs text-[#B3A48D]">Плетём созвездие…</div>
      )}

      {/* Малый клубок у основания, как в референсе */}
      <div className="relative z-10 -mt-3">
        <YarnBall size={42} progress={unlocked ? 1 : 0.35} glow={unlocked ? 1.2 : 0.7} />
      </div>
    </div>
  );
};
