# scrumia-teams

The team slot: configurable standing roles — manager, business, tech, plus any role
another module contributes — and the sprint that turns a batch of ready tickets into one
isolated worktree each.

## What it answers

Who arbitrates when business and tech disagree, what model a ticket runs on before it
starts, and how many tickets a sprint can run at once without saturating human review.

## What it refuses

- No role with write access. Manager, business and tech read the board and the code; none
  of them holds `Write`/`Edit` — a role judges, it does not implement.
- No automatic "next sprint while this one runs." A sprint is one session, one team;
  running two concurrently is a tooling limit this module states rather than works around.
- No `sprint.parallel` setting. Every sprint runs one isolated worktree per ticket,
  unconditionally — a setting nothing reads is worse than no setting.

## What it ships

| Skill | Role |
|---|---|
| `scrumia-standup` | Brings up the enabled roles to answer a question or give a state read. Launches nothing. |
| `scrumia-sprint` | Assembles a batch of ready, non-conflicting tickets, gets human validation, then launches one isolated worktree per ticket. |
| `scrumia-sprint-fast` | A `sprint-fast` mode for a small batch — each ticket merges on gate 1 alone, one global review at the end, fixups autosquashed under the orchestrator. |
| `scrumia-team-setup` | Configures which roles are active, on which models, and the execution-policy matrix. |
| `scrumia-pick-model` | Published on `PATH`. Given a ticket, asks the project's tracker for its labels, reads its scope and risk there, and returns which model runs it, or that it should split. Runs the `scrumia` command, compiled and installed apart; missing or too old, this says how to get it. |
| `scrumia-manager` (agent) | Owns the board, ticket routing, sprint cadence; arbitrates business vs. tech and escalates what it cannot resolve. |
| `scrumia-business` (agent) | Owns business rules, vocabulary consistency, legal and compliance constraints. |
| `scrumia-tech` (agent) | Owns cross-app architecture, API contracts, technical debt, implementation review. |
| `/sprint`, `/sprint-fast`, `/standup` | Slash commands — each loads the matching skill above and passes its arguments through. |

## Settings it reads

Under this module's own `params:` in `.scrumia/config.yaml`: `execution` (the model-policy
matrix by scope × risk, plus label prefixes and aliases), `escalation.to_human`,
`sprint.max_tickets`, `sprint.design.model` (the exact model that writes a sprint's design,
`opus` standing in when absent). Each is read with
`scrumia-extends --settings <this module's key> --legacy team.<block>=<block>`; `settings.team.<block>`,
where they sat before, is still read. `roles` stays under `settings.team`: several modules
read it.

`scrumia-pick-model` resolves `execution` through the composition's settings cascade rather
than reading the configuration file, so an override typed into `.scrumia/config.local.yaml`
reaches it — in either shape, because the two are reconciled inside each layer, leaving the cascade's order to decide between
layers. It finds the key in this module's own `params:` once a project has migrated there.

**The grid is the one setting it will not stand in for.** When no layer carries a matrix it
answers no model at all and says so — a model name taken from a built-in default is
indistinguishable from one taken from the grid. The same goes for a ticket it cannot read,
which is not a ticket without labels: it then gives the reason in the words of the tracker, or says
that the project has none. `--scope` and `--risk` choose a model without any tracker. The values around it (`unlabeled`,
`unrated_risk`, the label prefixes) do have built-in defaults, and it names each one that
stood in.

## What it expects to find

A tracker module, asked by the sprint through the `scrumia-board` it publishes on `PATH`, and by
`scrumia-pick-model` through `scrumia ticket`, which for now knows `scrumia-github-project` alone —
this module never hardcodes a path into one. `CLAUDE.md`'s specs contract, if a specs module is present, so
the roles read spec files rather than guessing at them. The
[`scrumia` command](https://github.com/tibs245/scrumia/blob/main/docs/studio.md#installing-it),
for `scrumia-pick-model`, which asks the tracker for a ticket and never GitHub itself. What the
tracker needs to answer, such as the GitHub CLI signed in, is that module's.
