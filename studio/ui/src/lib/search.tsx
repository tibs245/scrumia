import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { pageAt } from "~/router";
import { Icon } from "~/ui/Icon";
import { Mark } from "~/ui/Marks";
import { asked, closest, corrected, passage, tokens } from "./closeness";
import { type Model, useProject } from "./model";
import { answerQueries } from "./queries";
import { RECORDS, type RecordKind } from "./records";
import type { Hit } from "./types";
import { live } from "./window";

/** Every word the project writes, in the language read and in its own: one that is in none was mistyped. */
const known = new WeakMap<Model, Set<string>>();
function vocabulary(m: Model) {
  let all = known.get(m);
  if (!all) {
    all = new Set(
      tokens(
        [
          ...m.data.bricks.flatMap((b) => [
            m.title(b.id),
            b.title,
            ...m.summary(b).map((l) => l.text),
            ...b.facts.map((f) => `${f.name} ${f.text}`),
          ]),
          ...m.data.decisions.flatMap((d) => [m.worded(d.title), d.title, ...d.other_words]),
          ...[...m.data.proposals, ...m.journeys].flatMap((x) => [m.worded(x.title), x.title]),
          ...m.data.pages.flatMap((p) => [p.title, p.text ?? ""]),
          ...m.data.links.map((l) => l.name),
        ].join(" "),
      ).filter((w) => w.length > 3),
    );
    known.set(m, all);
  }
  return all;
}
/** What to look for: the words that count, those mistyped put right. `instead` is there when some were. */
export function understood(m: Model, text: string) {
  const typed = asked(text);
  const words = corrected(typed, vocabulary(m));
  return { words, instead: words.join(" ") === typed.join(" ") ? undefined : words.join(" ") };
}

/** The summaries that answer: a person searches with the words they read. */
const summedUp = (m: Model, words: string[], max: number): Hit[] =>
  closest(
    words,
    m.data.bricks.flatMap((b) =>
      m.summary(b).map((l) => ({
        name: l.text,
        around: m.title(b.id),
        hit: { at: `${b.id}.${l.facts[0]}`, title: m.title(b.id), text: l.text, source: "brick" } as Hit,
      })),
    ),
    max,
  ).map((x) => x.hit);
/** The copy has no engine behind it: it keeps the facts and the pages that hold every word. */
const ruled = (m: Model, words: string[]): Hit[] => [
  ...closest(
    words,
    m.data.bricks.flatMap((b) =>
      b.facts.map((f) => ({
        name: f.text,
        around: `${b.title} ${f.name}`,
        hit: { at: `${b.id}.${f.name}`, title: b.title, text: passage(words, f.text), source: "brick" } as Hit,
      })),
    ),
    12,
  ).map((x) => x.hit),
  ...closest(
    words,
    m.data.pages.map((p) => ({ name: p.title, around: p.text, p })),
    5,
  ).map(({ p }): Hit => ({ at: p.id, title: p.title, text: passage(words, p.text ?? ""), source: "page" })),
];

export function useAnswers(text: string) {
  const m = useProject();
  const { words, instead } = useMemo(() => (text ? understood(m, text) : { words: [], instead: undefined }), [m, text]);
  const rules = useQuery({ ...answerQueries.search(words.join(" ")), placeholderData: (before) => before });
  const short = useMemo(() => (words.length ? summedUp(m, words, 12) : []), [m, words]);
  const found = useMemo(() => (words.length && !live ? ruled(m, words) : []), [m, words]);
  if (!words.length) return { hits: [], looking: false, instead };
  const seen = new Set(short.map((x) => x.at));
  const more = (live ? (rules.data ?? []) : found).filter((x) => !seen.has(x.at)).map((x) => said(m, x, words));
  return { hits: [...short, ...more], looking: rules.isFetching, instead };
}

/** Read in another language than the specs, a rule found is told by its summary; else by the words that were typed. */
function said(m: Model, hit: Hit, words: string[]): Hit {
  const rule = hit.source === "brick" ? m.rule(hit.at) : undefined;
  const text = passage(words, hit.text);
  return rule
    ? { ...hit, title: m.title(rule.b.id), text: (m.reader() === m.main ? undefined : m.summed(rule.b, rule.f)?.text) ?? text }
    : { ...hit, text };
}
const brickOf = (hit: Hit) => hit.at.split(".")[0]!;
const fileName = (hit: Hit) => hit.at.split("/").pop()!.replace(".md", "");
export function opens(m: Model, hit: Hit) {
  switch (hit.source) {
    case "page":
      return pageAt(hit.at);
    case "brick":
      return m.href(brickOf(hit));
    case "legacy":
      return `#/old/${hit.at.split(" § ")[0]!.replace(/\/[^/]+$/, "")}`;
    default:
      return `#/${hit.source}/${fileName(hit)}`;
  }
}
export function signOf(m: Model, hit: Hit) {
  const b = hit.source === "brick" ? m.bricks.get(brickOf(hit)) : undefined;
  return b ? (
    <Mark b={b} />
  ) : (
    <Icon name={hit.source in RECORDS ? RECORDS[hit.source as RecordKind].icon : hit.source === "page" ? "book-open" : "archive"} />
  );
}
