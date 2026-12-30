# The sprint's pull request on GitHub

- icon: git-pull-request
- uses: mechanism/github-reference-and-close
- uses: mechanism/sprint-branch
- impact: 3
- usage: 2

## Why

- `serves`: The person running a sprint and whoever takes one of its tickets. One page shows the order and the shared decisions from the start, and every ticket closes together when the sprint reaches the main branch.
- `origin`: When sprints began to be designed once before their first ticket, the design needed a home. The sprint's pull request, which already had to close the tickets, was opened earlier to carry it. `docs/adr/0025`

## Scope

- `ticket-prs-are-the-sprint-branchs` (out): What a ticket's own pull request targets and carries, and why it closes nothing, is `mechanism/sprint-branch`'s.
- `design-says-when` (out): When the draft opens and what its body holds are `mechanism/sprint-design`'s.

## Rules

- `sprint-closes-every-ticket`: The body of the sprint's own pull request names each ticket of the sprint once, as its tracker writes it: with a closing keyword where the merge closes the ticket, such as `Closes #<n>`, and `Refs: <ticket>` elsewhere. A close takes effect when it merges.
- `opened-as-a-draft-at-design`: The draft that `mechanism/sprint-design` asks for is opened with `gh pr create --draft --base <default> --head sprint/<milestone-slug>`.
- `completed-at-the-gather`: When the sprint is gathered, the lines that name the tickets are added to that same body and the draft is marked ready. The number does not change, so a ticket's executor and gate 3 read the same artefact.

## Criteria

- `one-close-per-ticket` (nominal) [AC-40] proves `sprint-closes-every-ticket`: Given a sprint whose ticket pull requests have all merged into `sprint/<milestone-slug>` and whose own pull request into the default branch is about to be marked ready, when its body is completed, then it names each ticket of the sprint once, one line each, with a closing keyword on GitHub and `Refs: <ticket>` with a tracker the merge does not close. Test: none automated. Compare the lines with the milestone's tickets.
- `close-doubled-or-missing` (limit) [AC-40] proves `sprint-closes-every-ticket`: Given that body that names one ticket twice, or without one of the tickets, when it is read, then it is non-conforming: the close, by GitHub or by the stocktaking, follows those lines. Test: none automated. Compare the lines with the milestone's tickets.
- `same-pull-request-at-the-gather` (nominal) [AC-44] proves `completed-at-the-gather`: Given the sprint's draft pull request, when the sprint is gathered, then the same pull request gains one line per ticket and is marked ready for review; a second sprint pull request opened at the gather is a failure. Test: none automated. Count the pull requests opened from the sprint branch.
