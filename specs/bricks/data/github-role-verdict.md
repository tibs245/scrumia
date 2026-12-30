# The role's review verdict on GitHub

- icon: badge-check
- uses: mechanism/find-a-record-by-its-tokens (record = "a role's verdict on one pull request", substance = "verdict", terms = "'Verdict:' 'by scrumia-*'", token = "the `by scrumia-*` token beside the `Verdict:` prefix")
- impact: 4
- usage: 3

## Why

- `serves`: The person or agent gathering finished tickets can see whether a role really reviewed the work and what it decided, without taking the executor's word for it.
- `origin`: On the sprint of 8 August 2026, the executor's report about its reviews is what failed: it could not tell a review that ran from one that was skipped.

## Scope

- `the-gate-is-elsewhere` (out): When a verdict is owed, what its absence means and who then runs the review are `mechanism/role-review`'s. Here is only where the verdict sits on GitHub and how it is read.

## Rules

- `on-the-pull-request`: The verdict is a comment on the pull request it judges, wherever the ticket is kept and never on the ticket: there, GitHub says which account posted it and what that account may do on the repository.
- `names-what-was-read`: A second line, `Commit: <hash>`, names the last commit the role read, in full. The verdict speaks of the change up to there.
- `former-place`: A verdict written on a ticket before this rule stays there and is still found by the retrospective. It no longer opens a merge: the change is read again, or a person merges, and the skill says why it waits.

### posting: The verdict comment

- `fixed-format` answers `contracts`, `reliability`: The format is not negotiated per role or per ticket: it is the vocabulary the gate reads. A verdict that does not match it is read as absent, `not_run`.
- `posted-by-the-role` answers `security`: The reviewing role's agent posts it at the end of its review. Except in a `sprint-fast` sprint, the executor convenes the review; it is not the reviewer, the two being distinct agents with their own definitions.
- `reported-from-the-comment` answers `security`: The verdict is never reported from the pull request body alone: the executor writes that body, so it cannot tell a review that ran from one that was skipped.

### sprint-fast: In a fast sprint

- `sprint-fast-names-the-pull-request`: In a `sprint-fast` sprint the verdict sits on the sprint's pull request (`mechanism/sprint-fast.verdict-on-the-sprint-pr`) and names it, not a ticket's.
- `sprint-fast-read-once`: The gather reads it once, by the same prefix and token, and the answer, or the absence, holds for every ticket of the sprint.

## Data

### posting

- `shape` [AC-16]: Two lines: `feature/agent-team.verdict-line`, whose number is that of the pull request it sits on, then `Commit: <hash>`.

## Criteria

- `in-the-role-format` (limit) [AC-16, agent-team/AC-22] proves `fixed-format`, `posted-by-the-role`, `shape`: Given a ticket whose review ran as the role and produced a verdict, when its pull request is read, then the comment is the role's and not the executor's, in the role's format, `Verdict: … — #<n> — by scrumia-<role>`, with the number of that pull request and the commit it read. Test: `tools/test_role_verdict.py` for the format. Who posted it is read from the comments of a reviewed pull request.
- `read-by-attribution` (limit) [AC-17] proves `reported-from-the-comment`, `mechanism/find-a-record-by-its-tokens.trust-the-token`: Given a ticket whose role review posted a verdict on the pull request, when the gather reads it, then it is found by the `Verdict:` prefix and the `by scrumia-*` token, so the role is identified and the verdict attributable; an executor's summary that the review ran is not what the gate reads. Test: `tools/test_role_verdict.py` for what gate 3 finds. For the gather, compare what it reports with the comments of the pull request.
- `sprint-fast-body-only` (limit) [AC-43] proves `reported-from-the-comment`: Given that verdict written in the pull request's body and in no comment on it, when the gather reads, then it is reported absent: the body is an echo of the record, not the record. Test: none automated. Gather a sprint whose verdict is in the body only.
- `sprint-fast-unsigned` (limit) [AC-43] proves `fixed-format`, `mechanism/find-a-record-by-its-tokens.trust-the-token`: Given that verdict in the right format without the `by scrumia-*` attribution, when the gather reads it, then it is absent and the state is `not_run`: an unattributed verdict is the substitution `feature/dev-flow` refuses. Test: `tools/test_role_verdict.py` for what gate 3 finds. For the gather, gather a sprint whose verdict is unsigned.
- `sprint-fast-wrong-number` (limit) [AC-43] proves `sprint-fast-names-the-pull-request`: Given a verdict on a pull request, a sprint's or a ticket's, that names the number of a ticket or of another pull request, when the gather reads, then it is reported absent from this carrier: the format names the artefact the verdict sits on. Test: `tools/test_role_verdict.py` for what gate 3 finds. For the gather, gather a pull request whose verdict names a ticket.
- `verdict-on-the-ticket-alone` (limit) proves `on-the-pull-request`, `former-place`: Given a verdict in the right format on a ticket and none on its pull request, when gate 3 is read, then the review is `not_run`, and a person merges or the role reads the change. Test: none automated. Read from the comments and the commits of such a pull request.

## Assessment

- `security` (treated): `origin` says a skipped review was once taken for a real one, so this failure was already seen. Probability 2.
