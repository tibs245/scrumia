import { plain } from "~/lib/closeness";
import { t } from "~/lib/language";
import { isTyped, type Model } from "~/lib/model";
import type { Store } from "~/lib/store";
import type { Args, Asking, Brick, Fact, Kind, Move, View } from "~/lib/types";
import { unsaved, type Written } from "~/lib/unsaved";
import { isWhole, NO_TYPE, type Typed, typedOf, typeText } from "./edit/types";

/** One sentence of a brick, while somebody writes it. */
export type Line = {
  key: number;
  name: string;
  /** Its name follows its words until someone chooses one. */
  auto: boolean;
  /** Not in the file yet. */
  fresh: boolean;
  view: View;
  case: string | null;
  type: Typed | null;
  /** What a criterion proves: the lines written beside it, and the whole names of rules written elsewhere. */
  proves: (number | string)[];
  /** The named group it is read in. */
  within: number | null;
  text: string;
  /** The rule it was, before a name or a brick changed. */
  from: string | null;
  /** Taken away, and still shown so that it can be put back. */
  gone: boolean;
  /** What the short reading says of it; null when that sentence speaks of others too. */
  short: string | null;
  read: boolean;
  /** One of those a new brick begins with: written in its place, without opening anything. */
  here: boolean;
};
/** One short sentence about several rules. */
export type Group = { keys: number[]; text: string; read: boolean };
let keys = 0;
/** Rules read together under one name, and what is said of them in the language read. */
export type Named = { key: number; name: string; title: string; toldTitle: string; says: string };
export const group = (title = ""): Named => ({ key: ++keys, name: "", title, toldTitle: "", says: "" });
export type Draft = {
  /** Whom it is about while it is written: its title may change, this does not. */
  who: string;
  id: string;
  kind: Kind;
  mark: string | null;
  title: string;
  /** The title in the language read, when it is not the one the project is written in. */
  toldTitle: string | null;
  icon: string | null;
  area: string | null;
  uses: { id: string; args: Args }[];
  /** The features it is made of. */
  parts: string[];
  /** Why it is meant for the whole product; null when nobody says so. */
  generic: string | null;
  implemented: string[];
  draft: string | null;
  obsolete: string | null;
  debts: string[];
  named: Named[];
  overwrites: { target: string; by: number }[];
  leads: Move[];
  reached: string | null;
  shape: Typed | null;
  effect: Brick["effect"];
  provided: string[];
  called: string[];
  lines: Line[];
  groups: Group[];
};
export const isNew = (d: Draft) => d.mark == null;

export const line = (view: View, more: Partial<Line> = {}): Line => ({
  key: ++keys,
  name: "",
  auto: !isCoded(view),
  fresh: true,
  view,
  case: null,
  type: isTyped({ view } as Fact) ? NO_TYPE : null,
  proves: [],
  within: null,
  text: "",
  from: null,
  gone: false,
  short: "",
  read: false,
  here: false,
  ...more,
});
const first = (view: View, more: Partial<Line> = {}) => line(view, { here: true, ...more });

/** The language the short sentences are written in from here; none when the project keeps none. */
export const toldIn = (m: Model) => (m.data.languages.length ? m.reader() : null);
const own = (m: Model, b: Brick) => b.summaries[toldIn(m) ?? ""] ?? [];

export function draftOf(m: Model, b: Brick): Draft {
  const told = own(m, b);
  const said = b.group_words[toldIn(m) ?? ""] ?? {};
  const named = b.groups.map((g): Named => ({ ...g, key: ++keys, toldTitle: said[g.name]?.[0] ?? "", says: said[g.name]?.[1] ?? "" }));
  const lines = b.facts.map((f) => {
    const about = told.find((l) => l.facts.includes(f.name));
    const typed = b.fields.find((x) => x.name === f.name);
    return line(f.view, {
      name: f.name,
      auto: false,
      fresh: false,
      text: f.text,
      within: named.find((g) => g.name === f.group)?.key ?? null,
      case: isTyped(f) ? null : f.case,
      type: isTyped(f) ? typedOf(typed ?? null, typed) : null,
      short: about && about.facts.length > 1 ? null : (about?.text ?? ""),
    });
  });
  const keyOf = (name: string) => lines.find((l) => l.name === name)?.key;
  b.facts.forEach((f, i) => {
    lines[i]!.proves = f.proves.map((p) => keyOf(p) ?? p);
  });
  const translated = toldIn(m) != null && toldIn(m) !== m.main;
  return {
    who: b.id,
    id: b.id,
    kind: b.kind,
    mark: b.mark,
    title: b.title,
    toldTitle: translated ? (b.titles[m.reader()] ?? "") : null,
    icon: b.icon,
    area: b.area,
    uses: b.uses,
    parts: b.parts,
    generic: b.generic,
    implemented: b.implemented,
    draft: b.draft,
    obsolete: b.obsolete,
    debts: b.debts,
    named,
    overwrites: b.overwrites.flatMap((o) => {
      const by = keyOf(o.by);
      return by ? [{ target: o.target, by }] : [];
    }),
    leads: b.leads ?? [],
    reached: b.reached ?? null,
    shape: b.shape && typedOf(b.shape),
    effect: b.effect,
    provided: b.provided,
    called: b.called,
    lines,
    groups: told
      .filter((l) => l.facts.length > 1)
      .map((l) => ({ keys: l.facts.flatMap((f) => keyOf(f) ?? []), text: l.text, read: false })),
  };
}

/** The parts of each kind, in the order one thinks of them. */
export const ORDER: Record<Kind, View[]> = {
  feature: ["Why", "Rules", "Screen", "Criteria", "Scope", "Contract", "Data", "Technical"],
  constraint: ["Why", "Rules", "Criteria", "Scope", "Technical"],
  mechanism: ["Why", "Rules", "Contract", "Data", "Technical", "Criteria", "Scope"],
  contract: ["Why", "Sends", "Receives", "Refusals", "Criteria", "Rules", "Scope", "Technical"],
  data: ["Why", "Fields", "Values", "Rules", "Scope", "Technical"],
};

/** The sentences each kind cannot do without, already there to be filled in. */
const FIRST: Record<Kind, () => Line[]> = {
  feature: () => [first("Why", { name: "value", auto: false }), first("Rules"), first("Criteria", { case: "nominal" })],
  constraint: () => [first("Why", { name: "protects", auto: false }), first("Rules")],
  mechanism: () => [first("Why", { name: "serves", auto: false }), first("Rules")],
  contract: () => [first("Why", { name: "serves", auto: false }), first("Sends"), first("Criteria", { case: "nominal" })],
  data: () => [first("Why", { name: "serves", auto: false }), first("Fields")],
};
export const blank = (kind: Kind, title = "", more: Partial<Draft> = {}): Draft => ({
  who: `new ${++keys}`,
  id: "",
  kind,
  mark: null,
  title,
  toldTitle: null,
  icon: null,
  area: null,
  uses: [],
  parts: [],
  generic: null,
  implemented: [],
  draft: null,
  obsolete: null,
  debts: [],
  named: [],
  overwrites: [],
  leads: [],
  reached: null,
  shape: null,
  effect: null,
  provided: [],
  called: [],
  lines: FIRST[kind](),
  groups: [],
  ...more,
});

/** Words that say nothing alone, in the two languages the studio speaks. */
const SMALL = new Set(
  "a an the of to in on and or is are be it its at by for with that this as from un une le la les l de des du d en et ou est sont a au aux il elle ce cette que qui se sa son ses par pour sur dans avec given when then".split(
    " ",
  ),
);
export const slug = (text: string) =>
  plain(text)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
/** A few of its words: enough to be cited, short enough to be read. */
export function nameFrom(text: string, taken: string[]) {
  const words = [...new Set(slug(text).split("-"))].filter(Boolean);
  const said = words.filter((w) => !SMALL.has(w));
  const base = (said.length ? said : words).slice(0, 4).join("-") || "rule";
  return free(base, taken);
}
function free(base: string, taken: string[]) {
  let name = base;
  for (let n = 2; taken.includes(name); n++) name = `${base}-${n}`;
  return name;
}

/** Its name is what others write to name it: a field, a value, a reason to refuse. */
export const isCoded = (view: View) => ["Fields", "Sends", "Receives", "Values", "Refusals"].includes(view);
const isEmpty = (l: Line) => !l.text.trim() && !l.short?.trim() && !l.type?.is && (!isCoded(l.view) || !l.name);
/** Once what was opened is closed: lines begun and left empty are gone, and so are bricks opened and left as they were. */
export const tidy = (m: Model, all: Draft[], open: string[]) => {
  const left = (l: Line) => l.fresh && !l.here && isEmpty(l);
  return all
    .map((d) => (d.lines.some(left) ? { ...d, lines: d.lines.filter((l) => !left(l)) } : d))
    .filter((d, i) => !i || open.includes(d.who) || isChanged(m, d));
};
/** What is really written: a line opened and left empty asks for nothing. */
export const kept = (d: Draft) => d.lines.filter((l) => !l.gone && !(l.fresh && isEmpty(l)));

/** The names the lines go by, a new one taking its name from its words. */
export function namesOf(d: Draft): Map<number, string> {
  const all = kept(d);
  const taken = all.filter((l) => !l.auto).map((l) => l.name);
  return new Map(
    all.map((l) => {
      if (!l.auto) return [l.key, l.name];
      const name = nameFrom(l.short || l.text, taken);
      taken.push(name);
      return [l.key, name];
    }),
  );
}
export const idOf = (d: Draft) => d.id || (slug(d.title) ? `${d.kind}/${slug(d.title)}` : "");

/** The groups that hold something, each under the name it is cited by. */
export function groupsOf(d: Draft): (Named & { id: string })[] {
  const taken = d.named.map((g) => g.name).filter(Boolean);
  return d.named
    .filter((g) => kept(d).some((l) => l.within === g.key))
    .map((g) => {
      const id = g.name || nameFrom(g.title || g.toldTitle, taken);
      if (!g.name) taken.push(id);
      return { ...g, title: g.title || g.toldTitle, id };
    });
}

/** As `studio/engine/src/hand.rs` reads it. */
export function sent(m: Model, d: Draft) {
  const names = namesOf(d);
  const [id, language] = [idOf(d), toldIn(m)];
  const all = kept(d);
  const order = own(m, m.bricks.get(d.id) ?? ({ summaries: {} } as Brick)).map((l) => l.facts);
  const keysNow = (g: Group) => g.keys.filter((k) => names.has(k));
  const told = [
    ...all.filter((l) => l.short?.trim()).map((l) => ({ keys: [l.key], text: l.short!, read: l.read })),
    ...d.groups.map((g) => ({ ...g, keys: keysNow(g) })).filter((g) => g.keys.length && g.text.trim()),
  ];
  const groups = groupsOf(d);
  const former = new Map(d.lines.map((l) => [l.key, l.from?.split(".")[1] ?? l.name]));
  // In the order its file has them, the new ones last.
  const place = (x: { keys: number[] }) => {
    const at = order.findIndex((facts) => facts.includes(former.get(x.keys[0]!) ?? ""));
    return at < 0 ? order.length : at;
  };
  return {
    id,
    mark: d.mark,
    title: d.title,
    icon: d.icon,
    area: d.area,
    parts: d.parts,
    generic: d.generic?.trim() || null,
    implemented: d.implemented,
    draft: d.draft?.trim() || null,
    obsolete: d.obsolete?.trim() || null,
    debts: d.debts.map((x) => x.trim()).filter(Boolean),
    groups: groups.map((g) => ({ name: g.id, title: g.title })),
    uses: d.uses,
    overwrites: d.overwrites.flatMap((o) => (names.has(o.by) ? [{ target: o.target, by: names.get(o.by)! }] : [])),
    leads: d.leads,
    reached: d.reached,
    shape: d.shape && typeText(d.shape),
    effect: d.effect,
    provided: d.provided,
    called: d.called,
    facts: all.map((l) => ({
      name: names.get(l.key)!,
      view: l.view,
      case: l.type ? typeText(l.type) : l.case,
      proves: l.proves.flatMap((p) => (typeof p === "string" ? p : (names.get(p) ?? []))),
      group: groups.find((g) => g.key === l.within)?.id ?? null,
      text: l.text,
      from: l.from,
    })),
    told:
      language == null || !(told.length || d.toldTitle?.trim() || order.length || groups.some((g) => g.says.trim()))
        ? null
        : {
            language,
            title: d.toldTitle?.trim() || null,
            groups: groups
              .filter((g) => g.says.trim())
              .map((g) => ({ name: g.id, title: language === m.main ? g.title : g.toldTitle || g.title, text: g.says })),
            lines: told
              .sort((a, b) => place(a) - place(b))
              .map((x) => ({ facts: x.keys.map((k) => names.get(k)!), text: x.text, read: x.read })),
          },
  };
}
/** Whether anything differs from what the files say. The keys of the lines are nobody's business. */
export function isChanged(m: Model, d: Draft) {
  const b = m.bricks.get(d.id);
  if (isNew(d) || !b) return true;
  return JSON.stringify({ ...sent(m, d), mark: "" }) !== JSON.stringify({ ...sent(m, draftOf(m, b)), mark: "" });
}

export type Lack = { d: Draft; at: number | null; says: string };
/** What the specs would be refused for, said before anyone presses the button. */
export function lacks(m: Model, d: Draft): Lack[] {
  const out: Lack[] = [];
  const add = (says: string, at: number | null = null) => out.push({ d, at, says });
  const all = kept(d);
  const of = (...views: View[]) => all.filter((l) => views.includes(l.view));
  if (!d.title.trim()) add(t("Give it a name"));
  else if (!idOf(d)) add(t("Its name needs letters or digits"));
  else if (isNew(d) && m.bricks.has(idOf(d))) add(t("Another one already goes by this name"));
  for (const l of all) {
    if (!l.text.trim()) add(t("Write the whole sentence"), l.key);
    if (l.view === "Criteria" && /^Given ,|, when ,|, then \./.test(l.text)) add(t("Fill in the three steps"), l.key);
    if ((l.type || l.view === "Values" || l.view === "Refusals") && !slug(l.name)) add(t("Give it a short name"), l.key);
    if (l.type && !isWhole(l.type)) add(t("Say what type it is, with its limits"), l.key);
    // Asked of what is written from now on: an older criterion must not hold back the correction of a word.
    if (l.fresh && l.view === "Criteria" && d.kind !== "contract" && !l.proves.length) add(t("Say what it proves"), l.key);
    if (l.view === "Scope" && !l.case) add(t("Say whether it is covered here"), l.key);
  }
  for (const g of groupsOf(d)) if (!g.title.trim()) add(t("Name the group"), all.find((l) => l.within === g.key)?.key ?? null);
  if ((d.kind === "feature" || isNew(d)) && !of("Why").length) add(t("Say why it exists"));
  if (d.kind === "feature") {
    if (!of("Criteria").length && !d.parts.length) add(t("Write one acceptance criterion at least"));
  }
  if (d.kind === "contract") {
    if (!d.effect) add(t("Say whether it only reads, or changes something"));
    if (!of("Sends", "Receives").length) add(t("Say what is sent, or what comes back"));
    if (!of("Criteria").some((l) => l.case === "nominal")) add(t("Give one example that goes well"));
  }
  if ((d.kind === "constraint" || d.kind === "mechanism") && all.every((l) => l.view === "Why")) add(t("Write one rule at least"));
  if (d.kind === "data" && !d.shape && !of("Fields", "Values").length) add(t("Say what it holds"));
  if (d.kind === "data" && d.shape && !isWhole(d.shape)) add(t("Say what type it is, with its limits"));
  if (d.kind === "data" && of("Values").length === 1) add(t("Give two values at least"));
  for (const x of d.leads) if (!x.by.trim()) add(t("Say what one does to go to that screen"));
  return out;
}

/** One of them rewritten. A new one goes by its title, and those that name it follow. */
export function put(all: Draft[], was: Draft, now: Draft): Draft[] {
  const [old, id] = [idOf(was), idOf(now)];
  const next = all.map((d) => (d === was ? now : d));
  if (old === id) return next;
  const to = (x: string) => (x === old ? id : x);
  return next.map((d) => ({
    ...d,
    uses: d.uses.map((u) => ({ ...u, id: to(u.id) })),
    parts: d.parts.map(to),
    lines: d.lines.map((l) => (l.type?.of === old ? { ...l, type: { ...l.type, of: id } } : l)),
  }));
}
/** Without it, nor anything that named it. */
export const drop = (all: Draft[], gone: Draft): Draft[] =>
  all
    .filter((d) => d !== gone)
    .map((d) => ({
      ...d,
      uses: d.uses.filter((u) => u.id !== idOf(gone)),
      lines: d.lines.map((l) => (l.type?.of === idOf(gone) ? { ...l, type: { ...l.type, of: "" } } : l)),
    }));

const COMPARED: View[] = ["Rules", "Screen", "Technical", "Contract", "Data", "Criteria"];
/** What is new in them, to be compared with what is written: each brick made, each sentence added or reworded. */
export const askedOf = (m: Model, all: Draft[]): Asking[] =>
  all.flatMap((d, i) => {
    const lines = d.lines.filter((l) => {
      const was = m.bricks.get(d.id)?.facts.find((f) => f.name === (l.from?.split(".")[1] ?? l.name));
      // A rule moved to a shared brick is there already, by definition.
      const moved = l.from != null && !l.from.startsWith(`${d.id}.`);
      const whole = l.text.trim().split(/\s+/).length > 2 && !/^Given ,|, when ,|, then \./.test(l.text);
      return COMPARED.includes(l.view) && !l.gone && !moved && whole && was?.text !== l.text.trim();
    });
    const said = d.lines.filter((l) => l.text.trim() && l.from == null).map((l) => l.text.trim());
    const brick =
      isNew(d) && d.title.trim() && !d.lines.some((l) => l.from)
        ? [{ key: `brick ${i}`, text: [d.title.trim(), ...said].join("\n"), whole: true }]
        : [];
    const name = (l: Line) => (l.name || nameFrom(l.text, [])).replaceAll("-", " ");
    return [
      ...brick,
      ...lines.map((l) => ({ key: `line ${l.key}`, text: `${d.title}\n${name(l)}: ${l.text.trim()}`, criterion: l.view === "Criteria" })),
    ];
  });

/** What was being written gives way to what is already there. Null when only a person can tell how. */
export function takenInstead(m: Model, all: Draft[], key: string, at: string): Draft[] | null {
  const [top] = all;
  const r = m.rule(at);
  if (!top || !r || top.kind === "data") return null;
  const { b, f } = r;
  const use = { id: b.id, args: Object.fromEntries(b.params.map((p) => [p, ""])) };
  const linked = (d: Draft) => (d.uses.some((u) => u.id === b.id) ? d : { ...d, uses: [...d.uses, use] });
  const loops = b.id === top.id || (m.bricks.get(top.id)?.reaches ?? []).includes(b.id);
  const [what, n] = [key.split(" ")[0], Number(key.split(" ")[1])];
  if (what === "brick") {
    const made = all[n];
    if (!made || made === top || b.kind !== made.kind || loops) return null;
    const [first, ...others] = drop(all, made) as [Draft, ...Draft[]];
    return [linked(first), ...others];
  }
  const line = top.lines.find((l) => l.key === n);
  if (!line || b.module || loops) return null;
  // Written in the file already, it is taken away where it can be seen and put back.
  const without = {
    ...top,
    lines: line.fresh ? top.lines.filter((l) => l !== line) : top.lines.map((l) => (l === line ? { ...l, gone: true } : l)),
  };
  const rest = all.slice(1);
  if (b.kind !== "feature") return [linked(without), ...rest];
  if (f.view === "Criteria" && b.facts.filter((x) => x.view === "Criteria").length === 1) return null;
  return shareRule(m, [without, ...rest], b, f, (m.summed(b, f)?.text ?? f.text).replace(/[`.]/g, ""));
}

/** What somebody is writing, by the page it is written on. Left for another page, it is still there on the way back. */
export const works = unsaved as Store<Record<string, Written<Draft[]>>>;
export const keep = (m: Model, at: string, all: Draft[] | null) =>
  works.set((now) => {
    const { [at]: _, ...others } = now;
    if (!all) return others;
    const title = all[0]?.toldTitle || all[0]?.title || "";
    return { ...others, [at]: { all, title, changed: all.some((d) => isChanged(m, d)) } };
  });

/** A rule that lives in one feature, taken out into a brick that both may include. */
export function shareRule(m: Model, all: Draft[], from: Brick, f: Fact, title: string, taker = all[0]!.who): Draft[] {
  const holder = all.find((d) => d.id === from.id) ?? draftOf(m, from);
  const at = holder.lines.find((l) => (l.from ?? `${from.id}.${l.name}`) === `${from.id}.${f.name}`);
  if (!at) return all;
  const kind: Kind = f.view === "Contract" || f.view === "Data" || f.view === "Technical" ? "mechanism" : "constraint";
  const shared = blank(kind, title, {
    lines: [
      first("Why", { name: kind === "constraint" ? "protects" : "serves", auto: false }),
      { ...at, key: ++keys, here: false, within: null, proves: [], from: at.from ?? `${from.id}.${f.name}`, short: at.short ?? "" },
    ],
  });
  const use = { id: idOf(shared), args: {} };
  const without = {
    ...holder,
    lines: holder.lines.filter((l) => l !== at),
    uses: [...holder.uses, use],
    // Its own replacements go with it nowhere: they are said again by hand.
    overwrites: holder.overwrites.filter((o) => o.by !== at.key),
  };
  const there = all.some((d) => d.id === from.id) ? all.map((d) => (d.id === from.id ? without : d)) : [...all, without];
  return [...there.map((d) => (d.who === taker ? { ...d, uses: [...d.uses, use] } : d)), shared];
}

/** Where a feature may be said to be built: the apps of the project, and what was already said. */
export const placesToBuild = (m: Model, said: string[]) => [...new Set([...m.data.folders.flatMap((f) => f.name ?? []), ...said])];
