# The studio: the tickets of the project

- icon: square-kanban
- area: Specs and studio
- uses: mechanism/module-contribution
- uses: mechanism/read-the-github-board
- reached: anywhere
- sketch: sketches/studio-board.html
- sizes: half, computer

## Why

- `value`: For the person who follows the work: they see what is ready, under way and done beside the specs, without leaving for the tracker.
- `measure`: Not instrumented today; read by asking whether they still open the tracker to know where things stand.

## Rules

- `shown-the-trackers-way`: The columns and their names are the tracker's, in the order the project's configuration gives, the empty ones included; a column added to the tracker since shows after them as soon as it holds a ticket. The project chooses what comes first, columns or sprints, and the person changes it while reading.
- `read-only`: Nothing is changed from here. A ticket opens in the person's browser, where it can be.
- `only-when-opened`: The tracker is asked when the person opens the tickets or asks to read again, never before. A copy that opens in a browser holds no ticket: it would show yesterday's as today's.
- `tied-by-name`: A ticket concerns the bricks whose name is written in its title or its text, as the tickets of an approved proposal do; the path of an older feature counts too. What a ticket only waits for, or asks to check again, does not count. Nothing is to be kept up by hand.

## Screen

- `by-sprint`: By sprint, the nearest date comes first and tickets without a sprint last. A ticket shows its number, its labels, and its sprint or its column, whichever the page is not sorted by.
- `labels-as-on-the-tracker`: A label wears the colour the tracker gives it. By night the same hue is only a tint, with the text light enough to read. A label whose colour is not known stays plain.
- `read-time-said`: The page says when it was read and offers to read again. When that fails it says why and keeps what it had, with its time.
- `nothing-silently-missing`: Finished tickets are left out until asked for, and the page says so. A reading that brought only part of the board gives both numbers. Tickets closed without being finished, and discussions, stand apart under their own name.
- `tickets-of-a-feature`: Beside its reading and its analysis, a feature or a shared brick has its tickets, with their column and their sprint. When none names it, the page says what to write in one. Without a tracker module this tab does not exist.

## Data

- `setting`: `tickets`, with `from` (`github`) given by the module and `shown` (`board` or `sprints`), which the project may choose under `settings.studio`.

## Technical

- `one-reader`: The connector runs `scrumia-board read`, the command agents use, and draws its answer. It needs `gh`, signed in with the right to read projects.

## Criteria

- `no-tracker-no-view` (limit): Given a project without a tracker module, when the studio opens, then no view speaks of tickets, even if the project chose how to show them. Test: `a_module_brings_tickets_and_the_project_chooses_how_they_show`.
- `nothing-asked-before` (limit): Given a project with a tracker, when the studio is opened and other screens are read, then the tracker was not asked. Test: `studio/tests/window.js`.
- `columns-then-sprints` (nominal): Given tickets in two columns and two sprints, when the tickets are opened and then shown by sprint, then each stands in its column, then in its sprint. Test: `studio/tests/window.js`.
- `label-keeps-its-colour` (nominal): Given a label with a colour on GitHub, when its ticket is shown, then the label has that colour, and what is not a colour is left out. Test: `studio/tests/window.js`, `a_board_keeps_the_trackers_columns_and_says_what_it_lacks`, `plugins/scrumia-github-project/scripts/test_board.sh`.
- `failure-keeps-the-last` (limit): Given tickets on screen, when reading again fails, then the reason shows and the tickets stay. Test: `studio/tests/window.js`.
- `partial-is-said` (limit): Given an answer holding fewer tickets than the board, when it is read, then both numbers are kept for the page. Test: `a_board_keeps_the_trackers_columns_and_says_what_it_lacks`.
- `only-its-own` (nominal): Given two tickets of which one names a feature, when the tickets of that feature are opened, then only that one shows. Test: `studio/tests/window.js`.
- `recheck-is-not-its-work` (limit): Given a ticket opened by a proposal on a shared brick, which lists the features to check again, when it is read, then it belongs to the shared brick and to none of those features. Test: `a_ticket_belongs_to_the_bricks_it_names_as_its_work`.
