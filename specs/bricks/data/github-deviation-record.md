# The deviation record on GitHub

- icon: route-off
- uses: constraint/record-on-the-issue (record = "the deviation record")
- uses: mechanism/find-a-record-by-its-tokens (record = "a deviation record", substance = "reason", terms = "'Deviation:' 'cell L/low'", token = "its `cell` token")

## Why

- `serves`: Whoever tunes the model choice can find every time a person overrode it, or an executor refused a split, with the reason, instead of relying on memory.
- `origin`: Pull request descriptions were once the only record of a deviation, and a sprint that overrode the same choice again and again never counted it.

## Rules

- `what-is-recorded`: A deviation is a human overriding the model the policy chose, or an executor refusing a split and taking the cell's fallback. `feature/execution-policy` requires it to be recorded once, durably, in one venue for both kinds, fielded rather than in prose, and findable by its cell; this is what that becomes on GitHub.
- `posted-before-the-work`: Whoever runs the ticket posts it before the work starts, not at pull request time. `feature/execution-policy` says why that moment.
- `reason-is-mandatory`: `Reason:` is not optional. A `Deviation:` line with no reason under it is non-compliant: it is reported as such, not counted as a deviation somebody explained.
- `issues-only`: The search reaches issues only, so a deviation posted on a pull request is not merely misfiled, it is invisible.
- `nobody-reads-on-a-schedule`: Nothing reads these records on a schedule. Who reads them once they accumulate, and on what occasion, is open: this spec makes the record and the search possible and appoints nobody.

## Data

- `shape`: Two lines: `Deviation: <kind> — cell <scope>/<risk> — policy <decision> — ran <model> — by <who>`, then `Reason: <why, in as many lines as it takes>`.
- `kind`: `override` when a human chose against the policy's answer; `split_refused` when a `split_or_<model>` cell preferred a split and the work proved indivisible.
- `cell`: The scope and risk the policy read, in the axes' own vocabulary (`L/low`, `XL/medium`), not the project's label spelling; `unlabeled/<risk>` when the ticket carried no scope label and the policy answered on its configured default.
- `policy`: What the policy answered, verbatim: a model name, `split_or_<model>`, or `split` for a cell that named no fallback.
- `ran`: The model the ticket actually executed on.
- `who`: For `override`, `human` and the handle whose decision it was; for `split_refused`, the skill that judged the work indivisible.

## Technical

- `cells-do-not-collide`: `L/low` does not match `XL/low`: adjacency is preserved, so the `cell` token alone tells one cell from another.

## Criteria

- `no-reason-not-counted` (limit) [AC-9]: Given an issue carrying a `Deviation:` comment whose `Reason:` line is absent or empty, when the ticket's deviation record is read, then it is reported as non-compliant and not counted as an explained deviation: an entry that parses is not an entry that says why. Test: none automated. Read the record of an issue whose comment has no reason.
