# Work is committed before control is given away

- icon: save
- impact: 4
- usage: 4

## Why

- `protects`: The person waiting for the result, and whoever takes over during a pause. If the folder disappears before the work is saved on the branch, that work is gone for good, and a reviewer gives an opinion on something other than what was done.
- `origin`: The tool that runs the agents can delete the folder they work in, at a pause or at the end of a session. Only what was saved on the branch outlives it, as `mechanism/run-isolation` explains.

## Rules

- `commit-before-yield` answers `reliability`: An execution commits its in-flight work to the ticket's branch before the run yields control. A yield is any pause that hands the next move to someone else: a role review, a sub-agent, a human verdict, a wait on a check.
- `no-list-of-yields`: The rule is the general case: it covers every yield point, including one that no skill lists yet.
- `the-branch-carries-the-work` answers `reliability`: What carries an execution's output is the branch, not the working tree nor its directory. The tree belongs to whatever process holds it, and that process can vanish while the run is paused; a branch survives it. Uncommitted work is not work the run may assume it still has.
- `uncommitted-is-not-reviewed`: A reviewer asked for a verdict is reading the branch, so uncommitted work is not under review.

## Criteria

- `review-reads-a-commit` (nominal) [AC-14] proves `commit-before-yield`, `uncommitted-is-not-reviewed`: Given an execution that has written its implementation, when it spawns a role agent for review, then the work is already committed on the ticket's branch, and the reviewer reads a commit rather than a dirty tree. Test: none automated. Read from the ticket's branch when the review is spawned.
- `any-other-yield-commits-too` (limit) [AC-15] proves `no-list-of-yields`, `the-branch-carries-the-work`: Given an execution that stops mid-run and hands the next move to someone else (an escalation, a blocked run, a wait on a human verdict), when it yields control, then its in-flight work is already committed on the ticket's branch, so the branch it leaves behind carries that work rather than resolving to its base commit. Test: none automated. Read from the ticket's branch after the yield.
