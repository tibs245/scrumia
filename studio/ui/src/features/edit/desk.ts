import { createContext, useContext } from "react";
import type { Draft } from "./draft";

/** What is opened over the page: a whole brick, or one of its lines. */
export type At = { who: string; key?: number };
export type Desk = {
  all: Draft[];
  /** Everything being written, in one go, and what to open next if anything. */
  go: (all: Draft[], open?: At) => void;
  open: (at: At) => void;
};
export const DeskContext = createContext<Desk | null>(null);
export function useDesk() {
  const desk = useContext(DeskContext);
  if (!desk) throw new Error("Nothing is being edited here.");
  return desk;
}
