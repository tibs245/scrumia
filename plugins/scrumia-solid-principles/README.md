# scrumia-solid-principles

The SOLID design principles — single responsibility through
dependency inversion — each stated with its own limit of application, not only its rule.
Applies app by app, in object-oriented and functional code alike. (Design principles, not
the SolidJS framework — see `scrumia-impl-solidjs` for that.)

## What it answers

Whether a piece of code is under-abstracted, over-abstracted, or actually SOLID — five
guides, one per principle, an audit that reports violations and over-applications on
equal footing, and a refactor skill that closes one finding at a time.

And whether each file is stored where its users are: one rule,
[closest common place](rules/closest-common-place.md), and the command that checks it.

## What it refuses

- No abstraction with a single implementer — an interface introduced "for later" is the
  over-application this module audits for, not a virtue.
- No violation fixed by a general "make it SOLID" pass. `scrumia-solid-refactor` resolves
  one audit finding at a time, in safe, tested steps.
- No file stored away from its users: not in a neighbouring branch, not higher than the one
  folder that needs it, unless its folder is declared generic.
- No principle applied past where an app's own implementation module already draws the
  line — where one is plugged in, its restriction on a principle takes precedence over
  the generic guide.

## What it ships

| Skill | Role |
|---|---|
| `scrumia-solid-principles` | The reference — five guides, one per principle, each with its limit of application. |
| `scrumia-solid-audit` | Measures an existing app against the five principles: violations and over-applications, both reported. |
| `scrumia-solid-refactor` | Resolves one audit finding at a time, in safe, tested steps. |

| Command | Role |
|---|---|
| `scrumia-place [<folder>] [--generic <folder>] [--assembles <folder>] [--json]` | Says which files are not at the closest common folder of their users, and where to move them. Exit 0 when all are in place, 1 when not, 2 when it could not run. |

Give `scrumia-place` the app's folder: its paths, and the generic ones, start there, and users
outside it are not seen. It reads JavaScript and TypeScript imports, with the `paths` aliases
of the nearest `tsconfig.json`; it counts the other files and does not read them. Tests and
stories do not count as users. It needs git and the `scrumia` command, which is installed apart:
without it, `scrumia-place` exits 127 and says how to get it. `scrumia code place` is the same check.

## Settings it reads

Under this module's own `params:` in `.scrumia/config.yaml`:
`boundaries`, the project-specific infrastructure edges added to the standard ones
(database, HTTP, filesystem, clock, randomness, third-party services) that Dependency
Inversion applies to.

`generic`, the folders meant for everyone, as a list of paths from the app's folder (for
example `[src/ui, src/lib]`). `scrumia-place` never reports a file under one of them, and
`--generic` adds to them for one run.

`assembles`, the folders that only put the others together, such as `[src/app]` with its
routes: their use of a file of another folder does not count, or every screen would have to
move beside the router. `--assembles` adds to them for one run.

The studio has no list kind for a setting, so these two are changed in the file, not on its
screen.

## What it expects to find

An app that lists `scrumia-solid-principles` in its own `modules`. If `scrumia-tdd`
is also plugged in, `scrumia-solid-refactor` defers to its refactor skill for the safety
net before touching code; otherwise it writes minimal characterization tests itself. An
optional `.scrumia/overrides/scrumia-solid-principles.md` records house exceptions without
forking the module.

## Decisions

One so far: why an over-application is audited on equal footing with a violation, rather
than as a lesser note.
