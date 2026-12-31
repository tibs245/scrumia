# The review by the roles, gate 2

- icon: glasses
- impact: 4
- usage: 4

## Why

- `serves`: The person who approves a merge can rely on a second reader having looked at any change that needs one, or be told plainly that nobody did.
- `origin`: Validation was split into stages so that people are not asked about everything, while agents that go wrong in believable ways are still checked. `docs/adr/0005`. A role does not review itself in disguise either: on the same five diffs, self-applied reviews returned five approvals and two reservations where the roles returned one blocker and nine reservations.

## Scope

- `nothing-owed-on-receipt` (out): What the manager owes on receipt, beyond the record existing, is written nowhere, deliberately, and is not to be inferred from the fact that the signal arrives.
- `signal-venue-is-the-trackers` (out): Which artefact holds the signal's record, and whether anything restates it for a human reading the change, is for whichever feature fills the tracker slot to say.
- `who-says-the-rest` (out) [AC-18]: The words of a verdict and its line are `feature/agent-team`'s. The carrier (the comment on the pull request, its echo in the body, the read that finds it) is `data/github-role-verdict`'s.

## Rules

### need: When a review is needed

- `routed-by-the-diff` [AC-11]: Gate 2 routes by what the change actually does. The scope label alone never spares a review, because a wrong label is precisely the failure a review exists to catch. Label and diff therefore disagree routinely and correctly, and a disagreement on its own reports nothing.
- `small-and-obvious-needs-none`: A change goes without a role review when three things hold together: its ticket is `scope/S` with `risk/low` or `risk/medium`; the right answer is already given by a rule, a spec or common practice, so nobody would reasonably have done otherwise, as with a basic UX, security or technical fix; and it has no business impact. Editing a spec file is not in itself a reason to be reviewed.
- `business-impact-is-reviewed`: A change to what the product does for the business (a business rule, its vocabulary, an amount, a legal commitment) is read by the business role, alongside tech, however small and however obvious.
- `in-doubt-it-is-reviewed`: When one of the three is not certain, the review happens. An executor may ask for a review nobody required; it never decides alone to go without.

### outcome: What gets written down

- `outcome-is-recorded` [AC-18]: A ticket is not complete at gate 2 unless the outcome of its review is recorded. The outcome is one of three states, named here once: `run`, `not_required`, `not_run`.
- `state-run` [AC-18]: `run`: the review ran as the role, and a verdict is attached. The transport that reached the role (`claude -p --agent`, a subagent invocation, anything else) is not a state in itself.
- `state-not-required` [AC-18]: `not_required`: the change is small and obvious, as `small-and-obvious-needs-none` defines it. Whoever gathers derives it from the ticket's two labels and the diff; it is never asserted by an executor, who would be choosing which role reviews it, the gate-2 substitution this refuses.
- `state-not-run` [AC-18] answers `observability`: `not_run`: a required review did not run as its role. The cause is mandatory, in the same record that names the state. It is the only failure state at this gate; everything else is reporting.
- `skip-is-a-cause` [AC-18]: "Skipped" and "unreachable" are causes of `not_run`, not states.
- `self-review-is-not-run` [AC-18] answers `security`: A self-applied review, the executor reading its own diff through a general agent handed the role's definition, is not a role review and counts as `not_run`.
- `same-decision-whatever-the-cause`: The human at gate 3 takes the same decision for any required and absent review, regardless of cause.

### verdict: Who writes the verdict

- `the-role-records-it` [AC-18]: The role's agent posts its own verdict on the pull request it read, in a form a later reader can find (for a `sprint-fast` sprint, the sprint's own: `mechanism/sprint-fast`). It does so whatever the tracker, and without one. A missing verdict is `not_run` with a stated cause.
- `executor-writes-no-record` answers `reliability`: The executor writes neither the verdict nor a declaration that the review did not run: a record written by the run that ran the review fails with that run's death, and gate 3 cannot trust an executor's report on its own review.
- `attributable-or-absent` [AC-18] answers `security`: A verdict that does not name the role that produced it is treated as absent: `not_run`. The executor's report is not the record, and neither is a record the executor could have written. Without a role-signed entry the ticket's report is incomplete.
- `orchestrator-net` [AC-18] answers `observability`: Where the role's verdict is not on its pull request at gate 3 (for a `sprint-fast` sprint, the sprint's own), the orchestrator triggers the role review on that absence, a checkable fact and not a declaration by the executor.
- `blocked-keeps-it-open`: A `Blocked` verdict leaves the pull request open, as a draft again if it was ready, returns the card to `in_progress` if it had left it, and has the gather flag the ticket. The merge stays gate 3's.

### gap: When the label was wrong

- `when-the-gap-is-a-signal` [AC-11]: The gap becomes a scoping signal on one further condition: the scope axis's own questions, applied to what the change actually touched, would have answered higher than the label carries (`docs/adr/0015-scope-measures-reach.md`, whose test is stated once in `data/scope-label`). A yes to any of the three gives `scope/L`, so only a ticket labelled `scope/S` or `scope/M` can owe one: a rule read in its own feature only, or work to send back to scoping, is answered by none of them. With both, and only then, gate 2 owes the signal, reported when the gap is found and not deferred to whatever comes after.
- `signal-goes-to-the-manager` [AC-11]: The signal is addressed to the manager, the role that set the label and routes on it. Who that role is and what it owns is `feature/agent-team`'s.
- `signal-is-recorded` [AC-11]: The signal is recorded against the work item, not merely mentioned in passing: the retrospective counts these gaps by reading records, not conversations (`feature/ceremonies`). Without a tracker the obligation still stands.
- `recorded-once`: A ticket's gap is recorded once for the label it carries. A later review that finds it again, or measures the change lower, writes nothing, so that a retrospective counts one gap per ticket and label.

## Criteria

- `small-label-business-diff` (limit) [AC-11] proves `business-impact-is-reviewed`, `routed-by-the-diff`: Given a ticket labelled `scope/S` whose diff changes something for the business, when gate 2 runs, then the business role reviews it, alongside tech, whatever the label says. Test: none automated. Read from the ticket, its diff and its verdicts.
- `obvious-spec-edit-needs-none` (nominal) proves `small-and-obvious-needs-none`: Given a ticket labelled `scope/S` and `risk/low` whose diff adds a missing label to a field, as the accessibility rules already require, and says so in the spec of that screen, when gate 2 runs, then no role reviews it. Test: none automated. Read from the ticket, its diff and the gather's report.
- `small-but-risky-is-reviewed` (limit) proves `small-and-obvious-needs-none`: Given a ticket labelled `scope/S` and `risk/high`, such as a change to how people sign in, when gate 2 runs, then it is reviewed, however obvious it looks. Test: none automated. Read from the ticket and its verdicts.
- `understated-label-is-signalled` (nominal) [AC-11] proves `when-the-gap-is-a-signal`, `signal-goes-to-the-manager`, `signal-is-recorded`: Given a ticket labelled `scope/S` whose diff changes a rule another feature or another app consumes, so that the label should have been `scope/L`, when gate 2 runs, then the gap is reported as a scoping signal per ADR-0015, addressed to the manager, and recorded against the work item so the retrospective's trigger can read it afterwards. Test: none automated. Read from the work item.
- `signal-only-in-the-run-fails` (limit) [AC-11] proves `signal-is-recorded`: Given the same ticket, and a run that reports the signal only inside itself, to no one and nowhere that outlives the run, when the run ends, whether or not it got as far as proposing its change, then this criterion fails: a gap nobody can read afterwards is a gap that was never reported. Test: none automated. Read from the work item after the run.
- `correct-label-no-signal` (limit) [AC-11] proves `when-the-gap-is-a-signal`, `routed-by-the-diff`: Given a ticket labelled `scope/M` whose diff touches the specs of what the product does (`features/business/**`, or a brick of `specs/bricks/`), and the rule it changes is consumed by nothing beyond its own feature, when gate 2 runs, then the extra review still happens and the gap is not reported as a scoping signal: `scope/M` was correct, a rule having changed, and the scope axis's spec clause keeps it below `scope/L` (`feature/execution-policy`). The two grids measure different things; the manager has not mislabelled. Test: none automated. Read from the ticket, its diff and its record.
- `same-gap-once` (limit) proves `recorded-once`: Given a ticket whose signal is recorded, when gate 2 runs again and finds the gap again, on another question perhaps, or measures the change lower, then no second record is written. Test: none automated. Read from the work item.
- `signed-verdict-completes` (nominal) [AC-18] proves `outcome-is-recorded`, `state-run`: Given a ticket at gate 2 whose role review ran as the role and posted its verdict on its pull request, when the gather reads the verdict, then the ticket is reported complete, citing the role and the verdict it signed. Test: none automated. Read from the pull request and the gather's report.
- `not-run-is-said-with-its-cause` (limit) [AC-18, agent-team/AC-24] proves `state-not-run`: Given a ticket at gate 2 whose role review did not run (the role's agent type did not resolve, the role disclaimed, or the executor fell back to a self-applied review), when the gather reads the ticket, then it reports `not_run` with the cause in the same field, never an absence that reads as approval. Test: none automated. Read from the pull request and the gather's report.
- `small-scope-needs-none` (nominal) [AC-18] proves `state-not-required`: Given a small and obvious change at gate 2, when the gather reads its labels and its diff, then it reports `not_required` and says what makes it obvious (the rule, the spec or the practice), derived by the gather and not asserted by the executor. Test: none automated. Read from the ticket's labels and the gather's report.
- `asserted-not-required-refused` (limit) [AC-18, agent-team/AC-23] proves `state-not-required`, `in-doubt-it-is-reviewed`: Given a ticket at gate 2 whose executor asserts `not_required` on the record while its labels, its diff or a doubt call for a review, when the gather reads the ticket, then the record is non-compliant: an executor cannot substitute its own judgement for the gate. Test: none automated. Read from the ticket's labels, its diff and its record.
- `unsigned-verdict-is-absent` (limit) [AC-18, agent-team/AC-22, github-tracking/AC-17] proves `attributable-or-absent`: Given a verdict posted on the pull request that does not name the role that produced it, a comment whose body matches the verdict format but lacks the `by scrumia-*` token, when the gather reads it, then the verdict is treated as absent and the state is `not_run`. Test: `tools/test_role_verdict.py` for what gate 3 finds. For the gather, read from the pull request and its report.
- `absence-triggers-the-review` (limit) [AC-17] proves `orchestrator-net`, `executor-writes-no-record`: Given a ticket at gate 2, outside a `sprint-fast` sprint, whose review did not run as the role and whose executor reports that no review ran, when the orchestrator finds no role-signed comment, then it triggers the review on that absence, trusting neither the report nor its silence. Test: none automated. Gather a ticket that has no signed comment.
- `net-returns-blocked` (limit) [AC-18] proves `blocked-keeps-it-open`, `orchestrator-net`: Given a PR whose gate 2 returns a Blocked verdict, the orchestrator's net having run on the absence of the verdict rather than on an executor's "I did not run it", when the verdict lands on the open PR, then the PR stays open, the card returns to `in_progress`, and the gather flags the ticket; gate 3 keeps the merge regardless of where the net ran. Test: none automated. Read from the PR, the card and the gather's report.

## Assessment

- `security` (treated): The brick says self-review was measured to let through what the roles block. Only the rules keep a run from doing it. Probability 2.
