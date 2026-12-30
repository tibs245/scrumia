# The studio: the tickets of the project

- icon: square-kanban
- area: Specs and studio
- uses: mechanism/module-contribution
- uses: mechanism/read-the-github-board
- reached: anywhere
- sketch: sketches/studio-board.html
- sizes: half, computer
- implemented: studio
- impact: 2
- usage: 3

## Why

- `value`: For the person who follows the work: they see what is ready, under way and done beside the specs, without leaving for the tracker.
- `measure`: Not instrumented today; read by asking whether they still open the tracker to know where things stand.

## Scope

- `read-only` (out): Changing a ticket is left to the tracker. Nothing is changed from here: a ticket opens in the person's browser, where it can be.

## Rules

### showing: Seeing the tickets

- `shown-the-trackers-way` answers `maintainability`: The columns and their names are the tracker's, in the order the project's configuration gives, the empty ones included; a column added to the tracker since shows after them as soon as it holds a ticket. The project chooses what comes first, columns or sprints, and the person changes it while reading.
- `tied-by-name`: A ticket concerns the bricks whose name is written in its title or its text, as the tickets of an approved proposal do; the path of an older feature counts too. What a ticket only waits for, or asks to check again, does not count. Nothing is to be kept up by hand.

### reading: Asking the tracker

- `only-when-opened`: The tracker is asked when the person opens the tickets or asks to read again, never before. A copy that opens in a browser holds no ticket: it would show yesterday's as today's.

## Screen

- `another-tracker-is-said`: When the project keeps its tickets with a tracker the studio cannot read, the page of the tickets and the tab of a feature are there, and say in the place of the tickets: "This project keeps its tickets in Acme. The studio can only show tickets kept on GitHub for now. Nothing is broken: open them in Acme, or run `scrumia ticket read` in a terminal." It is said as information, never as an error. No empty column is drawn, and nothing offers to read again.
- `no-ticket-yet`: A board that holds no ticket at all, finished ones included, says: "There is no ticket here yet. If this project kept its tickets in another tool before, they are still there: they were not copied."
- `no-key-asked-for-nothing`: With such a tracker, the settings of the project say that its tickets are in Acme, which the studio cannot show yet, and the studio does not ask for a GitHub key to read tickets.

### showing

- `by-sprint`: By sprint, the nearest date comes first and tickets without a sprint last. A ticket shows its number, its labels, and its sprint or its column, whichever the page is not sorted by.
- `labels-as-on-the-tracker`: A label wears the colour the tracker gives it. By night the same hue is only a tint, with the text light enough to read. A label whose colour is not known stays plain.
- `tickets-of-a-feature`: Beside its reading and its analysis, a feature or a shared brick has its tickets, with their column and their sprint. When none names it, the page says what to write in one. Without a tracker module this tab does not exist; with one the studio cannot read, it says so.

### reading

- `read-time-said` answers `errors`, `reliability`: The page says when it was read and offers to read again. When that fails it says why and keeps what it had, with its time.
- `nothing-silently-missing` answers `reliability`: Finished tickets are left out until asked for, and the page says so. A reading that brought only part of the board gives both numbers. Tickets closed without being finished, and discussions, stand apart under their own name.

## Data

### showing

- `setting`: `tickets`, with `from` (`github`) given by the module and `shown` (`board` or `sprints`), which the project may choose under `settings.studio`.

## Technical

- `which-tracker`: The studio knows that there is another tracker, and its name, from what that module declares in `answers.json`, which it reads and never runs.

### reading

- `its-own-reader`: The studio asks GitHub itself, through its public interface: neither the module's command nor `gh` has to be there. It reads the whole board page by page. The project's configuration says which connector, which board and which columns.
- `a-key-already-there` answers `security`, `errors`: The key is chosen as `feature/studio-machine.one-key-for-github` says. A key without the right to read projects is said, with the right it lacks.

## Criteria

- `no-tracker-no-view` (limit) proves `tickets-of-a-feature`, `mechanism/module-contribution.nothing-when-absent`: Given a project without a tracker module, when the studio opens, then no view speaks of tickets, even if the project chose how to show them. Test: `a_module_brings_tickets_and_the_project_chooses_how_they_show`.
- `nothing-asked-before` (limit) proves `only-when-opened`: Given a project with a tracker, when the studio is opened and other screens are read, then the tracker was not asked. Test: `studio/tests/window.js`.
- `columns-then-sprints` (nominal) proves `shown-the-trackers-way`, `by-sprint`: Given tickets in two columns and two sprints, when the tickets are opened and then shown by sprint, then each stands in its column, then in its sprint. Test: `studio/tests/window.js`.
- `label-keeps-its-colour` (nominal) proves `labels-as-on-the-tracker`: Given a label with a colour on GitHub, when its ticket is shown, then the label has that colour, and what is not a colour is left out. Test: `studio/tests/window.js`, `a_board_keeps_the_trackers_columns_and_says_what_it_lacks` in `studio/engine/tests/board.rs`.
- `failure-keeps-the-last` (limit) proves `read-time-said`: Given tickets on screen, when reading again fails, then the reason shows and the tickets stay. Test: `studio/tests/window.js`.
- `partial-is-said` (limit) proves `nothing-silently-missing`, `mechanism/read-the-github-board.the-studio-has-its-own`: Given an answer holding fewer tickets than the board, when it is read, then both numbers are kept for the page. Test: `a_board_keeps_the_trackers_columns_and_says_what_it_lacks`.
- `only-its-own` (nominal) proves `tied-by-name`, `tickets-of-a-feature`: Given two tickets of which one names a feature, when the tickets of that feature are opened, then only that one shows. Test: `studio/tests/window.js`.
- `recheck-is-not-its-work` (limit) proves `tied-by-name`: Given a ticket opened by a proposal on a shared brick, which lists the features to check again, when it is read, then it belongs to the shared brick and to none of those features. Test: `a_ticket_belongs_to_the_bricks_it_names_as_its_work`.
- `read-to-the-last-page` (nominal) proves `its-own-reader`: Given a board of several pages, when it is read, then the tickets of every page are there, each with its column, its labels and its sprint. Test: `a_board_is_read_page_after_page`.
- `no-key-is-said` (limit) proves `a-key-already-there`: Given a machine with no key for GitHub, or one that may not read projects, when the tickets are opened, then the page says which is the case and what to do, and GitHub was sent nothing else. Test: `without_a_key_the_studio_says_what_to_do`, `studio/tests/window.js`.
- `other-tracker-explained` (nominal) proves `another-tracker-is-said`, `which-tracker`: Given a project whose tickets are in Acme, when the tickets are opened, then the page names Acme, says why its tickets are not shown and where to see them, and GitHub was asked nothing. Test: none automated yet. Run with a stand-in tracker and read the result.
- `empty-board-explained` (limit) proves `no-ticket-yet`: Given a board on GitHub without a ticket, when the tickets are opened, then the page says so and that the tickets of a former tracker were not copied. Test: none automated yet. Run with a stand-in tracker and read the result.

## Assessment

- `reliability` (treated): GitHub has already returned too few tickets, as the included board reading brick says. Probability 2.
- `personal-data` (irrelevant): It shows tickets from the tracker and keeps nothing about a person.
