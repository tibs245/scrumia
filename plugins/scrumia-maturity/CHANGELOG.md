# Changelog — scrumia-maturity

All notable changes to this module, on [Keep a Changelog 1.0.0](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

## [0.2.0] - 2026-12-30
### Changed
- **Breaking.** `scrumia-maturity` needs the `scrumia` command: [install it](https://github.com/tibs245/scrumia/blob/main/docs/studio.md#installing-it)
  before taking this version. Its arguments, output and exit codes are the same. It no longer looks for
  `scrumia-spec` on PATH.
- The skills and guides say `scrumia spec` in the place of `scrumia-spec`, which goes away. Update
  `scrumia-core` with this version: it publishes `scrumia`.
- The recent bugs are read from `scrumia-github-project` when the project composes it. Otherwise a
  `scrumia-board` on PATH answers, as before.

## [0.1.0] - 2026-12-28
### Added
- Optional evaluations of composed specs, aspect by aspect. None of them is an error, a debt or a
  condition to go on.
- `studio.json` — ten aspects a project switches on or off, with a `maturity` part that ScrumIA
  Studio reads to show its views, in English and in French.
- `scrumia-maturity-setup` writes the settings, all aspects on to begin with.
- `scrumia-maturity-assess` reads a brick or a feature, says what is incoherent, vague or said
  twice, and writes nothing before a person confirms.
- `scrumia-maturity` on PATH gives what the views show, recent bugs included, and writes who
  confirmed.
- `extends.json` offers `write-spec` the mark of an aspect and `refine` the two lines of a bug,
  both optional.
- Guides on the settings, the aspects, the written format, the levels and what shows without a
  tracker, and a template for an assessment and for a bug ticket.
