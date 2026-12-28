import type { Level } from "~/lib/maturity";
import type { ListName } from "~/lib/model";
import type { Decision, Looked, Marked, ProposalState, Stability, Stage, View } from "~/lib/types";

/** The words, pictures and hues of what the specs may say, in one place: every screen shows them alike. */
export const VIEW_ICON: Record<View, string> = {
  Why: "target",
  Scope: "frame",
  Screen: "monitor",
  Sends: "send",
  Receives: "inbox",
  Refusals: "circle-x",
  Fields: "table",
  Values: "list",
  Rules: "list-checks",
  Contract: "braces",
  Data: "database",
  Technical: "code",
  Criteria: "clipboard-check",
};
export const STATE: Record<ProposalState, string> = { next: "Next version", later: "Later", undecided: "To decide", declined: "Declined" };
export const STATE_ICON: Record<ProposalState, string> = {
  next: "calendar-check",
  later: "hourglass",
  undecided: "circle-question-mark",
  declined: "ban",
};
export const PROPOSAL_STATES = Object.keys(STATE) as ProposalState[];
export const SETTLED: Record<Decision["state"], string> = {
  open: "To decide",
  "settled-by-agent": "Chosen by an agent alone",
  "settled-by-person": "Decided by a person",
};
export const ANSWERED: Record<Decision["state"], string> = {
  open: "Suggested answer",
  "settled-by-agent": "An agent chose, nobody has confirmed",
  "settled-by-person": "Decided",
};
export const SETTLED_ICON: Record<Decision["state"], string> = {
  open: "circle-question-mark",
  "settled-by-agent": "bot",
  "settled-by-person": "circle-check",
};
export const DOMAIN: Record<string, [name: string, icon: string, hue: string]> = {
  product: ["Product", "target", "teal"],
  ux: ["UX", "eye", "pink"],
  security: ["Security", "lock", "red"],
  technical: ["Technical", "code", "violet"],
  data: ["Data", "database", "blue"],
  legal: ["Legal", "landmark", "ink"],
  process: ["Process", "refresh-cw", "green"],
};
/** The impact is a scale: how full the tag and its bars are says how much, the hue only repeats it. */
export const IMPACT: Record<string, [name: string, level: number, hue: string]> = {
  high: ["High impact", 3, "red"],
  medium: ["Medium impact", 2, "gold"],
  low: ["Low impact", 1, "slate"],
};
/** How far a feature is: its name, its picture, and what it means. */
export const STAGES: Record<Stage, [name: string, icon: string, says: string]> = {
  draft: ["Draft", "circle-dashed", "Not complete yet: something is still missing to understand it."],
  complete: [
    "Complete for the product",
    "badge-check",
    "Its rules, its relations and its screens are all said. Nothing technical is promised yet.",
  ],
  ready: ["Ready to build", "hammer", "Its constraints, its contracts and what a developer needs are there too."],
  implemented: ["Implemented", "circle-check", "Complete, and built in at least one app."],
  obsolete: ["Obsolete", "archive", "It is still there, and meant to go."],
};
/** Colours are for a known risk alone, and the figure and the word always say it too. */
export const RISK: Record<Level, [name: string, hue: string, from: number, to: number]> = {
  low: ["Low", "green", 1, 3],
  medium: ["Medium", "gold", 4, 8],
  high: ["High", "red", 9, 16],
};
/** An aspect nobody looked at is no lack: its sign is not the one of what the specs miss. */
export const LOOKED: Record<NonNullable<Looked["status"]> | "nobody", [name: string, icon: string]> = {
  treated: ["Treated", "check"],
  ignored: ["Left out on purpose", "circle-pause"],
  irrelevant: ["Not relevant", "minus"],
  nobody: ["Not looked at yet", ""],
};
export const STABILITY: Record<Stability, string> = {
  unknown: "Unknown",
  stable: "Stable",
  "to watch": "To watch",
  "not stable": "Not stable",
  unstable: "Unstable",
};
export const CASE: Record<string, string> = { limit: "limit case", a11y: "accessibility", in: "Covered", out: "Not here" };

/** The lists of a page about one brick, always in this order: name, picture, what it answers, whose colour. */
export const LISTS: Record<ListName, [name: string, icon: string, says: string, kind: Marked]> = {
  Why: ["Why", "target", "Who it is for", "feature"],
  Screen: ["Screen", "monitor", "What the person sees", "feature"],
  Rules: ["Rules", "list-checks", "What it does", "feature"],
  Constraints: ["Constraints", "octagon-minus", "What must always be respected", "constraint"],
  Contract: ["Contract and data", "database", "What is exchanged and kept", "data"],
  Criteria: ["Acceptance criteria", "clipboard-check", "How it is checked", "criterion"],
  Technical: ["Technical", "code", "How it is built", "mechanism"],
  Scope: ["Scope", "frame", "What is covered here, and what is left to others", "feature"],
};
export const LIST_NAMES = Object.keys(LISTS) as ListName[];
export const CHANGED: Record<"added" | "changed" | "removed", [name: string, icon: string]> = {
  added: ["Added", "plus"],
  changed: ["Changed", "pencil"],
  removed: ["Removed", "minus"],
};
