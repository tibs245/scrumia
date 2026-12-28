import type { Folder, Offer } from "~/lib/types";

export type Command = Offer["commands"][number] & { offer: Offer };
export type Group = Command["group"];

/** Someone starts an idea before they check it: the groups are read in this order. */
export const GROUPS: Record<Group, string> = {
  start: "Start an idea",
  ticket: "Move a ticket",
  review: "Review",
  quality: "Check the quality",
  setup: "Set up",
};
const ORDER = Object.keys(GROUPS) as Group[];

type Step = {
  who: "you" | "agent";
  title: string;
  says: string;
  /** What a person does there, when no command does it for them. */
  todo?: string;
  by?: { module: string; runs: string[] };
};
/** The way the reference composition works, as the site tells it. */
export const STEPS: Step[] = [
  {
    who: "you",
    title: "Request",
    says: "You describe the need.",
    todo: "Use your own words: the problem, and for whom. The next step starts from them.",
  },
  {
    who: "agent",
    title: "Scoping",
    says: "The rules and the tickets are written.",
    by: { module: "scrumia-discovery", runs: ["scrumia-brainstorm", "scrumia-split"] },
  },
  {
    who: "agent",
    title: "Refining",
    says: "Each ticket gets ready.",
    by: { module: "scrumia-github-project", runs: ["refine"] },
  },
  { who: "you", title: "Agreement", says: "You say yes.", todo: "Read the ticket. Say yes, or say what to change." },
  {
    who: "agent",
    title: "Sprint",
    says: "The batch is launched.",
    by: { module: "scrumia-teams", runs: ["sprint", "sprint-fast"] },
  },
  {
    who: "agent",
    title: "Building",
    says: "The code, the tests, the review.",
    by: { module: "scrumia-github-project", runs: ["ticket", "review"] },
  },
  { who: "you", title: "Merge", says: "You merge.", todo: "Read the pull request. If it suits you, merge it." },
];

/** `/ticket` and `/scrumia-github-project:ticket` name the same command. */
const named = (run: string) => run.split(/[/:]/).pop();

/** What this project can run: the core comes with every project, and no folder names it. */
export function commandsOf(offers: Offer[], folders: Folder[]): Command[] {
  const own = new Set(["scrumia-core", ...folders.flatMap((f) => f.modules.map((x) => x.module))]);
  return offers
    .filter((o) => own.has(o.module))
    .flatMap((offer) => offer.commands.map((c) => ({ ...c, offer })))
    .sort((a, b) => ORDER.indexOf(a.group) - ORDER.indexOf(b.group));
}
export const groupsIn = (commands: Command[]) => ORDER.filter((g) => commands.some((c) => c.group === g));
export const pick = (commands: Command[], module: string, runs: string[]) =>
  runs.flatMap((run) => commands.find((c) => c.offer.module === module && named(c.run) === run) ?? []);
/** A command that waits for something is copied with the space that comes before it. */
export const copied = (c: Command) => (c.with ? `${c.run} ` : c.run);
