# The commits reference the issue, one pull request closes it

- icon: link-2
- uses: constraint/commits-and-history
- impact: 3
- usage: 4

## Why

- `serves`: Whoever later asks which commits did a ticket, or what closed it: a person or an agent. They get every commit and a single moment of closing, not a partial list that looks complete.
- `origin`: Searching this repository's history for a ticket returned mostly other tickets' work and missed most of its own, while many commit messages carried closing words. `docs/adr/0017`

## Rules

- `reference-on-every-commit`: The reference each commit owes is spelled `Refs: #<n>`, a trailer. It does nothing on GitHub and must never be written as though it might close; it is the lookup path, `git log --grep '#<n>'`.
- `one-close-in-the-body`: `Closes #<n>` is written exactly once, in the body of the pull request that takes the change into the default branch. GitHub closes the issue when that pull request merges.
- `github-closes-not-a-skill`: GitHub closes a ticket, not a skill: no skill calls `gh issue close` for a ticket a pull request delivers. The one exception is the check after a sprint, which closes a delivered ticket GitHub left open (`mechanism/github-ticket-lifecycle.checked-after-each-sprint`).
- `no-keyword-in-a-commit`: A closing keyword works wherever GitHub finds it, a commit message reaching the default branch included. Repeated per commit it is a defect: which artefact performed the close can no longer be answered, and a commit cherry-picked or merged outside its pull request closes a ticket it does not deliver.
- `subject-line-trap`: A keyword followed by an issue number in a commit's subject closes that issue too, meant or not, and `fix` is both a closing keyword and a commit type: `fix(core): fixes #<n>'s lock contention` closes the ticket on reaching the default branch. A commit that mentions another ticket names it without a keyword, or in the `Refs:` trailer.

## Data

- `closing-keywords`: `close`, `closes`, `closed`, `fix`, `fixes`, `fixed`, `resolve`, `resolves`, `resolved`.

## Criteria

- `closed-by-the-merge` (limit) [AC-12] proves `one-close-in-the-body`, `github-closes-not-a-skill`, `reference-on-every-commit`: Given a branch whose commits each carry a `Refs: #<n>` trailer and whose pull request body carries `Closes #<n>` exactly once, when the pull request merges, then GitHub closed the issue, no skill called `gh issue close`, and the trailer closed nothing. Test: none automated. Read who closed the issue in its timeline.
- `keyword-in-commits-refused` (limit) [AC-12] proves `no-keyword-in-a-commit`: Given a branch whose commits each repeat `Closes #<n>` in their message, when it reaches the default branch, then it is non-conforming: several artefacts each claim the close. Test: none automated. Search the branch's messages for a closing keyword.
- `every-commit-found` (limit) [AC-12] proves `reference-on-every-commit`, `constraint/commits-and-history.every-commit-references-its-item`: Given a merged ticket whose commits each carry the trailer, when they are looked up by `git log --grep` on the ticket's number, then every commit of that ticket is returned; a lookup that returns only some of them fails. Test: none automated. Compare the lookup with the pull request's commits.
