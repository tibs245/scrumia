# Every rule of the module cites its source

- icon: quote
- params: source, excluded

## Why

- `protects`: A project adopting the module would see its code refused over someone's opinion or an outdated habit, with no way to check who is right. With the source beside each rule, a developer can verify it, or contest it.

## Rules

- `cited-or-not-shipped` [BR-3]: The module's authority is {source}. Every rule it ships cites that source; a rule without a citation is not shipped.
- `never-a-source` [BR-3]: Never a source: {excluded}.
- `removed-when-no-longer-stated` [BR-3]: A rule the source no longer states is removed, not paraphrased.
- `one-file-per-behaviour`: What this specification says of the module is what it is and what it does for the project adopting it, not a list of good practices: those live in the plugin's `rules/` directory, one file per behavioural rule, each citing its source.
