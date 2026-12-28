export type Line = { text: string; is: "same" | "new" | "gone" };

/** What moved between two texts: the lines before and after it are the same, the middle is not. */
export function changed(was: string | null, now: string): Line[] {
  const lines = (text: string) => text.replace(/\n$/, "").split("\n");
  const after = lines(now);
  if (was === null) return after.map((text) => ({ text, is: "same" }));
  const before = lines(was);
  const most = Math.min(before.length, after.length);
  let top = 0;
  while (top < most && before[top] === after[top]) top++;
  let end = 0;
  while (end < most - top && before[before.length - 1 - end] === after[after.length - 1 - end]) end++;
  const as = (all: string[], is: Line["is"]) => all.map((text) => ({ text, is }));
  return [
    ...as(after.slice(0, top), "same"),
    ...as(before.slice(top, before.length - end), "gone"),
    ...as(after.slice(top, after.length - end), "new"),
    ...as(after.slice(after.length - end), "same"),
  ];
}
