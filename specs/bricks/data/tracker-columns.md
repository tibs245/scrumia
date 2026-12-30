# The statuses are the tracker's columns

- icon: columns-3
- impact: 2
- usage: 3

## Why

- `serves`: A person following tickets in the issues table or the roadmap reads statuses in their own board's words, even when their columns differ from the usual ones.
- `origin`: A review of the roadmap mod replaced the lists of status names written into its code with the tracker's own columns. `plugins/scrumia-roadmap/CHANGELOG.md`

## Rules

- `never-a-written-list` [BR-i5, BR-r1] answers `maintainability`: The statuses are the columns the tracker module is configured with, plus `Unknown`, never a list written into the mod. A project with other columns gets its own.
- `refused-with-the-list` [BR-i5, BR-r1] answers `errors`: Any other status is refused with the list of columns. A status is matched whatever its case and stored as the tracker spells it.
- `done-column` [BR-i5, BR-r5]: The column that closes a ticket is the one `board.flow.done` names, else the last one; it is never recognised by a name written into the mod.
- `defaults` [BR-i6, BR-r1] answers `reliability`, `observability`: When the columns cannot be read (the command is missing, fails, declares no tracker module or no columns, or the tracker is not the one on GitHub), six default columns serve: `Backlog`, `Ready for dev`, `To dev`, `In progress`, `In review`, `Done`, plus `Unknown`. The pane says so, and why. With another tracker, it says: "This project keeps its tickets in Acme. Its own columns cannot be shown here yet, so the usual ones are used; a ticket in any other column shows as Unknown. Nothing is broken: its real column is in Acme." The mod never stops working for want of a tracker.
- `failure-not-kept` [BR-i6] answers `reliability`: Only a successful read is kept for the process. After a failure the defaults serve that one call and the next call reads again, so a tracker that was briefly unreachable is picked up as soon as it answers.

## Data

- `source` [BR-i5]: `columns` of `scrumia-github-project`, read through `scrumia-extends --settings`; when it declares none, the keys of its `board.options`.
- `when-read` [BR-i5]: They are read when the session starts, before the tool is registered, so the tool's schema lists them.

## Assessment

- `reliability` (treated): The columns come from another module's command, which can be missing or fail, as `defaults` says. Probability 2.
