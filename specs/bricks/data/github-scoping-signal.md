# The scoping signal on GitHub

- icon: flag
- uses: constraint/record-on-the-issue (record = "gate 2's scoping signal")
- uses: mechanism/find-a-record-by-its-tokens (record = "a scoping signal", substance = "account of what was touched", terms = "'Scoping signal:' 'for scrumia-manager'", token = "its `for scrumia-manager` token")
- impact: 2
- usage: 1

## Why

- `serves`: Whoever holds a retrospective can find every ticket across the project whose size was set too low, without opening them one by one.
- `origin`: The signal had no fixed shape: it could be read on its ticket, and not counted across the project.

## Scope

- `when-it-is-owed` (out): When a signal is owed, to whom, and how often, are `mechanism/role-review`'s. Here is only its form on GitHub.

## Rules

### writing: Writing the record

- `posted-when-found` [AC-15] answers `observability`: Gate 2's scoping signal is posted on the issue when the gap is found.
- `reads-the-ticket-first`: Whoever is about to post one reads every signal on the ticket first. One with the same `label` is the record, whatever its question or its roles, and nothing is written.

### reading: Reading it back

- `first-line-decides` answers `reliability`: A comment is a scoping signal only when its first line has the whole shape. A search also returns tickets that merely quote it: each one found is read, and the others are left out.
- `one-gap-per-label`: A retrospective counts one gap per ticket and `label`, even where two runs wrote at the same moment and left two comments.

## Data

### writing

- `first-line` answers `contracts`: `Scoping signal: label <label> — measured L — question <question> — routed <roles> — for scrumia-manager`, on one line, at the very start of the comment. The lines below say what was touched.
- `label`: The size the ticket carried, `S` or `M`, in the axis's own letters and not the project's label spelling. A ticket with no scope label gets no signal: there is nothing to answer higher than.
- `measured`: Always `L`: it is what a yes to any of the three questions gives.
- `question`: The question that answers higher, `1`, `2` or `3`; several are joined by `+`.
- `roles`: The roles the review was routed to (`tech`, `tech, business`), or `none`.

## Criteria

- `found-across-the-project` (nominal) proves `first-line`: Given signals on several tickets of the project, when the project is searched for `Scoping signal:` and `for scrumia-manager`, then those tickets are returned, and not the whole repository. Test: none automated. Run the search on a project that carries signals.
- `quoted-is-not-a-signal` (limit) proves `first-line-decides`: Given a ticket whose comment quotes the shape below its first line, when the search returns it, then it is not counted. Test: none automated. Read the comments of a ticket that discusses the shape.
- `second-reader-writes-nothing` (limit) proves `reads-the-ticket-first`: Given a ticket that already carries a signal, when its change is reviewed again and finds the gap on another question, or finds no gap, then the ticket still carries one signal. Test: none automated. Run the review twice on one pull request.
- `two-comments-one-gap` (limit) proves `one-gap-per-label`: Given a ticket carrying two signals with the same `label`, when a retrospective counts the gaps, then it counts one. Test: none automated. Read the count against the ticket's comments.
