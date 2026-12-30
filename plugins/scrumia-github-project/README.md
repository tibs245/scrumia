# scrumia-github-project

The tracker slot: issues, sub-issues, GitHub Projects columns, branches and PRs — the
whole path from a backlog ticket to a merged change, with state living on the board and
nowhere in the repository.

## What it answers

Where a project's state actually lives, and how a ticket moves through it: refine a
backlog item into something executable, run it in an isolated worktree to an open PR,
review that PR by what its diff actually touches, and take stock of the board without
truncating it at 30 items.

## What it refuses

- No state file in the repository. A `PreToolUse` hook blocks writing `sprint-status.md`,
  `backlog.md`, `todo.md` and their like — the board is the only source of truth.
- No merge. `scrumia-ticket` and `scrumia-review` stop at an open PR, except on
  the paths `autonomy.merge_without_person` allows, none by default
  ([what to write there](guides/what-may-merge-without-a-person.md)).
- No composed `gh project` call from outside `scrumia-board`. A board read without its
  filters silently truncates; every consumer, inside this module or out, goes through the
  one script that applies them.

## What it ships

| Skill | Role |
|---|---|
| `scrumia-project-setup` | Provisions the board's columns, labels and issue templates. |
| `scrumia-refine` | Brings a backlog ticket to "ready for dev": acceptance criteria, scope and risk labels, a split if it is oversized. |
| `scrumia-ticket` | Executes one ticket end to end — isolated worktree, spec first, implementation, tests, review, PR. Never merges. |
| `scrumia-review` | Reviews an open PR by routing to the reviewers its diff actually calls for. |
| `scrumia-status` | A snapshot of the board, the features and the gaps between them — computed live, nothing stored. Once a sprint has merged, it also corrects the tickets GitHub left behind. |
| `scrumia-board` | Published on `PATH`. Runs `scrumia ticket`, of the `scrumia` command, compiled and installed apart; when that one is missing or too old, it says how to get it and downloads nothing. The only way any skill or human talks to the tracker: `move`, `find`, `read`, `ready`, `epic`, `doctor` — and `issues`, which searches issues in every state and deliberately never touches the board, because something already settled has left it. |
| `/refine`, `/ticket`, `/review`, `/status` | Slash commands — each loads the matching skill above and passes its arguments through. |

## Settings it reads

The project's owner and number, the board's field and column ids, and the flow-step →
column mapping `scrumia-board move` resolves through — under this module's own `params:`;
`settings.tracker`, where they sat before, is still read.
`scrumia-board` resolves them through the composition's settings cascade rather than
reading the configuration file, so an override typed into `.scrumia/config.local.yaml`
reaches it — in either shape, because the module names its retired nest when it asks and
the resolver reconciles the two inside each layer, leaving the cascade's order to decide
between layers. When no layer carries the board's ids it says so and stops instead of
guessing.
The one value it does stand in for is `owner`, which falls back to the repository's owner —
a board owned by someone other than the repository needs it named. `scrumia-refine`,
`scrumia-review` and `scrumia-ticket` also read `autonomy.level`, `autonomy.merge_without_person` and `autonomy.verdict_from`,
under the same `params:`, with `scrumia-extends --settings <this module's key>`;
`settings.autonomy`, where they sat before, has the same keys and is still read, with no
`--legacy`: naming that nest would drop the key from `params:` too.

`scrumia-board doctor` is the exception, deliberately: it reports an unresolved composition
as a failed check instead of stopping, because it is the command you run to find out what
is broken. It also says whether GitHub moves the card of a merged ticket on its own, and
where to turn that on.

## What it expects to find

The `scrumia` command, [installed](https://github.com/tibs245/scrumia/blob/main/docs/studio.md#installing-it) apart. Without it the hook against state files lets every write through and says why. An authenticated `gh` with the `project` scope, a git repository with a GitHub remote, and
a GitHub Project (v2) board — `scrumia-board doctor` checks reachability. A specs module
and a team module are each optional: every skill here degrades gracefully — spec updates
skipped, review done solo — when one is absent.
