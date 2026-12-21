import React, {useState} from 'react';
import {ArrowRight} from 'lucide-react';
import {AR_HEROES, RouteId} from '../data/museumData';
import {YarnBall} from './YarnBall';
import {MotifSpindle, MotifCandle, MotifYarn} from './motifs';

interface ThreadSpineProps {
  progressPercent: number;
  unlockedHeroes: string[];
  storiesDone: number;
  storiesTotal: number;
  versesDone: number;
  versesTotal: number;
  onNavigate: (route: RouteId, itemId?: string) => void;
}

export const ThreadSpine: React.FC<ThreadSpineProps> = ({
  progressPercent,
  unlockedHeroes,
  storiesDone,
  storiesTotal,
  versesDone,
  versesTotal,
  onNavigate,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const modules: Array<{
    id: RouteId;
    label: string;
    note: string;
    count: string;
    Icon: React.FC<{className?: string; size?: number}>;
    x: number;
  }> = [
    {
      id: 'skazkoteka',
      label: 'Сказкотека',
      note: 'Звук печи и прялки',
      count: `${storiesDone}/${storiesTotal}`,
      Icon: MotifSpindle,
      x: 150,
    },
    {
      id: 'lab',
      label: 'Лаборатория слова',
      note: 'Пушкинские строки',
      count: `${versesDone}/${versesTotal}`,
      Icon: MotifCandle,
      x: 450,
    },
    {
      id: 'klubok',
      label: 'Клубок',
      note: 'Узор и открытка',
      count: `${progressPercent}%`,
      Icon: MotifYarn,
      x: 750,
    },
  ];

  const heroXs = [75, 225, 375, 525, 675, 825];

  return (
    <div className="izba-frame relative overflow-hidden rounded-xl bg-[var(--bg-panel)] p-5 sm:p-7">
      <div className="space-y-1.5 text-center">
        <p className="font-ritual text-[11px] text-[var(--ink-accent)]">Нить-код музея</p>
        <h2 className="font-folk text-2xl text-[var(--ink-title)] sm:text-3xl">
          От одного клубка — ко всем сказкам избы
        </h2>
        <p className="font-book text-xs text-[var(--ink-muted)] sm:text-sm">
          Наведите на узел, чтобы натянуть нить, или нажмите — откроется нужный раздел.
        </p>
      </div>

      {/* Десктоп: SVG-древо лучей от клубка к 3 модулям и 6 героям */}
      <div className="relative mt-6 hidden md:block">
        <svg
          viewBox="0 0 900 170"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none h-44 w-full"
          style={{opacity: 'calc(0.55 + 0.35 * var(--thread-density, 1))'}}
        >
          {/* Нити к 3 модулям */}
          {modules.map((m) => {
            const active = hoveredId === m.id;
            return (
              <path
                key={m.id}
                d={`M450 28 C 450 96, ${m.x} 66, ${m.x} 142`}
                stroke={active ? 'var(--glow-core)' : 'var(--thread-gold)'}
                strokeWidth={active ? 2.4 : 1.35}
                strokeOpacity={active ? 1 : 0.55}
                className="transition-all duration-300"
              />
            );
          })}
        </svg>

        {/* Центральный светящийся клубок поверх корня нитей */}
        <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4">
          <YarnBall
            size={84}
            progress={progressPercent / 100}
            active={hoveredId !== null}
          />
        </div>

        {/* 3 узла модулей */}
        <div className="relative z-10 -mt-6 grid grid-cols-3 gap-4">
          {modules.map((m) => {
            const active = hoveredId === m.id;
            const Icon = m.Icon;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onNavigate(m.id)}
                onMouseEnter={() => setHoveredId(m.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(m.id)}
                onBlur={() => setHoveredId(null)}
                className={`flex flex-col items-center gap-1.5 rounded-lg border px-4 py-3 text-center transition-all ${
                  active
                    ? '-translate-y-0.5 border-[var(--thread-gold)] bg-[var(--bg-panel-lit)] shadow-[0_0_24px_rgba(231,183,100,0.22)]'
                    : 'border-[var(--border-rim)] bg-[var(--bg-inset)] hover:border-[var(--thread-gold)]'
                }`}
              >
                <Icon className="h-5 w-5 text-[var(--thread-gold)]" />
                <span className="font-display text-lg text-[var(--ink-title)]">{m.label}</span>
                <span className="font-ui text-[11px] text-[var(--ink-muted)]">
                  {m.note} · <span className="text-[var(--ink-accent)]">{m.count}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Нити ко 2-му ярусу: 6 героев */}
        <svg
          viewBox="0 0 900 72"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none h-16 w-full"
          style={{opacity: 'calc(0.45 + 0.35 * var(--thread-density, 1))'}}
        >
          {AR_HEROES.map((hero, idx) => {
            const x = heroXs[idx];
            const unlocked = unlockedHeroes.includes(hero.id);
            const active = hoveredId === hero.id;
            return (
              <path
                key={hero.id}
                d={`M450 0 C 450 38, ${x} 24, ${x} 72`}
                stroke={active ? 'var(--candle)' : unlocked ? 'var(--thread-gold)' : 'var(--ink-muted)'}
                strokeWidth={active ? 2.2 : unlocked ? 1.45 : 1}
                strokeDasharray={unlocked || active ? undefined : '4 4'}
                strokeOpacity={active ? 1 : unlocked ? 0.72 : 0.42}
                className="transition-all duration-300"
              />
            );
          })}
        </svg>

        <div className="relative z-10 grid grid-cols-6 gap-2.5">
          {AR_HEROES.map((hero) => {
            const unlocked = unlockedHeroes.includes(hero.id);
            const active = hoveredId === hero.id;
            return (
              <button
                key={hero.id}
                type="button"
                onClick={() => onNavigate('ar', hero.id)}
                onMouseEnter={() => setHoveredId(hero.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(hero.id)}
                onBlur={() => setHoveredId(null)}
                className={`flex flex-col items-center gap-1 rounded-lg border px-2 py-2 text-center transition-all ${
                  active
                    ? '-translate-y-0.5 border-[var(--thread-gold)] bg-[var(--bg-panel-lit)]'
                    : unlocked
                      ? 'border-[var(--thread-gold)] bg-[var(--bg-panel-lit)]'
                      : 'border-[var(--border-rim)] bg-[var(--bg-inset)] hover:border-[var(--thread-gold)]'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    unlocked
                      ? 'bg-[var(--thread-gold)] shadow-[0_0_8px_var(--thread-gold)]'
                      : 'bg-[var(--ink-muted)] opacity-55'
                  }`}
                />
                <span className="font-ui text-[11px] leading-tight text-[var(--ink-body)]">
                  {hero.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Мобильная версия: компактный клубок + список нитей */}
      <div className="mt-5 flex flex-col items-center gap-4 md:hidden">
        <YarnBall size={84} progress={progressPercent / 100} />
        <div className="grid w-full grid-cols-1 gap-2">
          {modules.map((m) => {
            const Icon = m.Icon;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onNavigate(m.id)}
                className="flex items-center justify-between rounded-lg border border-[var(--border-rim)] bg-[var(--bg-inset)] px-3.5 py-2.5 text-left"
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 text-[var(--thread-gold)]" />
                  <span className="font-display text-lg text-[var(--ink-title)]">{m.label}</span>
                </span>
                <span className="flex items-center gap-1.5 font-ui text-xs text-[var(--ink-accent)]">
                  {m.count}
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
            );
          })}
        </div>
        <div className="grid w-full grid-cols-2 gap-2">
          {AR_HEROES.map((hero) => {
            const unlocked = unlockedHeroes.includes(hero.id);
            return (
              <button
                key={hero.id}
                type="button"
                onClick={() => onNavigate('ar', hero.id)}
                className={`flex items-center gap-2 rounded border px-2.5 py-2 font-ui text-xs ${
                  unlocked
                    ? 'border-[var(--thread-gold)] bg-[var(--bg-panel-lit)] text-[var(--ink-accent)]'
                    : 'border-[var(--border-rim)] bg-[var(--bg-inset)] text-[var(--ink-body)]'
                }`}
              >
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    unlocked ? 'bg-[var(--thread-gold)]' : 'bg-[var(--ink-muted)] opacity-55'
                  }`}
                />
                <span className="truncate">{hero.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
