# Convening the roles

- icon: bell-ring
- impact: 2
- usage: 3

## Why

- `serves`: A person bringing up the team learns which reviewers the project really has, so none is counted on while nothing can reach it.
- `origin`: The design module brought its own role, which the manager, reading a single list in the project settings, would not have seen. `docs/adr/0014`

## Rules

### roster: Who can be called

- `both-lists-must-agree`: A role is convened if and only if it is in the contribution with a non-empty `extends:` list, it is in `settings.team.roles` with `enabled: true`, and its `from:` there is one of the keys of its `extends:`. This check is the contract, not a courtesy of the convening skill: neither list alone is the truth.
- `offered-not-enabled-stays-down`: A role contributed but not enabled stays down, the project having chosen so. It is mentioned only when a question reaches its domain and the convening skill has to say who is off.

### findings answers `observability`: When the lists disagree

- `empty-extends-is-a-finding`: A `convene` row with no contributing source is a finding, never a role included in silence.
- `enabled-not-offered-is-a-finding` answers `errors`: A role enabled that no module contributes is a reviewer with no agent file to read: reported as a finding, not omitted. The install command for the named source is the next step.
- `wrong-source-is-a-finding`: A role enabled with a `from:` its `extends:` does not list is reported as a finding, not reconciled in silence.
- `installed-not-just-declared` answers `observability`: Convening checks that each enabled role's module is installed, and reports one that is not with its install command. A smaller team brought up in silence would let a project believe it has a reviewer it does not.

### bringing-up: Bringing the team up

- `convening-is-not-a-sprint`: A role can be brought up before any ticket gives it a trigger. A request to start the team brings the enabled roles up; each reports what it owns, how it reads the current state, what it refuses to rule on and where that goes instead; then the floor returns to the human. It never starts a sprint, moves a card or refines a ticket: launching a sprint is a separate, later human decision, taken with a batch of tickets in front of them.
- `restart-after-install`: A module that ships agents is not usable until Claude Code restarts: a hot reload refreshes the skills and leaves the registry of agent types stale, so its roles cannot be addressed at all.
- `reconfiguration-keeps-foreign-roles`: Running the team setup again leaves a role that another module provides (an entry whose `from:` names another module) as it is, and reports it active. A change to it belongs to that module's own setup.

## Data

### roster

- `contribution`: The roles a composition offers. Each module that ships a role declares it in its own `extends.json`, under the `convene` register, with a name, a type, when it applies, a summary, the file to read and an `extends:` list, the `<source>:<module>` keys that contribute the role. `scrumia-extends convene` gives the union.
- `enablement`: The roles this project wants, a fact of its configuration and of no module: `settings.team.roles`, each entry with `name`, `enabled` and `from:`, the full `<source>:<module>` key of one contributing module.
- `three-states`: Seen from the project, a role is disabled, enabled with its module installed, or enabled with its module absent. The last is the worst: the composition claims a reviewer nothing reaches.

## Criteria

- `convened-without-a-sprint` (nominal) [AC-12] proves `convening-is-not-a-sprint`: Given a project whose team slot is filled and whose roles are enabled, when a human asks to start the team, then the enabled roles are convened, each states what it owns and what it refuses to rule on, no sprint starts and no card moves. Test: none automated. Checked by reading the transcript and the board.
- `contribution-is-listed` (limit) [AC-8a] proves `contribution`: Given a module that declares a role in its `extends.json` under `convene`, when `scrumia-extends convene` is run, then the row shows with its name, type, summary, read, and its `extends:` list of `<source>:<module>` keys. Test: none automated. Checked by running the command.
- `row-without-source-reported` (limit) [AC-8b] proves `empty-extends-is-a-finding`: Given a `convene` row without an `extends:` list, when `scrumia-extends convene` is run, then the row is reported as a finding and not included in silence. Test: none automated. Checked by running the command.
- `enabled-without-contribution` (limit) [AC-8c] proves `enabled-not-offered-is-a-finding`: Given a name in `settings.team.roles` with `enabled: true` whose module ships no `convene` contribution and no `agents/` file, when the team is convened, then that role is reported as a finding, not omitted from the roster in silence. Test: none automated. Checked by reading the convening report.
- `source-mismatch-not-convened` (limit) [AC-8d] proves `wrong-source-is-a-finding`, `both-lists-must-agree`: Given a role contributed with `extends: ["tibs245/scrumia:scrumia-design"]` and enabled with `from: "shared:acme-design"`, when the team is convened, then the mismatch is reported as a finding and the role is not convened as if the check had passed. Test: none automated. Checked by reading the convening report.
- `convened-when-all-three-agree` (limit) [AC-13a] proves `both-lists-must-agree`, `offered-not-enabled-stays-down`: Given a role contributed with `extends: ["tibs245/scrumia:scrumia-design"]` and enabled with that same key in `from:` and `enabled: true`, when the team is convened, then the role is convened; with `enabled: false` it stays down; with no `from:` while another module contributes it, it is reported as a finding, since `from:` is required. Test: none automated. Checked by reading the convening report.
- `module-absent-is-a-gap` (limit) [AC-13] proves `installed-not-just-declared`, `three-states`: Given a role declared `enabled: true` whose module is not installed, when the team is convened, then the role is reported as a gap, not left out of a smaller roster in silence, and the install command is named, not a restart. Test: none automated. Checked by reading the convening report.
- `restart-is-named` (limit) [AC-11] proves `restart-after-install`: Given a module providing standing roles just installed or updated, when the roles are addressed without restarting Claude Code, then they do not resolve, and the answer names the restart and does not fall back in silence. Test: none automated. Checked by reading the transcript.
