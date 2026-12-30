import { t } from "./language";
import { fill, isTyped, type Model } from "./model";
import type { Brick, Decision, Fact, Journey, Proposal } from "./types";

/** What a prompt speaks of: a brick, one rule read from a brick, a choice, an idea or a path. */
export type Subject =
  | { of: "brick"; b: Brick }
  | { of: "rule"; b: Brick; f: Fact; here: Brick }
  | { of: "decision"; d: Decision }
  | { of: "proposal"; p: Proposal }
  | { of: "journey"; j: Journey };

/** The parts of a brick as `scrumia spec show --view` calls them. */
export const PARTS = {
  all: "Everything",
  product: "What it does",
  screen: "Its screen",
  dev: "What a developer needs",
  test: "Its criteria",
} as const;
export type PartName = keyof typeof PARTS;
/** What a contract or a kind of data is made of. */
const FORM = ["Sends", "Receives", "Refusals", "Fields", "Values"];
const VIEWS: Record<PartName, string[]> = {
  all: ["Why", "Scope", ...FORM, "Rules", "Screen", "Contract", "Data", "Technical", "Criteria"],
  product: ["Why", "Scope", ...FORM, "Rules", "Screen"],
  screen: ["Scope", "Screen", "Rules"],
  dev: ["Scope", ...FORM, "Rules", "Screen", "Contract", "Data", "Technical", "Criteria"],
  test: ["Scope", ...FORM, "Criteria"],
};

type Asked = { icon: string; name: string; text: string };
const task = (icon: string, name: string, text: string): Asked => ({ icon, name, text });
/** What one most often asks about each. The first is the one offered. */
export function tasks(s: Subject): Asked[] {
  switch (s.of) {
    case "brick":
      return [
        ...(s.b.kind === "contract"
          ? [
              task(
                "flask-conical",
                t("Write its tests"),
                t("Write the automated tests of {it}: one for each example, and one for each reason to refuse. Change no rule."),
              ),
            ]
          : []),
        s.b.kind === "feature" || s.b.kind === "contract"
          ? task("hammer", t("Build it"), t("Build {it} as it is described."))
          : task("hammer", t("Apply it"), t("Apply {it} to the work under way.")),
        task("pencil", t("Change it"), t("I want to change {it}. Correct the specs first, then the code. What I want:")),
        task("search", t("Check it"), t("Check that the code respects {it}. List the gaps, rule by rule, and correct nothing yet.")),
        task("circle-question-mark", t("Explain it"), t("Explain {it} to me in plain words, with one example.")),
      ];
    case "rule":
      return [
        task("pencil", t("Change it"), t("I want to change {it}. Correct the specs first, then the code. What I want:")),
        ...(s.b === s.here
          ? []
          : [
              task(
                "replace",
                t("Replace it here"),
                t(
                  "Only in {here}, another rule takes the place of {it}. Write that rule in this feature, with the line `- overwrite: {rule} (name-of-the-new-rule)` in its heading. It stays true everywhere else. The new rule:",
                ),
              ),
            ]),
        task("search", t("Check it"), t("Check that the code respects {it}. List the gaps and correct nothing yet.")),
        task("circle-question-mark", t("Explain it"), t("Explain {it} to me in plain words, with one example.")),
      ];
    case "decision":
      return [
        task("circle-question-mark", t("Explain it"), t("Explain {it} to me in plain words: what each choice changes, with one example.")),
        task(
          "search",
          t("Think it over"),
          t("Look again at {it}. Say what has changed since, and whether another choice would now be better. Decide nothing for me."),
        ),
      ];
    case "proposal":
      return [
        task("pencil", t("Prepare it"), t("Prepare {it}: tell me what is still missing, one question at a time. Build nothing yet.")),
        task("circle-question-mark", t("Explain it"), t("Explain {it} to me in plain words: what it would change, and for whom.")),
      ];
    case "journey":
      return [
        task("search", t("Check it"), t("Follow {it} step by step in the product. Say where a step is missing or different.")),
        task("pencil", t("Improve it"), t("Suggest how to make {it} shorter or clearer. Change nothing yet. What bothers me:")),
      ];
  }
}

const named = (m: Model, s: Subject) => {
  const feature = (b: Brick) => t("the feature “{name}” (`{id}`)", { name: m.title(b.id), id: b.id });
  switch (s.of) {
    case "brick":
      return s.b.kind === "feature"
        ? feature(s.b)
        : s.b.kind === "constraint"
          ? t("the constraint “{name}” (`{id}`)", { name: m.title(s.b.id), id: s.b.id })
          : s.b.kind === "contract"
            ? t("the contract “{name}” (`{id}`)", { name: m.title(s.b.id), id: s.b.id })
            : t("the shared brick “{name}” (`{id}`)", { name: m.title(s.b.id), id: s.b.id });
    case "rule":
      return t("the rule `{id}`", { id: `${s.b.id}.${s.f.name}` });
    case "decision":
      return t("the decision “{name}” (`{id}`)", { name: s.d.title, id: s.d.id });
    case "proposal":
      return t("the idea “{name}” (`{id}`)", { name: s.p.title, id: s.p.id });
    case "journey":
      return t("the journey “{name}” (`{id}`)", { name: s.j.title, id: s.j.id });
  }
};
const command = (s: Subject, part: PartName) => {
  switch (s.of) {
    case "brick":
      return `scrumia spec show ${s.b.id} ${s.b.parts.length ? "--flat " : ""}--full${part === "all" ? "" : ` --view ${part}`}`;
    case "rule":
      return `scrumia spec show ${s.here.id} --full`;
    case "decision":
      return `scrumia spec decision ${s.d.id}`;
    case "proposal":
      return `scrumia spec proposal ${s.p.id}`;
    case "journey":
      return `scrumia spec journeys ${s.j.id}`;
  }
};

/** Every rule that holds for a brick, with its values: one replaced here is left out, or it would be followed. */
function rules(m: Model, b: Brick, part: PartName) {
  // What several parts of a feature include is told once.
  const seen = new Set<string>();
  return m
    .flat(b)
    .flatMap(({ b: root }) => {
      const gone = m.overwritten(root);
      return [{ b: root, args: {} }, ...m.included(root)].map((x) => ({ ...x, gone }));
    })
    .flatMap(({ b: x, args, gone }) => {
      const held = x.facts.filter((f) => {
        const said = `${x.id}.${f.name} ${JSON.stringify(args)}`;
        if (!VIEWS[part].includes(f.view) || gone.has(`${x.id}.${f.name}`) || seen.has(said)) return false;
        return seen.add(said);
      });
      return held.length
        ? [`## ${x.title} (${x.id})`, ...held.map((f) => `- ${f.name}${isTyped(f) ? ` (${f.case})` : ""}: ${fill(f.text, args)}`), ""]
        : [];
    })
    .join("\n")
    .trim();
}

export function promptOf(m: Model, s: Subject, asked: Asked, part: PartName, whole: boolean): string {
  const values: Record<string, string> = {
    it: named(m, s),
    here: s.of === "rule" ? named(m, { of: "brick", b: s.here }) : "",
    rule: s.of === "rule" ? `${s.b.id}.${s.f.name}` : "",
  };
  const first = asked.text.replace(/\{(\w+)\}/g, (as, key) => values[key] ?? as);
  const quoted =
    s.of === "rule" ? `> ${fill(s.f.text, [{ b: s.here, args: {} }, ...m.included(s.here)].find((x) => x.b === s.b)?.args)}` : "";
  const read =
    whole && s.of === "brick"
      ? `${t("The rules to follow:")}\n\n${rules(m, s.b, part)}`
      : t("Read first: `{command}`. It comes before what you already know.", { command: command(s, part) });
  // What the person has to complete comes last, where the cursor is.
  return (
    (first.endsWith(":") ? [quoted, read, first] : [first, quoted, read]).filter(Boolean).join("\n\n") + (first.endsWith(":") ? " " : "\n")
  );
}
