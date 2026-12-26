import { fill, listOf, originOf, type Included, type Line, type Model } from "~/lib/model";
import type { Args, Brick, Fact } from "~/lib/types";

/** One entry per line shown. A brick included several times, with other values, is one line that opens on each of its readings. */
export function linesOf(m: Model, b: Brick, included: Included[], { summed, off, drawn }: { summed: boolean; off: Set<string>; drawn: string[] }): Line[] {
  const values = new Map<Brick, Args[]>();
  for (const x of [{ b, args: {} }, ...included]) if (!off.has(originOf(x.b))) values.set(x.b, [...(values.get(x.b) ?? []), x.args]);
  return [...values].flatMap(([x, args]) => {
    const left = new Map(x.facts.filter((f) => f.view !== "Why" && !drawn.includes(`${x.id}.${f.name}`)).map((f) => [f.name, f]));
    const short = !summed ? [] : m.summary(x).flatMap(({ facts: names, text, old }) => {
      const known = names.flatMap((n) => left.get(n) ?? []);
      const facts = known.filter((f) => listOf(x, f) === listOf(x, known[0]!));
      facts.forEach((f) => left.delete(f.name));
      return facts.length ? [{ facts, text: fill(text, args[0]), old }] : [];
    });
    const alone: { facts: Fact[]; text?: string; old?: boolean }[] = [...left.values()].map((f) => ({ facts: [f] }));
    return [...short, ...alone].map((l) => ({ ...l, b: x, args, list: listOf(x, l.facts[0]!), key: l.facts.some((f) => f.case === "essential") }));
  });
}
