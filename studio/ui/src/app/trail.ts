import { t } from "~/lib/language";
import type { Model } from "~/lib/model";
import { KIND } from "~/ui/Marks";
import { PLACES } from "./places";
import { areaAt, type Route } from "./router";
import { placeOf, screenAt } from "./screens";

export type Crumb = { label: string; href?: string; written?: boolean };
/** From the place in the menu down to what is on screen. The last one is where the person stands. */
export function trail(m: Model, route: Route): Crumb[] {
  const { screen } = route;
  // One line of a brick is edited on the page of that brick.
  const rest = screen === "edit" ? route.rest.split(".")[0]! : route.rest;
  const [home, on] = [placeOf(route), screenAt(route)];
  const top: Crumb[] = [home ? { label: t(PLACES[home].name), href: PLACES[home].href } : { label: on?.title?.() ?? t("Search") }];
  const brick = m.bricks.get(rest);
  if (brick && (screen === "brick" || on?.tab)) {
    const area = m.area(brick.area);
    const under: Crumb = area
      ? { label: m.areaWords(area)[0], href: areaAt(area.name), written: true }
      : { label: t(KIND[brick.kind][1]), href: brick.kind === "contract" ? "#/contracts" : "#/map" };
    return [...top, under, { label: m.title(rest), href: `#/brick/${rest}`, written: true }, ...(on?.tab ? [{ label: t(on.tab) }] : [])];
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
