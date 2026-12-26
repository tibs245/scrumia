import { useSyncExternalStore } from "react";

/** A value several screens share and nothing keeps once the window closes. */
export function createStore<T>(first: T) {
  let value = first;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set: (next: T | ((now: T) => T)) => {
      value = typeof next === "function" ? (next as (now: T) => T)(value) : next;
      for (const tell of [...listeners]) tell();
    },
    subscribe: (tell: () => void) => {
      listeners.add(tell);
      return () => void listeners.delete(tell);
    },
  };
}
export type Store<T> = ReturnType<typeof createStore<T>>;
export const useStore = <T,>(store: Store<T>) => useSyncExternalStore(store.subscribe, store.get);
