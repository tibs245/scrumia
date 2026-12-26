# Which feature owns a rule about how code ships

- icon: split

## Why

- `protects`: Teams and agents that read only one of the two specs. With the same rule in both, one copy ages, and they follow the wrong one with full confidence. A team that changes its tracker would also lose rules that had nothing to do with it.

## Rules

- `process-is-owned-by-dev-flow` [AC-12]: `feature/dev-flow` owns the code cycle: how a scoped ticket becomes a reviewable change (isolation per ticket, when work is committed, what must be reviewed and when, what may merge unattended) is specified there, and only there.
- `tracker-traces-it` [AC-12]: A tracker feature owns the tracing and relaying of that cycle. It states which concrete artefact each abstract step becomes on its tool: that the reviewable proposal is a GitHub PR opened this way, that entering execution shows up as a column move, that a sprint is a milestone. It adapts to the process and does not define it.
- `process-governs` [AC-12]: Where the two disagree, the process feature governs: a tracker feature found stating a different process rule is the one that must change, not "whichever was written last". A tracker materialises a process it does not define, so a divergence is a defect on its side by construction. It is stated because both read as authoritative in isolation.
- `replacement-test` [AC-13]: Before filing any rule about how code ships, at refinement and when reviewing a spec change, replace the tracker with a hypothetical `scrumia-tracker-local`, file-based, with no PR and no board. A rule that stays true word for word belongs to the process feature; a rule that becomes meaningless belongs to the tracker feature.
- `examples-of-process` [AC-13]: These stay true: one worktree per ticket, one branch per ticket, commit before the run yields control, review before merge, the three gates, `auto_merge`, a commit's mandatory type and scope, one reference per commit to its work item, the branch boundary on rewriting history.
- `examples-of-tracker` [AC-13]: These become meaningless, each naming an artefact that ceases to exist: opening a PR and linking it to its issue, column transitions, milestone as sprint, epic as native sub-issues, board reading discipline, the spelling of the reference trailer and of the closing keyword.
- `one-statement-at-a-time` [AC-13]: The test applies to one atomic statement at a time. A rule that returns both answers is two rules: splitting it is the first step, not a sign the test failed.
- `one-side-only` [AC-13]: Every rule has exactly one answer and is written on one side only. The process feature states the abstract ("an execution ends in a reviewable proposal; gate 3 governs its merge"), the tracker feature binds it to the concrete ("that proposal is a GitHub PR, opened this way"). Restating the abstract rule beside its binding creates a second copy that drifts, which `scope/*` avoids by being specified once in `feature/execution-policy`.
- `specs-not-modules`: This is a question about spec files, not about modules. `docs/adr/0013-tracker-stays-one-slot.md` decides something else, that the `tracker` slot is not split into a `forge` slot, and assigns no ownership of specs. The tracker module implementing the code cycle and the process feature specifying it are both true at once; neither plane overrides the other.

## Criteria

- `the-tracker-is-corrected` (limit) [AC-12]: Given a tracker feature's spec states a code-cycle process rule that contradicts `feature/dev-flow`, when the contradiction surfaces, in refinement or in a spec review, then the process feature's rule stands and the tracker feature's is corrected, without the reader having to infer which governs. Test: none automated. Read from the two specs.
- `filed-on-one-side` (nominal) [AC-13]: Given a new rule about how code ships, being filed to a parent feature, when it is restated for a tracker with no PR and no board, then it is filed in `feature/dev-flow` if it stays true word for word, in the tracker feature if it becomes meaningless, and in exactly one of the two, never both. Test: none automated. Read from the specs.
