export type ThemeMode = 'candle' | 'day';

export interface AtmosphereSettings {
  theme: ThemeMode;
  glow: number; // 0.3 .. 1.6
  particles: number; // 0 .. 16
  grain: boolean;
  motion: boolean;
  threadDensity: number; // 0.3 .. 1.5
}

export const ATMOSPHERE_STORAGE_KEY = 'kod_ariny_atmosphere_v1';

export const DEFAULT_ATMOSPHERE: AtmosphereSettings = {
  theme: 'candle',
  glow: 1,
  particles: 10,
  grain: true,
  motion: true,
  threadDensity: 1,
};

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function loadAtmosphere(): AtmosphereSettings {
  if (typeof window === 'undefined') return DEFAULT_ATMOSPHERE;
  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  try {
    const raw = window.localStorage.getItem(ATMOSPHERE_STORAGE_KEY);
    if (!raw) {
      return {...DEFAULT_ATMOSPHERE, motion: !prefersReduced};
    }
    const parsed = JSON.parse(raw) as Partial<AtmosphereSettings>;
    return {
      theme: parsed.theme === 'day' ? 'day' : 'candle',
      glow:
        typeof parsed.glow === 'number' && Number.isFinite(parsed.glow)
          ? clamp(parsed.glow, 0.3, 1.6)
          : DEFAULT_ATMOSPHERE.glow,
      particles:
        typeof parsed.particles === 'number' && Number.isFinite(parsed.particles)
          ? Math.round(clamp(parsed.particles, 0, 16))
          : DEFAULT_ATMOSPHERE.particles,
      grain: typeof parsed.grain === 'boolean' ? parsed.grain : DEFAULT_ATMOSPHERE.grain,
      motion: typeof parsed.motion === 'boolean' ? parsed.motion : !prefersReduced,
      threadDensity:
        typeof parsed.threadDensity === 'number' && Number.isFinite(parsed.threadDensity)
          ? clamp(parsed.threadDensity, 0.3, 1.5)
          : DEFAULT_ATMOSPHERE.threadDensity,
    };
  } catch {
    return {...DEFAULT_ATMOSPHERE, motion: !prefersReduced};
  }
}

export function saveAtmosphere(settings: AtmosphereSettings): void {
  try {
    window.localStorage.setItem(ATMOSPHERE_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

export function applyAtmosphereToDom(settings: AtmosphereSettings): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', settings.theme);
  root.setAttribute('data-motion', settings.motion ? 'on' : 'off');
  root.setAttribute('data-grain', settings.grain ? 'on' : 'off');
  root.style.setProperty('--glow-strength', settings.glow.toFixed(2));
  root.style.setProperty('--grain-opacity', settings.grain ? '0.045' : '0');
  root.style.setProperty('--thread-density', settings.threadDensity.toFixed(2));
  root.style.setProperty('--particles-count', String(settings.particles));
}

export function randomAtmosphere(currentTheme: ThemeMode): AtmosphereSettings {
  const rand = (min: number, max: number) => min + Math.random() * (max - min);
  return {
    theme: Math.random() > 0.72 ? (currentTheme === 'candle' ? 'day' : 'candle') : currentTheme,
    glow: Number(rand(0.65, 1.55).toFixed(2)),
    particles: Math.round(rand(4, 16)),
    grain: Math.random() > 0.25,
    motion: true,
    threadDensity: Number(rand(0.55, 1.45).toFixed(2)),
  };
}
