# The role's review verdict on GitHub

- icon: badge-check
- uses: constraint/record-on-the-issue (record = "a role's verdict on one ticket, except in a sprint-fast sprint,")
- uses: mechanism/find-a-record-by-its-tokens (record = "a role's verdict on one ticket", substance = "verdict", terms = "'Verdict:' 'by scrumia-*'", token = "the `by scrumia-*` token beside the `Verdict:` prefix")

## Why

- `serves`: The person or agent gathering finished tickets can see whether a role really reviewed the work and what it decided, without taking the executor's word for it.
- `origin`: On the sprint of 8 August 2026, the executor's report about its reviews is what failed: it could not tell a review that ran from one that was skipped.

## Scope

- `the-gate-is-elsewhere` (out): When a verdict is owed, what its absence means and who then runs the review are `mechanism/role-review`'s. Here is only where the verdict sits on GitHub and how it is read.

## Rules

- `fixed-format`: The format is not negotiated per role or per ticket: it is the vocabulary the gate reads. A verdict that does not match it is read as absent, `not_run`.
- `posted-by-the-role`: The reviewing role's agent posts it at the end of its review. Except in a `sprint-fast` sprint, the executor convenes the review; it is not the reviewer, the two being distinct agents with their own definitions.
- `reported-from-the-comment`: The verdict is never reported from the pull request body alone: the executor writes that body, so it cannot tell a review that ran from one that was skipped.
- `sprint-fast-on-the-sprint-pull-request`: In a `sprint-fast` sprint (`feature/dev-flow`: each ticket's pull request merges into the sprint branch on green CI with no role verdict per ticket, then one global review gives one verdict), the verdict is one comment on the sprint's pull request, in the same format, posted by the reviewing role's agent at the end of the global review; not by the orchestrator and not by the gather.
- `sprint-fast-names-the-pull-request`: The number in that comment is the sprint's pull request number, not a ticket's: the verdict names the artefact it sits on, and one verdict lives on one artefact.
- `sprint-fast-not-copied-per-ticket`: It is not repeated on each ticket's issue. That would bring back the review per ticket the mode skips, or let an executor write a verdict for a review that did not happen.
- `sprint-fast-read-once`: The gather reads it once, by the same prefix and token, and the answer, or the absence, holds for every ticket of the sprint. The retrospective's trigger reads the same pull request, as it reads a `Blocked` verdict on a ticket's issue (`feature/ceremonies`).
- `sprint-fast-label`: Every ticket of the sprint carries `process/sprint-fast`, set before execution starts by the `sprint-fast` orchestrator, which decided the mode, and not by the ticket skill. The label tells the gather and the retrospective to read the sprint's pull request instead of the ticket's issue; without it, a ticket reviewed globally looks the same as one whose review never ran.

## Data

- `shape` [AC-16]: The line is `feature/agent-team.verdict-line`; its number is the ticket's, or the sprint's pull request's in a `sprint-fast` sprint.

## Criteria

- `in-the-role-format` (limit) [AC-16]: Given a ticket whose review ran as the role and produced a verdict, when its issue is read, then the comment is in the role's format, `Verdict: … — #<n> — by scrumia-<role>`. Test: none automated. Read the comments of a reviewed ticket.
- `read-by-attribution` (limit) [AC-17]: Given a ticket whose role review posted a verdict on the issue, when the gather reads it, then it is found by the `Verdict:` prefix and the `by scrumia-*` token, so the role is identified and the verdict attributable; an executor's summary that the review ran is not what the gate reads. Test: none automated. Compare what the gather reports with the issue's comments.
- `absence-triggers-the-review` (limit) [AC-17]: Given a ticket at gate 2, outside a `sprint-fast` sprint, whose review did not run as the role and whose executor reports that no review ran, when the orchestrator finds no role-signed comment, then it triggers the review on that absence, trusting neither the report nor its silence. Test: none automated. Gather a ticket that has no signed comment.
- `sprint-fast-tickets-labelled` (nominal) [AC-42]: Given the tickets of a `sprint-fast` sprint before any of them starts, when their labels are read, then every one carries `process/sprint-fast`, set by the sprint orchestrator. Test: none automated. Read the labels of the milestone's tickets.
- `sprint-fast-missed-label` (limit) [AC-42]: Given a ticket of that sprint that was missed when labelling, when the gather reads it, then it is read as a normal sprint's ticket and reported `not_run`: labelling has failed, since the label is the gather's only signal to read the sprint's pull request. Test: none automated. Gather with one label removed.
- `sprint-fast-verdict-found` (nominal) [AC-43]: Given a `sprint-fast` sprint whose global review has run, when the gather reads the sprint's pull request, then it finds a comment `Verdict: … — #<sprint-pr> — by scrumia-*` posted by the reviewing role's agent, not by the orchestrator or the gather. Test: none automated. Read the comments of the sprint's pull request.
- `sprint-fast-body-only` (limit) [AC-43]: Given that verdict written in the pull request's body and in no comment on it, when the gather reads, then it is reported absent: the body is an echo of the record, not the record. Test: none automated. Gather a sprint whose verdict is in the body only.
- `sprint-fast-unsigned` (limit) [AC-43]: Given that verdict in the right format without the `by scrumia-*` attribution, when the gather reads it, then it is absent and the state is `not_run`: an unattributed verdict is the substitution `feature/dev-flow` refuses. Test: none automated. Gather a sprint whose verdict is unsigned.
- `sprint-fast-wrong-number` (limit) [AC-43]: Given a verdict on the sprint's pull request that names a ticket's number instead of the pull request's, when the gather reads, then it is reported absent from this carrier: the format names the artefact the verdict sits on. Test: none automated. Gather a sprint whose verdict names a ticket.
