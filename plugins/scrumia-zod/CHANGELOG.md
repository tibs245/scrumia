# Changelog — scrumia-zod

All notable changes to this module, on [Keep a Changelog 1.0.0](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

## [0.3.0] - 2026-12-30
### Added
- `scrumia detect zod` answers what `scripts/detect-boundaries.sh` answers.
### Changed
- **Breaking.** `scripts/detect-boundaries.sh` needs the `scrumia` command: [install it](https://github.com/tibs245/scrumia/blob/main/docs/studio.md#installing-it)
  before taking this version. Missing, it exits 127. Its arguments, output and exit codes are the same.
### Fixed
- Claude Code 2.1.358 and later finds this module, installed and enabled, instead of reporting it absent.
- A path that does not exist, or a file or a folder that cannot be read, exits 1 and lists nothing:
  the detector passed over it, and could end as if nothing was wrong.
- `--json` gives valid JSON for a line that holds a backslash or a tab.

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
### Changed
- `zod-audit` stops on a Zod major newer than the one the rules are written against.

## [0.1.0] - 2026-08-14
### Added
- The module, carrying the `runtime-validation` capability: three refusal rules
  contributed to the `implement` and `review` registers.
- `schema-as-source-of-truth` — the TypeScript type is derived with `z.infer`,
  never hand-written beside the schema it restates, with `z.input`/`z.output`
  for the transform case.
- `validation-at-boundary` — the four seams that count as a trust boundary, why
  an internal parse costs a deep clone without buying a guarantee, and when
  `.parse` or `.safeParse` is the right one.
- `errors-carry-a-message` — the Zod v4 `error` param, its precedence chain, and
  `z.flattenError` / `z.treeifyError` for getting messages back out per field.
- `zod-audit` — a skill auditing an existing codebase against the three rules,
  which establishes the target's Zod major version before reporting anything.
- `scripts/detect-boundaries.sh` — classifies each `.parse` / `.safeParse` as
  boundary-crossing or internal, exiting `3` on a suspect call. The verdict is
  heuristic and every finding says so.
- Rules are written against **Zod v4** and cite `https://zod.dev/llms.txt`. On a
  v3 codebase the audit reports the version gap rather than the findings: v4
  replaced `errorMap`, `invalid_type_error`, `required_error` and the bare
  `message` param with a single `error` param.
