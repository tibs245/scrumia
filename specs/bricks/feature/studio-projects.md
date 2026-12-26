# The studio: one window for all projects

- icon: folders
- area: Specs and studio
- leads: feature/studio-home (a project is opened)
- reached: anywhere
- sketch: sketches/studio-projects.html
- sizes: half, computer

## Why

- `value`: For whoever follows several projects: they pass from one to the other in the same window, and always know which one they are looking at.
- `measure`: Not instrumented today; read by asking whether they still open one window per project.

## Rules

- `the-list-is-personal`: The projects opened are kept in the person's own folder, the last one first. No project holds the list, and taking one off it leaves its folder as it is.
- `two-kinds-of-settings`: What the team shares and what one person chooses are never on the same screen. The settings of the project are its files, read and reviewed like the others; what follows the person is under a heading that says so.
- `nothing-of-the-former-one`: When another project opens, nothing of the former stays on screen, not even while the new one is read.

## Screen

- `project-and-branch-always-shown`: At the top of the menu, one button names the project and the branch on screen. It offers the other projects and the branches.
- `known-projects`: One card per project, with its branch and its folder. One whose folder is gone says so.
- `settings-of-the-project`: Its modules, its languages, its tickets, links and documentation, each with the file where it is set. They are changed there, not here.

## Technical

- `file`: `scrumia/projects.json`, beside the person's preferences.

## Criteria

- `last-one-first` (nominal): Given two projects opened one after the other, when the list is read, then the last is first and each is there once. Test: `the_projects_opened_are_listed_the_last_one_first`.
- `passes-from-one-to-the-other` (nominal): Given two projects, when the second is opened and then the first again, then the window shows the features of each in turn. Test: `studio/tests/window.js`.
- `not-a-project-is-said` (limit): Given a folder without specs, when it is asked for, then the window says so and stays where it was. Test: `studio/tests/window.js`.
