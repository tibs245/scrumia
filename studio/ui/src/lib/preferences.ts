import { language, speak } from "./language";
import { createStore } from "./store";
import type { Marked } from "./types";

/** What the person chose, whatever the project. Set by the application before anything is drawn. */
export const chosen = createStore<Record<string, string>>({});
export const chose = (name: string) => chosen.get()[name];

export const KINDS = ["feature", "constraint", "contract", "data", "mechanism"] as const;
export const MARKED: Marked[] = [...KINDS, "criterion"];
export const HUES: Record<string, string> = {
  teal: "Teal",
  red: "Red",
  blue: "Blue",
  ink: "Ink",
  violet: "Violet",
  gold: "Gold",
  pink: "Pink",
  green: "Green",
  slate: "Slate",
};
export const FIRST: Record<Marked, [hue: string, symbol: string]> = {
  feature: ["teal", "flag"],
  constraint: ["red", "octagon"],
  contract: ["gold", "arrows"],
  data: ["blue", "cylinder"],
  mechanism: ["ink", "gear"],
  criterion: ["violet", "tick"],
};

export function hueOf(kind: Marked): string {
  const asked = chose(`${kind}-colour`);
  if (asked && HUES[asked]) return asked;
  if (kind !== "criterion") return FIRST[kind][0];
  // A kind may have been given this colour before the criteria had one.
  const taken = KINDS.map(hueOf);
  return [FIRST.criterion[0], ...Object.keys(HUES)].find((x) => !taken.includes(x))!;
}

/** The language, typeface and theme belong to the page itself. */
export function applyPreferences(all: Record<string, string>) {
  chosen.set(all);
  speak(all.language === "fr" || all.language === "en" ? all.language : /^fr\b/i.test(navigator.language) ? "fr" : "en");
  const root = document.documentElement;
  root.lang = language();
  for (const name of ["font", "theme", "motion"]) root.dataset[name] = all[name] ?? "";
}
const TOKENS: Record<string, string> = {
  teal: "kind-teal",
  red: "kind-red",
  blue: "kind-blue",
  ink: "kind-ink",
  violet: "area-violet",
  gold: "area-gold",
  pink: "area-pink",
  green: "area-green",
  slate: "area-slate",
};
/** For what is painted by a library, where no `data-hue` reaches. */
export const colourOf = (kind: Marked) => `var(--${TOKENS[hueOf(kind)]})`;
