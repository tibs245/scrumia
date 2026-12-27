# The deviation record on GitHub

- icon: route-off
- uses: constraint/record-on-the-issue (record = "the deviation record")
- uses: mechanism/find-a-record-by-its-tokens (record = "a deviation record", substance = "reason", terms = "'Deviation:' 'cell L/low'", token = "its `cell` token")
- impact: 2
- usage: 1

## Why

- `serves`: Whoever tunes the model choice can find every time a person overrode it, or an executor refused a split, with the reason, instead of relying on memory.
- `origin`: Pull request descriptions were once the only record of a deviation, and a sprint that overrode the same choice again and again never counted it.

## Scope

- `what-is-recorded` (out): What counts as a deviation, and what its record must carry, are `feature/execution-policy`'s. Here is only its form on GitHub.
- `nobody-reads-on-a-schedule` (out): Who reads these records once they accumulate, and on what occasion, is open: nothing reads them on a schedule, and this brick appoints nobody.

## Rules

### writing: Writing the record

- `posted-before-the-work` answers `reliability`: Whoever runs the ticket posts it before the work starts, not at pull request time.
- `reason-is-mandatory` answers `observability`: `Reason:` is not optional. A `Deviation:` line with no reason under it is non-compliant: it is reported as such, not counted as a deviation somebody explained.

## Data

### line: What the comment says

- `shape` answers `contracts`: Two lines: `Deviation: <kind> — cell <scope>/<risk> — policy <decision> — ran <model> — by <who>`, then `Reason: <why, in as many lines as it takes>`.
- `kind`: `override` when a human chose against the policy's answer; `split_refused` when a `split_or_<model>` cell preferred a split and the work proved indivisible.
- `cell`: The scope and risk the policy read, in the axes' own vocabulary (`L/low`, `XL/medium`), not the project's label spelling; `unlabeled/<risk>` when the ticket carried no scope label and the policy answered on its configured default.
- `policy`: What the policy answered, verbatim: a model name, `split_or_<model>`, or `split` for a cell that named no fallback.
- `ran`: The model the ticket actually executed on.
- `who` answers `personal-data`: For `override`, `human` and the handle whose decision it was; for `split_refused`, the skill that judged the work indivisible.

## Technical

### line

- `cells-do-not-collide`: `L/low` does not match `XL/low`: adjacency is preserved, so the `cell` token alone tells one cell from another.

## Criteria

- `no-reason-not-counted` (limit) [AC-9] proves `reason-is-mandatory`: Given an issue carrying a `Deviation:` comment whose `Reason:` line is absent or empty, when the ticket's deviation record is read, then it is reported as non-compliant and not counted as an explained deviation: an entry that parses is not an entry that says why. Test: none automated. Read the record of an issue whose comment has no reason.
