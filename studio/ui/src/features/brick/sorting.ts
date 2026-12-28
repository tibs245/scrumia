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
            const same = known.filter((f) => listOf(x, f) === listOf(x, known[0]!));
            for (const f of same) left.delete(f.name);
            // One sentence may speak of rules of two groups: it is then read in each.
            return [...Map.groupBy(same, (f) => f.group).values()].map((facts) => ({ facts, text: fill(text, args[0]), old }));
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

/** Lines read together because they speak of the same thing: a group of a brick, or a shared brick whole. */
export type Subject = { key: string; b: Brick; group: string | null; lines: Line[]; drawn: number };
/** What a feature does itself comes first, group by group, then each shared brick; where it stops is told apart. */
export function subjectsOf(m: Model, lines: Line[], roots: Brick[], drawn: string[]): Subject[] {
  const out = new Map<string, Subject>();
  const at = (b: Brick, group: string | null) => {
    const key = `${b.id} ${group ?? ""}`;
    const known = out.get(key) ?? { key, b, group: group ?? null, lines: [], drawn: 0 };
    out.set(key, known);
    return known;
  };
  const known = new Set(lines.map((l) => l.b));
  for (const b of roots) for (const g of [...b.groups.map((x) => x.name), null]) at(b, g);
  for (const l of lines) {
    if (l.list === "Scope") continue;
    // A criterion is read under what it proves.
    const about = l.facts[0]!.view === "Criteria" ? m.proven({ b: l.b, f: l.facts[0]! }).find((r) => known.has(r.b)) : undefined;
    const [b, f] = about ? [about.b, about.f] : [l.b, l.facts[0]!];
    at(b, roots.includes(b) ? f.group : null).lines.push(l);
  }
  for (const id of drawn) {
    const r = m.rule(id);
    if (r && (known.has(r.b) || r.f.group)) at(r.b, roots.includes(r.b) ? r.f.group : null).drawn++;
  }
  return [...out.values()].filter((x) => x.lines.length || (x.drawn && x.group));
}
