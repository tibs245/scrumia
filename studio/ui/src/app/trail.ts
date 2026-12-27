import { t } from "~/lib/language";
import type { Model } from "~/lib/model";
import type { Brick } from "~/lib/types";
import { PLACES } from "~/places";
import { areaAt, groupAt, type Route } from "~/router";
import { KIND } from "~/ui/Marks";
import { placeOf, screenAt } from "./screens";

/** The features it is a part of, the widest first. */
function wholes(m: Model, b: Brick): Crumb[] {
  const out: Crumb[] = [];
  for (let x = b; x.part_of && out.length < 9; x = m.bricks.get(x.part_of) ?? { ...x, part_of: null })
    out.unshift({ label: m.title(x.part_of), href: `#/brick/${x.part_of}`, written: true });
  return out;
}
export type Crumb = { label: string; href?: string; written?: boolean };
/** From the place in the menu down to what is on screen. The last one is where the person stands. */
export function trail(m: Model, route: Route): Crumb[] {
  const { screen } = route;
  // One line of a brick stands on the page of that brick, read or edited.
  const rest = ["edit", "rule", "group"].includes(screen) ? route.rest.split(".")[0]! : route.rest;
  const [home, on] = [placeOf(route), screenAt(route)];
  const top: Crumb[] = [home ? { label: t(PLACES[home].name), href: PLACES[home].href } : { label: on?.title?.() ?? t("Search") }];
  const brick = m.bricks.get(rest);
  const proves = brick?.facts.some((f) => `${rest}.${f.name}` === route.rest && f.view === "Criteria");
  // A rule is read in its group: the group is on the way to it.
  const last = route.rest.slice(rest.length + 1);
  const group = screen === "group" ? last : screen === "rule" ? brick?.facts.find((f) => f.name === last)?.group : null;
  const gathered: Crumb[] =
    brick && group
      ? [{ label: m.groupWords(brick, group)[0], href: screen === "group" ? undefined : groupAt(brick.id, group), written: true }]
      : [];
  if (brick && (screen === "brick" || on?.tab)) {
    const above = brick.part_of ? wholes(m, brick) : [];
    const area = m.area(brick.area);
    const under: Crumb = area
      ? { label: m.areaWords(area)[0], href: areaAt(area.name), written: true }
      : { label: t(KIND[brick.kind][1]), href: brick.kind === "contract" ? "#/contracts" : "#/map" };
    return [
      ...top,
      under,
      ...above,
      { label: m.title(rest), href: `#/brick/${rest}`, written: true },
      ...gathered,
      ...(on?.tab && screen !== "group" ? [{ label: screen === "rule" && proves ? t("One criterion") : t(on.tab) }] : []),
    ];
  }
  const page = screen === "page" && m.data.pages.find((p) => p.id === rest);
  if (page)
    return [
      ...top,
      { label: page.module ?? t("This project"), href: "#/documentation", written: true },
      { label: page.title, written: true },
    ];
  const name = on?.name?.(m, rest);
  return name ? [...top, { label: name, written: screen !== "map" }] : top;
}
