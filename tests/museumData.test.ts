import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AR_HEROES,
  LAB_VERSES,
  MUSEUM_INFO,
  ONOMASTICON_WORDS,
  SKAZKOTEKA_ITEMS,
} from '../src/data/museumData.ts';

test('ONOMASTICON_WORDS has 12 unique entries with non-empty forms', () => {
  assert.equal(ONOMASTICON_WORDS.length, 12);
  const ids = new Set(ONOMASTICON_WORDS.map((w) => w.id));
  assert.equal(ids.size, ONOMASTICON_WORDS.length);

  for (const word of ONOMASTICON_WORDS) {
    assert.ok(word.forms.length > 0, `Word ${word.id} must have at least one form`);
  }
});

test('All story wordIds and lab dialectWordIds resolve to ONOMASTICON_WORDS', () => {
  const validWordIds = new Set(ONOMASTICON_WORDS.map((w) => w.id));

  for (const story of SKAZKOTEKA_ITEMS) {
    for (const id of story.wordIds) {
      assert.ok(validWordIds.has(id), `Story ${story.id} references unknown wordId "${id}"`);
    }
    assert.equal(story.durationLabel, 'Звуковая петля · 45 с');
    assert.ok(story.authenticPhoto.endsWith('-1280.webp'));
  }

  for (const verse of LAB_VERSES) {
    assert.ok(
      validWordIds.has(verse.dialectWordId),
      `Verse ${verse.id} references unknown dialectWordId "${verse.dialectWordId}"`
    );
  }
});

test('LAB_VERSES uses saltan id with authentic opening line and unique hero ids', () => {
  const verseIds = new Set(LAB_VERSES.map((v) => v.id));
  assert.equal(verseIds.size, LAB_VERSES.length);
  assert.ok(verseIds.has('saltan'));
  assert.ok(!verseIds.has('kudelya'));

  const saltan = LAB_VERSES.find((v) => v.id === 'saltan');
  assert.equal(saltan?.beforeBlank, 'Три девицы под окном');
  assert.equal(saltan?.correctWord, 'пряли');

  assert.ok(MUSEUM_INFO.usp.includes('крепостной'));
  assert.ok(MUSEUM_INFO.founded.includes('Всесоюзного'));

  const heroIds = new Set(AR_HEROES.map((h) => h.id));
  assert.equal(heroIds.size, AR_HEROES.length);
});
