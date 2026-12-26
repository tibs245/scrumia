import { useQuery } from "@tanstack/react-query";
import { pageAt } from "~/app/router";
import { Icon } from "~/ui/Icon";
import { Mark } from "~/ui/Marks";
import { type Model, useProject } from "./model";
import { answerQueries } from "./queries";
import { RECORDS, type RecordKind } from "./records";
import type { Hit } from "./types";
import { live } from "./window";

const wordsOf = (text: string) => text.toLowerCase().split(/\s+/).filter(Boolean);
const holds = (asked: string[], text: string) => {
  const low = text.toLowerCase();
  return asked.every((w) => low.includes(w));
};
/** The first line that holds a word asked for. */
const passage = (text: string, asked: string[]) =>
  text
    .split("\n")
    .find((l) => asked.some((w) => l.toLowerCase().includes(w)))
    ?.replace(/^[#>\s*|-]+/, "") ?? "";

/** The summaries that hold every word: a person searches with the words they read. */
const summedUp = (m: Model, asked: string[]): Hit[] =>
  m.data.bricks.flatMap((b) =>
    m
      .summary(b)
      .filter((l) => holds(asked, `${m.title(b.id)} ${l.text}`))
      .map((l): Hit => ({ at: `${b.id}.${l.facts[0]}`, title: m.title(b.id), text: l.text, source: "brick" })),
  );
/** The copy has no engine behind it: it keeps the facts that hold every word. */
const ruled = (m: Model, asked: string[]): Hit[] => [
  ...m.data.bricks
    .flatMap((b) =>
      b.facts
        .filter((f) => holds(asked, `${m.title(b.id)} ${f.name} ${f.text}`))
        .map((f): Hit => ({ at: `${b.id}.${f.name}`, title: b.title, text: f.text, source: "brick" })),
    )
    .slice(0, 12),
  ...m.data.pages
    .filter((p) => holds(asked, `${p.title} ${p.text}`))
    .slice(0, 5)
    .map((p): Hit => ({ at: p.id, title: p.title, text: passage(p.text ?? "", asked), source: "page" })),
];

export function useAnswers(text: string) {
  const m = useProject();
  const asked = wordsOf(text);
  const rules = useQuery({ ...answerQueries.search(text), placeholderData: (before) => before });
  if (!asked.length) return { hits: [], looking: false };
  const [short, found] = [summedUp(m, asked).slice(0, 8), live ? (rules.data ?? []) : ruled(m, asked)];
  const seen = new Set(short.map((x) => x.at));
  return { hits: [...short, ...found.filter((x) => !seen.has(x.at)).map((x) => said(m, x))], looking: rules.isFetching };
}

/** Read in another language than the specs, a rule found is told by its summary; else by the words that were typed. */
function said(m: Model, hit: Hit): Hit {
  const rule = hit.source === "brick" ? m.rule(hit.at) : undefined;
  return rule
    ? { ...hit, title: m.title(rule.b.id), text: (m.reader() === m.main ? undefined : m.summed(rule.b, rule.f)?.text) ?? hit.text }
    : hit;
}
const brickOf = (hit: Hit) => hit.at.split(".")[0]!;
const fileName = (hit: Hit) => hit.at.split("/").pop()!.replace(".md", "");
export function opens(m: Model, hit: Hit) {
  switch (hit.source) {
    case "page":
      return pageAt(hit.at);
    case "brick":
      return m.href(brickOf(hit));
    case "feature":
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
