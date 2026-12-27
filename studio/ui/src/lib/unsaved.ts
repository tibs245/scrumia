import { createStore } from "./store";

/** One page somebody writes on and has not saved: its name, and what is written there. */
export type Written<T> = { all: T; title: string; changed: boolean };
export const unsaved = createStore<Record<string, Written<unknown>>>({});
export const waitingToBeSaved = () => Object.values(unsaved.get()).filter((w) => w.changed);

/** The question on screen, when leaving would lose something. */
export const leaving = createStore<{ answer: (leave: boolean) => void } | null>(null);

/** Whether the project may be left, asked only when something would be lost. */
export function mayLeave(): Promise<boolean> {
  if (!waitingToBeSaved().length) return Promise.resolve(true);
  leaving.get()?.answer(false);
  return new Promise((done) =>
    leaving.set({
      answer: (leave) => {
        leaving.set(null);
        if (leave) unsaved.set({});
        done(leave);
      },
    }),
  );
}
