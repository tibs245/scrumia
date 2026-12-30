# Which feature owns a rule about how code ships

- icon: split
- impact: 2
- usage: 2

## Why

- `protects`: Teams and agents that read only one of the two specs. With the same rule in both, one copy ages, and they follow the wrong one with full confidence. A team that changes its tracker would also lose rules that had nothing to do with it.

## Scope

- `specs-not-modules` (out): This is about spec files, not about modules. Which module holds what is said by the feature of each.

## Rules

- `process-is-owned-by-dev-flow` [AC-12]: `feature/dev-flow` owns the code cycle: how a scoped ticket becomes a reviewable change (isolation per ticket, when work is committed, what must be reviewed and when, what may merge unattended) is specified there, and only there.
- `tracker-traces-it` [AC-12]: A tracker feature says what each abstract step becomes among its tickets: that entering execution shows up as a column move, that a sprint is a milestone. The feature of the tool that holds the code says what it becomes there: that the reviewable proposal is a GitHub pull request opened this way. Both adapt to the process and do not define it.
- `process-governs` [AC-12] answers `duplication`: Where the two disagree, the process feature governs: a tracker feature found stating a different process rule is the one that must change, not "whichever was written last". A tracker materialises a process it does not define, so a divergence is a defect on its side.
- `replacement-test` [AC-13] answers `maintainability`: Before filing any rule about how code ships, at refinement and when reviewing a spec change, replace the tools with hypothetical ones: tickets in files, code with no pull request. A rule that stays true word for word belongs to the process feature. One that becomes meaningless without the board belongs to the tracker feature, and one that becomes meaningless without the pull request, to the feature of the tool that holds the code.
- `examples-of-process` [AC-13]: These stay true: one worktree per ticket, one branch per ticket, commit before the run yields control, review before merge, the three gates, `merge_without_person`, a commit's mandatory type and scope, one reference per commit to its work item, the branch boundary on rewriting history.
- `examples-of-tracker` [AC-13]: These become meaningless, each naming something that ceases to exist. With the board: column transitions, milestone as sprint, epic as native sub-issues, board reading discipline, the spelling of the reference trailer and of the closing keyword. With the pull request: opening one and linking it to its ticket, the list of files a merge reads.
- `one-statement-at-a-time` [AC-13]: The test applies to one atomic statement at a time. A rule that returns both answers is two rules: splitting it is the first step, not a sign the test failed.
- `one-side-only` [AC-13] answers `duplication`: Every rule has exactly one answer and is written on one side only. The process feature states the abstract ("an execution ends in a reviewable proposal; gate 3 governs its merge"), the tracker feature binds it to the concrete ("that proposal is a GitHub PR, opened this way"). Restating the abstract rule beside its binding creates a second copy that drifts.

## Criteria

- `the-tracker-is-corrected` (limit) [AC-12] proves `process-governs`: Given a tracker feature's spec states a code-cycle process rule that contradicts `feature/dev-flow`, when the contradiction surfaces, in refinement or in a spec review, then the process feature's rule stands and the tracker feature's is corrected, without the reader having to infer which governs. Test: none automated. Read from the two specs.
- `filed-on-one-side` (nominal) [AC-13] proves `replacement-test`, `one-side-only`: Given a new rule about how code ships, being filed to a parent feature, when it is restated for tickets in files and for code with no pull request, then it is filed in `feature/dev-flow` if it stays true word for word, else in the feature of the one tool without which it means nothing, and in exactly one of the three. Test: none automated. Read from the specs.
