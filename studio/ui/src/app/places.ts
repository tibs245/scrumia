import type { Model } from "~/lib/model";
import { live } from "~/lib/window";

export type Place = { name: string; href: string; note: string; icon: string };
const place = (name: string, href: string, note: string, icon: string): Place => ({ name, href, note, icon });
export const PLACES = {
  features: place("Features", "#/", "Everything the product does, by area", "list-tree"),
  journeys: place("Journeys", "#/journeys", "The screens, and the paths people take", "route"),
  relations: place("Relations", "#/relations", "One brick, what it is made of and what it reaches", "share-2"),
  documentation: place("Documentation", "#/documentation", "The guides of the project and its modules", "book-open"),
  todo: place("To do", "#/todo", "What waits for you", "check"),
  decisions: place("Decisions", "#/decisions", "What was settled, by whom, and what is open", "scale"),
  roadmap: place("Roadmap", "#/proposals", "What comes next, later, or not at all", "milestone"),
  tickets: place("Tickets", "#/tickets", "What is ready, under way and done", "ticket"),
  analysis: place("Analysis", "#/analysis", "What each feature weighs", "chart-column"),
  branches: place("Branches", "#/branches", "Work under way, and what each branch changes", "git-branch"),
  links: place("Links", "#/links", "Environments and official documentation", "link"),
  settings: place("This project's settings", "#/project", "What the project asks for, shared by its whole team", "folder-cog"),
  projects: place("My projects", "#/projects", "Open another project", "folders"),
  preferences: place("My display", "#/preferences", "The language, the typeface, the theme and your colours", "sliders-horizontal"),
} as const;
export type PlaceName = keyof typeof PLACES;

/** The project first, in the order one works; what follows the person from one project to the next is apart. */
export const MENU: [title: string, places: PlaceName[]][] = [
  ["Understand", ["features", "journeys", "relations", "documentation", "links"]],
  ["Decide", ["todo", "decisions", "roadmap"]],
  ["Move forward", ["tickets", "branches", "analysis"]],
  ["Project", ["settings"]],
];
export const GENERAL: PlaceName[] = ["projects", "preferences"];

/** A part no module and no project asked for has no place anywhere. */
export function isThere(name: PlaceName, { data, journeys, screens }: Model) {
  switch (name) {
    case "links":
      return data.links.length > 0;
    case "documentation":
      return data.pages.length > 0;
    case "tickets":
      return live && data.tickets != null;
    case "journeys":
      return journeys.length > 0 || screens.size > 0;
    case "branches":
    case "projects":
      return live;
    default:
      return true;
  }
}
