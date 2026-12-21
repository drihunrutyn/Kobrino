import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clearStats,
  MAX_ANALYTICS_EVENTS,
  readStats,
  readUtmFromSearch,
  track,
} from '../src/lib/analytics.ts';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

test('track caps ring buffer at 500 events and readStats aggregates counts', () => {
  const storage = createMemoryStorage();
  for (let i = 0; i < MAX_ANALYTICS_EVENTS + 25; i++) {
    track(i % 2 === 0 ? 'route_view' : 'story_play', {i}, {storage, now: 1000 + i});
  }

  const stats = readStats(storage);
  assert.equal(stats.total, MAX_ANALYTICS_EVENTS);
  assert.equal(stats.events.length, MAX_ANALYTICS_EVENTS);
  assert.equal(stats.events[0].params?.i, 25);
  assert.equal(stats.counts.route_view, 250);
  assert.equal(stats.counts.story_play, 250);

  clearStats(storage);
  assert.equal(readStats(storage).total, 0);
});

test('readUtmFromSearch extracts qr campaign params', () => {
  const utm = readUtmFromSearch('?utm_source=qr&utm_medium=plaque&utm_campaign=TORBA-03');
  assert.deepEqual(utm, {
    source: 'qr',
    medium: 'plaque',
    campaign: 'TORBA-03',
  });
  assert.equal(readUtmFromSearch(''), undefined);
});
