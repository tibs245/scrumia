import type { Maturity, Measured, Recent, Stability, Studio } from "./types";

export type Level = "low" | "medium" | "high";
/** None is unknown: it is never told, coloured or sorted as a low risk. */
export const levelOf = (risk: number): Level | null => (risk < 1 ? null : risk < 4 ? "low" : risk < 9 ? "medium" : "high");

/** One aspect at least is on: with none, there would be nothing to show. */
export const isSetUp = ({ maturity }: Studio) => Boolean(maturity?.ready && maturity.aspects.length);
/** What the project asked to look at. Declared and not set up yet, it shows nowhere but in the settings. */
export const measuredIn = (data: Studio): Measured | null => (isSetUp(data) ? data.maturity : null);

export const lookedAt = (x: Maturity) => x.aspects.filter((a) => a.status).length;
export const broughtIn = (x: Maturity) => Math.max(0, ...x.included.map(([, risk]) => risk));

/** The highest spec risk first; those that have none known are told apart, those that bring one in first. */
export function ranked<T extends { id: string }>(all: T[], of: Measured["bricks"], title: (x: T) => string) {
  const some = all.flatMap((b) => (of[b.id] ? [{ b, x: of[b.id]! }] : []));
  some.sort((p, q) => q.x.highest - p.x.highest || broughtIn(q.x) - broughtIn(p.x) || title(p.b).localeCompare(title(q.b)));
  return { known: some.filter((r) => r.x.highest > 0), unknown: some.filter((r) => !r.x.highest) };
}

/** `bug`, `type: bug`, and not `debug`, nor `f/bug-report`, which names a feature. */
export const saysBug = (label: string) => !label.startsWith("f/") && /(^|[^a-z])bugs?([^a-z]|$)/i.test(label);

/** What the bugs of the last days say of a feature. Null while the tracker was not asked. */
export function stabilityOf(recent: Recent | null | undefined, id: string) {
  if (!recent) return null;
  const bugs = recent.bugs.filter((b) => b.features.includes(id));
  const level: Stability = recent.levels[id] ?? (recent.unread ? "unknown" : "stable");
  return { level, why: recent.unread, bugs };
}
