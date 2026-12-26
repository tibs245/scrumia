import { t } from "~/lib/language";
import type { Model } from "~/lib/model";
import { KIND } from "~/ui/Marks";
import { PLACES, type PlaceName } from "./places";
import { areaAt, type Route } from "./router";

export type Crumb = { label: string; href?: string; written?: boolean };
/** Which place of the menu a screen belongs to. */
const HOME: Record<string, PlaceName> = {
  "": "features",
  area: "features",
  brick: "features",
  old: "features",
  journeys: "journeys",
  journey: "journeys",
  relations: "relations",
  map: "relations",
  todo: "todo",
  decisions: "decisions",
  decision: "decisions",
  proposals: "roadmap",
  proposal: "roadmap",
  tickets: "tickets",
  branches: "branches",
  branch: "branches",
  analysis: "analysis",
  documentation: "documentation",
  page: "documentation",
  links: "links",
  project: "settings",
  projects: "projects",
  preferences: "preferences",
};
const OF_A_BRICK: Record<string, string> = { relations: "Relations", analysis: "Analysis", tickets: "Tickets" };
export const isScreen = (screen: string) => screen in HOME || screen === "find";
export const placeOf = ({ screen, rest }: Route): PlaceName | null => (screen in OF_A_BRICK && rest ? "features" : (HOME[screen] ?? null));

/** From the place in the menu down to what is on screen. The last one is where the person stands. */
export function trail(m: Model, { screen, rest }: Route): Crumb[] {
  const home = placeOf({ screen, rest });
  const top: Crumb[] =
    screen === "shared"
      ? [{ label: t("Shared with you") }]
      : home
        ? [{ label: t(PLACES[home].name), href: PLACES[home].href }]
        : [{ label: t("Search") }];
  const brick = m.bricks.get(rest);
  if (brick && (screen === "brick" || screen in OF_A_BRICK)) {
    const area = m.area(brick.area);
    const under: Crumb = area
      ? { label: m.areaWords(area)[0], href: areaAt(area.name), written: true }
      : { label: t(KIND[brick.kind][1]), href: "#/map" };
    const tab = OF_A_BRICK[screen];
    return [...top, under, { label: m.title(rest), href: `#/brick/${rest}`, written: true }, ...(tab ? [{ label: t(tab) }] : [])];
  }
  const page = screen === "page" && m.data.pages.find((p) => p.id === rest);
  if (page)
    return [
      ...top,
      { label: page.module ?? t("This project"), href: "#/documentation", written: true },
      { label: page.title, written: true },
    ];
  if (screen === "map") return [...top, { label: t("Everything at once") }];
  const names: Record<string, () => string | null | undefined> = {
    area: () => {
      const a = m.area(rest);
      return a && m.areaWords(a)[0];
    },
    old: () => m.title(rest),
    decision: () => m.data.decisions.find((d) => d.id === rest)?.title.replaceAll("`", ""),
    proposal: () => m.data.proposals.find((p) => p.id === rest)?.title,
    journey: () => m.journeys.find((j) => j.id === rest)?.title,
    branch: () => rest,
    find: () => rest,
  };
  const name = names[screen]?.();
  return name ? [...top, { label: name, written: true }] : top;
}
