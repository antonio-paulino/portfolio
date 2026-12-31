/** Client-safe text matching for the search: no accents, no case, and where in a text a word is. */

/** Lower case without accents, so "codigo" finds "código". On NFC text it keeps the length, so positions still fit. */
export const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** The words of a query, folded. */
export const queryWords = (query: string) => fold(query).split(/\s+/).filter(Boolean);

const isWordCharacter = (character: string | undefined) => character !== undefined && /[\p{L}\p{N}]/u.test(character);

/**
 * Where `word` is in `folded`, from `from` on, or -1. One or two letters only count at the
 * start of a word: "c" should find "C", not every word with a c in it.
 */
export function findWord(folded: string, word: string, from = 0): number {
  let index = folded.indexOf(word, from);
  while (index > 0 && word.length < 3 && isWordCharacter(folded[index - 1])) index = folded.indexOf(word, index + 1);
  return index;
}

export const hasEvery = (folded: string, words: readonly string[]) => words.every((word) => findWord(folded, word) !== -1);

export type TextPart = { text: string; match: boolean };

/** Splits a text at the matches of the words, to mark them. */
export function markMatches(text: string, words: readonly string[]): TextPart[] {
  const source = text.normalize("NFC");
  const folded = fold(source);
  // A letter that folds to more than one (rare) would shift every position: leave it unmarked.
  if (words.length === 0 || folded.length !== source.length) return [{ text: source, match: false }];
  const marked = new Array<boolean>(source.length).fill(false);
  for (const word of words) {
    for (let at = findWord(folded, word); at !== -1; at = findWord(folded, word, at + word.length)) marked.fill(true, at, at + word.length);
  }
  const parts: TextPart[] = [];
  let start = 0;
  for (let index = 1; index <= source.length; index++) {
    if (index < source.length && marked[index] === marked[start]) continue;
    parts.push({ text: source.slice(start, index), match: marked[start] });
    start = index;
  }
  return parts;
}

/** The stretch of a long text around its first match, cut at whole words. */
export function excerptAround(text: string, words: readonly string[], length = 150): string {
  const source = text.normalize("NFC");
  const folded = fold(source);
  const first = Math.min(...words.map((word) => findWord(folded, word)).filter((at) => at !== -1));
  const from = Number.isFinite(first) && first > 48 ? source.indexOf(" ", first - 48) + 1 : 0;
  if (source.length - from <= length) return `${from > 0 ? "… " : ""}${source.slice(from)}`;
  const end = source.lastIndexOf(" ", from + length);
  return `${from > 0 ? "… " : ""}${source.slice(from, end > from ? end : from + length)} …`;
}
