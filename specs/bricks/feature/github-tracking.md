# GitHub tracking

- icon: folder-git-2
- area: How work moves
- uses: constraint/process-or-tracker
- uses: mechanism/github-ticket-lifecycle
- uses: mechanism/read-the-github-board
- uses: data/github-labels
- uses: data/github-deviation-record
- uses: data/github-role-verdict
- uses: constraint/record-on-the-issue (record = "gate 2's scoping signal")
- uses: mechanism/github-reference-and-close
- uses: mechanism/github-sprint-pull-request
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
- `no-other-tracker-with-github-pull-requests` (out): Issues in one tracker with pull requests on GitHub cannot be composed today: a module filling the slot with Jira, Linear or a local store would have to reimplement branches, worktrees and pull requests, or leave a ticket with no way to open one. `docs/adr/0013` defers the split and names what reopens it: a real project blocked by this, a file-based tracker module being written, or `scrumia-review` and `scrumia-status` observed to need different things from the slot.

## Rules

### planning: Sprints and epics

- `milestone-is-a-sprint`: One milestone bounds one sprint. `scrumia-board ready --milestone "<name>"` answers what is ready to start for this sprint; without a milestone it is the whole ready column, not a sprint.
- `epic-has-native-sub-issues`: An epic is a ticket whose children are native GitHub sub-issues, linked with `gh issue edit <parent> --add-sub-issue <child>`, never a checklist typed in the parent's body: a checklist is a second count that stops matching when a child closes and nobody ticks the box. The `epic` label is not what makes an epic.
- `epic-progress-from-github`: GitHub computes an epic's progress from its children's `state`, not from where their cards sit (`subIssuesSummary`: total, completed, percentCompleted); it is read through `scrumia-board epic <n>` and never recounted by hand.

### merge-reading: What the merge check reads

- `gate-3-reads-the-full-file-set` answers `security`: The file set gate 3 needs is every path the branch's commits introduce, modify, delete or rename, evaluated at the head that actually merges. A file touched then reverted still counts, a partial-credit reading being what the condition refuses; a label carried then dropped does not, nor does a commit message.
- `gate-3-reads-the-branch`: The file set is read with `gh pr diff <n>` (plain listing) or `gh pr view <n> --json files` (structured), whichever the caller chooses, the same artefact gate 2 is given, and never off the working tree, which the branch may already have moved past.
- `gate-3-reads-the-signed-verdict` answers `security`: Gate 3 reads the verdict on the ticket's own issue (`gh issue view <n> --json comments`), except in a `sprint-fast` sprint, whose one verdict is on the sprint's pull request, and finds it by the reviewer's signature, not by counting comments or trusting a prefix, which prose matches as readily. It says Approved, Reservations or Blocked, and who said so.
- `gate-3-reads-who-posted` answers `security`: It then reads the account that posted that comment, the one that opened the pull request, and what the first may do on the repository, `write` or more. The name written in the comment proves no account. Which accounts may sign is `constraint/unattended-merge.who-may-sign`'s.
- `gate-3-ignores-the-labels`: Gate 3 reads neither `scope/*` nor `risk/*`: eligibility depends on what the change touched, not on what refinement assumed.

### tracker: What the tracker does

- `the-slot-does-three-things` answers `maintainability`: The module filling the `tracker` slot implements three concerns, by decision and not by necessity (`docs/adr/0013`): the work items (issues, labels, milestones, epics), the board (columns, Status, transitions) and the code cycle (branches, worktrees, pull request creation, review routing, merge).
- `each-step-has-its-github-artefact`: Each step of the code cycle becomes a GitHub artefact: the reviewable proposal is a pull request, opened and linked to its issue this way, and its progress shows as a column move.
- `scoping-signal-posted-when-found` [AC-15] answers `observability`: Gate 2's scoping signal is posted on the issue when the gap is found. `mechanism/role-review` states when it is owed and to whom.

## Technical

- `implemented-by`: `plugins/scrumia-github-project/`, which fills the `tracker` slot. It is the product ScrumIA ships, not one of this project's apps.

## Criteria

- `milestone-scopes-ready` (nominal) [AC-2] proves `milestone-is-a-sprint`: Given a project with tickets ready for dev across several milestones, when the ready tickets are read for one named milestone, then only the tickets carrying that milestone are returned. Test: none automated. Compare the answer with the milestone's tickets.
- `signature-is-not-the-account` (limit) proves `gate-3-reads-who-posted`: Given a comment signed `by scrumia-tech`, when gate 3 reads it, then the account it compares is the comment's author on GitHub, whatever the signature says. Test: none automated. Read the comment and its author.

## Assessment

- `security` (treated): The account is checked, and a project may choose to let the same one do the work and sign. Probability 1.
- `observability` (treated): A known limit: the scoping signal cannot be searched across the project yet. Probability 2.
- `personal-data` (irrelevant): It works on tickets and pull requests already on GitHub and keeps nothing more about a person.
- `accessibility` (irrelevant): It has no screen of its own: the screens are GitHub's.
