import { expect, test } from "vitest";
import { linesOf, subjectsOf } from "~/features/brick/sorting";
import { brick, fact, project } from "./project";

const queue = brick("constraint/queue", [fact("two", "Two processes wait for each other.")]);
const pay = brick(
  "feature/pay",
  [
    fact("loose", "Alone."),
    fact("once", "One payment.", { group: "card" }),
    fact("shown", "The last digits show.", { view: "Screen", group: "card" }),
    fact("out", "No refund.", { view: "Scope", case: "out" }),
    fact("paid", "Given a card, then once.", { view: "Criteria", proves: ["once"] }),
    fact("waits", "Given two, then one waits.", { view: "Criteria", proves: ["constraint/queue.two"] }),
  ],
  { groups: [{ name: "card", title: "Paying by card" }], uses: [{ id: "constraint/queue", args: {} }] },
);
pay.weight.parts.push({ id: "constraint/queue", args: {}, words: 0 });
const shop = brick("feature/shop", [fact("value", "To sell.", { view: "Why" })], { parts: ["feature/pay"] });
const m = project([queue, pay, shop]);
const lines = linesOf(m, pay, m.included(pay), { summed: false, off: new Set(), drawn: [], replaced: false });
const names = (all: ReturnType<typeof subjectsOf>) => all.map((s) => [s.key.trim(), s.lines.map((l) => l.facts[0]!.name)]);

test("each group is read with what proves it, then the shared bricks, and the scope is told apart", () => {
  expect(names(subjectsOf(m, lines, [pay], []))).toEqual([
    ["feature/pay card", ["once", "shown", "paid"]],
    ["feature/pay", ["loose"]],
    ["constraint/queue", ["waits", "two"]],
  ]);
});

test("a rule knows its criteria, a criterion its rules", () => {
  const rule = m.rule("constraint/queue.two")!;
  expect(m.proofs(rule).map((r) => r.f.name)).toEqual(["waits"]);
  expect(m.proven(m.rule("feature/pay.paid")!).map((r) => r.f.name)).toEqual(["once"]);
});

test("a feature is laid flat with all it is made of, each once, even in a circle", () => {
  expect(m.flat(shop).map((x) => [x.b.id, x.depth])).toEqual([
    ["feature/shop", 0],
    ["feature/pay", 1],
  ]);
  const round = project([brick("feature/a", [], { parts: ["feature/b"] }), brick("feature/b", [], { parts: ["feature/a"] })]);
  expect(round.flat(round.bricks.get("feature/a")!)).toHaveLength(2);
});

test("under its parent, a title does not say the parent again", () => {
  const top = brick("feature/shop", [], { title: "The shop", parts: ["feature/basket", "feature/pay"] });
  const m = project([
    top,
    brick("feature/basket", [], { title: "The shop: the basket", part_of: top.id }),
    brick("feature/pay", [], { title: "The shopping list", part_of: top.id }),
  ]);
  expect(["feature/basket", "feature/pay", "feature/shop"].map(m.titleUnder)).toEqual(["The basket", "The shopping list", "The shop"]);
});
