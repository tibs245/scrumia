import { expect, test } from "vitest";
import { aspectsOf } from "~/features/aspects";
import { isToSetUp } from "~/features/project/modules";
import { levelOf, lookedAt, measuredIn, ranked, saysBug, stabilityOf } from "~/lib/maturity";
import { waitingCount } from "~/lib/model";
import { applyPreferences } from "~/lib/preferences";
import { reason } from "~/lib/told";
import type { Looked, Maturity, Measured, Offer, Recent } from "~/lib/types";
import { brick, project } from "./project";

const looked = (aspect: string, more: Partial<Looked> = {}): Looked => ({
  aspect,
  status: null,
  reason: "",
  rules: [],
  by: [],
  impact: null,
  probability: null,
  risk: 0,
  ...more,
});
const one = (more: Partial<Maturity> = {}): Maturity => ({
  aspects: [],
  highest: 0,
  risks: 0,
  unknown: 0,
  accepted: 0,
  included: [],
  impact: null,
  usage: null,
  reaches: 0,
  confirmed: null,
  changed: [],
  incoherent: [],
  ...more,
});
const security = { name: "security", title: "Security", asks: "Who may do it?" };
const measured = (more: Partial<Measured> = {}): Measured => ({
  module: "scrumia-maturity",
  ready: true,
  aspects: [security],
  off: [],
  areas: [],
  bricks: {},
  ...more,
});

test("a risk nobody knows has no level: it is not a low one", () => {
  expect([0, 1, 3, 4, 8, 9, 16].map(levelOf)).toEqual([null, "low", "low", "medium", "medium", "high", "high"]);
});

test("nothing shows without the module, before it is set up, nor with every aspect off", () => {
  const seen = (maturity: Measured | null) => {
    const m = project([], { maturity });
    return [measuredIn(m.data) != null, isToSetUp(m, "scrumia-maturity")];
  };
  expect(seen(null)).toEqual([false, false]);
  expect(seen(measured({ ready: false, aspects: [] }))).toEqual([false, true]);
  expect(seen(measured({ aspects: [] }))).toEqual([false, true]);
  expect(seen(measured())).toEqual([true, false]);
});

test("the highest risk comes first, and the features with none known stay apart from the low ones", () => {
  const all = ["feature/a", "feature/b", "feature/c", "feature/d", "feature/out"].map((id) => brick(id, []));
  const bricks = {
    "feature/a": one(),
    "feature/b": one({ highest: 2 }),
    "feature/c": one({ highest: 12 }),
    "feature/d": one({ included: [["data/x", 9]] }),
  };
  const { known, unknown } = ranked(all, bricks, (b) => b.id);
  expect(known.map((r) => r.b.id)).toEqual(["feature/c", "feature/b"]);
  expect(unknown.map((r) => r.b.id)).toEqual(["feature/d", "feature/a"]);
});

test("an aspect left out on purpose was looked at", () => {
  const aspects = [
    looked("a", { status: "ignored" }),
    looked("b", { status: "irrelevant" }),
    looked("c", { status: "treated" }),
    looked("d"),
  ];
  expect(lookedAt(one({ aspects }))).toBe(3);
});

test("a high risk and an accepted gap wait for nobody", () => {
  const b = brick("feature/a", []);
  const maturity = measured({ bricks: { [b.id]: one({ highest: 16, accepted: 1, aspects: [looked("security")] }) } });
  expect(waitingCount(project([b], { maturity }))).toBe(waitingCount(project([b])));
});

test("tickets nobody read, or could not read, never make a feature stable", () => {
  const bug = { number: 1, title: "Lost", url: null, features: ["feature/a"], impact: 3, probability: 3 };
  const recent = (more: Partial<Recent> = {}): Recent => ({ bugs: [bug], unread: null, levels: { "feature/a": "unstable" }, ...more });
  expect(stabilityOf(undefined, "feature/a")).toBeNull();
  expect(stabilityOf(null, "feature/a")).toBeNull();
  expect(stabilityOf(recent(), "feature/a")).toMatchObject({ level: "unstable", bugs: [bug] });
  expect(stabilityOf(recent(), "feature/b")).toMatchObject({ level: "stable", bugs: [] });
  expect(stabilityOf(recent({ bugs: [], levels: {}, unread: "No key." }), "feature/b")).toMatchObject({ level: "unknown", why: "No key." });
  // Bugs already found still count when only some of the tickets were read.
  expect(stabilityOf(recent({ unread: "Too many." }), "feature/a")).toMatchObject({ level: "unstable", why: "Too many." });
});

test("an aspect is read in the words of its module, and one of the project as it wrote it", () => {
  const words = { fr: { Security: "Sécurité", "Who may do it?": "Qui a le droit ?" } };
  const own = { name: "busy-days", title: "Busy days", asks: "Does it hold?" };
  const offers = [{ module: "scrumia-maturity", words } as unknown as Offer];
  const of = measured({ aspects: [security, own] });
  applyPreferences({ language: "fr" });
  const said = aspectsOf(project([], { offers, maturity: of }), of);
  expect(said.get("security")).toEqual({ title: "Sécurité", asks: "Qui a le droit ?" });
  expect(said.get("busy-days")).toEqual({ title: "Busy days", asks: "Does it hold?" });
  expect(reason("`security` is ignored, and yet a rule answers it: `a`, `b`")).toBe(
    "`security` est laissé de côté exprès, et pourtant une règle y répond\u00a0: `a`, `b`",
  );
});

/** `data/github-labels.a-feature-is-not-a-bug` */
test("the label of a feature is not taken for a bug", () => {
  expect(["bug", "type: Bug", "bugs"].every(saysBug)).toBe(true);
  expect(["debug", "f/bug-report"].some(saysBug)).toBe(false);
});
