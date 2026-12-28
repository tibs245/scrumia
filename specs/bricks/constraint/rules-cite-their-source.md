# Every rule of the module cites its source

- icon: quote
- params: source, excluded
- impact: 2
- usage: 3

## Why

- `protects`: A project adopting the module would see its code refused over someone's opinion or an outdated habit, with no way to check who is right. With the source beside each rule, a developer can verify it, or contest it.

## Scope

- `one-file-per-behaviour` (out): The list of good practices is not in this specification: it lives in the module's `rules/` directory, one file per behavioural rule, each citing its source.

## Rules

- `cited-or-not-shipped` [BR-3]: The module's authority is {source}. Every rule it ships cites that source; a rule without a citation is not shipped.
- `never-a-source` [BR-3]: Never a source: {excluded}.
- `removed-when-no-longer-stated` [BR-3] answers `maintainability`: A rule the source no longer states is removed, not paraphrased.
