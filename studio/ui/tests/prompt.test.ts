import { expect, test } from "vitest";
import { fill } from "~/lib/model";
import { promptOf, tasks } from "~/lib/prompt";
import { brick, fact, project } from "./project";

const shared = brick("constraint/queue", [fact("one-at-a-time", "{who} writes one at a time.")]);
const page = brick("feature/page", [fact("all-at-once", "Here, all at once."), fact("done", "Given a page.", { view: "Criteria" })], {
  uses: [{ id: shared.id, args: { who: "the page" } }],
  overwrites: [{ target: "constraint/queue.one-at-a-time", by: "all-at-once" }],
  weight: {
    total: 0,
    parts: [
      { id: "feature/page", args: {}, words: 0 },
      { id: shared.id, args: { who: "the page" }, words: 0 },
    ],
    criteria: 1,
    tested: 0,
    checks: [],
    longest: null,
  },
});

test("a rule replaced here is left out of the prompt", () => {
  const m = project([shared, page]);
  const about = { of: "brick", b: page } as const;
  const whole = promptOf(m, about, tasks(about)[0]!, "all", true);
  expect(whole).toContain("- all-at-once: Here, all at once.");
  expect(whole).not.toContain("one at a time");
});

test("a part of a feature brings only its own rules", () => {
  const about = { of: "brick", b: page } as const;
  const text = promptOf(project([shared, page]), about, tasks(about)[0]!, "test", true);
  expect(text).toContain("- done: Given a page.");
  expect(text).not.toContain("all-at-once");
});

test("what the person has to complete comes last", () => {
  const about = { of: "rule", b: shared, f: shared.facts[0]!, here: page } as const;
  const text = promptOf(project([shared, page]), about, tasks(about)[0]!, "all", false);
  expect(text.endsWith(": ")).toBe(true);
  expect(text).toContain("> The page writes one at a time.");
  expect(text).toContain("scrumia-spec show feature/page --full");
});

test("a value at the start of a sentence takes its capital, and an unknown name stays", () => {
  expect(fill("{who} waits for {what}.", { who: "the page" })).toBe("The page waits for {what}.");
  expect(fill("{who} waits.")).toBe("{who} waits.");
});
