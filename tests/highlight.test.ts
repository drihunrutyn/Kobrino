import test from 'node:test';
import assert from 'node:assert/strict';
import {ONOMASTICON_WORDS} from '../src/data/museumData.ts';
import {matchDialectForms, normalizeWordToken} from '../src/lib/highlight.ts';

test('normalizeWordToken lowercases and folds ё into е', () => {
  assert.equal(normalizeWordToken('Светёлке'), 'светелке');
  assert.equal(normalizeWordToken('МГЛОЮ'), 'мглою');
});

test('matchDialectForms matches exact inflected forms and avoids false stems', () => {
  const chahnut = ONOMASTICON_WORDS.filter((w) => w.id === 'chahnut');
  const chahnetRes = matchDialectForms(['Там', 'царь', 'чахнет'], chahnut);
  assert.equal(chahnetRes[2].word?.id, 'chahnut');
  assert.equal(chahnetRes[0].word, null);

  const rubelRes = matchDialectForms(['оплатил', 'рублём', 'и', 'взял', 'рубель'], ONOMASTICON_WORDS);
  assert.equal(rubelRes[1].word, null, '«рублём» must not match «рубель»');
  assert.equal(rubelRes[4].word?.id, 'rubel');

  const mglaRes = matchDialectForms(['Буря', 'мглою', 'МГЛОЮ'], ONOMASTICON_WORDS);
  assert.equal(mglaRes[1].word?.id, 'mgla');
  assert.equal(mglaRes[2].word?.id, 'mgla');

  const yoRes = matchDialectForms(['Светёлке', 'светелке'], ONOMASTICON_WORDS);
  assert.equal(yoRes[0].word?.id, 'svetelka');
  assert.equal(yoRes[1].word?.id, 'svetelka');
});
