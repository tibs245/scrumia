/** Without accents nor case: someone who searches types neither. */
export const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export const asked = (text: string) => plain(text).split(/\s+/).filter(Boolean);

type Named = { name: string; around?: string };
/** Lower is closer: the start of the name, then of one of its words, then anywhere in it, then around it. */
function closeness(words: string[], { name, around = "" }: Named) {
  const [n, a, first] = [plain(name), plain(around), words[0]!];
  if (!words.every((w) => n.includes(w) || a.includes(w))) return null;
  if (n.startsWith(first)) return 0;
  if (n.split(/[^\p{L}\p{N}]+/u).some((x) => x.startsWith(first))) return 1;
  return n.includes(first) ? 2 : 3;
}
export const closest = <T extends Named>(words: string[], all: T[], max: number): T[] =>
  words.length
    ? all
        .map((x) => [closeness(words, x), x] as const)
        .filter(([c]) => c != null)
        .sort(([a], [b]) => a! - b!)
        .slice(0, max)
        .map(([, x]) => x)
    : all.slice(0, max);
