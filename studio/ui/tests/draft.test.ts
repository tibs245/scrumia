import { beforeEach, expect, test } from "vitest";
import { criterionText, stepsOf } from "~/features/edit/Criterion";
import { blank, draftOf, idOf, isChanged, lacks, line, nameFrom, put, sent, shareRule, tidy } from "~/features/edit/draft";
import { NO_TYPE, typedOf, typeText } from "~/features/edit/types";
import { speak } from "~/lib/language";
import { brick, fact, project } from "./project";

beforeEach(() => speak("en"));

const basket = brick("feature/basket", [
  fact("value", "One pays.", { view: "Why" }),
  fact("total", "The total shows."),
  fact("paid", "Given a basket, when it is paid, then an order is there. Test: `pays`.", { view: "Criteria", case: "nominal" }),
]);
const other = brick("feature/other", [fact("value", "Two.", { view: "Why" })]);
const m = project([basket, other]);

test("a brick opened and left alone is not a change, one word is", () => {
  const d = draftOf(m, basket);
  expect(isChanged(m, d)).toBe(false);
  const [first, ...rest] = d.lines;
  expect(isChanged(m, { ...d, lines: [{ ...first!, text: "One pays once." }, ...rest] })).toBe(true);
});

test("a name comes from the words, says something and is given once", () => {
  expect(nameFrom("The total is shown, and the total stays.", [])).toBe("total-shown-stays");
  expect(nameFrom("Le panier est gardé à l'abri", [])).toBe("panier-garde-abri");
  expect(nameFrom("The total.", ["total"])).toBe("total-2");
  expect(nameFrom("…", [])).toBe("rule");
});

test("a brick made on the way is followed by its links when its name changes", () => {
  const made = blank("data", "Address");
  const d = { ...draftOf(m, basket), uses: [{ id: idOf(made), args: {} }] };
  const [now, renamed] = put([d, made], made, { ...made, title: "Place" });
  expect(idOf(renamed!)).toBe("data/place");
  expect(now!.uses[0]!.id).toBe("data/place");
});

test("a rule taken from another feature leaves it, and both use where it went", () => {
  const [mine, theirs, shared] = shareRule(m, [draftOf(m, other)], basket, basket.facts[1]!, "Total in sight");
  expect(mine!.uses.map((u) => u.id)).toEqual(["constraint/total-in-sight"]);
  expect(theirs!.uses.map((u) => u.id)).toEqual(["constraint/total-in-sight"]);
  expect(sent(m, theirs!).facts.map((f) => f.name)).toEqual(["value", "paid"]);
  expect(sent(m, shared!).facts).toContainEqual({
    name: "total",
    view: "Rules",
    case: null,
    proves: [],
    group: null,
    text: "The total shows.",
    from: "feature/basket.total",
  });
});

test("what was opened and left as it was goes, what is being made stays", () => {
  const begun = { ...draftOf(m, basket), lines: [...draftOf(m, basket).lines, line("Rules")] };
  const made = blank("constraint", "Fair prices");
  const left = tidy(m, [begun, draftOf(m, other), made], []);
  expect(left.map((d) => d.title)).toEqual([basket.title, "Fair prices"]);
  expect(left[0]!.lines).toHaveLength(basket.facts.length);
  expect(left[1]!.lines).toHaveLength(2);
  expect(tidy(m, [begun, draftOf(m, other)], [other.id])).toHaveLength(2);
});

test("what is missing is said before saving, and an empty line is not written", () => {
  const d = blank("contract", "Cancel");
  expect(lacks(m, d).map((l) => l.says)).toEqual([
    "Say why it exists",
    "Say whether it only reads, or changes something",
    "Say what is sent, or what comes back",
    "Give one example that goes well",
  ]);
  expect(lacks(m, { ...draftOf(m, basket), title: " " })[0]!.says).toBe("Give it a name");
  expect(lacks(m, blank("feature", "Basket"))[0]!.says).toBe("Another one already goes by this name");
  expect(sent(m, { ...d, lines: [...d.lines, line("Rules")] }).facts).toEqual([]);
});

test("a criterion is taken apart and put back, or left as one sentence", () => {
  const text = "Given a basket, when it is paid, then an order is there. Test: `pays`.";
  expect(criterionText(stepsOf(text)!)).toBe(text);
  expect(stepsOf("The page is read aloud. Test: none automated.")).toBeNull();
});

test("a type is written as the specs read it", () => {
  const typed = { ...NO_TYPE, is: "decimal" as const, min: "0", max: "10", decimals: "1", optional: true };
  expect(typeText(typed)).toBe("decimal, 0 to 10, 1 decimal, optional");
  expect(typeText(typedOf({ is: "list", of: { is: "data", id: "data/line" }, min: 1, max: 9 }))).toBe("list of data/line, 1 to 9");
  expect(typeText(typedOf({ is: "choice", among: ["a", "b"] }, { unique: true }))).toBe("one of a | b, unique");
});

test("what a criterion proves and the group of a rule are sent under the names they go by now", () => {
  const paid = fact("paid", "Given a card, when one pays, then once.", { view: "Criteria", proves: ["once", "constraint/queue.two"] });
  const pay = brick("feature/pay", [fact("once", "One payment.", { group: "card" }), paid], {
    groups: [{ name: "card", title: "Paying by card" }],
    group_words: { en: { card: ["Paying by card", "Once only."] } },
  });
  const shop = project([pay]);
  const d = draftOf(shop, pay);
  const [rule] = d.lines;
  const now = { ...d, lines: d.lines.map((l) => (l === rule ? { ...l, name: "only-once", from: "feature/pay.once" } : l)) };
  const out = sent(shop, now);
  expect(out.facts[1]!.proves).toEqual(["only-once", "constraint/queue.two"]);
  expect([out.facts[0]!.group, out.groups]).toEqual(["card", [{ name: "card", title: "Paying by card" }]]);
  expect(out.told!.groups).toEqual([{ name: "card", title: "Paying by card", text: "Once only." }]);
  // A group that holds nothing any more is gone with its last rule.
  expect(sent(shop, { ...d, lines: d.lines.map((l) => ({ ...l, within: null })) }).groups).toEqual([]);
});

test("where a feature is built, what it owes and its end are sent without the empty lines", () => {
  const d = { ...draftOf(m, basket), implemented: ["web"], debts: [" Forgets the last one. ", " "], obsolete: "  " };
  expect(sent(m, d)).toMatchObject({ implemented: ["web"], debts: ["Forgets the last one."], obsolete: null });
});
