# The sprint's pull request on GitHub

- icon: git-pull-request
- uses: mechanism/github-reference-and-close

## Why

- `serves`: The person running a sprint and whoever takes one of its tickets. One page shows the order and the shared decisions from the start, and every ticket closes together when the sprint reaches the main branch.
- `origin`: When sprints began to be designed once before their first ticket, the design needed a home. The sprint's pull request, which already had to close the tickets, was opened earlier to carry it. `docs/adr/0025`

## Rules

- `ticket-targets-the-sprint-branch`: While a sprint runs, a ticket's pull request targets `sprint/<milestone-slug>`, not the default branch (`feature/dev-flow`, the sprint branch).
- `ticket-only-references`: Its body carries `Refs: #<n>` and no closing keyword: a close there would be earlier than the ticket's arrival in the default branch. One that does carry a keyword is non-conforming: two carriers then claim the same close and nobody can tell which performed it.
- `sprint-closes-every-ticket`: The sprint's own pull request, which takes the sprint branch into the default branch, carries one `Closes #<n>` line per ticket of the sprint. The closes happen when it merges.
- `opened-as-a-draft-at-design`: The sprint's pull request is opened right after the design commit is pushed and before the first ticket worktree exists, with `gh pr create --draft --base <default> --head sprint/<milestone-slug>`. Its body is the design's ephemeral part (the order, the merged lots, the sprint's conditions), with no closing keyword yet.
- `completed-at-the-gather`: When the sprint is gathered, the `Closes #<n>` lines are added to that same body and the draft is marked ready. The number does not change, so a ticket's executor and gate 3 read the same artefact.
- `not-opened-at-the-gather`: A sprint whose pull request is opened only at the gather has run with no carrier for its design, which `feature/dev-flow` names as a failure.

## Criteria

- `ticket-pull-request-in-a-sprint` (nominal) [AC-39]: Given a sprint with `sprint/<milestone-slug>` open and a ticket whose pull request is being created, when `gh pr create` runs, then it is called with `--base sprint/<milestone-slug>` and the body carries `Refs: #<n>` once or more and none of GitHub's closing keywords. Test: none automated. Read the base and the body of the ticket's pull request.
- `keyword-on-a-ticket-refused` (limit) [AC-39]: Given the same pull request with `Closes #<n>` in its body, when the body is read, then it is non-conforming: a ticket's pull request must not be a second source of truth about when the work landed. Test: none automated. Search the ticket pull requests of a sprint for a closing keyword.
- `one-close-per-ticket` (nominal) [AC-40]: Given a sprint whose ticket pull requests have all merged into `sprint/<milestone-slug>` and whose own pull request into the default branch is about to open, when the body of that pull request is composed, then it carries `Closes #<n>` once per ticket of the sprint, one line per number, and no ticket's pull request carries a closing keyword. Test: none automated. Compare the lines with the milestone's tickets.
- `close-doubled-or-missing` (limit) [AC-40]: Given that body with a closing keyword twice for one ticket, or without one of the tickets, when it is read, then it is non-conforming: GitHub acts on that count. Test: none automated. Compare the lines with the milestone's tickets.
- `draft-before-the-first-worktree` (nominal) [AC-44]: Given a sprint whose design commit is pushed on `sprint/<milestone-slug>`, when the first ticket worktree is about to be cut, then a draft pull request from the sprint branch to the default branch exists, whose body carries the sprint's order, merged lots and conditions and no closing keyword. Test: none automated. Read the pull request before starting the first ticket.
- `same-pull-request-at-the-gather` (nominal) [AC-44]: Given that draft, when the sprint is gathered, then the same pull request gains one `Closes #<n>` line per ticket and is marked ready for review; a second sprint pull request opened at the gather is a failure. Test: none automated. Count the pull requests opened from the sprint branch.
