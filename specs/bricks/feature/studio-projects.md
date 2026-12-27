# The studio: one window for all projects

- icon: folders
- area: Specs and studio
- leads: feature/studio-home (a project is opened)
- leads: feature/studio-settings (the settings of the project are asked for)
- reached: anywhere
- sketch: sketches/studio-projects.html
- sizes: half, computer
- implemented: studio
- impact: 3
- usage: 3

## Why

- `value`: For whoever follows several projects: they pass from one to the other in the same window, and always know which one they are looking at.
- `measure`: Not instrumented today; read by asking whether they still open one window per project.

## Scope

- `settings-of-the-project` (out): The settings of the project have their own screen, `feature/studio-settings`.

## Rules

- `two-kinds-of-settings` answers `maintainability`: What the team shares and what one person chooses are never on the same screen. The settings of the project are its files, read and reviewed like the others; what follows the person is under a heading that says so.

### list: Your list of projects

- `the-list-is-personal` answers `personal-data`: The projects opened are kept in the person's own folder, the last one first. No project holds the list, and taking one off it leaves its folder as it is.
- `what-a-project-is` answers `errors`: A folder is a project when it holds specs or a ScrumIA configuration. Any other is refused, and the window stays where it was.

### switching: Changing project

- `nothing-of-the-former-one`: When another project opens, nothing of the former stays on screen, not even while the new one is read.

### safety: Opening a folder safely

- `a-folder-made-by-another-is-asked-about` answers `security`: Git runs the commands a folder carries in its settings and its hooks. One that has some is opened for the first time only once the person has read them and said they trust who made it. A plain clone carries none, and asks nothing.
- `reading-runs-nothing` answers `security`: Reading a project never runs what it holds: neither a repository hidden in one of its folders, nor a file named like a library of the tools.
- `inside-its-folder` answers `security`: A link that leads out of the project is neither read nor written through.

## Screen

### list

- `added-by-choosing-its-folder`: A project is added by choosing its folder in the window of the system. Pasting its address is possible too, folded.
- `known-projects`: One card per project, with its branch and its folder. One whose folder is gone says so.

### switching

- `project-and-branch-always-shown`: At the top of the menu, one button as wide as it names the project and the branch on screen. It lists the known projects, the one on screen checked, and offers to add one and to see the branches. The button that folds the menu is above it, beside the name of the studio.

## Technical

### list

- `file`: `scrumia/projects.json`, beside the person's preferences.

## Criteria

- `last-one-first` (nominal) proves `the-list-is-personal`: Given two projects opened one after the other, when the list is read, then the last is first and each is there once. Test: `the_projects_opened_are_listed_the_last_one_first`.
- `passes-from-one-to-the-other` (nominal) proves `nothing-of-the-former-one`: Given two projects, when the second is opened and then the first again, then the window shows the features of each in turn. Test: `studio/tests/window.js`.
- `without-specs-yet` (nominal) proves `what-a-project-is`: Given a folder with a ScrumIA configuration and no specs, when it is opened, then it is a project, and its settings show its modules. Test: `a_project_without_specs_opens`.
- `not-a-project-is-said` (limit) proves `what-a-project-is`: Given a folder with neither specs nor a ScrumIA configuration, when it is asked for, then the window says so and stays where it was. Test: `studio/tests/window.js`.
- `asked-once` (limit) proves `a-folder-made-by-another-is-asked-about`: Given a folder whose git settings name commands, when it is opened for the first time, then the window names them and opens it only on a yes, and does not ask again. Test: `studio/tests/window.js`.
- `nothing-ran` (limit) proves `reading-runs-nothing`: Given a project with a file watcher of its own and a repository hidden in a folder, when it is read, then neither ran anything. Test: `reading_a_project_runs_nothing_it_carries`.
- `links-stay-inside` (limit) proves `inside-its-folder`: Given a link to a file or a folder outside, when the project is read or written, then it is refused, and nothing was written. Test: `a_link_that_leaves_the_project_is_neither_read_nor_written_through`.

## Assessment

- `security` (treated): A yes is asked only the first time, and no rule says what happens if the commands of the folder change later. Impact 4, probability 2.
- `observability` (irrelevant): The person sees at once when a project does not open.
- `performance` (irrelevant): It handles the short list of one person's projects.
- `contracts` (irrelevant): Only the studio writes and reads its list of projects.
