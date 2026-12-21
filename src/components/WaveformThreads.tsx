import React, {useEffect, useRef, useState} from 'react';
import {izbaAudio} from '../lib/audioEngine';
import {YarnBall} from './YarnBall';

interface WaveformThreadsProps {
  isPlaying: boolean;
  muted?: boolean;
  progress?: number;
  className?: string;
}

const BAR_COUNT = 27;

/** Генерирует спокойный симметричный декоративный силуэт волны для паузы */
function buildStaticBars(): number[] {
  const arr: number[] = [];
  for (let i = 0; i < BAR_COUNT; i++) {
    const t = i / (BAR_COUNT - 1);
    const env = Math.sin(t * Math.PI);
    const wave = 0.25 + 0.75 * Math.abs(Math.sin(t * Math.PI * 3.1));
    arr.push(Math.max(0.08, env * wave * 0.62));
  }
  return arr;
}

const STATIC_BARS = buildStaticBars();

export const WaveformThreads: React.FC<WaveformThreadsProps> = ({
  isPlaying,
  muted = false,
  progress = 0.5,
  className = '',
}) => {
  const [bars, setBars] = useState<number[]>(STATIC_BARS);
  const [rmsGlow, setRmsGlow] = useState<number>(0.72);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.dataset.motion === 'off');

    if (!isPlaying || muted || reduced) {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      setBars(STATIC_BARS);
      setRmsGlow(isPlaying && !muted ? 1.05 : 0.72);
      return;
    }

    let dataArray: Uint8Array | null = null;
    const tick = () => {
      const analyser = izbaAudio.getAnalyser();
      if (analyser) {
        if (!dataArray || dataArray.length !== analyser.fftSize) {
          dataArray = new Uint8Array(analyser.fftSize);
        }
        analyser.getByteTimeDomainData(dataArray as Uint8Array<ArrayBuffer>);

        let sumSq = 0;
        const step = Math.max(1, Math.floor(dataArray.length / BAR_COUNT));
        const nextBars: number[] = [];

        for (let i = 0; i < BAR_COUNT; i++) {
          let peak = 0;
          const start = i * step;
          for (let j = 0; j < step && start + j < dataArray.length; j++) {
            const norm = (dataArray[start + j] - 128) / 128;
            sumSq += norm * norm;
            const amp = Math.abs(norm);
            if (amp > peak) peak = amp;
          }
          const env = 0.35 + 0.65 * Math.sin((i / (BAR_COUNT - 1)) * Math.PI);
          nextBars.push(Math.max(0.08, Math.min(1, peak * 3.4 * env + STATIC_BARS[i] * 0.25)));
        }

        const rms = Math.sqrt(sumSq / dataArray.length);
        setBars(nextBars);
        setRmsGlow(Math.max(0.65, Math.min(1.65, 0.72 + rms * 5.2)));
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isPlaying, muted]);

  const width = 260;
  const waveCenterY = 26;
  const xStep = width / (BAR_COUNT - 1);

  const curvePath = bars
    .map((amp, i) => {
      const x = i * xStep;
      const sign = i % 2 === 0 ? -1 : 1;
      const y = waveCenterY + sign * amp * 20;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div
      className={`flex flex-col items-center justify-center ${className}`}
      style={{'--glow': rmsGlow} as React.CSSProperties}
    >
      <svg
        viewBox="0 0 260 92"
        fill="none"
        aria-hidden="true"
        className="w-full max-w-[260px] overflow-visible"
      >
        {/* Золотые безье-нити, стекающие из звуковой волны в клубок */}
        <g stroke="#e7b764" strokeLinecap="round" fill="none">
          <path d="M26 42 C 30 78, 118 68, 130 92" strokeWidth="1.2" opacity="0.45" />
          <path d="M68 46 C 74 74, 122 66, 130 92" strokeWidth="1.4" opacity="0.65" />
          <path d="M112 48 C 118 68, 126 74, 130 92" strokeWidth="1.5" opacity="0.82" />
          <path d="M148 48 C 142 68, 134 74, 130 92" strokeWidth="1.5" opacity="0.82" />
          <path d="M192 46 C 186 74, 138 66, 130 92" strokeWidth="1.4" opacity="0.65" />
          <path d="M234 42 C 230 78, 142 68, 130 92" strokeWidth="1.2" opacity="0.45" />
        </g>

        {/* Вертикальные золотые штрихи волны */}
        {bars.map((amp, i) => {
          const x = i * xStep;
          const h = amp * 20;
          return (
            <line
              key={i}
              x1={x}
              y1={waveCenterY - h}
              x2={x}
              y2={waveCenterY + h}
              stroke="#ffd98a"
              strokeWidth={isPlaying && !muted ? 1.8 : 1.35}
              strokeLinecap="round"
              opacity={0.35 + amp * 0.65}
            />
          );
        })}

        {/* Плавная золотая линия огибающей */}
        <path
          d={curvePath}
          stroke="#e7b764"
          strokeWidth="1.25"
          strokeLinejoin="round"
          opacity={isPlaying && !muted ? 0.9 : 0.45}
        />
      </svg>

      {/* Клубок, светящийся от RMS звука */}
      <div className="-mt-1.5">
        <YarnBall size={68} progress={progress} glow={rmsGlow} active={isPlaying && !muted} />
      </div>
    </div>
  );
};
