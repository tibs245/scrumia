import { expect, test } from "vitest";
import { laid, missingMoves } from "~/features/journeys/ways";
import type { Detour, Journey, Step } from "~/lib/types";

const step = (at: string, offered = true): Step => ({ at, rule: null, text: at, offered, by: null });
const detour = (name: string, after: number, at: string[], to: number | null, way: Detour["way"] = "Alternative"): Detour => ({
  name,
  way,
  when: name,
  after,
  steps: at.map((x) => step(x)),
  back: to == null ? null : { to, offered: true, by: null },
});
const journey = (at: string[], detours: Detour[]): Journey => ({
  id: "j",
  title: "J",
  who: "",
  goal: "",
  steps: at.map((x) => step(x)),
  detours,
});
const places = (j: Journey) => laid(j).stops.map((s) => `${s.at}@${s.row},${s.col}`);

test("steps that follow one another on the same screen are one box", () => {
  const plan = laid(journey(["a", "b", "b", "c"], [detour("later", 2, ["x"], 3)]));
  expect(plan.stops.map((s) => s.key)).toEqual(["m0", "m1", "m2", "later0"]);
  // It leaves the second step on `b`: the same box as the first.
  expect(plan.lines.filter((l) => l.turn).map((l) => [l.from, l.to])).toEqual([
    ["m1", "later0"],
    ["later0", "m2"],
  ]);
});

test("a detour starts after the screen it leaves, and never stands over another", () => {
  expect(places(journey(["a", "b", "c", "d"], [detour("one", 0, ["x"], 1), detour("two", 2, ["y"], null, "Failure")]))).toEqual([
    "a@0,0",
    "b@0,1",
    "c@0,2",
    "d@0,3",
    "y@1,3",
    "x@1,1",
  ]);
  const crowded = laid(
    journey(["a", "b", "c"], [detour("one", 0, ["x", "y"], 1), detour("two", 1, ["z"], null), detour("three", 1, ["w"], null)]),
  );
  const taken = crowded.stops.map((s) => `${s.row},${s.col}`);
  expect(new Set(taken).size).toBe(taken.length);
});

test("one that goes further than the main way makes the drawing wider, and one without a way back ends there", () => {
  const plan = laid(journey(["a", "b"], [detour("on", 1, ["x", "y"], null)]));
  expect(plan.cols).toBe(4);
  expect(plan.lines.some((l) => l.turn === "rejoins")).toBe(false);
});

test("a passage nobody offers counts wherever it is", () => {
  const j = journey(["a", "b"], [{ ...detour("on", 0, ["x"], 1), back: { to: 1, offered: false, by: null } }]);
  j.steps[1] = step("b", false);
  expect(missingMoves(j)).toBe(2);
});
