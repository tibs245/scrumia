import type { ReactNode } from "react";
import { AboutScreen } from "~/features/about/AboutScreen";
import { AnalysisScreen } from "~/features/analysis/AnalysisScreen";
import { BrickAnalysis } from "~/features/analysis/BrickAnalysis";
import { RisksScreen } from "~/features/analysis/RisksScreen";
import { BranchesScreen } from "~/features/branches/BranchesScreen";
import { BranchScreen } from "~/features/branches/BranchScreen";
import { BrickScreen } from "~/features/brick/BrickScreen";
import { GroupScreen } from "~/features/brick/GroupScreen";
import { RuleScreen } from "~/features/brick/RuleScreen";
import { ContractsScreen, DataScreen } from "~/features/contracts/DataScreen";
import { DecisionScreen } from "~/features/decisions/DecisionScreen";
import { DecisionsScreen } from "~/features/decisions/DecisionsScreen";
import { DocumentationScreen } from "~/features/documentation/DocumentationScreen";
import { PageScreen } from "~/features/documentation/PageScreen";
import { EditScreen, NewScreen } from "~/features/edit/EditScreen";
import { FindScreen } from "~/features/find/FindScreen";
import { FormerScreen } from "~/features/find/FormerScreen";
import { JourneyScreen } from "~/features/journeys/JourneyScreen";
import { JourneysScreen } from "~/features/journeys/JourneysScreen";
import { MachineScreen } from "~/features/machine/MachineScreen";
import { placeIn } from "~/features/offers";
import { PreferencesScreen } from "~/features/preferences/PreferencesScreen";
import { LinksScreen } from "~/features/project/LinksScreen";
import { SettingsScreen } from "~/features/project/SettingsScreen";
import { MapScreen } from "~/features/relations/MapScreen";
import { RelationsScreen } from "~/features/relations/RelationsScreen";
import { ProposalScreen } from "~/features/roadmap/ProposalScreen";
import { RoadmapScreen } from "~/features/roadmap/RoadmapScreen";
import { SharedScreen } from "~/features/share/SharedScreen";
import { TicketsScreen } from "~/features/tickets/TicketsScreen";
import { TodoScreen } from "~/features/todo/TodoScreen";
import { TreeScreen } from "~/features/tree/TreeScreen";
import { t } from "~/lib/language";
import { measuredIn } from "~/lib/maturity";
import type { Model } from "~/lib/model";
import type { Subject } from "~/lib/prompt";
import { RECORDS, type RecordKind } from "~/lib/records";
import { live } from "~/lib/window";
import { ProjectsScreen } from "~/ProjectsScreen";
import { isThere, type PlaceName } from "~/places";
import type { Route } from "~/router";

/** One address of the studio, whole: a new screen is a line here, and a line in the places if the menu names it. */
type Screen = {
  draw: (rest: string) => ReactNode;
  /** Where it stands in the menu; a screen of none says what it is. */
  place?: PlaceName;
  title?: () => string;
  /** What the trail calls the thing shown. */
  name?: (m: Model, rest: string) => string | null | undefined;
  /** What it says of one brick, when it is given one: it then stands under that brick. */
  tab?: string;
  about?: (m: Model, rest: string) => Subject | undefined;
  /** The part of the address that makes another page. What the rest opens is beside a list that stays as it was. */
  page?: (rest: string) => string;
  there?: boolean | ((m: Model) => boolean);
};

const ofBrick = (m: Model, id: string): Subject | undefined => {
  const b = m.bricks.get(id);
  return b && { of: "brick", b };
};
const ofRule = (m: Model, at: string): Subject | undefined => {
  const r = m.rule(at);
  return r && { of: "rule", ...r, here: r.b };
};
const ofRecord = (kind: RecordKind) => ({ name: RECORDS[kind].name, about: RECORDS[kind].about });

export const SCREENS: Record<string, Screen> = {
  "": { place: "features", draw: () => <TreeScreen /> },
  area: {
    place: "features",
    draw: (rest) => <TreeScreen only={rest} />,
    name: (m, rest) => {
      const a = m.area(rest);
      return a && m.areaWords(a)[0];
    },
  },
  brick: { place: "features", draw: (rest) => <BrickScreen id={rest} />, about: ofBrick },
  rule: { place: "features", draw: (rest) => <RuleScreen at={rest} />, tab: "One rule", about: ofRule },
  group: { place: "features", draw: (rest) => <GroupScreen at={rest} />, tab: "A group of rules" },
  edit: {
    place: "features",
    draw: (rest) => <EditScreen at={rest} />,
    tab: "Edit",
    page: (rest) => rest.split(".")[0]!,
    there: live,
  },
  new: {
    place: "features",
    draw: (rest) => <NewScreen asked={rest} />,
    name: () => t("New"),
    page: (rest) => rest.split("/")[0]!,
    there: live,
  },
  old: { place: "features", draw: (rest) => <FormerScreen id={rest} />, name: (m, rest) => m.title(rest) },
  journeys: { place: "journeys", draw: () => <JourneysScreen /> },
  journey: { place: "journeys", draw: (rest) => <JourneyScreen id={rest} />, ...ofRecord("journey") },
  contracts: { place: "data", draw: () => <ContractsScreen /> },
  data: { place: "data", draw: () => <DataScreen />, name: () => t("Data") },
  relations: { place: "relations", draw: (rest) => <RelationsScreen id={rest} />, tab: "Relations", about: ofBrick },
  map: { place: "relations", draw: () => <MapScreen />, name: () => t("Everything at once") },
  documentation: { place: "documentation", draw: () => <DocumentationScreen /> },
  page: { place: "documentation", draw: (rest) => <PageScreen id={rest} /> },
  links: { place: "links", draw: () => <LinksScreen /> },
  todo: { place: "todo", draw: () => <TodoScreen /> },
  decisions: { place: "decisions", draw: () => <DecisionsScreen /> },
  decision: { place: "decisions", draw: (rest) => <DecisionScreen id={rest} />, ...ofRecord("decision") },
  proposals: { place: "roadmap", draw: () => <RoadmapScreen /> },
  proposal: { place: "roadmap", draw: (rest) => <ProposalScreen id={rest} />, ...ofRecord("proposal") },
  tickets: { place: "tickets", draw: (rest) => <TicketsScreen id={rest} />, tab: "Tickets", about: ofBrick },
  branches: { place: "branches", draw: () => <BranchesScreen /> },
  branch: { place: "branches", draw: (rest) => <BranchScreen name={rest} />, name: (_, rest) => rest },
  analysis: {
    place: "analysis",
    draw: (rest) => (rest ? <BrickAnalysis id={rest} /> : <AnalysisScreen />),
    tab: "Analysis",
    about: ofBrick,
  },
  risks: {
    place: "analysis",
    draw: () => <RisksScreen />,
    name: () => t("Risk analysis"),
    there: (m) => measuredIn(m.data) != null,
  },
  project: { place: "settings", draw: (rest) => <SettingsScreen rest={rest} />, page: (rest) => placeIn(rest).tab },
  projects: { place: "projects", draw: () => <ProjectsScreen /> },
  preferences: { place: "preferences", draw: () => <PreferencesScreen /> },
  machine: { place: "machine", draw: () => <MachineScreen /> },
  about: { place: "about", draw: () => <AboutScreen /> },
  find: { title: () => t("Search"), draw: (rest) => <FindScreen words={rest} />, name: (_, rest) => rest },
  shared: { title: () => t("Shared with you"), draw: (rest) => <SharedScreen link={rest} />, there: live },
};

/** Asked by an address anyone can type: only what is written above answers. */
export const screenAt = ({ screen }: Route): Screen | undefined => (Object.hasOwn(SCREENS, screen) ? SCREENS[screen] : undefined);
export const screenOf = (route: Route) => screenAt(route)?.draw(route.rest);
export const pageOf = (route: Route) => `${route.screen}/${screenAt(route)?.page?.(route.rest) ?? route.rest}`;
export function placeOf(route: Route): PlaceName | null {
  const s = screenAt(route);
  const ofBrick = route.screen === "brick" || (s?.tab && route.rest);
  if (ofBrick) return route.rest.startsWith("contract/") ? "data" : "features";
  return s?.place ?? null;
}

/** An address nothing answers to, or a part this project does not have, leads home. */
export function reachable(m: Model, route: Route): Route {
  const s = screenAt(route);
  const there = typeof s?.there === "function" ? s.there(m) : s?.there !== false;
  return s && there && (!s.place || isThere(s.place, m)) ? route : { screen: "", rest: "" };
}
