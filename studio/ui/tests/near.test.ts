import { beforeEach, expect, test } from "vitest";
import { askedOf, blank, draftOf, idOf, line, takenInstead } from "~/features/edit/draft";
import { speak } from "~/lib/language";
import { brick, fact, project } from "./project";

beforeEach(() => speak("en"));

const why = fact("value", "One pays.", { view: "Why" });
const paid = fact("paid", "Given a basket, when it is paid, then an order is there. Test: `pays`.", { view: "Criteria", case: "nominal" });
const basket = brick("feature/basket", [why, fact("total", "The total shows."), paid]);
const fair = brick("constraint/fair", [fact("protects", "Trust.", { view: "Why" }), fact("shown", "The price shown is the one paid.")]);
const other = brick("feature/other", [fact("value", "Two.", { view: "Why" })]);
const m = project([basket, fair, other]);

test("only what is new is compared, once it says something", () => {
  const d = draftOf(m, basket);
  expect(askedOf(m, [d])).toEqual([]);
  const [half, whole, step] = [
    line("Rules", { text: "The price" }),
    line("Rules", { text: "The price never changes." }),
    line("Criteria", { text: "Given a, when , then ." }),
  ];
  const asked = askedOf(m, [{ ...d, lines: [...d.lines, half, whole, step] }]);
  expect(asked.map((a) => a.key)).toEqual([`line ${whole.key}`]);
  expect(asked[0]!.text).toMatch(/: The price never changes\.$/);
  // Reworded, it is new again; the reason why is not a rule.
  const reworded = d.lines.map((l) => ({ ...l, text: `${l.text} Always and everywhere.` }));
  expect(askedOf(m, [{ ...d, lines: reworded }])).toHaveLength(2);
  // A brick being made is compared as a whole, from its name on.
  expect(askedOf(m, [d, blank("constraint", "Fair prices")])).toEqual([{ key: "brick 1", text: "Fair prices", whole: true }]);
});

test("a shared rule takes the place of the sentence being written", () => {
  const d = draftOf(m, other);
  const mine = line("Rules", { text: "One pays what was shown." });
  const [now, ...rest] = takenInstead(m, [{ ...d, lines: [...d.lines, mine] }], `line ${mine.key}`, "constraint/fair.shown")!;
  expect(rest).toEqual([]);
  expect(now!.uses.map((u) => u.id)).toEqual(["constraint/fair"]);
  expect(now!.lines.map((l) => l.text)).toEqual(["Two."]);
});

test("a rule of another feature is shared, and its only criterion stays there", () => {
  const d = draftOf(m, other);
  const mine = line("Rules", { text: "One sees the total." });
  const all = [{ ...d, lines: [...d.lines, mine] }];
  const [now, theirs, shared] = takenInstead(m, all, `line ${mine.key}`, "feature/basket.total")!;
  expect(now!.uses[0]!.id).toBe(idOf(shared!));
  expect(theirs!.lines.some((l) => l.name === "total")).toBe(false);
  expect(takenInstead(m, all, `line ${mine.key}`, "feature/basket.paid")).toBeNull();
});

test("a brick made on the way gives way to the one that is there; one made for itself does not", () => {
  const made = blank("constraint", "Honest prices");
  const d = { ...draftOf(m, other), uses: [{ id: idOf(made), args: {} }] };
  expect(takenInstead(m, [d, made], "brick 1", "constraint/fair.shown")!.map((x) => x.uses.map((u) => u.id))).toEqual([
    ["constraint/fair"],
  ]);
  expect(takenInstead(m, [made], "brick 0", "constraint/fair.shown")).toBeNull();
});
