import { contractsOf, dataOf } from "~/features/contracts/known";
import type { Model } from "~/lib/model";
import { live } from "~/lib/window";

type Told = { under: string; name: string; href: string; note: string; icon: string; there?: (m: Model) => boolean };

/** The group that stands apart in the menu. */
export const FOR_ALL = "For all my projects";
/** The menu, in its order: the project first, as one works; then what follows the person from one project to the next. */
const ALL = {
  features: { under: "Understand", name: "Features", href: "#/", note: "Everything the product does, by area", icon: "list-tree" },
  journeys: {
    under: "Understand",
    name: "Journeys",
    href: "#/journeys",
    note: "The screens, and the paths people take",
    icon: "route",
    there: (m) => m.journeys.length > 0 || m.screens.size > 0,
  },
  data: {
    under: "Understand",
    name: "Contracts and data",
    href: "#/contracts",
    note: "What applications send each other, and what the product knows",
    icon: "database",
    there: (m) => contractsOf(m).length + dataOf(m).length > 0,
  },
  relations: {
    under: "Understand",
    name: "Relations",
    href: "#/relations",
    note: "One brick, what it is made of and what it reaches",
    icon: "share-2",
  },
  documentation: {
    under: "Understand",
    name: "Documentation",
    href: "#/documentation",
    note: "The guides of the project and its modules",
    icon: "book-open",
    there: (m) => m.data.pages.length > 0,
  },
  links: {
    under: "Understand",
    name: "Links",
    href: "#/links",
    note: "Environments and official documentation",
    icon: "link",
    there: (m) => m.data.links.length > 0,
  },
  todo: { under: "Decide", name: "To do", href: "#/todo", note: "What waits for you", icon: "check" },
  decisions: {
    under: "Decide",
    name: "Decisions",
    href: "#/decisions",
    note: "What was settled, by whom, and what is open",
    icon: "scale",
  },
  roadmap: { under: "Decide", name: "Roadmap", href: "#/proposals", note: "What comes next, later, or not at all", icon: "milestone" },
  tickets: {
    under: "Move forward",
    name: "Tickets",
    href: "#/tickets",
    note: "What is ready, under way and done",
    icon: "ticket",
    there: (m) => live && m.data.tickets != null,
  },
  branches: {
    under: "Move forward",
    name: "Branches",
    href: "#/branches",
    note: "Work under way, and what each branch changes",
    icon: "git-branch",
    there: () => live,
  },
  analysis: { under: "Move forward", name: "Analysis", href: "#/analysis", note: "What each feature weighs", icon: "chart-column" },
  settings: {
    under: "Project",
    name: "This project's settings",
    href: "#/project",
    note: "What the project asks for, shared by its whole team",
    icon: "folder-cog",
  },
  projects: {
    under: FOR_ALL,
    name: "My projects",
    href: "#/projects",
    note: "Open another project",
    icon: "folders",
    there: () => live,
  },
  preferences: {
    under: FOR_ALL,
    name: "My display",
    href: "#/preferences",
    note: "The language, the typeface, the theme and your colours",
    icon: "sliders-horizontal",
  },
  machine: {
    under: FOR_ALL,
    name: "This machine",
    href: "#/machine",
    note: "What the studio may do here, and the commands it uses",
    icon: "laptop",
    there: () => live,
  },
  about: {
    under: FOR_ALL,
    name: "About",
    href: "#/about",
    note: "The version, who makes it, where to find help, and the licence",
    icon: "info",
    there: () => live,
  },
} satisfies Record<string, Told>;
export type PlaceName = keyof typeof ALL;
export const PLACES: Record<PlaceName, Told> = ALL;

export const MENU: [title: string, places: PlaceName[]][] = [...Map.groupBy(Object.keys(PLACES) as PlaceName[], (p) => PLACES[p].under)];

/** A part no module and no project asked for has no place anywhere. */
export const isThere = (name: PlaceName, m: Model) => PLACES[name].there?.(m) ?? true;
