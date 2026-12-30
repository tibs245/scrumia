# Changelog — scrumia-rhf

All notable changes to this module, on [Keep a Changelog 1.0.0](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

## [0.2.1] - 2026-12-30
### Fixed
- Claude Code 2.1.358 and later finds this module, installed and enabled, instead of reporting it absent.

## [0.2.0] - 2026-12-28
### Changed
- **Breaking — the project override moves to `.scrumia/overrides/scrumia-rhf.md`,
  from `.scrumia/impl/scrumia-rhf.md`.** `.scrumia/impl/` and
  `.scrumia/practices/` only ever differed by a category of module that no longer
  exists, so they collapse into one directory
  ([ADR-0024](https://github.com/tibs245/scrumia/blob/main/docs/adr/0024-no-category-of-module.md)).
  A project with an override file must move it; left where it is, it is not read.

### Added
- `state-through-library` — a form is sent once: its button is disabled while it is being sent,
  and its handler returns its promise. The audit looks for it.
- `studio.json` — ScrumIA Studio shows this module's own guides in its documentation, and
  searches them.
- `studio.json` gives this module its `look`: the icon and the colour that tell its rules and
  its guides apart in the studio.
- `studio.json` — ScrumIA Studio lists the official documentation this module relies on, in
  its links and its quick search.
- `extends.json` — the three refusals (`form-has-resolver`,
  `inputs-are-registered`, `state-through-library`) are contributed to
  the `implement` and `review` registers, so a skill applies them
  without naming this module.
- `rules/` — one file per refusal, citing `https://react-hook-form.com`
  pinned to v7.
- `skills/rhf-audit/SKILL.md` — the audit against the three refusals.
- The capability the plugin carries: declarative form management for
  React implementations, paired with schema-driven validation through
  a resolver.
- `studio.json` — ScrumIA Studio says what this module is for and its commands, in English and in
  French (#490).
### Fixed
- The README and audit no longer claim a framework filter: the app's module list decides what applies.
