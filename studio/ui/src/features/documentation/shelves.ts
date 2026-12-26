import { type Model, useProject } from "~/lib/model";
import type { Page } from "~/lib/types";

/** The project's own pages first, then each module's; a shelf holds the pages of one source. */
export type Shelf = { module: string | null; sources: { name: string; pages: Page[] }[] };
export function shelvesOf({ data }: Model, words = ""): Shelf[] {
  const asked = words.toLowerCase().split(/\s+/).filter(Boolean);
  const kept = data.pages.filter((p) => asked.every((w) => `${p.title} ${p.source} ${p.module ?? ""} ${p.path}`.toLowerCase().includes(w)));
  return [...Map.groupBy(kept, (p) => p.module)]
    .sort(([a], [b]) => Number(a != null) - Number(b != null) || (a ?? "").localeCompare(b ?? ""))
    .map(([module, pages]) => ({ module, sources: [...Map.groupBy(pages, (p) => p.source)].map(([name, all]) => ({ name, pages: all })) }));
}
/** In the order they are listed, so that one can read on. */
export function useNeighbours(id: string) {
  const all = shelvesOf(useProject()).flatMap((s) => s.sources.flatMap((x) => x.pages));
  const at = all.findIndex((p) => p.id === id);
  return { before: all[at - 1], after: at < 0 ? undefined : all[at + 1] };
}
/** Two pages of one name are told apart by their file. */
export const labelOf = (p: Page, among: Page[]) =>
  among.filter((x) => x.title === p.title).length > 1 ? p.path.split("/").pop()!.replace(/\.md$/, "").replaceAll("-", " ") : null;
