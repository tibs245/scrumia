import type { Holder, Tool } from "~/lib/types";
import type { Tone } from "~/ui/Tag";

/** What one cannot do without each command. */
export const USED_FOR: Record<string, [title: string, what: string]> = {
  git: ["Git", "Keeps the history. Without it: no branches, nothing recorded, nothing sent."],
  claude: ["Claude Code", "Finds, installs and updates the modules, and translates a decision when you ask."],
  jq: ["Reading the modules", "Reads what the modules of a project bring. Without it, the studio shows the specs alone."],
  yq: ["Reading the settings", "Reads the settings of a project. Without it, its modules do not show."],
};
export const STATES: Record<Tool["state"], [label: string, tone: Tone, icon: string, todo: string]> = {
  ready: ["Ready", "done", "check", ""],
  absent: ["Not found", "waits", "triangle-alert", "Type this in a terminal, then come back here:"],
  old: ["Too old", "waits", "triangle-alert", "Version 2.38 or a later one is needed. Type this in a terminal, then come back here:"],
};
export const MAY: [icon: string, title: string, says: string][] = [
  [
    "folder-open",
    "Read the project you open",
    "Its specs, its settings and its documentation, the modules Claude Code installed, and the folders you name in its settings. Nothing else.",
  ],
  ["pencil", "Write in it when you save", "Its specs and its settings. Your own choices stay in a folder of yours, outside the project."],
  [
    "globe",
    "Reach the network when you ask",
    "To send, receive, propose, read tickets, update a module or translate. Opening the page of your branch also asks GitHub whether it was already proposed. If the project names an outside service to compare texts, that service receives the specs.",
  ],
  ["key-round", "Speak to GitHub with one key", "The one you give it above, or the one this machine already has. It goes to GitHub alone."],
];

export const HELD: Record<Holder, string> = {
  studio: "With the key you gave the studio. Your system keeps it with your passwords.",
  variable: "With the key of the variable GH_TOKEN or GITHUB_TOKEN.",
  gh: "With the account signed in by GitHub's own command, `gh`.",
  git: "With the account git uses on this machine.",
};
/** The two kinds of key, as `github.rs` prefills them, and why each right is asked. */
export const KEYS: { address: string; name: string; when: string; rights: [right: string, why: string][] }[] = [
  {
    address:
      "https://github.com/settings/personal-access-tokens/new?name=ScrumIA+Studio&description=Reads+tickets+and+proposes+branches&contents=read&issues=read&pull_requests=write&organization_projects=read",
    name: "Key for one project",
    when: "The safest. Choose the organization or the person the project belongs to, then this project alone.",
    rights: [
      ["Pull requests: Read and write", "Propose a branch, and know whether it already is."],
      ["Contents: Read-only", "See the branch that is proposed."],
      ["Issues: Read-only", "Read the tickets."],
      ["Projects: Read-only", "Read the board. This right is in the part of the organization."],
    ],
  },
  {
    address: "https://github.com/settings/tokens/new?description=ScrumIA+Studio&scopes=repo,read:project",
    name: "Key for all your projects",
    when: "Needed when the board belongs to a person, not to an organization. It opens much more: give it an end date.",
    rights: [
      ["repo", "Propose a branch and read the tickets. For public projects only, `public_repo` is enough."],
      ["read:project", "Read the board."],
    ],
  },
];
