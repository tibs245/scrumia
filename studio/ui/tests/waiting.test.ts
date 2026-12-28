import { expect, test } from "vitest";
import { type Model, waiting } from "~/lib/model";
import type { Proposal } from "~/lib/types";
import { project } from "./project";

const idea = (id: string, state: Proposal["state"], more: Partial<Proposal> = {}): Proposal => ({
  id,
  mark: "",
  title: id,
  state,
  reason: "",
  questions: [],
  touches: [],
  bricks: [],
  changes: [],
  blockers: [],
  recheck: [],
  tickets: [],
  ...more,
});

test("an idea meant for the next version still waits for an answer to what it asks", () => {
  const m: Model = project([], {
    proposals: [
      idea("asks", "next", { questions: ["Which one?"] }),
      idea("asks-too", "undecided", { questions: ["When?"] }),
      idea("sort", "undecided"),
    ],
  });
  expect(waiting(m).questions.map((p) => p.id)).toEqual(["asks-too", "asks"]);
  expect(waiting(m).unsorted.map((p) => p.id)).toEqual(["sort"]);
});
