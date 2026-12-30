# The issues table

- icon: table
- area: How work moves
- uses: constraint/session-mod
- uses: data/ticket-row
- uses: mechanism/ticket-detection
- uses: constraint/kept-on-the-machine (state = "the table", owner = "the session")
- uses: constraint/one-write-queue (store = "the table", things = "tickets recorded or detected", owner = "session")
- reached: anywhere
- sketch: sketches/issues-table.html
- implemented: plugins/scrumia-issues
- impact: 2
- usage: 2

## Why

- `value`: For the person who drives a long session: one table of every ticket the session named, with whether it was taken into account, its status and what exactly remains, so they tell where each one stands without rereading the conversation.
- `measure`: Not instrumented today; the value is read by trying the table in a session.

## Scope

- `what-it-is-not` (out): It is not the tracker and does not move a ticket on the board. The only thing it reads of the other modules is the list of columns.

## Rules

### recording: How tickets are recorded

- `one-tool` [BR-i1] answers `contracts`: The agent records a ticket with one tool: its identifier, whether the session took it into account, its status and what remains, and optionally a short title.
- `reported-not-read` [BR-i7] answers `observability`: The agent reports the status; the mod does not read the board and makes no network call. It therefore cannot tell a status that is stale or wrong from one that is right: the table is what the agent said, which is why `remaining` is written as a sentence the person can check.
- `told-to-read-the-board` [BR-i7]: The tool's description tells the agent to read the ticket's status from the board first (for example with `scrumia-board` when it is available, that command belonging to the tracker module and possibly absent) and to report that.

### sessions: One table per session

- `tied-to-the-session-id` [BR-i12]: The session is the id it answers to. The same id back, a session resumed under its own id, shows the same table. A `/clear` starts the conversation under a new id, so the table starts empty and the previous one stays stored under its id. A resume that goes on under a new id (a fork) starts empty too.
- `thirty-sessions` [BR-i13]: Tables are kept for the thirty most recently touched sessions; the oldest beyond that are dropped.

## Screen

### pane: What the pane shows

- `the-pane` [BR-i14]: `/issues` opens a pane showing the table, drawn on the terminal and on the desktop app. With no ticket named, the pane says so.
- `where-statuses-come-from` [BR-i14] answers `errors`: The pane always says where its statuses come from: the tracker's columns, or the defaults and why they serve.
- `open-first` [BR-i14]: Open tickets are listed before the ones in the done column, each in the order of their identifiers, `SHOP-9` before `SHOP-10`, under a summary line (tickets named, taken into account, open).

## Contract

- `names`: The plugin is `scrumia-issues`, its tool `mcp__scrumia-issues__track_issue`.

## Technical

- `tests`: Each criterion names the test of `plugins/scrumia-issues/hooks/register.test.ts` that proves it, those of the bricks this feature includes too; a test that runs on two surfaces runs on the terminal and the desktop app.

## Criteria

- `recorded` (nominal) [AC-19, BR-i1] proves `one-tool`: Given a ticket not yet in the table, when the agent records it with its status and what remains, then it is accepted and counted as open. Test: recording > records a ticket with its status and what remains.
- `any-case` (nominal) [AC-22, BR-i3, BR-i5] proves `data/tracker-columns.refused-with-the-list`: Given the default columns, when the agent records a ticket as `in review`, then another as `Unknown`, then the first is stored as `In review`, the second as `Unknown`. Test: recording > the status is matched whatever its case, and kept as the board spells it; recording > Unknown is always accepted.
- `parallel-tickets` (limit) [AC-23, BR-i4] proves `constraint/one-write-queue.nothing-lost`: Given three tickets recorded at the same moment, and a prompt naming two more at the same moment as two other records, when the calls resolve, then every ticket is in the table, numbered in the answers one after another. Test: recording > three parallel calls keep three tickets; recording > parallel calls and a prompt naming tickets lose nothing.
- `own-columns` (nominal) [AC-24, BR-i5] proves `data/tracker-columns.never-a-written-list`, `data/tracker-columns.refused-with-the-list`: Given a tracker configured with the columns `Todo`, `Doing`, `Shipped`, when the session starts, then the agent records a ticket as `Doing`, then as `In progress`, then the first is accepted, the second is refused with `Todo, Doing, Shipped, Unknown`; the tool's schema lists the same. Test: the status vocabulary comes from the tracker > the columns of the tracker are read at session start and others are refused with the list; the status vocabulary comes from the tracker > the tool description tells the agent to read the board and the schema lists the columns.
- `last-column-closes` (nominal) [AC-25, BR-i5] proves `data/tracker-columns.done-column`: Given a tracker whose columns end with `Shipped`, when the agent records a ticket as `Shipped` with nothing remaining, then no ticket is counted open. Test: the status vocabulary comes from the tracker > the last column counts as done.
- `read-on-first-call` (limit) [AC-26, BR-i5] proves `data/tracker-columns.never-a-written-list`: Given a session in which the start hook did not run before the tool is called, when the agent records a ticket with a column of the tracker, then it is accepted. Test: the status vocabulary comes from the tracker > the status is read lazily when no session start came first.
- `unreadable-tracker` (limit) [AC-27, BR-i6] proves `data/tracker-columns.defaults`, `where-statuses-come-from`: Given a tracker command that fails, when the session starts, the agent records a ticket as `Ready for dev`, then as `Elsewhere`, and the pane is opened, then the first is accepted, the second is refused with the six default columns and `Unknown`, and the pane says the defaults are used and why. Test: the status vocabulary comes from the tracker > the six default columns serve when the tracker cannot be read, and the pane says so; the status vocabulary comes from the tracker > the pane says when it uses the tracker columns; the status vocabulary comes from the tracker > every way the tracker cannot be read serves the defaults and the pane says why (no tracker module, an absent one, no columns, columns that are not text, settings that are not JSON, a command missing).
- `told-to-read-the-board-first` (nominal) [AC-28, BR-i7] proves `told-to-read-the-board`, `reported-not-read`: Given the tool registered at session start, when the registration is read, then its description tells the agent to read the board first (naming `scrumia-board` only as an example, when it is available) and says the tool does not check it; the mod runs no command but the two reading the columns. Test: the status vocabulary comes from the tracker > the tool description tells the agent to read the board and the schema lists the columns; the status vocabulary comes from the tracker > the columns of the tracker are read at session start and others are refused with the list (the two commands it ran).
- `same-id-same-table` (nominal) [AC-41, BR-i12] proves `tied-to-the-session-id`: Given a ticket recorded in a session, the session answering to another id in which another ticket is recorded, then to the first id again, when the pane is opened and a ticket is recorded, then the first ticket is there and not the other one, and the new one makes two. Test: the scope of the session > the table of a session is back when the same session id returns, as after a resume.
- `clear-starts-empty` (limit) [AC-42, BR-i12] proves `tied-to-the-session-id`: Given a ticket recorded, then the session answering to a new id as after a `/clear`, when the pane is opened, a ticket is recorded, then the first id returns, then the new table holds only the new ticket; the first holds only the first. Test: the scope of the session > after a /clear the id changes and the table starts empty, the old one kept under its id.
- `one-session-only` (limit) [AC-43, BR-i12] proves `constraint/kept-on-the-machine.one-owner`: Given a ticket named by a typed prompt in one session, when another session opens its pane, then its person names the same ticket, then the other pane lists nothing, and the other session is reminded of the ticket as a new one. Test: the scope of the session > a different session never sees the tickets of another.
- `least-recent-dropped` (limit) [AC-44, BR-i13] proves `thirty-sessions`: Given thirty sessions each having recorded a ticket at a later moment than the one before, the first of them recording again after all the others, then two more sessions, when each of the first four and the last two is opened again, then the second and the third, the least recently touched, are gone; the first, whose last touch is recent, the fourth and the last two are there. Test: the scope of the session > only the thirty most recent sessions are kept, the least recently touched going first.
- `pane-lists-both` (nominal) [AC-45, BR-i14] proves `the-pane`: Given a ticket named by a prompt and another recorded by the agent with its remaining text, when the pane is drawn on the terminal and on the desktop app, then both rows show, the recorded one with its remaining text. Test: the pane > lists a mentioned ticket and a recorded one (terminal, desktop).
- `pane-with-nothing` (limit) [AC-46, BR-i14] proves `the-pane`: Given a session where no ticket was named, when the pane is drawn, then it says no ticket was mentioned. Test: the pane > says so when no ticket was mentioned.
- `tried-by-a-person` (nominal) [AC-47] proves `the-pane`, `tied-to-the-session-id`: Given the plugin installed in a terminal session and in a desktop-app session, when a person names tickets, lets the agent record some, runs `/issues`, then resumes and `/clear`s the session, then the result is recorded where the work is tracked, with the surface it was tried on and what the table held after the resume and after the `/clear`. Test: none automated. What a mocked session cannot prove is whether the pane draws on the real surface, whether the engine really hands a resumed session its own id back, and whether the final text of a real turn reaches the detector; a person tries it and records the result.
- `failed-read-retried` (limit) [AC-66, BR-i5, BR-i6] proves `data/tracker-columns.failure-not-kept`: Given a tracker whose first read fails and whose second read gives the columns `Todo` and `Shipped`, when the session starts, then the agent records a ticket as `Todo`, then another as `Backlog`, and the pane is opened, then the tool registered at start lists the default columns, the first record is accepted, the second is refused with `Todo, Shipped, Unknown`, the pane names the tracker's columns, and no further read follows. Test: the status vocabulary comes from the tracker > a failed read is not remembered: the next call reads again and the columns change.
- `named-done-column` (nominal) [AC-67, BR-i5] proves `data/tracker-columns.done-column`, `data/tracker-columns.source`: Given a tracker with the columns `Todo`, `Shipped`, `Archived` whose `board.flow.done` names `Shipped`, and another that declares only `board.options` keys `Todo`, `Doing`, `Shipped`, when a ticket is recorded in `Shipped`, then one in `Archived` on the first tracker, and an unknown status is refused on the second, then the first ticket is not open and the second is; the second tracker's columns are its option keys, with `Unknown`, and its last one closes a ticket. Test: the status vocabulary comes from the tracker > board.flow.done names the done column, whatever its place; the status vocabulary comes from the tracker > without columns, the keys of board.options are the columns and the last one is done.
- `open-tickets-first` (nominal) [AC-68, BR-i14] proves `open-first`: Given tickets 30 and 1 recorded as `Done`, 5 as `In progress` and 20 as `Backlog`, in that order, when the pane is drawn, then the rows read 5, 20, 1, 30 and the summary line says four mentioned, four taken into account, two open. Test: the pane > open tickets come first, each group by number, under the summary line.
- `known-ticket-listed-once` (limit) [AC-40, BR-i1, BR-i11] proves `data/ticket-row.one-row-per-ticket`: Given a ticket recorded by the agent, then named again in a final text, when the turn completes and the agent records it again, then the table holds one row. Test: what is detected, and from where > what the agent says > a ticket already known is not listed twice.

## Assessment

- `observability` (treated): A known limit: a wrong or old status is not detected, the person has to check it. Probability 2.
- `security` (irrelevant): The table stays on the machine and the mod makes no network call.
- `personal-data` (irrelevant): It keeps ticket numbers and short notes on the work, nothing about a person.
- `performance` (irrelevant): It holds the tickets of one session and reads no network.
