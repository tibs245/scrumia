# Changelog — scrumia-functional-programming

All notable changes to this module, on [Keep a Changelog 1.0.0](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

## [0.3.0] - 2026-12-30
### Changed
- **Breaking**: `scrumia-functional-programming-check-vocabulary` needs the `scrumia` command: install
  it before taking this version. Missing, it exits 127 and says how to get it.
- `scrumia code vocabulary <folder>` asks the same of another paradigm module, and takes
  `--json`.
### Fixed
- The vocabulary check names the right line, and quotes it, after a `Verified in:` line.

## [0.2.0] - 2026-12-28
### Added
- `studio.json` — ScrumIA Studio shows this module's own guides in its documentation, and
  searches them.
- `studio.json` gives this module its `look`: the icon and the colour that tell its rules and
  its guides apart in the studio.
- `studio.json` — ScrumIA Studio says what this module is for, in English and in French (#490).

### Fixed
- The README and the vocabulary check say each rule in words, no longer by a number of this module's
  spec that the reader does not have.
- `total-functions` tells a broken program from an input without an answer: `scrumia-effect`
  asks to stop on the first, and this module read as forbidding it.
- `immutability` leaves a variable that only its own function reads to the language's module.
### Changed
- Wording: an app lists the module in its `modules`.

## [0.1.0] - 2026-08-22
### Added
- `extends.json` — the six paradigm principles (purity, totality, referential
  transparency, immutability, composition over inheritance, effect discipline) and
  the misplaced-rule finding are contributed to the `implement`, `review` and
  `find-spec` registers.
- `bin/scrumia-functional-programming-check-vocabulary` — the vocabulary gate
  (CI refuses a PR whose check exits non-zero). Auto-discovered by
  `tools/validate.py`, which scans `plugins/*/bin/*`.
- `README.md` — addressed to whoever is deciding whether to run this module,
  not to the agent that already does: what it answers, what it refuses, what it
  ships, what it expects to find.
