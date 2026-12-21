import React, {useState} from 'react';
import {
  Flame,
  Sun,
  Moon,
  RotateCcw,
  Shuffle,
  Volume2,
  VolumeX,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {AtmosphereSettings, DEFAULT_ATMOSPHERE, randomAtmosphere} from '../lib/atmosphere';

interface AtmospherePanelProps {
  settings: AtmosphereSettings;
  onChange: (next: AtmosphereSettings) => void;
  globalMuted: boolean;
  onToggleMute: () => void;
}

export const AtmospherePanel: React.FC<AtmospherePanelProps> = ({
  settings,
  onChange,
  globalMuted,
  onToggleMute,
}) => {
  // Компактная кнопка по умолчанию, чтобы не перекрывать панораму избы и карточки
  const [open, setOpen] = useState<boolean>(false);

  const update = <K extends keyof AtmosphereSettings>(key: K, value: AtmosphereSettings[K]) => {
    onChange({...settings, [key]: value});
  };

  return (
    <aside
      aria-label="Панель атмосферы"
      className={`atmosphere-panel fixed bottom-3 right-3 z-40 max-w-[calc(100vw-24px)] rounded-xl border border-[var(--border-rim)] bg-[var(--bg-panel)]/95 text-[var(--ink-body)] shadow-2xl backdrop-blur-md transition-all ${
        open ? 'w-[264px]' : 'w-auto'
      }`}
    >
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex flex-1 items-center gap-2 text-left font-ritual text-[11px] text-[var(--ink-accent)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--thread-gold)]"
        >
          <Flame className="h-3.5 w-3.5 shrink-0 text-[var(--candle)]" />
          <span>Атмосфера</span>
          {open ? (
            <ChevronDown className="ml-auto h-3.5 w-3.5 opacity-80" />
          ) : (
            <ChevronUp className="ml-auto h-3.5 w-3.5 opacity-80" />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={globalMuted ? 'Включить звук' : 'Выключить звук'}
          title={globalMuted ? 'Включить звук' : 'Выключить звук'}
          className="rounded border border-[var(--border-rim)] p-1 text-[var(--ink-accent)] transition-colors hover:border-[var(--thread-gold)]"
        >
          {globalMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
        </button>
      </div>

      {open && (
        <div className="space-y-3 border-t border-[var(--border-rim)] px-3.5 py-3 font-ui text-[11px]">
          {/* Тема: свеча / день */}
          <div className="grid grid-cols-2 gap-1 rounded-md bg-[var(--bg-inset)] p-1">
            <button
              type="button"
              onClick={() => update('theme', 'candle')}
              className={`flex items-center justify-center gap-1 rounded px-2 py-1 transition-colors ${
                settings.theme === 'candle'
                  ? 'bg-[var(--thread-gold)] font-medium text-[#1b130c]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-title)]'
              }`}
            >
              <Moon className="h-3 w-3" />
              <span>Свеча</span>
            </button>
            <button
              type="button"
              onClick={() => update('theme', 'day')}
              className={`flex items-center justify-center gap-1 rounded px-2 py-1 transition-colors ${
                settings.theme === 'day'
                  ? 'bg-[#8a5b14] font-medium text-[#fbf5e8]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-title)]'
              }`}
            >
              <Sun className="h-3 w-3" />
              <span>День</span>
            </button>
          </div>

          {/* Свечение клубка */}
          <label className="block space-y-1">
            <span className="flex items-center justify-between text-[var(--ink-muted)]">
              <span>Свечение клубка</span>
              <span className="tabular-nums text-[var(--ink-accent)]">
                {Math.round(settings.glow * 100)}%
              </span>
            </span>
            <input
              type="range"
              min={0.3}
              max={1.6}
              step={0.05}
              value={settings.glow}
              onChange={(e) => update('glow', Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-[var(--thread-gold)]"
            />
          </label>

          {/* Частицы (искры) */}
          <label className="block space-y-1">
            <span className="flex items-center justify-between text-[var(--ink-muted)]">
              <span>Искры от клубка</span>
              <span className="tabular-nums text-[var(--ink-accent)]">{settings.particles}</span>
            </span>
            <input
              type="range"
              min={0}
              max={16}
              step={1}
              value={settings.particles}
              onChange={(e) => update('particles', Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-[var(--thread-gold)]"
            />
          </label>

          {/* Плотность нитей */}
          <label className="block space-y-1">
            <span className="flex items-center justify-between text-[var(--ink-muted)]">
              <span>Плотность нитей</span>
              <span className="tabular-nums text-[var(--ink-accent)]">
                {Math.round(settings.threadDensity * 100)}%
              </span>
            </span>
            <input
              type="range"
              min={0.3}
              max={1.5}
              step={0.05}
              value={settings.threadDensity}
              onChange={(e) => update('threadDensity', Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-[var(--thread-gold)]"
            />
          </label>

          {/* Тумблеры: зерно и motion */}
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => update('grain', !settings.grain)}
              aria-pressed={settings.grain}
              className={`rounded border px-2 py-1 transition-colors ${
                settings.grain
                  ? 'border-[var(--thread-gold)] bg-[var(--thread-gold)]/15 text-[var(--ink-accent)]'
                  : 'border-[var(--border-rim)] text-[var(--ink-muted)]'
              }`}
            >
              Зерно: {settings.grain ? 'вкл' : 'выкл'}
            </button>
            <button
              type="button"
              onClick={() => update('motion', !settings.motion)}
              aria-pressed={settings.motion}
              className={`rounded border px-2 py-1 transition-colors ${
                settings.motion
                  ? 'border-[var(--thread-gold)] bg-[var(--thread-gold)]/15 text-[var(--ink-accent)]'
                  : 'border-[var(--border-rim)] text-[var(--ink-muted)]'
              }`}
            >
              Движение: {settings.motion ? 'вкл' : 'выкл'}
            </button>
          </div>

          {/* Сброс и Случайно */}
          <div className="flex items-center gap-2 border-t border-[var(--border-rim)] pt-2">
            <button
              type="button"
              onClick={() => onChange(DEFAULT_ATMOSPHERE)}
              className="flex flex-1 items-center justify-center gap-1 rounded border border-[var(--border-rim)] px-2 py-1 text-[var(--ink-muted)] transition-colors hover:border-[var(--thread-gold)] hover:text-[var(--ink-title)]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Сброс</span>
            </button>
            <button
              type="button"
              onClick={() => onChange(randomAtmosphere(settings.theme))}
              className="flex flex-1 items-center justify-center gap-1 rounded border border-[var(--border-rim)] px-2 py-1 text-[var(--ink-accent)] transition-colors hover:border-[var(--thread-gold)] hover:bg-[var(--thread-gold)]/12"
            >
              <Shuffle className="h-3 w-3" />
              <span>Случайно</span>
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
