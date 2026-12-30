# Changelog — scrumia-compound-design

All notable changes to this module, on [Keep a Changelog 1.0.0](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

## [0.2.1] - 2026-12-30
### Fixed
- Claude Code 2.1.358 and later finds this module, installed and enabled, instead of reporting it absent.

## [0.2.0] - 2026-12-28
### Added
- `studio.json` — ScrumIA Studio shows this module's own guides in its documentation, and
  searches them.
- `studio.json` gives this module its `look`: the icon and the colour that tell its rules and
  its guides apart in the studio.
- `studio.json` — ScrumIA Studio lists the official documentation this module relies on, in
  its links and its quick search.
- `studio.json` — ScrumIA Studio says what this module is for and its commands, in English and in
  French (#490).

### Fixed
- `compound-audit` names a broken rule by its own name, no longer by a number of this module's spec
  that the reader does not have.
- The recommended examples toggle with a `<button>`, no longer with a clickable `<div>` that no
  keyboard reaches.
- `README.md` no longer names two implementation modules that do not exist.
### Changed
- The README cites the pattern's source; the audit says its trace is read by hand, not by a script.

## [0.1.0] - 2026-08-14
### Added
- `extends.json` contributing three refusals to the `implement` register only — children-reach-parent-through-context, sub-components-co-located, compound-consumed-as-unit. The plugin deliberately does not contribute to `review`; a compound's review is the same review any component passes.
- `rules/` — one markdown file per refusal, each citing the patterns.dev reference as its single source.
- `docs/principle.md` — the pattern in one page, framework-agnostic.
- `docs/react.md`, `docs/vue.md`, `docs/solid.md`, `docs/angular.md` — the same principle in each framework's idiom. The four read in any order; none translates another.
- `skills/compound-audit/` — answers "is this compound composed correctly?" by reading the parent, the parts, and the public surface against the three refusals.
- README citing `https://www.patterns.dev/react/compound-pattern/` as the single authority for the pattern.