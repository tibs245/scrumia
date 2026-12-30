# Changelog — scrumia-design

All notable changes to this module, on [Keep a Changelog 1.0.0](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

## [0.5.1] - 2026-12-30
### Fixed
- Claude Code 2.1.358 and later finds this module, installed and enabled, instead of reporting it absent.

## [0.5.0] - 2026-12-28
### Added
- `studio.json` — ScrumIA Studio shows this module's own guides in its documentation, and
  searches them.
- `studio.json` gives this module its `look`: the icon and the colour that tell its rules and
  its guides apart in the studio.
- `registers.json`, `extends.json` and `dependencies.jsonl` — this module opens the
  `design` register and contributes to `implement`, `review`, `audit` and `convene`;
  the designer role reaches the team through `convene` rather than through prose.
- `studio.json` — ScrumIA Studio says what this module is for, its commands and its settings, in
  English and in French (#490).

### Changed
- `scrumia-design-setup` registers the designer under the module's full key.
- `README.md` — addressed to whoever is deciding whether to run this module, not to the
  agent that already does: what it answers, what it refuses, what it ships.
- The designer reads what the specs say of a screen in either format: the `Screen` section of a
  composed feature, or its `ux.md`.
- Settings are read from this module's own `params:` through `scrumia-extends`, `settings.design`
  still being read, and a `remote` nobody wrote means not shared (#490).

## [0.4.0] - 2026-08-10
### Added
- The `design` slot: identity, tokens and components under `design/`, one directory per component.
- `scrumia-design-system` — the reference to load before writing anything a user will look at.
- `scrumia-design-setup`, `scrumia-design-audit`, `scrumia-design-sync` — install the tree, audit an existing interface for drift *and* for mutedness, and publish a component to a Claude Design project.
- The `designer` standing role — the only role that judges what a user actually sees.

Earlier versions shipped without a changelog; `0.4.0` is the first version this file
describes, and it states what the module carries rather than reconstructing how it got
there. That history is in the repository's git log and its issues.
