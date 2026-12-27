# The studio: the documentation at hand

- icon: book-marked
- area: Specs and studio
- uses: mechanism/module-contribution
- leads: feature/studio-links (an address of the project is met in a page)
- reached: anywhere
- sketch: sketches/studio-documentation.html
- sizes: half, computer
- implemented: studio
- impact: 2
- usage: 2

## Why

- `value`: For whoever builds or reviews: the good practices the project follows are one search away, instead of somewhere in the folder of a module.
- `measure`: Not instrumented today; read by asking whether people open the guides of their modules from here.

## Rules

### pages: Which pages are shown

- `sources` answers `maintainability`: The section gathers sources: the guides each installed module names, and the folders or files the project names. Each page says which source it comes from.
- `bounded` answers `performance`: A source gives at most 500 pages, and hidden files and folders are not read; the studio says when a source is cut.

### safety: What stays protected

- `on-the-machine-only` answers `security`: Only Markdown files already on the machine are read. A path that leaves the folder of whoever names it, through a link of the file system included, is not read, and the studio says which.
- `read-only` answers `security`: Nothing is edited there, and a page runs no script: what it holds is shown as text, markup included. Only its comments and its head of settings, which are not for readers, are left out.
- `export-carries-the-pages` answers `security`: A page exported from the studio carries the text of the documentation the project and its modules name, so that it can be read elsewhere. What a machine's own settings name is left out.

## Screen

### pages

- `no-source-no-screen`: Without any page, neither the screen nor its place in the menu and the search exists.

### reading: Finding and reading pages

- `grouped`: The pages of the project come first, then those of each module under its name, with its picture and its colour. The pages of one folder are gathered in one card under the title their source was given. A field narrows them by name.
- `links-in-a-page`: A link to another page of the documentation opens it here. An address of the web opens only when it is one of the project's links; any other is written out, to be copied.
- `searched-too`: The quick search answers with these pages, after the features and the rules.

## Data

### pages

- `setting`: A title and a path each, under `documentation` of a module's `studio.json`, or of `settings.studio` for the project. The path names a folder, read with what it holds, or one `.md` file.

## Criteria

- `module-guides-listed` (nominal) proves `sources`, `grouped`: Given a project that runs a module shipping guides, when the section is opened, then they are listed under that module and open for reading; without the module, they are not there. Test: `studio/tests/window.js`, `a_project_without_modules_is_asked_nothing`.
- `stays-in-its-folder` (limit) proves `on-the-machine-only`: Given a source whose path or whose file leads out of its folder, when the documentation is read, then nothing outside is read, the studio names it, and the other pages show. Test: `pages_are_read_inside_their_own_folder_only`.
- `markup-is-text` (limit) proves `read-only`: Given a page that holds an HTML element with a script, when it is opened, then the element is shown as text and nothing runs. Test: `studio/tests/window.js`.
- `found-by-the-quick-search` (nominal) proves `searched-too`: Given a word that only a page holds, when it is typed in the quick search, then the page is offered after the rules. Test: `studio/tests/window.js`, `studio/tests/page.js`.

## Assessment

- `observability` (irrelevant): The person reads on the screen what was cut or not read, and nothing goes on behind it.
- `reliability` (irrelevant): It only reads files on the machine, and reading again loses nothing.
- `personal-data` (irrelevant): It shows guide pages and keeps nothing about a person.
