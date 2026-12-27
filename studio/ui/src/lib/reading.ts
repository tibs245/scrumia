import type { ListName } from "./model";
import { createStore, useStore } from "./store";
import type { Kind, Stage } from "./types";

/** What is shown and hidden while reading: it holds from one brick to the next, until the window closes. */
export const reading = createStore({
  hidden: new Set<ListName>(),
  off: new Set<string>(),
  length: "short" as "short" | "titles" | "full",
  kindsOff: new Set<Kind>(),
  tags: new Set<string>(),
  /** How far the features shown are; every one of them when none is chosen. */
  stages: new Set<Stage>(),
  /** By subject or by type of information; by subject wherever there are several, until someone chooses. */
  by: null as "subject" | "type" | null,
  /** A feature made of others is read with all of them at once. */
  flat: false,
  /** Rules another one replaces are left out, until asked for. */
  replaced: false,
  marks: true,
  unfold: false,
  /** Only what is not recorded, or not everyone's yet. */
  fresh: false,
  seen: null as string | null,
  /** The card of what is shown and hidden: open where there is room, until someone chooses. */
  bar: null as boolean | null,
});
type Reading = ReturnType<typeof reading.get>;
export const useReading = () => useStore(reading);
export const read = (change: Partial<Reading>) => reading.set((now) => ({ ...now, ...change }));
export function flipped<T>(set: Set<T>, value: T) {
  const next = new Set(set);
  if (!next.delete(value)) next.add(value);
  return next;
}
