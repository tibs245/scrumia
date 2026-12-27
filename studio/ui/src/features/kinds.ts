import type { Branch } from "~/lib/types";

/** What a branch is for: the word its name starts with, and how it is said. `KINDS` in the engine is the list. */
export const KINDS: Record<string, [name: string, icon: string, says: string]> = {
  specs: ["Specs", "file-text", "Rules, decisions, ideas"],
  feat: ["Feature", "sparkles", "Something new in the product"],
  fix: ["Bug", "bug", "Something to repair"],
  design: ["Design", "palette", "How it looks"],
  docs: ["Documentation", "book-open", "What explains it"],
  refactor: ["Rework", "refresh-cw", "The same, better made"],
  chore: ["Upkeep", "wrench", "What keeps it running"],
};
export const kindOf = (name: string) => {
  const kind = name.split("/")[0]!;
  return name.includes("/") && Object.hasOwn(KINDS, kind) ? kind : undefined;
};

/** Nothing left to bring, and nobody on it: put aside. */
export const isJoined = (b: Branch) => b.joined && !b.current && !b.folder;

export type Twig = { b: Branch; twigs: Twig[] };
/** Each branch under the one it was started from, or the nearest one shown above that. In the order given. */
export function treeOf(all: Branch[], shown: Branch[]): Twig[] {
  const known = new Map(all.map((b) => [b.name, b]));
  const twigs = new Map(shown.map((b): [string, Twig] => [b.name, { b, twigs: [] }]));
  const top: Twig[] = [];
  for (const { b } of twigs.values()) {
    let up = b.from;
    while (up && !twigs.has(up)) up = known.get(up)?.from ?? null;
    (up ? twigs.get(up)!.twigs : top).push(twigs.get(b.name)!);
  }
  return top;
}
