import { expect, test } from "vitest";
import { isTested } from "~/features/ContractForms";
import { layers, tiesOf } from "~/features/contracts/DataScreen";
import { inOneLine } from "~/features/fieldTypes";
import { adviceOf, impactOf } from "~/features/relations/Impact";
import { applyPreferences } from "~/lib/preferences";
import { told } from "~/lib/told";
import type { Brick, Field, Shape } from "~/lib/types";
import { brick, fact, project } from "./project";

const field = (name: string, shape: Shape, more: Partial<Field> = {}): Field =>
  ({ ...shape, name, view: "Fields", text: "", optional: false, unique: false, ...more }) as Field;
const data = (id: string): Shape => ({ is: "data", id });
const many = (id: string): Shape => ({ is: "list", of: data(id), min: 1, max: 9 });
const plain = (s: string) => s.replace(/[\u00a0\u202f]/g, " ");

test("a type is told with its limits, in the language of the interface", () => {
  const small: Shape = { is: "integer", min: 1, max: 999, room: "small" };
  const price: Shape = { is: "decimal", min: "0", max: "99999.99", decimals: 2 };
  expect(inOneLine(small)).toBe("Small whole number, 1 to 999");
  expect(inOneLine(price)).toBe("Decimal number, 0.00 to 99,999.99, with 2 decimals");
  expect(inOneLine({ is: "text", min: 1, max: 80 })).toBe("Text, 1 to 80 characters");
  expect(inOneLine({ is: "datetime" })).toBe("Date and time, with its time zone");
  applyPreferences({ language: "fr" });
  expect(plain(inOneLine(small))).toBe("Petit nombre entier, de 1 à 999");
  expect(plain(inOneLine({ ...small, max: 2_000_000, room: "normal" }))).toBe("Nombre entier, de 1 à 2 000 000");
  expect(plain(inOneLine(price))).toBe("Nombre à virgule, de 0,00 à 99 999,99, avec 2 chiffres après la virgule");
});

const order = brick("data/order", [], { fields: [field("lines", many("data/line")), field("customer", data("data/customer"))] });
const line = brick("data/line", [], { fields: [field("article", data("data/article"))] });
const customer = brick("data/customer", [], { fields: [field("last", data("data/order"), { optional: true })] });
const article = brick("data/article", [], { fields: [field("name", { is: "text", min: 1, max: 9 })] });

test("each data stands to the right of what holds it, and a circle ends", () => {
  const all = [article, customer, line, order];
  const edges = tiesOf(all);
  expect(edges.map((e) => [e.from, e.says, e.to])).toEqual([
    ["data/customer", "may have one", "data/order"],
    ["data/line", "has one", "data/article"],
    ["data/order", "has several", "data/line"],
    ["data/order", "has one", "data/customer"],
  ]);
  const at = (b: Brick) => layers(all, edges).findIndex((c) => c.includes(b));
  expect(at(line)).toBeGreaterThan(at(order));
  expect(at(article)).toBeGreaterThan(at(line));
  expect(layers(all, edges).flat()).toHaveLength(4);
});

const criterion = (name: string, test: string) => fact(name, `Given a, when b, then c. Test: ${test}`, { view: "Criteria" });
const part = (id: string) => ({ id, args: {}, words: 0 });
const weighing = (id: string, parts: string[], criteria: number, tested: number) => ({
  weight: { total: 0, parts: [id, ...parts].map(part), criteria, tested, rules: 0, proved: 0, checks: [], longest: null },
});

test("what a change meets is worked out from the contracts and the tests", () => {
  const place = brick("contract/place", [criterion("two", "`a_test`"), criterion("gone", "none automated")], {
    provided: ["api"],
    called: ["web", "mobile"],
    reaches: ["feature/pay", "feature/again"],
    ...weighing("contract/place", ["data/order"], 2, 1),
  });
  const pay = brick("feature/pay", [], {
    uses: [{ id: "contract/place", args: {} }],
    ...weighing("feature/pay", ["contract/place"], 2, 1),
  });
  const again = brick("feature/again", [], weighing("feature/again", ["contract/place"], 1, 0));
  const m = project([place, pay, again, order], { circles: [{ apps: true, through: ["api", "web"] }] });
  const seen = impactOf(m, place, [pay, again]);
  expect(seen.apps).toEqual(["api", "mobile", "web"]);
  expect(seen.untested).toEqual([again]);
  // It takes a call each way to go round: this contract alone goes from web to api.
  expect(seen.circles).toHaveLength(1);
  expect(impactOf(m, order, []).contracts).toEqual([place]);
  expect(impactOf(m, pay, []).contracts).toEqual([place]);
  expect(adviceOf(m, place, [pay, again]).map((a) => a.title)).toEqual([
    "Write a test first",
    "Finish the examples of these contracts",
    "Change it on its own",
    "Keep the former answer for a while",
  ]);
  expect(place.facts.map(isTested)).toEqual([true, false]);
});

test("a data named by a type is a part like one that is included", () => {
  const m = project([
    brick("feature/pay", [], {
      fields: [field("order", data("data/order"))],
      ...weighing("feature/pay", ["data/order", "data/line"], 0, 0),
    }),
    order,
    line,
  ]);
  const pay = m.bricks.get("feature/pay")!;
  expect(m.uses(pay).map((b) => b.id)).toEqual(["data/order"]);
  expect(m.included(pay).map((x) => [x.b.id, x.via])).toEqual([
    ["data/order", null],
    ["data/line", "data/order"],
  ]);
});

test("a type that lacks its limit is explained in French", () => {
  applyPreferences({ language: "fr" });
  expect(
    plain(told("contract/pay.amount: a decimal says its limits and how many decimals it has: `decimal, 0 to 9999.99, 2 decimals`")),
  ).toBe(
    "contract/pay.amount : un nombre à virgule dit ses limites et combien de chiffres il a après la virgule : `decimal, 0 to 9999.99, 2 decimals`",
  );
  expect(plain(told("contract/pay.name: `1 to x` is not a pair of limits, as `1 to 999`, with at most 2 decimals"))).toBe(
    "contract/pay.name : `1 to x` n'est pas une paire de limites, comme `1 to 999`, avec au plus 2 chiffres après la virgule",
  );
  expect(told("contract/pay.order is a data/order, which does not exist")).toBe("contract/pay.order est data/order, qui n'existe pas");
});
