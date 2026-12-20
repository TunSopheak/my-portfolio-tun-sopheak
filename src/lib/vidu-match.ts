// Finds the topic closest to what a visitor typed. No AI service: keywords,
// one-letter typo tolerance and similarity to the training phrases.

export type Matchable = { id: string; keys: string[]; phrases?: string[]; weight?: number };

const KHMER = /[\u1780-\u17ff]/;

/** Make different spellings of the same thing equal before comparing. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFC")
    .replace(/[\u200b-\u200d]/g, "") // invisible spaces from Khmer keyboards
    .replace(/\u17d2\u178a/g, "\u17d2\u178f") // ្ដ looks exactly like ្ត
    .replace(/([a-z])\1{2,}/g, "$1") // "hiiii" -> "hi"
    .replace(/[?!.,;:'"’()។៕៖]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** True if one edit (add, remove, change, swap) turns `a` into `b`. */
function oneTypo(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (i === a.length && i === b.length) return true;
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    a.slice(i + 1) === b.slice(i) ||
    a.slice(i) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
  );
}

/** Khmer has no spaces, so it matches anywhere. English matches from the start of a word. */
function hasKey(text: string, key: string): boolean {
  if (KHMER.test(key)) return text.includes(key);
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // short words must be whole ("hi" is not "hire", "c" is not "c++"), longer ones may have an ending
  const end = key.length <= 3 ? "(?![a-z0-9+#])" : "";
  if (new RegExp(`(?<![a-z0-9])${escaped}${end}`).test(text)) return true;
  return key.length >= 5 && !key.includes(" ") && text.split(" ").some((word) => oneTypo(word, key));
}

const pairs = (s: string): string[] => {
  const t = s.replace(/ /g, "");
  return Array.from({ length: Math.max(t.length - 1, 0) }, (_, i) => t.slice(i, i + 2));
};

/** 0 = nothing in common, 1 = the same (shared letter pairs). */
function similarity(a: string, b: string): number {
  if (a === b) return 1;
  const left = pairs(a);
  const right = pairs(b);
  if (!left.length || !right.length) return 0;
  const total = left.length + right.length;
  let shared = 0;
  for (const pair of left) {
    const i = right.indexOf(pair);
    if (i >= 0) {
      right.splice(i, 1);
      shared++;
    }
  }
  return (2 * shared) / total;
}

/**
 * `sure` = best topic; otherwise `near` holds topics worth suggesting.
 * `confident` = a short or well-known question: answer it here, without using the AI quota.
 */
export function match<T extends Matchable>(question: string, topics: T[]): { sure?: T; near: T[]; confident: boolean } {
  const text = normalize(question);
  const scored = topics
    .map((topic) => {
      const weight = topic.weight ?? 1;
      const words = topic.keys.reduce((sum, key) => (hasKey(text, normalize(key)) ? sum + key.length * weight : sum), 0);
      const close = Math.max(0, ...(topic.phrases ?? []).map((p) => similarity(text, normalize(p))));
      // a nearly identical phrase beats any keyword; a fairly close one only counts when no keyword matched
      const score = close > 0.9 ? 100 : words || (close >= 0.62 ? close * 0.5 : 0);
      return { topic, score, close };
    })
    .sort((a, b) => b.score - a.score || b.close - a.close);

  const top = scored[0];
  if (top?.score > 0) {
    // a long sentence with one keyword in it may be asking something else: let the AI read it
    const confident = top.close > 0.9 || (top.score >= 1 && text.length <= 40);
    return { sure: top.topic, near: [], confident };
  }
  return {
    confident: false,
    near: scored
      .filter((s) => s.close >= 0.35)
      .sort((a, b) => b.close - a.close)
      .slice(0, 3)
      .map((s) => s.topic),
  };
}
