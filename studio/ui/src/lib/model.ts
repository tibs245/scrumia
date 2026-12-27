import { createContext, use } from "react";
import { language } from "./language";
import { chose, HUES, KINDS } from "./preferences";
import type { Area, Args, Brick, Decision, Fact, Journey, Kind, Shape, Step, Studio, SummaryLine, View } from "./types";
import { ICONS } from "./window";

export type Included = { b: Brick; args: Args; via: string | null };
export type ListName = "Why" | "Screen" | "Rules" | "Constraints" | "Contract" | "Criteria" | "Technical" | "Scope";
/** A line of a list: a summary and the rules behind it, or one rule under its name. */
export type Line = { b: Brick; args: Args[]; facts: Fact[]; text?: string; old?: boolean; list: ListName; key: boolean; by?: Rule };
/** One rule of one brick. */
export type Rule = { b: Brick; f: Fact };
/** The name it is cited by, everywhere. */
export const at = ({ b, f }: Rule) => `${b.id}.${f.name}`;
export const ruleHref = (r: Rule) => `#/rule/${at(r)}`;
/** What a criterion may prove: what is asked for, and never why, nor what is left to others. */
export const isProvable = (f: Fact) => !["Why", "Scope", "Criteria"].includes(f.view) && !isForm(f);

/** Same rule as the engine: a sentence that starts with a parameter keeps its capital. */
export function fill(text: string, args: Args = {}) {
  const out = Object.entries(args).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, v), text);
  return text.startsWith("{") && out !== text ? out.charAt(0).toUpperCase() + out.slice(1) : out;
}
const TYPED: View[] = ["Fields", "Sends", "Receives"];
export const isTyped = (f: Fact) => TYPED.includes(f.view);
/** The lines drawn as a contract or as a kind of data, and never as rules. */
export const isForm = (f: Fact) => isTyped(f) || f.view === "Refusals" || f.view === "Values";
export const hasForm = (b: Brick) => b.shape != null || b.facts.some(isForm);
/** The kind of data a type names, directly or one by one. */
export const namedBy = (s: Shape): string | null => (s.is === "data" ? s.id : s.is === "list" ? namedBy(s.of) : null);
/** What it includes, and the data its types name. */
const needsOf = (b: Brick) =>
  [...new Set([...b.uses.map((u) => u.id), ...b.fields.flatMap((f) => namedBy(f) ?? [])])].filter((id) => id !== b.id);
export const listOf = (b: Brick, f: Fact): ListName =>
  f.view === "Data" || f.view === "Contract" || isForm(f)
    ? "Contract"
    : f.view !== "Rules"
      ? (f.view as ListName)
      : b.kind === "constraint"
        ? "Constraints"
        : b.kind === "data"
          ? "Contract"
          : "Rules";
export const originOf = (b: Brick) => b.module ?? "";
const byKind = <T>(all: T[], kind: (x: T) => Kind) => [...all].sort((x, y) => KINDS.indexOf(kind(x)) - KINDS.indexOf(kind(y)));
export const once = (all: Included[]) => all.filter((x, i) => all.findIndex((y) => y.b.id === x.b.id) === i);

/** The project on screen, and all that is worked out from it. Built once per answer of the engine. */
export function modelOf(data: Studio) {
  const bricks = new Map(data.bricks.map((b) => [b.id, b]));
  const main = data.languages.find((l) => l.main)?.code;
  const features = data.bricks.filter((b) => b.kind === "feature");

  /** The language the project is read in: the one chosen, else the interface's, else the one it is written in. */
  const reader = () => {
    const has = (code: string | undefined) => data.languages.some((l) => l.code === code);
    return [chose("reading-language"), language(), main].find(has) ?? data.languages[0]?.code ?? "en";
  };
  const title = (id: string) => {
    const b = bricks.get(id);
    return b ? (b.titles[reader()] ?? b.title) : (data.legacy.find((l) => l.id === id)?.title ?? id);
  };
  /** Under the feature it is a part of, a title does not say that feature again: “The studio: the tree” is “The tree”. */
  const titleUnder = (id: string) => {
    const [own, above] = [title(id), bricks.get(id)?.part_of];
    const left = above && own.startsWith(title(above)) ? own.slice(title(above).length).match(/^\s*:\s*(.+)$/)?.[1] : undefined;
    return left ? left[0]!.toUpperCase() + left.slice(1) : own;
  };
  /** A summary missing in the language asked for is read in the main one, else in whichever was written. */
  const summary = (b: Brick): SummaryLine[] =>
    b.summaries[reader()] ?? (main ? b.summaries[main] : undefined) ?? Object.values(b.summaries)[0] ?? [];
  /** What its summary says of one rule: alone when it can, else with those told in the same sentence. */
  const summed = (b: Brick, f: Fact) => {
    const about = summary(b).filter((l) => l.facts.includes(f.name));
    return about.find((l) => l.facts.length === 1) ?? about[0];
  };
  /** A sentence of a journey or of a move, in the language read; as it is written while nobody translated it. */
  const worded = (text: string) => data.words[reader()]?.[text] ?? text;
  /** The words of a drawing, in the language read. Its style and its marks stay as they are. */
  const drawing = (html: string) => {
    const from = html.lastIndexOf("</style>") + 1;
    const said = (text: string) => {
      const plain = text.trim().replace(/\s+/g, " ");
      const other = plain && worded(plain);
      return other === plain ? text : text.replace(/\S[\s\S]*\S|\S/, () => other);
    };
    return html.slice(0, from) + html.slice(from).replace(/>([^<]+)/g, (_, text: string) => `>${said(text)}`);
  };
  const way = <T extends { by: string | null }>(x: T): T => ({ ...x, by: x.by && worded(x.by) });
  const step = (s: Step): Step => ({ ...way(s), text: worded(s.text) });
  /** Asked once per screen drawn, so that they follow the language chosen meanwhile. */
  const journeys = (): Journey[] =>
    (data.journeys ?? []).map((j) => ({
      ...j,
      title: worded(j.title),
      who: worded(j.who),
      goal: worded(j.goal),
      steps: j.steps.map(step),
      detours: j.detours.map((d) => ({ ...d, when: worded(d.when), steps: d.steps.map(step), back: d.back && way(d.back) })),
    }));
  const screens = () => new Map((data.screens ?? []).map((s) => [s.id, { ...s, to: s.to.map(way) }]));
  const uses = (b: Brick) =>
    byKind(
      needsOf(b).flatMap((id) => bricks.get(id) ?? []),
      (x) => x.kind,
    );
  const reached = (b: Brick) => b.reaches.filter((id) => bricks.get(id)?.kind === "feature");
  /** All a brick brings in, with the values given on the way, and through what when it is not direct. */
  const included = (b: Brick): Included[] => {
    const parts = b.weight.parts.slice(1);
    const direct = new Set(needsOf(b));
    const via = (id: string) =>
      direct.has(id)
        ? null
        : (parts.find((p) => {
            const x = bricks.get(p.id);
            return x && needsOf(x).includes(id);
          })?.id ?? null);
    return byKind(
      parts.flatMap((p) => {
        const x = bricks.get(p.id);
        return x ? [{ b: x, args: p.args, via: via(p.id) }] : [];
      }),
      (x) => x.b.kind,
    );
  };
  const rule = (at: string): Rule | undefined => {
    const [id = "", name] = at.split(".");
    const b = bricks.get(id);
    const f = b?.facts.find((x) => x.name === name);
    return b && f && { b, f };
  };
  /** The rules a criterion proves. */
  const proven = ({ b, f }: Rule): Rule[] => f.proves.flatMap((p) => rule(p.includes(".") ? p : `${b.id}.${p}`) ?? []);
  const proofs = new Map<string, Rule[]>();
  for (const b of data.bricks)
    for (const f of b.facts)
      if (f.proves.length) for (const r of proven({ b, f })) proofs.set(at(r), [...(proofs.get(at(r)) ?? []), { b, f }]);
  /** Itself, then the features it is made of and theirs, each with how deep it stands. */
  const flat = (b: Brick, depth = 0, seen = new Set<string>()): { b: Brick; depth: number }[] => {
    if (seen.has(b.id)) return [];
    seen.add(b.id);
    return [{ b, depth }, ...b.parts.flatMap((id) => flat(bricks.get(id) ?? b, depth + 1, seen))];
  };
  /** What a group is called and what it holds, as the reader says it. */
  const groupWords = (b: Brick, name: string): [string, string] =>
    b.group_words[reader()]?.[name] ??
    (main ? b.group_words[main]?.[name] : undefined) ?? [b.groups.find((g) => g.name === name)?.title ?? name, ""];
  /** Among all that is read with a brick, the rules replaced there, each with the one that takes its place. */
  const overwritten = (b: Brick) =>
    new Map(
      [b, ...included(b).map((x) => x.b)].flatMap((x) =>
        x.overwrites.flatMap((o): [string, Rule][] => {
          const by = rule(`${x.id}.${o.by}`);
          return by ? [[o.target, by]] : [];
        }),
      ),
    );
  /** The bricks where a rule gives way to another. */
  const exceptions = (at: string) => data.bricks.filter((b) => b.overwrites.some((o) => o.target === at));
  /** The other features that hold one of its shared bricks, and which. */
  const sharing = (b: Brick) => {
    const out = new Map<string, string[]>();
    for (const { b: x } of once(included(b))) for (const f of reached(x)) if (f !== b.id) out.set(f, [...(out.get(f) ?? []), x.id]);
    return out;
  };
  /** The contracts that carry it: itself, those that include it, or those a feature relies on. */
  const contracts = (b: Brick) =>
    data.bricks.filter((c) => {
      if (c.kind !== "contract") return false;
      const [whole, part] = b.kind === "feature" ? [b, c] : [c, b];
      return c === b || whole.weight.parts.some((p) => p.id === part.id);
    });
  /** The circles it is in, itself or through the apps its contracts tie. */
  const circles = (b: Brick) =>
    data.circles.filter((c) =>
      c.apps
        ? contracts(b).some((x) =>
            x.called.some((from) => x.provided.some((to) => from !== to && c.through.includes(from) && c.through.includes(to))),
          )
        : c.through.includes(b.id),
    );
  const decisions = (b: Brick) => data.decisions.filter((d) => b.decisions.includes(d.id));
  const proposals = (b: Brick) => data.proposals.filter((p) => b.proposals.includes(p.id));
  const area = (name: string | null | undefined): Area | null =>
    data.areas.find((a) => a.name === name) ?? (name ? { icon: "folder", name, colour: "slate", text: "" } : null);

  return {
    data,
    bricks,
    features,
    main,
    worded,
    drawing,
    reader,
    title,
    titleUnder,
    summary,
    summed,
    uses,
    reached,
    included,
    overwritten,
    exceptions,
    rule,
    proven,
    /** The criteria that prove a rule, wherever they are written. */
    proofs: (r: Rule) => proofs.get(at(r)) ?? [],
    flat,
    groupWords,
    sharing,
    contracts,
    circles,
    decisions,
    proposals,
    area,
    get journeys() {
      return journeys();
    },
    get screens() {
      return screens();
    },
    ideas: (b: Brick) => proposals(b).filter((p) => p.state !== "declined"),
    pending: (b: Brick) => decisions(b).filter((d) => d.state !== "settled-by-person"),
    /** Its name and what it covers, as the reader calls them. */
    areaWords: (a: Area): [string, string] => data.area_words[reader()]?.[a.name] ?? [a.name, a.text],
    /** Two features under the same constraint do not work together: only a mechanism or a data ties them. */
    onlyConstraints: (ids: string[]) => ids.every((id) => bricks.get(id)?.kind === "constraint"),
    href: (id: string) => (bricks.has(id) ? `#/brick/${id}` : `#/old/${id}`),
    modules: [
      ...new Set([
        ...data.modules,
        ...data.looks.map((l) => l.module),
        ...data.bricks.map((b) => b.module),
        ...data.links.map((l) => l.module),
        ...data.pages.map((p) => p.module),
      ]),
    ]
      .filter((m) => m != null)
      .sort(),
    /** A module is told apart by its own colour and picture, unless the person chose others. */
    look: (module: string | null) => {
      if (!module) return { icon: "folder", colour: "slate", own: { icon: "folder", colour: "slate" } };
      const own = data.looks.find((l) => l.module === module) ??
        data.offers.find((o) => o.module === module) ?? { icon: "toy-brick", colour: "slate" };
      const [sign, colour] = [chose(`module:${module}:icon`), chose(`module:${module}:colour`)];
      return { icon: sign && ICONS[sign] ? sign : own.icon, colour: colour && HUES[colour] ? colour : own.colour, own };
    },
  };
}
export type Model = ReturnType<typeof modelOf>;

export const ProjectContext = createContext<Model | null>(null);
export function useProject() {
  const model = use(ProjectContext);
  if (!model) throw new Error("no project is open here");
  return model;
}

/** What a person has to settle, computed from the specs. */
export function waiting({ data }: Model) {
  const undecided = data.proposals.filter((p) => p.state === "undecided");
  const decisions = data.decisions.filter((d) => !d.archived);
  const planned = data.proposals.filter((p) => p.state === "next");
  return {
    decisions: decisions.filter((d) => d.state === "open"),
    alone: decisions.filter((d) => d.state === "settled-by-agent"),
    // One already meant for the next version cannot be taken while it asks something.
    questions: [...undecided, ...planned].filter((p) => p.questions.length),
    ready: planned.filter((p) => p.changes.length && !p.blockers.length),
    unsorted: undecided.filter((p) => !p.questions.length),
  };
}
export const waitingCount = (m: Model) => Object.values(waiting(m)).reduce((n, all) => n + all.length, m.data.findings.length);
export const answerOf = (d: Decision) => d.options.find((o) => o.name === d.answer);
