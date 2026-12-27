import { language } from "~/lib/language";
import type { Model } from "~/lib/model";
import type { Offer } from "~/lib/types";

/** A sentence of a module in the language of the interface, as it is written while nobody translated it. */
export const told = (o: Offer, text: string) => o.words[language()]?.[text] ?? text;
/** `scrumia-tdd` is read `tdd`: the first half is the same for all and only slows the eye. */
export const short = (module: string) => module.replace(/^scrumia-/, "");

const SPOKEN = { "": "installed", browse: "browse", guide: "guide", team: "team" } as const;
export type Tab = (typeof SPOKEN)[keyof typeof SPOKEN];
/** `#/project`, `#/project/browse`, and a module opened in one of them: `#/project/browse/scrumia-tdd`. */
export function placeIn(rest: string): { tab: Tab; module: string | null } {
  const [first = "", ...more] = rest.split("/");
  if (first === "installed") return { tab: "installed", module: more.join("/") || null };
  return { tab: Object.hasOwn(SPOKEN, first) ? SPOKEN[first as keyof typeof SPOKEN] : "installed", module: more.join("/") || null };
}
export const tabAt = (tab: Tab, module?: string) => {
  const place = tab === "installed" && !module ? "" : `/${tab}`;
  return `#/project${place}${module ? `/${encodeURIComponent(module)}` : ""}`;
};

export const offerOf = (m: Model, module: string) => m.data.offers.find((o) => o.module === module);
/** The folders a module is in, the whole project as null. */
export const foldersOf = (m: Model, module: string) => m.data.folders.filter((f) => f.modules.some((x) => x.module === module));
/** The base comes with the first module: nobody adds it, nor declares it. */
export const isBase = (module: string) => module === "scrumia-core";
export const isHere = (m: Model, module: string) =>
  foldersOf(m, module).length > 0 || (isBase(module) && m.data.folders.some((f) => f.modules.length));
