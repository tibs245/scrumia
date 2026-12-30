# Changelog — scrumia-html-css

All notable changes to this module, on [Keep a Changelog 1.0.0](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

## [0.3.0] - 2026-12-30
### Added
- `scrumia detect vitest [<folder>]` answers what `bin/detect-vitest.sh` answers, for one app of several
  too, in words or with `--json`.
### Changed
- **Breaking.** `bin/detect-vitest.sh` needs the `scrumia` command: [install it](https://github.com/tibs245/scrumia/blob/main/docs/studio.md#installing-it)
  before taking this version. Missing, it exits 127, which is no answer about vitest.
### Fixed
- `bin/detect-vitest.sh` finds vitest in a project that has a `.scrumia/config.yaml`: it looked for
  `package.json` inside `.scrumia/`, and always answered no. The refusal on test queries,
  `tests-query-by-role`, therefore starts to apply in such a project.
- Where no test is found and a folder cannot be read, it exits 2: it answered no.

## [0.2.1] - 2026-12-28
### Added
- `rules/contrast-incomplete-is-unmeasured.md`, in the `review` register: text whose contrast a
  tool leaves `incomplete`, because a gradient or an image is behind it, has not been measured.
  Each case is computed against the least contrasted colour painted behind it, and reported with
  its ratio and its pair (#495).

### Changed
- `html-css-audit` Step 4 refuses a "0 violations" verdict while such cases are open.

## [0.2.0] - 2026-12-28
### Added
- `studio.json` — ScrumIA Studio shows this module's own guides in its documentation, and
  searches them.
- `studio.json` gives this module its `look`: the icon and the colour that tell its rules and
  its guides apart in the studio.
- `studio.json` — ScrumIA Studio lists the official documentation this module relies on, in
  its links and its quick search.
- The HTML, CSS and accessibility capability — three refusal rules (`semantic-over-aria`, `element-follows-purpose`, `tests-query-by-role`) contributed to the `implement` register, with a review summary on the `review` register.
- `bin/detect-vitest.sh` — the conditional detector that activates the `tests-query-by-role` rule when vitest is present and at least one component test file exists; otherwise the directive contributes nothing.
- `html-css-audit` — the audit skill that measures an interface against the three rules, each finding citing the source the rule is derived from.
- Site entry — `site/modules.json` registers the plugin with an emoji; i18n files for both `en` and `fr` carry the prose the marketplace page reads.
- `studio.json` — ScrumIA Studio says what this module is for and its commands, in English and in
  French (#490).

### Fixed
- `html-css-audit` names a broken rule by its own name, no longer by a number of this module's spec
  that the reader does not have.
### Changed
- The audit opens the element reference lists; the README says what a rule file and its sources are.
