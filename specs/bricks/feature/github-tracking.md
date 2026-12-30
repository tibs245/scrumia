# GitHub tracking

- icon: folder-git-2
- area: How work moves
- uses: constraint/process-or-tracker
- uses: mechanism/github-ticket-lifecycle
- uses: mechanism/read-the-github-board
- uses: data/github-labels
- uses: data/github-deviation-record
- uses: constraint/record-on-the-issue (record = "gate 2's scoping signal")
- uses: mechanism/github-reference-and-close
- uses: mechanism/github-sprint-pull-request
- uses: mechanism/tracker-contract
- implemented: plugins/scrumia-github-project
- impact: 3
- usage: 4

## Why

- `value`: For whoever runs or reviews a ticket, a human or a standing role: one place to see what is ready, what is running and what shipped, beside the diff itself, so a ticket's status and its code do not drift apart in two tools someone keeps in sync by hand.
- `measure`: Every state transition (a card entering a column, an issue closing, a pull request opening) is a timestamped event on the board or the issue, so quality is queried and not estimated: how long a ticket sat in each column, how many closed without a pull request ever opening, how many deviations landed on which cell.

## Scope

- `out-of-scope-setup` (out): Creating the project and the board's columns (`scrumia-project-setup`) is setup, not the reading and moving specified here.
- `out-of-scope-reachability` (out): Authentication and reachability failures (`gh` not logged in, the `project` scope missing, the board unreachable) are not covered here: `scrumia-board doctor` names which one.
- `scoping-signal-not-searchable-yet` (out) [AC-15]: That record has no fielded shape and no token yet, so it is findable on its ticket and not across the project.
- `dev-flow-owns-the-process` (out): The process of the code cycle (isolation per ticket, when work is committed, what a commit must carry, what is reviewed when, what may merge) is `feature/dev-flow`'s.

## Rules

### planning: Sprints and epics

- `milestone-is-a-sprint`: One milestone bounds one sprint. `scrumia-board ready --milestone "<name>"` answers what is ready to start for this sprint; without a milestone it is the whole ready column, not a sprint.
- `epic-has-native-sub-issues`: An epic is a ticket whose children are native GitHub sub-issues, linked with `gh issue edit <parent> --add-sub-issue <child>`, never a checklist typed in the parent's body: a checklist is a second count that stops matching when a child closes and nobody ticks the box. The `epic` label is not what makes an epic.
- `epic-progress-from-github`: GitHub computes an epic's progress from its children's `state`, not from where their cards sit (`subIssuesSummary`: total, completed, percentCompleted); it is read through `scrumia-board epic <n>` and never recounted by hand.

### tracker: What the tracker does

- `the-slot-does-three-things` answers `maintainability`: The module filling the `tracker` slot holds two concerns: the work items (issues, labels, milestones, epics) and the board (columns, Status, transitions). It opens two registers: `refine`, and `write-ticket`, how a ticket is created, commented on, labelled, closed and named in a commit. How the code is written, proposed and reviewed is `feature/github-pull-requests`'s.
- `scoping-signal-posted-when-found` [AC-15] answers `observability`: Gate 2's scoping signal is posted on the issue when the gap is found. `mechanism/role-review` states when it is owed and to whom.

## Technical

- `implemented-by`: `plugins/scrumia-github-project/`, which fills the `tracker` slot. It is the product ScrumIA ships, not one of this project's apps.

## Criteria

- `milestone-scopes-ready` (nominal) [AC-2] proves `milestone-is-a-sprint`: Given a project with tickets ready for dev across several milestones, when the ready tickets are read for one named milestone, then only the tickets carrying that milestone are returned. Test: none automated. Compare the answer with the milestone's tickets.

## Assessment

- `security` (treated): The account is checked, and a project may choose to let the same one do the work and sign. Probability 1.
- `observability` (treated): A known limit: the scoping signal cannot be searched across the project yet. Probability 2.
- `personal-data` (irrelevant): It works on tickets and pull requests already on GitHub and keeps nothing more about a person.
- `accessibility` (irrelevant): It has no screen of its own: the screens are GitHub's.
