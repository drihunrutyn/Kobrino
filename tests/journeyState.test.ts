import test from 'node:test';
import assert from 'node:assert/strict';
import {
  collectDialectWord,
  computeProgress,
  createInitialState,
  markStoryHeard,
  normalizeState,
  resetJourney,
  solveLabVerse,
  unlockArHero,
} from '../src/lib/journeyState.ts';

test('createInitialState starts clean with izba mode', () => {
  const s = createInitialState();
  assert.equal(s.visitMode, 'izba');
  assert.equal(s.heardStories.length, 0);
  assert.equal(s.solvedVerses.length, 0);
  assert.equal(s.unlockedHeroes.length, 0);
  assert.equal(s.collectedWords.length, 0);
});

test('normalizeState sanitizes malformed input and deduplicates arrays', () => {
  const s = normalizeState({
    visitMode: 'remote',
    heardStories: ['pryalka', 'pryalka', 123],
    collectedWords: ['kudelya', '', 'kudelya'],
    visitorName: 'Анна',
  });
  assert.equal(s.visitMode, 'remote');
  assert.deepEqual(s.heardStories, ['pryalka']);
  assert.deepEqual(s.collectedWords, ['kudelya']);
  assert.equal(s.visitorName, 'Анна');
});

test('solveLabVerse unlocks verse and dialect word only on correct choice', () => {
  let s = createInitialState();
  s = solveLabVerse(s, 'storm', 'хмарой', false, 'mgla');
  assert.equal(s.verseChoices.storm, 'хмарой');
  assert.equal(s.solvedVerses.length, 0);
  assert.equal(s.collectedWords.length, 0);

  s = solveLabVerse(s, 'storm', 'мглою', true, 'mgla');
  assert.equal(s.verseChoices.storm, 'мглою');
  assert.deepEqual(s.solvedVerses, ['storm']);
  assert.deepEqual(s.collectedWords, ['mgla']);
});

test('computeProgress computes golden thread completion and klubokReady threshold', () => {
  let s = createInitialState();
  const totals = {stories: 4, verses: 4, heroes: 6};

  let p = computeProgress(s, totals);
  assert.equal(p.percent, 0);
  assert.equal(p.klubokReady, false);

  s = markStoryHeard(s, 'pryalka');
  s = solveLabVerse(s, 'storm', 'мглою', true, 'mgla');
  s = collectDialectWord(s, 'kudelya');
  p = computeProgress(s, totals);
  assert.equal(p.klubokReady, false);

  s = unlockArHero(s, 'kot');
  p = computeProgress(s, totals);
  assert.equal(p.threadsDone, 3);
  assert.equal(p.wordsCount, 2);
  assert.equal(p.percent, Math.round((3 / 14) * 100));
  assert.equal(p.klubokReady, true);
});

test('resetJourney returns a clean initial state', () => {
  const fresh = resetJourney();
  assert.deepEqual(fresh, createInitialState());
  assert.equal(fresh.heardStories.length, 0);
  assert.equal(fresh.solvedVerses.length, 0);
  assert.equal(fresh.unlockedHeroes.length, 0);
  assert.equal(fresh.collectedWords.length, 0);
  assert.equal(fresh.visitorName, '');
});

