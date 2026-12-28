# The studio: one window for all projects

- icon: folders
- area: Specs and studio
- leads: feature/studio-home (a project is opened)
- leads: feature/start-with-an-agent (the folder is no project yet)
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

- `a-folder-made-by-another-is-asked-about` answers `security`: Git runs the commands a folder carries in its settings and its hooks. One that has some is opened only once the person could read each of them and said they trust who made it. A plain clone carries none, and asks nothing.
- `asked-again-when-it-changes` answers `security`: What the person said yes to is kept, script by script, as it was shown. When one is new or no longer the same, the window asks again, shows that one alone with the lines that moved, and does nothing before the answer. It looks when the project is opened and before each action that has git run them: starting or changing branch, recording, receiving, sending, proposing, following a link. A script taken away asks nothing.
- `what-arrives-does-not-run-first` answers `security`: When a reception or a change of branch brings other hooks, none runs during that move, and the window asks about them right after.
- `only-the-script-is-followed` (limit) answers `security`: What a script calls in turn, such as the tests of the project, is not compared. Nor is a setting that transforms the files looked at again between two actions, when git only reads them.
- `reading-runs-nothing` answers `security`: Reading a project never runs what it holds: neither a repository hidden in one of its folders, nor a file named like a library of the tools, nor a hook, even a trusted one.
- `inside-its-folder` answers `security`: A link that leads out of the project is neither read nor written through.

## Screen

### list

- `added-by-choosing-its-folder`: A project is added by choosing its folder in the window of the system. Pasting its address is possible too, folded.
- `no-project-yet`: Under the way to add a project, two prompts to copy have an agent make one of a folder: a new project, or one that has code. A folder refused leads there.
- `known-projects`: One card per project, with its branch and its folder. One whose folder is gone says so.

### switching

- `project-and-branch-always-shown`: At the top of the menu, one button as wide as it names the project and the branch on screen. It lists the known projects, the one on screen checked, and offers to add one and to see the branches. The button that folds the menu is above it, beside the name of the studio.

## Technical

### list

- `file`: `scrumia/projects.json`, beside the person's preferences.

### safety

- `trusted-scripts` answers `personal-data`: `scrumia/trusted.json`, beside the list, holds the text of the scripts trusted in each folder. Only the person can read it, since a setting may hold a key. Taking a project off the list forgets them.
- `hooks-of-husky`: Where the hooks are Husky's `_` folder, which only calls the scripts beside it, those scripts are compared too.

## Criteria

- `last-one-first` (nominal) proves `the-list-is-personal`: Given two projects opened one after the other, when the list is read, then the last is first and each is there once. Test: `the_projects_opened_are_listed_the_last_one_first`.
- `passes-from-one-to-the-other` (nominal) proves `nothing-of-the-former-one`: Given two projects, when the second is opened and then the first again, then the window shows the features of each in turn. Test: `studio/tests/window.js`.
- `without-specs-yet` (nominal) proves `what-a-project-is`: Given a folder with a ScrumIA configuration and no specs, when it is opened, then it is a project, and its settings show its modules. Test: `a_project_without_specs_opens`.
- `not-a-project-is-said` (limit) proves `what-a-project-is`, `no-project-yet`: Given a folder with neither specs nor a ScrumIA configuration, when it is asked for, then the window says so, stays where it was, and shows the two prompts. Test: `studio/tests/window.js`.
- `asked-once` (limit) proves `a-folder-made-by-another-is-asked-about`: Given a folder whose git settings name commands, when it is opened for the first time, then the window shows them and opens it only on a yes, and does not ask again. Test: `studio/tests/window.js`.
- `asked-again` (limit) proves `asked-again-when-it-changes`: Given a trusted folder one of whose commands has changed, when a branch is started, then the window shows that command as it was and as it is, no branch is started, and the project stays on screen; after a yes, the same action goes through. Test: `studio/tests/window.js`.
- `only-what-was-read` (limit) proves `asked-again-when-it-changes`: Given a script that changes again while the person reads it, when they say yes, then the last version is asked about. Test: `a_trusted_folder_is_asked_about_again_only_for_what_changed`.
- `arrived-and-waiting` (limit) proves `what-arrives-does-not-run-first`, `hooks-of-husky`: Given a project whose hooks are among its files, when a reception or a change of branch brings another one, then it does not run, and it is asked about. Test: `a_script_that_arrives_waits_for_a_yes`.
- `nothing-ran` (limit) proves `reading-runs-nothing`: Given a project with a file watcher of its own and a repository hidden in a folder, when it is read, then neither ran anything. Test: `reading_a_project_runs_nothing_it_carries`.
- `links-stay-inside` (limit) proves `inside-its-folder`: Given a link to a file or a folder outside, when the project is read or written, then it is refused, and nothing was written. Test: `a_link_that_leaves_the_project_is_neither_read_nor_written_through`.

## Assessment

- `security` (treated): A script changed since the yes is asked about before it runs; what it calls in turn is not compared. Impact 4, probability 1.
- `observability` (irrelevant): The person sees at once when a project does not open.
- `performance` (irrelevant): It handles the short list of one person's projects.
- `contracts` (irrelevant): Only the studio writes and reads its list of projects.
