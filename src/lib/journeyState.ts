export type VisitMode = 'izba' | 'remote';

export interface JourneyState {
  visitMode: VisitMode;
  heardStories: string[];
  solvedVerses: string[];
  verseChoices: Record<string, string>;
  collectedWords: string[];
  unlockedHeroes: string[];
  visitorName: string;
  lastSection: string;
}

export interface ProgressSummary {
  storiesDone: number;
  storiesTotal: number;
  versesDone: number;
  versesTotal: number;
  heroesDone: number;
  heroesTotal: number;
  wordsCount: number;
  threadsTotal: number;
  threadsDone: number;
  percent: number;
  klubokReady: boolean;
}

export const STORAGE_KEY = 'kod_ariny_sacred_state_v1';

export function createInitialState(): JourneyState {
  return {
    visitMode: 'izba',
    heardStories: [],
    solvedVerses: [],
    verseChoices: {},
    collectedWords: [],
    unlockedHeroes: [],
    visitorName: '',
    lastSection: 'izba',
  };
}

export function resetJourney(): JourneyState {
  return createInitialState();
}

function uniqueStrings(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of input) {
    if (typeof item === 'string' && item.trim() && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

export function normalizeState(raw: unknown): JourneyState {
  const base = createInitialState();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;
  const choices: Record<string, string> = {};
  if (obj.verseChoices && typeof obj.verseChoices === 'object') {
    for (const [k, v] of Object.entries(obj.verseChoices as Record<string, unknown>)) {
      if (typeof v === 'string') choices[k] = v;
    }
  }
  return {
    visitMode: obj.visitMode === 'remote' ? 'remote' : 'izba',
    heardStories: uniqueStrings(obj.heardStories),
    solvedVerses: uniqueStrings(obj.solvedVerses),
    verseChoices: choices,
    collectedWords: uniqueStrings(obj.collectedWords),
    unlockedHeroes: uniqueStrings(obj.unlockedHeroes),
    visitorName: typeof obj.visitorName === 'string' ? obj.visitorName.slice(0, 48) : '',
    lastSection: typeof obj.lastSection === 'string' ? obj.lastSection : 'izba',
  };
}

export function loadState(): JourneyState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    return normalizeState(JSON.parse(raw));
  } catch {
    return createInitialState();
  }
}

export function saveState(state: JourneyState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function markStoryHeard(state: JourneyState, storyId: string): JourneyState {
  if (state.heardStories.includes(storyId)) return state;
  return {
    ...state,
    heardStories: [...state.heardStories, storyId],
  };
}

export function collectDialectWord(state: JourneyState, wordId: string): JourneyState {
  if (state.collectedWords.includes(wordId)) return state;
  return {
    ...state,
    collectedWords: [...state.collectedWords, wordId],
  };
}

export function solveLabVerse(
  state: JourneyState,
  verseId: string,
  chosenWord: string,
  isCorrect: boolean,
  unlockedWordId?: string
): JourneyState {
  const nextChoices = {
    ...state.verseChoices,
    [verseId]: chosenWord,
  };
  let nextSolved = state.solvedVerses;
  if (isCorrect && !state.solvedVerses.includes(verseId)) {
    nextSolved = [...state.solvedVerses, verseId];
  }
  const nextWords =
    isCorrect && unlockedWordId && !state.collectedWords.includes(unlockedWordId)
      ? [...state.collectedWords, unlockedWordId]
      : state.collectedWords;

  return {
    ...state,
    verseChoices: nextChoices,
    solvedVerses: nextSolved,
    collectedWords: nextWords,
  };
}

export function unlockArHero(state: JourneyState, heroId: string): JourneyState {
  if (state.unlockedHeroes.includes(heroId)) return state;
  return {
    ...state,
    unlockedHeroes: [...state.unlockedHeroes, heroId],
  };
}

export function computeProgress(
  state: JourneyState,
  totals: {stories: number; verses: number; heroes: number}
): ProgressSummary {
  const storiesDone = Math.min(state.heardStories.length, totals.stories);
  const versesDone = Math.min(state.solvedVerses.length, totals.verses);
  const heroesDone = Math.min(state.unlockedHeroes.length, totals.heroes);
  const threadsTotal = totals.stories + totals.verses + totals.heroes;
  const threadsDone = storiesDone + versesDone + heroesDone;
  const percent = threadsTotal > 0 ? Math.round((threadsDone / threadsTotal) * 100) : 0;
  // Клубок готов к плетению полотна-открытки, как только вплетена хотя бы 1 нить из каждого из 3 модулей
  const klubokReady = storiesDone >= 1 && versesDone >= 1 && heroesDone >= 1;

  return {
    storiesDone,
    storiesTotal: totals.stories,
    versesDone,
    versesTotal: totals.verses,
    heroesDone,
    heroesTotal: totals.heroes,
    wordsCount: state.collectedWords.length,
    threadsTotal,
    threadsDone,
    percent,
    klubokReady,
  };
}
