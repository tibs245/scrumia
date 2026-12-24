# How a declared module becomes a directory

- uses: data/module-declaration

## Rules

- `reachable-and-run`: Declaring a module in `.scrumia/config.yaml` does not put it on `PATH`. Both are required and answer different questions: the harness decides what is reachable, the configuration decides what is run. A module declared and not enabled is reported as a declared absence, not as a configuration error.
- `undeclared-is-dropped` [BR-2]: A module discovered on the machine and named in no `modules` mapping is dropped right after discovery: it is installed, and this project does not run it.
- `never-cached`: Which modules exist here is answered by the harness through `PATH` plus the shared and local directories, and which of them this project runs by `modules`, at every call. Where a `shared` or `local` module sits is read when such a key is declared.
- `retired-shape-said`: Three shapes have existed, tested in a fixed order so a half-migrated file cannot resolve to nothing. `modules:` present: it, and only it, is read, with no warning. No `modules:` but `extends:`: that is read, with a warning to migrate to `modules:` (`docs/adr/0021`). Neither, but `composition:` or `practices:`: those are read, with a warning to migrate to `modules:`. None of them: nothing is read.
- `empty-composition-named`: A file that declares nothing in any shape gives an empty composition, said as such. This case must not be silent: a tool that tests for the wrong shape resolves zero modules, every table then renders empty and nothing fails, so it looks like a correct run.
- `retired-list-holds-bare-names`: A bare name is not a declaration under `modules:`, but it is what the retired `extends:` list carried, and there it is still resolved; the migration turns on that difference. The shadow it produces is `feature/local-extension`'s.

## Technical

- `discovery`: Module roots are discovered in three tiers, all read in one pass, each root tagged with the tier it came from: the marketplace tier through the `PATH` the harness provides, the shared tier through `$SCRUMIA_SHARED_DIR`, the local tier through `.scrumia/modules/`. No tier is a fallback for another. Which directory each of the last two is, and what binds a key to a root, is `feature/local-extension`'s.
- `path-is-load-bearing`: The harness prepends `<pluginRoot>/bin` to the session `PATH` for every enabled plugin, with the install path, version segment included, already resolved. A published name relies on that fact to be run; discovery reads it the other way round, to learn which modules are present. No module therefore needs to publish an executable in order to contribute, or to know where any other module lives (`docs/adr/0018`, `docs/adr/0020`), and `PATH` is load-bearing for the whole composition.
- `declaration-to-root`: Discovery yields a root, its tier, and a source derived from `plugin.json`'s `repository` or `homepage`, normalised to `<owner>/<repo>`. A marketplace key binds only a root whose manifest claims that repository; a `local:` or `shared:` key binds by name within its own tier, where a manifest can say nothing useful about a location it does not know it is in.
- `none-or-two-roots`: A declaration no root answers is a declared absence. One that two distinct roots answer is either a shadow, resolved and reported, or a conflict, which is refused. Which of the two, and why identity is the physical path, are `feature/local-extension`'s, as is the debt of binding by name and of a second route to one directory.
- `override-blind-spot`: `$SCRUMIA_MODULE_DIR` replaces the marketplace tier with a directory of `<module>/` checkouts and stands in for it; this repository and CI use it because no harness runs there. CI can therefore only ever exercise the override, never the product's own path. The blind spot is on that tier alone: the shared and local tiers are directories in CI exactly as anywhere else.
- `app-of-a-file`: Which app a file belongs to is the longest `apps[].path` prefixing it, computed when `--path` is given.
