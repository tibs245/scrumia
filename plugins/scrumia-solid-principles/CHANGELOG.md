# Changelog — scrumia-solid-principles

All notable changes to this module, on [Keep a Changelog 1.0.0](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

## [0.6.0] - 2026-12-30
### Changed
- **Breaking**: `scrumia-place` needs the `scrumia` command: install it before taking this version.
  Missing, it exits 127 and says how to get it. Python and `scrumia-extends` are no longer needed
  for it. Its findings, JSON and exit codes are the same. A wrong option is refused in other words,
  and an option is written whole: `--gen` no longer stands for `--generic`.
- `scrumia code place` gives the same answer.

## [0.5.0] - 2026-12-28
### Added
- `rules/closest-common-place.md` — a file lives beside the only thing that uses it, else in the
  closest folder shared by all that do, else in one meant for everyone.
- `scrumia-place` — names each file kept away from that place, and where it belongs. The settings
  `generic` and `assembles` name the folders this does not hold for (#490).
- `studio.json` — ScrumIA Studio shows this module's own guides in its documentation, and
  searches them.
- `studio.json` gives this module its `look`: the icon and the colour that tell its rules and
  its guides apart in the studio.
- `extends.json` — the five principles and the over-application refusal are contributed
  to the `implement`, `review` and `audit` registers.
- `studio.json` — ScrumIA Studio says what this module is for and its commands, in English and in
  French (#490).

### Changed
- Wording: an app lists the module in its `modules`.
- **Breaking — this module is now `scrumia-solid-principles`, renamed from `scrumia-practice-solid`.**
  There is no category of module and no vocabulary naming one, so the prefix that
  named one is gone ([ADR-0024](https://github.com/tibs245/scrumia/blob/main/docs/adr/0024-no-category-of-module.md)).
  A project that installed the old name has an unresolved key until it updates
  `.scrumia/config.yaml` and reinstalls; the marketplace carries no redirect.
- Its configuration is read from this module's own `params:`, through
  `scrumia-extends --settings`, like every other module's.
- `README.md` — addressed to whoever is deciding whether to run this module, not to the
  agent that already does: what it answers, what it refuses, what it ships.
- The command that reads this module's settings names `settings.practices.scrumia-solid-principles`,
  so a value still written there is read; `scrumia-extends` is now a declared dependency (#490).

### Deprecated
- `settings.practices.scrumia-solid-principles` and `.scrumia/practices/scrumia-solid-principles.md` — read for now.
  Use this module's own `params:` and `.scrumia/overrides/scrumia-solid-principles.md`; both retired
  names go in the release that closes the window
  [`release-versioning`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/feature/release-versioning.md) fixes.

## [0.4.0] - 2026-08-10
### Added
- SOLID, applied app by app: each principle with the limit past which applying it costs more than it saves.
- `scrumia-solid-principles`, `scrumia-solid-audit`, `scrumia-solid-refactor` — the reference, the audit for violations *and* over-applications, and the refactor.

Earlier versions shipped without a changelog; `0.4.0` is the first version this file
describes, and it states what the module carries rather than reconstructing how it got
there. That history is in the repository's git log and its issues.
