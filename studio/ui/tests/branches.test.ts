import { expect, test } from "vitest";
import { bodyFor, messageFor, titleFor } from "~/features/branches/writing";
import { isJoined, kindOf, treeOf } from "~/features/kinds";
import { applyPreferences } from "~/lib/preferences";
import type { Branch, BranchView } from "~/lib/types";
import { brick, project } from "./project";

const branch = (name: string, more: Partial<Branch> = {}): Branch => ({
  name,
  current: false,
  main: false,
  published: true,
  local: true,
  ahead: 1,
  behind: 0,
  joined: false,
  when: "2026-12-27",
  who: "Ana",
  from: null,
  folder: null,
  ...more,
});
const view = (more: Partial<BranchView>): BranchView => ({
  name: "specs/clearer-inbox",
  against: "main",
  bricks: [],
  decisions: [],
  waiting: [],
  proposals: [],
  problems: [],
  contradictions: [],
  ahead: 1,
  behind: 0,
  records: [],
  changelogs: [],
  ...more,
});
const m = project([brick("feature/inbox", [], { title: "Inbox" }), brick("feature/bell", [], { title: "Bell" })]);
const spec = (id: string) => ({ path: `specs/bricks/${id}.md`, what: "changed" as const, specs: true });

test("a branch says what it is for only by a word of the list", () => {
  expect([kindOf("specs/inbox"), kindOf("toString/x"), kindOf("specs"), kindOf("sprint/1")]).toEqual([
    "specs",
    undefined,
    undefined,
    undefined,
  ]);
});

test("a branch hangs on the one it grew from, or on the nearest one shown", () => {
  const all = [branch("a"), branch("b", { from: "a" }), branch("c", { from: "b" })];
  expect(treeOf(all, all)[0]?.twigs[0]?.twigs[0]?.b.name).toBe("c");
  const [top] = treeOf(all, [all[0]!, all[2]!]);
  expect([top?.b.name, top?.twigs[0]?.b.name]).toEqual(["a", "c"]);
});

test("a branch with nothing left to bring is put aside, never the one in use", () => {
  expect(isJoined(branch("a", { joined: true }))).toBe(true);
  expect(isJoined(branch("a", { joined: true, current: true }))).toBe(false);
  expect(isJoined(branch("a", { joined: true, folder: "/elsewhere" }))).toBe(false);
});

test("what is recorded is named by its titles, in the language of the project", () => {
  applyPreferences({ language: "fr" });
  const summary = { path: "specs/summaries/fr/feature/inbox.md", what: "added" as const, specs: true };
  expect(messageFor(m, [spec("feature/inbox"), summary])).toBe("Change Inbox");
  expect(messageFor(m, [spec("feature/inbox"), { path: "docs/new.md", what: "added", specs: false }])).toBe("Add new.md; change Inbox");
  expect(
    messageFor(
      m,
      ["a", "b", "c", "d"].map((x) => ({ path: x, what: "changed" as const, specs: false })),
    ),
  ).toBe("Change a, b and 2 others");
});

test("a proposal is filled with what the branch changes and what its changelogs gain", () => {
  expect(titleFor(view({}))).toBe("Clearer inbox");
  expect(titleFor(view({ records: [{ title: "Say why", who: "Ana", when: "" }] }))).toBe("Say why");
  const changed = {
    id: "feature/inbox",
    title: "Inbox",
    what: "changed" as const,
    facts: [],
    uses: { added: [], removed: [] },
    overwrites: { added: [], removed: [] },
  };
  const v = view({
    bricks: [changed],
    changelogs: [{ path: "CHANGELOG.md", added: ["### Added", "", "- It rings", "  at night.", "- And stops."] }],
  });
  expect(bodyFor(m, v)).toBe("## Specs\n\n- Inbox (changed)\n\n## Changelog\n\n- It rings at night.\n- And stops.");
  expect(bodyFor(m, view({ records: [{ title: "Say why", who: "Ana", when: "" }] }))).toBe("## Records\n\n- Say why");
});
