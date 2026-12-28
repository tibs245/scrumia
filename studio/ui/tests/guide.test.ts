import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { type Command, commandsOf, copied, groupsIn, pick, STEPS } from "~/features/project/guide";
import type { Folder, Offer } from "~/lib/types";

const command = (run: string, group: Command["group"], more = ""): Offer["commands"][number] => ({ run, group, says: run, with: more });
const offer = (module: string, commands: Offer["commands"]): Offer => ({
  module,
  official: true,
  icon: "box",
  colour: "ink",
  group: "work",
  says: "",
  rules: 0,
  goes: [],
  pages: {},
  readme: null,
  commands,
  settings: [],
  words: {},
});
const folder = (name: string | null, ...modules: string[]): Folder => ({
  name,
  path: name,
  modules: modules.map((module) => ({ module, official: true, state: "ready", version: null, available: null, written: true, values: {} })),
});
const OFFERS = [
  offer("scrumia-core", [command("/scrumia-init", "setup"), command("/next", "start")]),
  offer("scrumia-tdd", [command("/scrumia-tdd-audit", "quality", "<folder>")]),
  offer("scrumia-teams", [command("/scrumia-teams:sprint", "ticket")]),
];
const runs = (commands: Command[]) => commands.map((c) => c.run);

test("only the project's modules are offered, those of one folder too, and the core always", () => {
  expect(runs(commandsOf(OFFERS, []))).toEqual(["/next", "/scrumia-init"]);
  const own = commandsOf(OFFERS, [folder(null), folder("site", "scrumia-tdd")]);
  expect(runs(own)).toEqual(["/next", "/scrumia-tdd-audit", "/scrumia-init"]);
  expect(groupsIn(own)).toEqual(["start", "quality", "setup"]);
});

test("a step finds its commands with or without their module in front, and none when it is absent", () => {
  const sprint = (folders: Folder[]) => runs(pick(commandsOf(OFFERS, folders), "scrumia-teams", ["sprint", "sprint-fast"]));
  expect(sprint([folder(null, "scrumia-teams")])).toEqual(["/scrumia-teams:sprint"]);
  expect(sprint([])).toEqual([]);
});

test("a command that waits for something is copied ready to be completed", () => {
  const own = commandsOf(OFFERS, [folder(null, "scrumia-tdd")]);
  expect(own.map(copied)).toEqual(["/next", "/scrumia-tdd-audit ", "/scrumia-init"]);
});

test("every command a step names is one its module offers", () => {
  for (const { by, todo } of STEPS) {
    expect(Boolean(by)).not.toBe(Boolean(todo));
    if (!by) continue;
    const about = JSON.parse(readFileSync(`../../plugins/${by.module}/studio.json`, "utf8"));
    expect(Object.keys(about.commands)).toEqual(expect.arrayContaining(by.runs));
  }
});
