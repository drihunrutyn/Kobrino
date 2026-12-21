import test from 'node:test';
import assert from 'node:assert/strict';
import {plaqueUrl} from '../src/lib/links.ts';

test('plaqueUrl places UTM parameters strictly before the hash fragment', () => {
  const url = plaqueUrl('#/skazkoteka?point=pryalka', 'PRYALKA-01', 'https://drihunrutyn.github.io', '/Kobrino/');
  const hashIdx = url.indexOf('#');
  const utmIdx = url.indexOf('utm_source=qr');
  assert.ok(utmIdx > 0, 'UTM parameter must exist');
  assert.ok(hashIdx > utmIdx, 'UTM query string must precede hash fragment');
  assert.ok(url.includes('utm_medium=plaque'));
  assert.ok(url.includes('utm_campaign=PRYALKA-01'));
  assert.ok(url.endsWith('#/skazkoteka?point=pryalka'));
});
