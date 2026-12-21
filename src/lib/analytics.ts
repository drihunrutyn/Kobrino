import {METRIKA_ID} from '../config.ts';

export const ANALYTICS_STORAGE_KEY = 'kod_ariny_events_v1';
export const MAX_ANALYTICS_EVENTS = 500;

export interface AnalyticsUtm {
  source?: string;
  medium?: string;
  campaign?: string;
}

export interface AnalyticsEventRecord {
  t: number;
  event: string;
  params?: Record<string, string | number | boolean>;
  utm?: AnalyticsUtm;
}

export interface AnalyticsStats {
  total: number;
  counts: Record<string, number>;
  events: AnalyticsEventRecord[];
}

declare global {
  interface Window {
    ym?: (id: number, action: string, target: string, params?: Record<string, unknown>) => void;
  }
}

let cachedUtm: AnalyticsUtm | undefined;

export function readUtmFromSearch(search: string): AnalyticsUtm | undefined {
  const sp = new URLSearchParams(search);
  const source = sp.get('utm_source') || undefined;
  const medium = sp.get('utm_medium') || undefined;
  const campaign = sp.get('utm_campaign') || undefined;
  if (!source && !medium && !campaign) return undefined;
  return {source, medium, campaign};
}

function getStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function loadEvents(storage: Storage | null = getStorage()): AnalyticsEventRecord[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(ANALYTICS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AnalyticsEventRecord[]) : [];
  } catch {
    return [];
  }
}

export function track(
  event: string,
  params?: Record<string, string | number | boolean>,
  options?: {storage?: Storage | null; utm?: AnalyticsUtm; now?: number}
): AnalyticsEventRecord {
  const storage = options && 'storage' in options ? options.storage : getStorage();
  const utm = options?.utm ?? cachedUtm;
  const record: AnalyticsEventRecord = {
    t: options?.now ?? Date.now(),
    event,
    ...(params ? {params} : {}),
    ...(utm ? {utm} : {}),
  };

  if (storage) {
    try {
      const existing = loadEvents(storage);
      existing.push(record);
      const trimmed =
        existing.length > MAX_ANALYTICS_EVENTS
          ? existing.slice(existing.length - MAX_ANALYTICS_EVENTS)
          : existing;
      storage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // ignore storage quota errors
    }
  }

  if (typeof window !== 'undefined' && METRIKA_ID > 0 && typeof window.ym === 'function') {
    try {
      window.ym(METRIKA_ID, 'reachGoal', event, params);
    } catch {
      // ignore analytics errors
    }
  }

  return record;
}

export function readStats(storage: Storage | null = getStorage()): AnalyticsStats {
  const events = loadEvents(storage);
  const counts: Record<string, number> = {};
  for (const e of events) {
    counts[e.event] = (counts[e.event] || 0) + 1;
  }
  return {
    total: events.length,
    counts,
    events,
  };
}

export function clearStats(storage: Storage | null = getStorage()): void {
  if (!storage) return;
  try {
    storage.removeItem(ANALYTICS_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function initAnalytics(): void {
  if (typeof window === 'undefined') return;
  const utm = readUtmFromSearch(window.location.search);
  cachedUtm = utm;
  if (utm?.source === 'qr') {
    track('qr_entry', {campaign: utm.campaign || 'unknown'});
  }
}
