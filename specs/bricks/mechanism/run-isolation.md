# Where a run executes

- icon: container
- uses: constraint/committed-before-a-yield
- impact: 4
- usage: 3

## Why

- `serves`: Whoever launches tickets, a person or the sprint, knows it is their job to choose where each one runs, so an agent never sets up a second working copy on its own.

## Rules

- `orchestrator-decides` [AC-19]: The orchestrator decides the execution mode of a batch: one worktree per ticket in parallel, sequentially after the previous one, in the main tree without isolation, or another shape. The choice depends on how many tickets there are, whether they conflict and whether they can run at once, which only the layer that assembled the batch knows; a ticket executing alone must not decide for itself.
- `sprint-orchestrator` [AC-19]: Where the batch is a sprint assembled by `scrumia-teams`, that module sets the mode and creates the worktree, citing this rule.
- `human-orchestrator` [AC-19]: Where the batch is a single ticket invoked directly by a human, outside any sprint, the human is the orchestrator and decides whether to isolate and how: the call to `scrumia-ticket` arrives with a working tree already on the ticket's branch, and the executor reads that precondition.
- `one-layer-creates-the-worktree` [AC-19] answers `errors`: One layer creates the worktree, never two. The executor never calls `git worktree add`: a ticket that finds no branch on its cwd has been handed an inconsistent invocation, and stops with a comment on the issue rather than silently isolating. Both `scrumia-teams:scrumia-sprint` and `scrumia-github-pull-requests:scrumia-ticket` cite this rule and never restate it.
- `relative-path-from-the-cwd` [AC-19]: The path `.worktrees/<type>/<ticket>-<slug>` names no absolute location: it resolves against the cwd of whoever runs `git worktree add`. That cwd may be a directory the harness later tears down: a pause that hands control to a sibling, a sub-agent whose workspace is reclaimed on return, the normal end of a session.
- `what-they-create-may-vanish` [AC-19] answers `reliability`: This holds for `scrumia-sprint` and for a human invoking `scrumia-ticket` directly alike: what they create may not survive them, so what they commit must.

## Criteria

- `executor-uses-the-tree-it-is-given` (nominal) [AC-19] proves `one-layer-creates-the-worktree`, `sprint-orchestrator`: Given a sprint assembling several tickets, for which the orchestrator chose `isolation: worktree` in `scrumia-sprint`, when `scrumia-ticket` is invoked on one of them in the worktree already created on the ticket's branch, then the executor does not call `git worktree add` and works in the tree it was given; a second isolation would nest the ticket inside itself. Test: none automated. Read from the run and the worktrees it leaves.
- `direct-call-states-its-precondition` (limit) [AC-19] proves `human-orchestrator`, `one-layer-creates-the-worktree`: Given `scrumia-ticket` invoked directly by a human, outside any sprint, when the execution starts, then the skill states its precondition (a working tree on the ticket's branch) and stops rather than silently isolating; whether to isolate, and how, is the human's call. Test: none automated. Read from the skill and the run.
- `torn-down-tree-loses-nothing` (limit) [AC-19] proves `what-they-create-may-vanish`, `constraint/committed-before-a-yield.the-branch-carries-the-work`: Given an executor on a worktree the harness may later tear down, a relative path under `.worktrees/` resolved against the agent's cwd, when it writes the implementation, then a commit taken before a pause survives even if the directory is later deleted, and uncommitted work in a torn-down tree is work the run may not assume it still has. Test: none automated. Read from the ticket's branch.
- `one-layer-says-it` (nominal) [AC-19] proves `one-layer-creates-the-worktree`: Given `scrumia-sprint` Step 4 and the preconditions of `scrumia-ticket` read by someone following a ticket through the system, when the reader checks who created the worktree, then exactly one layer states it and the other cites it rather than restating the command. Test: none automated. Read from the two skills.
