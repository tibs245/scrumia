# A sprint reviewed once, at its end

- icon: zap
- uses: mechanism/sprint-branch
- impact: 3
- usage: 2

## Why

- `serves`: A person with a small batch of tickets can spare a review for each one and still have the whole batch reviewed before it reaches the main code.

## Scope

- `normal-sprint-unchanged` (out) [AC-47]: The `scrumia-sprint` skill is unchanged in its review policy: a review per ticket and a verdict on each ticket's pull request remain its path.

## Rules

### running: Running a fast sprint

- `when-it-is-chosen`: `sprint-fast` is the mode a small batch of tickets chooses when a role review per ticket costs more than it protects.
- `first-steps-are-the-sprints` [AC-47]: Its steps 1 to 3 are the normal sprint's: batch from the milestone, conflicts discarded, model per ticket, human validation before anything runs. The skill `plugins/scrumia-teams/skills/scrumia-sprint-fast/` cites `plugins/scrumia-teams/skills/scrumia-sprint/` for them and owns only what differs.
- `merged-on-ci-alone` [AC-39]: Each ticket runs `scrumia-ticket` without its per-ticket role review, and its PR merges into the sprint branch as soon as CI is green: gate 1 alone.
- `labelled` [AC-42, AC-49]: Every ticket of the sprint carries `process/sprint-fast` (`data/github-labels`), set before execution starts by the `sprint-fast` orchestrator, which decided the mode, and not by the ticket skill. It tells the gather and the retrospective to read the sprint's pull request instead of the ticket's; without it, a ticket reviewed globally looks the same as one whose review never ran.
- `sprint-fast-stated-once` answers `duplication`: Prose copied from the normal sprint into the `sprint-fast` skill restates a rule this brick already states, and is refused.

### review: The one global review

- `one-global-review` [AC-41]: When every ticket is merged, one global review runs on the sprint branch against the default branch. Its reviewers are the union of gate 2's answers over each ticket's own file set, still knowable because its PR is merged, not lost: the table in `scrumia-review` applies per ticket. A single ticket with a business impact draws the business role for the whole review.
- `pending-global-review` [AC-40] answers `observability`: A ticket merged into the sprint branch before the global review has run is reported as `pending global review`, never as approved.
- `aggregate-is-read-too` [AC-42]: The global review also reads the aggregate diff for what no per-ticket review could see: two tickets that each make sense alone and contradict each other, a rule changed by one and consumed by another, a style drift visible only across several diffs. One pass, both readings.
- `verdict-on-the-sprint-pr` [AC-43, AC-48]: The gate-2 verdict is one comment on the sprint's PR, in the format `feature/agent-team` defines, posted by the reviewing role's agent at the end of the global review, not by the orchestrator and not by the gather. It is not repeated on each ticket's pull request, which would bring back the review per ticket the mode skips, or let an executor write a verdict for a review that did not happen. It is still role-signed and attributable; only the venue moves, because the review itself is sprint-level.
- `sprint-verdict-or-not-run` [AC-43, AC-48]: A ticket of a `sprint-fast` sprint is `run` at gate 2 once the sprint's PR carries that verdict, and `not_run` otherwise: the orchestrator's net reads the carrier's absence as `not_run` with a cause, never as approval.
- `a-stated-override`: This is the human override of the business role's "verdict per ticket" rule, recorded here once so that neither a skill nor a spec reads it as a divergence.

### fixes: Fixing and merging

- `fixes-are-fixups` [AC-44]: The findings are applied by one or more fix agents as `fixup!` commits, on fix branches cut from the sprint branch's tip, never on the sprint branch itself.
- `orchestrator-autosquashes-once` [AC-50]: The orchestrator collects those commits and runs `git rebase --autosquash` on the sprint branch, exactly once.
- `fixup-keeps-the-scope` [AC-44]: A `fixup!` carries the scope of the commit it corrects. Autosquash keeps the target's subject and drops the fixup's, so a fix that widens the scope would land under an incomplete one: that fix is a commit of its own, not a fixup.
- `no-autosquash-under-live-work` [AC-50] answers `reliability`: The autosquash does not start while any ticket worktree of the sprint is open or any ticket branch cut from the sprint branch is live. That is a precondition to verify, not an assumption: the gather is what answers it.
- `autosquash-is-bounded` [AC-50]: The sprint branch may be autosquashed only in the phase after execution, under the same boundary as epic and ticket branches, and only by the orchestrator.
- `checked-again-after-the-squash` [AC-45] answers `reliability`: Gate 1 and the global review both run again, in full, on the post-squash state before the sprint's draft PR is marked ready: a green CI taken before the squash does not certify the state after it.
- `human-at-gate-3` [AC-46] answers `security`: Gate 3 stays human on the sprint's PR, whatever the autonomy level and whatever paths `merge_without_person` allows.

## Criteria

- `green-merges-without-a-verdict` (nominal) [AC-39] proves `merged-on-ci-alone`: Given a ticket of a `sprint-fast` sprint whose CI is green and whose pull request carries no role-signed verdict, when the merge into `sprint/<slug>` runs, then it merges on gate 1 alone and no executor waits for a per-ticket verdict. Test: none automated. Read from the ticket's PR.
- `red-does-not-merge` (limit) [AC-39] proves `merged-on-ci-alone`: Given the same ticket with a red CI, when the merge into the sprint branch runs, then it is refused: green CI is the only release valve. Test: none automated. Read from the ticket's PR.
- `pending-is-not-approved` (limit) [AC-40] proves `pending-global-review`: Given a ticket of a `sprint-fast` sprint whose PR has merged into `sprint/<slug>` and no global review has run yet, when the sprint's state is read, then the ticket is reported as `pending global review`, in those words, not as approved. Test: none automated. Read from the gather's report.
- `union-of-reviewers` (nominal) [AC-41] proves `one-global-review`: Given a `sprint-fast` sprint whose merged tickets touch a union of file sets, when the global review runs, then it applies the routing table to each ticket and takes the union of the answers: a single ticket with a business impact draws the business role for the whole review, and a small and obvious ticket neither adds to nor subtracts from the union. Test: none automated. Read from the reviewers the global review drew.
- `small-ticket-adds-no-reviewer` (limit) [AC-41] proves `one-global-review`: Given a ticket whose change is small and obvious, by the test of `mechanism/role-review`, when the union is computed, then it adds no reviewer: it is `not_required`, and absent-required stays absent. Test: none automated. Read from the reviewers the global review drew.
- `contradiction-between-tickets` (limit) [AC-42] proves `aggregate-is-read-too`: Given a `sprint-fast` sprint whose tickets each pass the per-ticket routing review but two of which contradict each other on the aggregate, when the global review runs, then it surfaces the contradiction as a finding: the union of per-ticket verdicts is necessary but not sufficient. Test: none automated. Read from the global review's findings.
- `sprint-verdict-serves-every-ticket` (nominal) [AC-43] proves `sprint-verdict-or-not-run`, `verdict-on-the-sprint-pr`: Given a `sprint-fast` sprint whose sprint PR carries a role-signed verdict in the format `feature/agent-team` defines, when the gather reads each ticket, then every ticket is reported `run` at gate 2, citing the sprint PR as the carrier. Test: none automated. Read from the sprint PR and the gather's report.
- `verdict-posted-by-the-role` (nominal) [AC-43] proves `verdict-on-the-sprint-pr`: Given a `sprint-fast` sprint whose global review has run, when the gather reads the sprint's pull request, then it finds a comment `Verdict: … — #<sprint-pr> — by scrumia-*` posted by the reviewing role's agent, not by the orchestrator or the gather. Test: none automated. Read the comments of the sprint's pull request.
- `no-sprint-verdict-is-not-run` (limit) [AC-43, AC-48] proves `sprint-verdict-or-not-run`: Given the same sprint whose sprint PR carries no role-signed verdict, when the gather reads any ticket, then every ticket is reported `not_run` with the cause "no role-signed comment on the sprint PR", the gather having read the sprint PR for the carrier. Test: none automated. Read from the sprint PR and the gather's report.
- `fixup-has-its-targets-scope` (nominal) [AC-44] proves `fixup-keeps-the-scope`: Given a `sprint-fast` sprint whose global review finds a defect in scope `X`, when a fix agent authors the fixup, then the `fixup!` commit is `fix(<X>): …`, the same scope as its target, because autosquash keeps the target's subject and drops the fixup's, so a scope that widened would land under a target whose scope is narrower. Test: none automated. Read from the fix branch's commits.
- `wider-fix-is-its-own-commit` (limit) [AC-44] proves `fixup-keeps-the-scope`: Given a finding whose fix widens the scope past the target's (a defect fix that also moves a token, a rule change beside a bug fix), when the fix is authored, then it is a commit of its own, not a fixup. Test: none automated. Read from the fix branch's commits.
- `rerun-before-the-pr-is-ready` (nominal) [AC-45] proves `checked-again-after-the-squash`: Given fix agents have produced `fixup!` commits and the orchestrator has autosquashed the sprint branch, when the sprint's draft PR is about to be marked ready, then gate 1 (CI) and the global review both run again on the post-squash state, and the PR is marked ready only on a clean re-run. Test: none automated. Read from the runs on the post-squash commit.
- `human-merges-the-sprint` (nominal) [AC-46] proves `human-at-gate-3`: Given a sprint PR that has cleared the re-run of gate 1 and the global review, with a role-signed verdict on it, when gate 3 is evaluated, then the human merges, regardless of `settings.autonomy.level` and of `settings.autonomy.merge_without_person`. Test: none automated. Read from who merged the sprint PR.
- `normal-sprint-untouched` (limit) [AC-47] proves `normal-sprint-unchanged`: Given the `scrumia-sprint` skill, with its per-ticket role review and its rule of a verdict on each ticket's pull request, when the diff for `sprint-fast` is read, then its review policy is untouched: it keeps the per-ticket path, that verdict and the gate-2 completeness check exactly as they were, a weakened normal sprint being the defect refused here. Test: none automated. Read from the diff of the skill.
- `absent-sprint-verdict-blocks-gate-3` (limit) [AC-48] proves `sprint-verdict-or-not-run`: Given a `sprint-fast` sprint whose sprint-level verdict is absent, when gate 3's rule that an absent verdict blocks an unattended merge (`constraint/unattended-merge`) is read for it, then gate 3 does not open unattended: the absence fails condition (4), as a missing per-ticket verdict does. Test: none automated. Read from the sprint PR.
- `sprint-verdict-meets-condition-4` (nominal) [AC-48] proves `verdict-on-the-sprint-pr`: Given the same sprint, and the sprint PR carries a role-signed verdict, when gate 3 is evaluated, then condition (4) holds for every ticket, the sprint-level record being the record. Test: none automated. Read from the sprint PR.
- `label-on-every-ticket` (nominal) [AC-49] proves `labelled`: Given a `sprint-fast` sprint's tickets, before any of them starts, when the labels are read, then each carries `process/sprint-fast`; without it, a ticket reviewed globally is indistinguishable from one whose review never ran. Test: none automated. Read from the tickets' labels.
- `missed-label-reads-as-not-run` (limit) [AC-42] proves `labelled`: Given a ticket of that sprint that was missed when labelling, when the gather reads it, then it is read as a normal sprint's ticket and reported `not_run`: labelling has failed, since the label is the gather's only signal to read the sprint's pull request. Test: none automated. Gather with one label removed.
- `live-branch-stops-the-autosquash` (limit) [AC-50] proves `no-autosquash-under-live-work`: Given a `sprint-fast` sprint whose ticket worktrees are still open, or whose ticket branches cut from `sprint/<slug>` are still live, when the orchestrator considers the autosquash, then it does not run. Test: none automated. Read from the gather's answer and the sprint branch's history.
