# How a declared module becomes a directory

- icon: folder-open
- uses: data/module-declaration

## Why

- `serves`: A person whose machine holds more modules than one project needs: only what their project declares applies there, and a declared module that cannot be used is reported as missing.
- `origin`: Which modules are installed came to be read from the harness itself, not from names written into skills, leaving the project's configuration to say which of them run. `docs/adr/0020`

## Scope

- `finding-is-elsewhere` (out): Which directories are looked in, what binds a declaration to one of them, and what happens when none or two answer are `mechanism/find-a-module`'s.

## Rules

- `reachable-and-run`: Declaring a module in `.scrumia/config.yaml` does not put it on `PATH`. Both are required and answer different questions: the harness decides what is reachable, the configuration decides what is run. A module declared and not enabled is reported as a declared absence, not as a configuration error.
- `undeclared-is-dropped` [BR-2]: A module discovered on the machine and named in no `modules` mapping is dropped right after discovery: it is installed, and this project does not run it.
- `never-cached`: Which modules exist here is answered by the harness through `PATH` plus the shared and local directories, and which of them this project runs by `modules`, at every call. Where a `shared` or `local` module sits is read when such a key is declared.
- `retired-shape-said`: Three shapes have existed, tested in a fixed order so a half-migrated file cannot resolve to nothing. `modules:` present: it, and only it, is read, with no warning. No `modules:` but `extends:`: that is read, with a warning to migrate to `modules:` (`docs/adr/0021`). Neither, but `composition:` or `practices:`: those are read, with a warning to migrate to `modules:`. None of them: nothing is read.
- `empty-composition-named`: A file that declares nothing in any shape gives an empty composition, said as such. This case must not be silent: a tool that tests for the wrong shape resolves zero modules, every table then renders empty and nothing fails, so it looks like a correct run.
- `retired-list-holds-bare-names`: A bare name is not a declaration under `modules:`, but it is what the retired `extends:` list carried, and there it is still resolved; the migration turns on that difference. The shadow it produces is `mechanism/find-a-module`'s.

## Technical

- `path-is-load-bearing`: The harness prepends `<pluginRoot>/bin` to the session `PATH` for every enabled plugin, with the install path, version segment included, already resolved. A published name relies on that fact to be run; discovery reads it the other way round, to learn which modules are present. No module therefore needs to publish an executable in order to contribute, or to know where any other module lives (`docs/adr/0018`, `docs/adr/0020`), and `PATH` is load-bearing for the whole composition.
- `app-of-a-file`: Which app a file belongs to is the longest `apps[].path` prefixing it, computed when `--path` is given.
