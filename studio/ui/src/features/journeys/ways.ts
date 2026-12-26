import type { Detour, Journey, Step } from "~/lib/types";

/** The ways through the screens. Each is told by its line and its picture as much as by its colour. */
export const WAYS = {
  Expected: { name: "Expected way", icon: "circle-check", colour: "var(--way-expected)", dash: undefined },
  Alternative: { name: "Another way", icon: "split", colour: "var(--way-alternative)", dash: "9 6" },
  Failure: { name: "When it fails", icon: "circle-x", colour: "var(--way-failure)", dash: "2 6" },
} as const;
export type Way = keyof typeof WAYS;

export const allSteps = (j: Journey): Step[] => [...j.steps, ...j.detours.flatMap((d) => d.steps)];
export const crossing = (all: Journey[], id: string) => all.filter((j) => allSteps(j).some((s) => s.at === id));
export const missingMoves = (j: Journey) =>
  allSteps(j).filter((s) => !s.offered).length + j.detours.filter((d) => d.back && !d.back.offered).length;

/** One box of the drawing: a screen, for as long as one stays on it. */
export type Stop = { key: string; at: string; way: Way; col: number; row: number; last?: boolean };
export type Line = { from: string; to: string; way: Way; offered: boolean; by: string | null; turn?: "leaves" | "rejoins" };
export type Aside = { d: Detour; col: number; row: number; span: number };

type Run = { at: string; first: Step; count: number };
function runs(steps: Step[]) {
  const out: Run[] = [];
  for (const s of steps) {
    const same = out.at(-1);
    if (same?.at === s.at) same.count++;
    else out.push({ at: s.at, first: s, count: 1 });
  }
  return out;
}

/** Where everything goes, before anything is drawn. The main way is the first row; a detour starts one
 * column after the screen it leaves, on the first row that has room. */
export function laid(j: Journey) {
  const main = runs(j.steps);
  const boxOf = (step: number) => {
    let left = step;
    return main.findIndex((r) => {
      left -= r.count;
      return left < 0;
    });
  };
  const stops: Stop[] = main.map((r, i) => ({ key: `m${i}`, at: r.at, way: "Expected", col: i, row: 0, last: i === main.length - 1 }));
  const lines: Line[] = main
    .slice(1)
    .map((r, i) => ({ from: `m${i}`, to: `m${i + 1}`, way: "Expected", offered: r.first.offered, by: r.first.by }));
  const asides: Aside[] = [];
  /** The first column taken, row by row. */
  const full: number[] = [];
  let cols = main.length;
  // The furthest first: a line that goes down then passes under none of those already placed.
  for (const d of j.detours.toSorted((a, b) => b.after - a.after)) {
    const from = boxOf(d.after);
    const way = runs(d.steps);
    // Two columns when they exist: what makes one leave is a sentence, and reads better on one line.
    const span = Math.max(way.length, Math.min(2, main.length - from - 1));
    let row = 1;
    while ((full[row] ?? Number.POSITIVE_INFINITY) <= from + span) row++;
    full[row] = from + 1;
    cols = Math.max(cols, from + 1 + span);
    asides.push({ d, col: from + 1, row, span });
    const key = (i: number) => (i < 0 ? `m${from}` : `${d.name}${i}`);
    for (const [i, r] of way.entries()) {
      stops.push({ key: key(i), at: r.at, way: d.way, col: from + 1 + i, row });
      lines.push({
        from: key(i - 1),
        to: key(i),
        way: d.way,
        offered: r.first.offered,
        by: r.first.by,
        turn: i ? undefined : "leaves",
      });
    }
    if (d.back)
      lines.push({
        from: key(way.length - 1),
        to: `m${boxOf(d.back.to)}`,
        way: d.way,
        offered: d.back.offered,
        by: d.back.by,
        turn: "rejoins",
      });
  }
  return { stops, lines, asides, cols, rows: full.length || 1 };
}
