import { expect, test } from "vitest";
import { placeOf, reachable, SCREENS } from "~/app/screens";
import { trail } from "~/app/trail";
import { isThere, MENU, PLACES, type PlaceName } from "~/places";
import { routeOf } from "~/router";
import { brick, project } from "./project";

const map = brick("feature/map", [], { title: "The map", area: "studio" });
const journey = { id: "answer", title: "Answer", who: "Anyone", goal: "Settle it", steps: [], detours: [] };
const m = project([map], { areas: [{ name: "studio", icon: "flag", colour: "teal", text: "" }], journeys: [journey] });

test("every place of the menu opens a screen that belongs to it", () => {
  for (const [name, { href }] of Object.entries(PLACES)) expect(placeOf(routeOf(href))).toBe(name);
});

test("the menu holds every place once", () => {
  expect(MENU.flatMap(([, all]) => all).sort()).toEqual((Object.keys(PLACES) as PlaceName[]).sort());
});

test("every screen belongs to a place, or says what it is", () => {
  for (const s of Object.values(SCREENS)) expect(Boolean(s.place) || Boolean(s.title)).toBe(true);
});

test("an address nothing answers to leads home, and so does a part the project lacks", () => {
  expect(reachable(m, routeOf("#/nowhere/at-all"))).toEqual({ screen: "", rest: "" });
  // Object.prototype has these names: they are no screen.
  expect(reachable(m, routeOf("#/constructor")).screen).toBe("");
  expect(isThere("tickets", m)).toBe(false);
  expect(reachable(m, routeOf("#/tickets/feature/map")).screen).toBe("");
  expect(reachable(m, routeOf("#/risks")).screen).toBe("");
  expect(reachable(m, routeOf("#/journey/answer"))).toEqual({ screen: "journey", rest: "answer" });
});

test("the trail goes from the menu down to what is on screen", () => {
  const says = (address: string) => trail(m, routeOf(address)).map((c) => c.label);
  expect(says("#/journey/answer")).toEqual(["Journeys", "Answer"]);
  expect(says("#/analysis/feature/map")).toEqual(["Features", "studio", "The map", "Analysis"]);
  expect(says("#/analysis")).toEqual(["Analysis"]);
  expect(says("#/map")).toEqual(["Relations", "Everything at once"]);
  expect(says("#/find/queue")).toEqual(["Search", "queue"]);
  expect(says("#/journey/gone")).toEqual(["Journeys"]);
});

test("a screen says what a prompt can be about, and nothing when it is not there", () => {
  expect(SCREENS.journey!.about?.(m, "answer")).toMatchObject({ of: "journey", j: { id: "answer" } });
  expect(SCREENS.journey!.about?.(m, "gone")).toBeUndefined();
  expect(SCREENS.analysis!.about?.(m, "feature/map")).toMatchObject({ of: "brick", b: { id: "feature/map" } });
});
