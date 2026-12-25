# The studio: the tickets of the project

- area: Specs and studio
- uses: mechanism/module-contribution
- uses: mechanism/read-the-github-board
- sketch: sketches/studio-board.html

## Why

- `value`: For the person who follows the work: they see what is ready, under way and done beside the specs, without leaving for the tracker.
- `measure`: Not instrumented today; read by asking whether they still open the tracker to know where things stand.

## Rules

- `shown-the-trackers-way`: The columns, their order and their names are the tracker's, the empty ones included, and a column added there since still shows. The project chooses what comes first, columns or sprints, and the person changes it while reading.
- `read-only`: Nothing is changed from here. A ticket opens in the person's browser, where it can be.
- `only-when-opened`: The tracker is asked when the person opens the tickets or asks to read again, never before. A copy that opens in a browser holds no ticket: it would show yesterday's as today's.

## Screen

- `by-sprint`: By sprint, the nearest date comes first and tickets without a sprint last. A ticket shows its number, its labels, and its sprint or its column, whichever the page is not sorted by.
- `read-time-said`: The page says when it was read and offers to read again. When that fails it says why and keeps what it had, with its time.
- `nothing-silently-missing`: Finished tickets are left out until asked for, and the page says so. A reading that brought only part of the board gives both numbers. Tickets closed without being finished, and discussions, stand apart under their own name.

## Data

- `setting`: `tickets`, with `from` (`github`) given by the module and `shown` (`board` or `sprints`), which the project may choose under `settings.studio`.

## Technical

- `one-reader`: The connector runs `scrumia-board read`, the command agents use, and draws its answer. It needs `gh`, signed in with the right to read projects.

## Criteria

- `no-tracker-no-view` (limit): Given a project without a tracker module, when the studio opens, then no view speaks of tickets, even if the project chose how to show them. Test: `a_module_brings_tickets_and_the_project_chooses_how_they_show`.
- `nothing-asked-before` (limit): Given a project with a tracker, when the studio is opened and other screens are read, then the tracker was not asked. Test: `studio/tests/window.js`.
- `columns-then-sprints` (nominal): Given tickets in two columns and two sprints, when the tickets are opened and then shown by sprint, then each stands in its column, then in its sprint. Test: `studio/tests/window.js`.
- `failure-keeps-the-last` (limit): Given tickets on screen, when reading again fails, then the reason shows and the tickets stay. Test: `studio/tests/window.js`.
- `partial-is-said` (limit): Given an answer holding fewer tickets than the board, when it is read, then both numbers are kept for the page. Test: `a_board_keeps_the_trackers_columns_and_says_what_it_lacks`.
