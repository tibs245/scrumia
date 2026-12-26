import { expect, test } from "vitest";
import { linesOf } from "~/features/brick/sorting";
import { t } from "~/lib/language";
import { applyPreferences } from "~/lib/preferences";
import { told } from "~/lib/told";
import { brick, fact, project } from "./project";

const sprint = brick(
  "data/sprint",
  [fact("objective", "The outcome it delivers."), fact("testable", "What a person can try."), fact("alone", "Said by nobody.")],
  {
    titles: { fr: "Un sprint" },
    summaries: {
      en: [{ facts: ["objective"], text: "What it brings." }],
      fr: [{ facts: ["objective", "testable"], text: "Ce qu'il apporte, et qu'on peut essayer." }],
    },
  },
);

test("a rule summed up with others is told by the sentence they share", () => {
  applyPreferences({ language: "fr" });
  const m = project([sprint]);
  expect(m.summed(sprint, sprint.facts[1]!)?.text).toBe("Ce qu'il apporte, et qu'on peut essayer.");
  expect(m.summed(sprint, sprint.facts[2]!)).toBeUndefined();
});

test("a sentence about one rule alone comes before the one it shares", () => {
  const b = brick("data/a", [fact("x", "X."), fact("y", "Y.")], {
    summaries: {
      en: [
        { facts: ["x", "y"], text: "Both." },
        { facts: ["x"], text: "Only x." },
      ],
    },
  });
  expect(project([b]).summed(b, b.facts[0]!)?.text).toBe("Only x.");
});

test("the language of the project follows the interface until another is chosen", () => {
  const m = project([sprint]);
  expect(m.title("data/sprint")).toBe("data/sprint");
  applyPreferences({ language: "fr" });
  expect(m.title("data/sprint")).toBe("Un sprint");
  applyPreferences({ language: "fr", "reading-language": "en" });
  expect(m.title("data/sprint")).toBe("data/sprint");
});

test("journeys and moves are read in the language chosen, whole or as they are written", () => {
  const m = project([brick("feature/home", [])], {
    journeys: [
      {
        id: "a",
        title: "Answer",
        who: "Anyone",
        goal: "Settle it",
        steps: [{ at: "feature/home", rule: null, text: "Reads it.", offered: true, by: "it is opened" }],
        detours: [],
      },
    ],
    screens: [{ id: "feature/home", depth: 0, to: [{ id: "feature/home", by: "it is opened" }], from: [], journeys: ["a"] }],
    navigation_words: { fr: { Answer: "Répondre", "Reads it.": "La lit.", "it is opened": "on l'ouvre" } },
  });
  expect(m.journeys[0]!.title).toBe("Answer");
  applyPreferences({ language: "fr" });
  expect(m.journeys[0]).toMatchObject({ title: "Répondre", who: "Anyone", steps: [{ text: "La lit.", by: "on l'ouvre" }] });
  expect(m.screens.get("feature/home")!.to[0]!.by).toBe("on l'ouvre");
});

test("the lists tell every rule once, by its summary or by its name", () => {
  applyPreferences({ language: "fr" });
  const lines = linesOf(project([sprint]), sprint, [], { summed: true, off: new Set(), drawn: [], replaced: false });
  expect(lines.map((l) => [l.facts.map((f) => f.name), l.text])).toEqual([
    [["objective", "testable"], "Ce qu'il apporte, et qu'on peut essayer."],
    [["alone"], undefined],
  ]);
});

test("a sentence without its French is kept aside, for the check to name", () => {
  applyPreferences({ language: "fr" });
  expect(t("Nobody translated this")).toBe("Nobody translated this");
  expect([...window.UNTRANSLATED]).toContain("Nobody translated this");
});

test("a withdrawn module is told whole in French", () => {
  applyPreferences({ language: "fr" });
  const said =
    "`net` was withdrawn: `acme/market` does not publish it. Declare what replaces it, or take it out of `.scrumia/config.yaml`. These features lose its rules: `feature/pay`, `feature/refund`.";
  expect(told(said).replaceAll("\u00a0", " ")).toBe(
    "`net` a été retiré : `acme/market` ne le publie pas. Déclarez ce qui le remplace, ou enlevez-le de `.scrumia/config.yaml`. Ces fonctionnalités perdent ses règles : `feature/pay`, `feature/refund`.",
  );
  expect(told("feature/pay uses mechanism/retry from the module net, which is not here")).toBe(
    "feature/pay utilise mechanism/retry du module net, qui n'est pas là",
  );
});
