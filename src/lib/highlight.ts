import type {DialectWord} from '../data/museumData';

export interface HighlightTokenMatch {
  token: string;
  word: DialectWord | null;
}

/**
 * Приводит словоформу к нижнему регистру и уравнивает «ё» с «е» для точного сопоставления.
 */
export function normalizeWordToken(token: string): string {
  return token.toLowerCase().replace(/ё/g, 'е');
}

/**
 * Точное сопоставление токенов текста с явным словарём словоформ `word.forms`
 * (без обрезки корня, чтобы «рублём» не подсвечивалось как «рубель»).
 */
export function matchDialectForms(
  tokens: string[],
  words: DialectWord[]
): HighlightTokenMatch[] {
  const formIndex = new Map<string, DialectWord>();
  for (const word of words) {
    for (const form of word.forms) {
      const normalized = normalizeWordToken(form);
      if (normalized && !formIndex.has(normalized)) {
        formIndex.set(normalized, word);
      }
    }
  }

  return tokens.map((token) => {
    const normalized = normalizeWordToken(token);
    return {
      token,
      word: normalized ? formIndex.get(normalized) ?? null : null,
    };
  });
}
