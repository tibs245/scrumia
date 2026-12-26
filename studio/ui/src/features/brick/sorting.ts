import { fill, type Included, type Line, listOf, type Model, originOf } from "~/lib/model";
import type { Args, Brick, Fact } from "~/lib/types";

/** One entry per line shown. A brick included several times, with other values, is one line that opens on each of its readings. */
export function linesOf(
  m: Model,
  b: Brick,
  included: Included[],
  { summed, off, drawn, replaced }: { summed: boolean; off: Set<string>; drawn: string[]; replaced: boolean },
): Line[] {
  const gone = m.overwritten(b);
  const values = new Map<Brick, Args[]>();
  for (const x of [{ b, args: {} }, ...included]) if (!off.has(originOf(x.b))) values.set(x.b, [...(values.get(x.b) ?? []), x.args]);
  return [...values].flatMap(([x, args]) => {
    const left = new Map(
      x.facts
        .filter((f) => f.view !== "Why" && !drawn.includes(`${x.id}.${f.name}`) && (replaced || !gone.has(`${x.id}.${f.name}`)))
        .map((f) => [f.name, f]),
    );
    // A sentence that sums up a replaced rule with others would still tell it.
    const holds = (names: string[]) => !names.some((n) => gone.has(`${x.id}.${n}`));
    const short = !summed
      ? []
      : m
          .summary(x)
          .filter((l) => l.facts.length === 1 || holds(l.facts))
          .flatMap(({ facts: names, text, old }) => {
            const known = names.flatMap((n) => left.get(n) ?? []);
            const facts = known.filter((f) => listOf(x, f) === listOf(x, known[0]!));
            for (const f of facts) left.delete(f.name);
            return facts.length ? [{ facts, text: fill(text, args[0]), old }] : [];
          });
    const alone: { facts: Fact[]; text?: string; old?: boolean }[] = [...left.values()].map((f) => ({ facts: [f] }));
    return [...short, ...alone].map((l) => ({
      ...l,
      b: x,
      args,
      list: listOf(x, l.facts[0]!),
      key: l.facts.some((f) => f.case === "essential"),
      by: gone.get(`${x.id}.${l.facts[0]!.name}`),
    }));
  });
}

/** How many things these lines say: one that sums up several counts for each of them. */
export const told = (lines: Line[]) => lines.reduce((n, l) => n + l.facts.length, 0);
