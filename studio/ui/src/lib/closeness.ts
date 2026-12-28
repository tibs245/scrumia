/** Without accents nor case: someone who searches types neither. */
export const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export const tokens = (text: string) => plain(text).match(/[\p{L}\p{N}]+/gu) ?? [];

/** Words that say nothing of what is looked for, in the languages of the studio. */
const SMALL = new Set(
  "a an and are at be by can do does for from how in is it its my of on or our that the their this to we what when where which who why will with you your au aux avec ce ces cette comment dans de des donc du elle en es est et faire fait il ils je la le les leur ma mais mes mon ne nos notre nous on ou ont par pas peut peux plus pour pourquoi qu quand que quel quelle quels quelles qui sa se ses si son sont sur ta tes ton tu un une vos votre vous".split(
    " ",
  ),
);
/** What is looked for in what was typed: the small words count only when there is nothing else. */
export const asked = (text: string) => {
  const all = tokens(text);
  const full = all.filter((w) => w.length > 1 && !SMALL.has(w));
  return full.length ? full : all;
};

const ENDINGS = /(?:ations?|ements?|ees?|ing|ent|ant|er|ez|ed|es|e|s)$/;
/** The part that stays when a word changes its ending: `valide`, `valider` and `validation` give `valid`. */
export const stem = (word: string) => {
  const one = word.length > 4 ? word.replace(/s$/, "") : word;
  const root = one.replace(ENDINGS, "");
  const kept = root.length >= 4 ? root : one;
  return kept.replace(/(.)\1$/, "$1");
};

/** The keys struck wrong between two words: one letter missing, added, changed, or two swapped. */
export function slips(a: string, b: string) {
  let [before, last] = [[] as number[], Array.from({ length: b.length + 1 }, (_, i) => i)];
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(last[j]! + 1, row[j - 1]! + 1, last[j - 1]! + same);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j]!, before[j - 2]! + 1);
    }
    [before, last] = [last, row];
  }
  return last[b.length]!;
}

/** Lower is closer: the start of a word, another form of it, then anywhere inside. */
const fits = (word: string, all: string[]) => {
  if (all.some((x) => x.startsWith(word))) return 0;
  const root = stem(word);
  if (word.length >= 4 && all.some((x) => stem(x) === root)) return 1;
  return word.length >= 3 && all.some((x) => x.includes(word)) ? 2 : null;
};
/** Null when a word is missing; else how close, the words of the name before those around it. */
export function closeness(words: string[], { name, around = "" }: Named) {
  const [n, a] = [tokens(name), tokens(around)];
  let sum = 0;
  for (const w of words) {
    const inside = fits(w, n);
    const near = inside ?? fits(w, a);
    if (near == null) return null;
    sum += inside == null ? near + 4 : near;
  }
  return n[0]?.startsWith(words[0]!) ? sum - 1 : sum;
}
type Named = { name: string; around?: string };
export const closest = <T extends Named>(words: string[], all: T[], max: number): T[] =>
  words.length
    ? all
        .map((x) => [closeness(words, x), x] as const)
        .filter(([c]) => c != null)
        .sort(([a], [b]) => a! - b!)
        .slice(0, max)
        .map(([, x]) => x)
    : all.slice(0, max);

/** Each word the project never writes becomes the nearest one it does, when a slip or two explain it. */
export function corrected(words: string[], known: Set<string>) {
  const all = [...known];
  return words.map((w) => {
    if (w.length < 4 || fits(w, all) != null) return w;
    const most = w.length < 8 ? 1 : 2;
    let best: [number, string] = [most + 1, w];
    for (const x of all) {
      if (Math.abs(x.length - w.length) > most) continue;
      const n = slips(w, x);
      if (n < best[0]) best = [n, x];
    }
    return best[1];
  });
}
/** The sentences that answer, whole: a sentence cut in the middle says nothing. */
export function passage(words: string[], text: string) {
  const all = text.match(/[^.!?]+(?:[.!?]+(?!\s)[^.!?]*)*[.!?]*\s*/g) ?? [text];
  return (all.find((s) => words.some((w) => fits(w, tokens(s)) != null)) ?? all[0]!).trim();
}
