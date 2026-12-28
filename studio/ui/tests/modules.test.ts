import { expect, test } from "vitest";
import { changesOf, found, mainSetting, moveOf } from "~/features/project/modules";
import { applyPreferences } from "~/lib/preferences";
import type { Offer, Setting } from "~/lib/types";

const setting = (key: string, kind: Setting["kind"], more: Partial<Setting> = {}): Setting => ({
  key,
  says: key,
  kind,
  usual: null,
  among: [],
  ...more,
});
const offer = (module: string, group: Offer["group"], says: string, more: Partial<Offer> = {}): Offer => ({
  module,
  official: true,
  icon: "",
  colour: "slate",
  group,
  says,
  rules: 0,
  goes: [],
  pages: {},
  readme: null,
  commands: [],
  settings: [],
  words: {},
  ...more,
});
const all = [
  offer("scrumia-tdd", "quality", "Write the test before the code.", {
    words: { fr: { "Write the test before the code.": "Écrire le test avant le code." } },
  }),
  offer("scrumia-rhf", "interface", "Write React forms."),
  offer("scrumia-teams", "work", "Roles that give their opinion.", {
    commands: [{ run: "/sprint", with: "", says: "Launch a sprint", group: "ticket" }],
  }),
];
const names = (asked: string, group: Parameters<typeof found>[2] = null) => found(all, asked, group).map((o) => o.module);

test("a module is found by its name, its sentence, its group and what its commands do", () => {
  expect(names("RHF")).toEqual(["scrumia-rhf"]);
  expect(names("tests")).toEqual(["scrumia-tdd"]);
  expect(names("quality")).toEqual(["scrumia-tdd"]);
  expect(names("launch sprints")).toEqual(["scrumia-teams"]);
  expect(names("write", "interface")).toEqual(["scrumia-rhf"]);
  expect(names("nothing such")).toEqual([]);
  expect(names(" ")).toHaveLength(3);
});

test("a search in French leaves accents aside", () => {
  applyPreferences({ language: "fr" });
  expect(names("ecrire")).toEqual(["scrumia-tdd"]);
  expect(names("QUALITÉ")).toEqual(["scrumia-tdd"]);
});

test("the button says which folders the module enters or leaves", () => {
  expect(moveOf([], [])).toMatchObject({ says: "Add", added: [], gone: [] });
  expect(moveOf([], [null, "studio"])).toMatchObject({ says: "Add to the whole project, studio", added: [null, "studio"] });
  expect(moveOf(["studio"], [])).toMatchObject({ says: "Take off studio", gone: ["studio"] });
  expect(moveOf(["studio"], ["site"])).toMatchObject({ says: "Save", added: ["site"], gone: ["studio"] });
  expect(moveOf(["studio"], ["studio"])).toMatchObject({ says: "Save", added: [], gone: [] });
});

test("only what changed is written, and an emptied field goes back to the usual value", () => {
  const settings = [setting("root", "text"), setting("max", "number"), setting("on", "switch")];
  const written = { root: "specs", max: 5 };
  expect(changesOf(settings, written, { root: "specs ", max: "5", on: "" })).toEqual({});
  expect(changesOf(settings, written, { root: " ", max: "8", on: "false" })).toEqual({ root: null, max: 8, on: false });
});

test("a card tells the setting that is written before one that is usual", () => {
  const among = [{ value: "guided", says: "You approve the merges" }];
  const o = offer("scrumia-x", "work", "", {
    settings: [setting("Folder", "text", { usual: "specs" }), setting("Freedom", "choice", { among })],
  });
  expect(mainSetting(o, {})).toBe("Folder: specs");
  expect(mainSetting(o, { Freedom: "guided" })).toBe("Freedom: You approve the merges");
  expect(mainSetting(all[0]!, {})).toBeNull();
});
