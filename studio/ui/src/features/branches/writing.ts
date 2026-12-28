import { kindOf } from "~/features/kinds";
import { inLanguage, number, t, worded } from "~/lib/language";
import type { Model } from "~/lib/model";
import type { BranchView, Changed, What } from "~/lib/types";
import { titleAt } from "./FileNamed";

const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const DOES: Record<What, string> = { added: "add {names}", changed: "change {names}", removed: "remove {names}" };
const NAMED = 3;
function listed(names: string[]) {
  const all = [...new Set(names)];
  if (all.length > NAMED)
    return t("{names} and {n} others", { names: all.slice(0, NAMED - 1).join(", "), n: number(all.length - NAMED + 1) });
  return all.length > 1 ? t("{names} and {last}", { names: all.slice(0, -1).join(", "), last: all.at(-1)! }) : (all[0] ?? "");
}

/** A first sentence for what is about to be recorded, in the language of the project: a person keeps it or writes their own. */
export const messageFor = (m: Model, files: Changed[]) =>
  inLanguage(m.main, () => {
    // A summary says the same as its spec, and is named only alone.
    const specs = files.filter((c) => !c.path.includes("specs/summaries/"));
    const parts = Map.groupBy(specs.length ? specs : files, (c) => c.what);
    const says = (["added", "changed", "removed"] as const)
      .filter((what) => parts.has(what))
      .map((what) => t(DOES[what], { names: listed(parts.get(what)!.map((c) => titleAt(m, c.path) ?? c.path.split("/").at(-1)!)) }));
    return sentence(says.join(t("; ")));
  });

/** The one sentence it was recorded under, else what its name says. */
export function titleFor(v: BranchView) {
  if (v.records.length === 1) return v.records[0]!.title;
  return worded(kindOf(v.name) ? v.name.slice(v.name.indexOf("/") + 1) : v.name.split("/").at(-1)!);
}

/** Lines cut to fit a width are one sentence again. */
export const whole = (lines: string[]) =>
  lines.reduce<string[]>((all, l) => {
    if (/^\s+[^\s*-]/.test(l) && all.length) all[all.length - 1] += ` ${l.trim()}`;
    else if (l.trim()) all.push(l);
    return all;
  }, []);

/** What the reader has to know: the decisions, the specs, then what the changelogs say, or what was recorded. */
export const bodyFor = (m: Model, v: BranchView) =>
  inLanguage(m.main, () => {
    const says: Record<What, string> = { added: t("new"), changed: t("changed"), removed: t("removed") };
    const parts: [string, string[]][] = [
      [
        t("Decisions"),
        v.decisions.map((d) => `- ${d.title}${d.answer && d.state !== "open" ? `${/[?!.]$/.test(d.title) ? "" : ":"} ${d.answer}` : ""}`),
      ],
      [t("Specs"), v.bricks.map((b) => `- ${b.title} (${says[b.what]})`)],
      [t("Changelog"), v.changelogs.flatMap((c) => whole(c.added).filter((l) => !l.startsWith("#")))],
    ];
    if (!parts[2]![1].length) parts.push([t("Records"), v.records.map((r) => `- ${r.title}`)]);
    return parts
      .filter(([, lines]) => lines.length)
      .map(([title, lines]) => `## ${title}\n\n${lines.join("\n")}`)
      .join("\n\n");
  });
