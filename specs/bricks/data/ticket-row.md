# A row of the issues table

- icon: table-rows-split
- uses: constraint/refused-with-its-reason (thing = "a record", store = "the table")
- uses: data/tracker-columns
- impact: 2
- usage: 2

## Why

- `serves`: The person driving a long session where many tickets get named: for each one they can tell whether it was really handled, where it stands and what is left, without scrolling back.

## Rules

- `mandatory-parts` [BR-i1, BR-i3]: Identifier, in-session mark, status and remaining are mandatory in a call; the title is not.
- `one-row-per-ticket` [BR-i1]: Recording a ticket already in the table updates its row in place; a ticket is never listed twice.
- `not-assessed` [BR-i2] answers `observability`: The row of a ticket nobody has assessed reads `?`, status `Unknown` and `Not assessed yet`. It stays in the table until the agent records it: nothing is silently forgotten.

## Data

- `ticket` [BR-i3]: Its identifier, the text its tracker gives it, such as `42` or `SHOP-12`, as named by the person or by the agent. A number is taken as that text, in a call as in a row recorded before.
- `in-session` [BR-i3]: `yes` when the session worked on or covered the ticket, `no` when it only named it, `?` while nobody has assessed it. The agent gives it as a boolean; `?` is only the mod's own mark. A ticket merely named is not taken into account.
- `status` [BR-i3]: A column of the tracker, or `Unknown`.
- `remaining` [BR-i3]: What exactly is left to do, in a sentence from which the state can be read, or `nothing` when nothing is left. Never empty: a row never carries a status without that sentence.
- `title` [BR-i1, BR-i3]: A short text.

## Criteria

- `updated-in-place` (nominal) [AC-20, BR-i1] proves `one-row-per-ticket`: Given a ticket recorded as `Backlog`, when the agent records it again as `Done` with nothing remaining, then the table still holds one row for it and no ticket is open. Test: recording > updates a ticket in place instead of listing it twice.
- `malformed-refused` (limit) [AC-21, BR-i3] proves `mandatory-parts`, `remaining`, `data/tracker-columns.refused-with-the-list`, `constraint/refused-with-its-reason.nothing-stored`: Given a call whose identifier is empty, holds a space, begins with a dash or is missing, whose taken-into-account mark is missing or not a boolean, whose status is outside the columns or missing, whose remaining text is empty or missing, or whose title is not text, when the agent records it, then the call is refused with a reason naming the fault, and the pane lists no such ticket. Test: recording > a malformed call is refused with its reason and stores nothing (eleven cases).
