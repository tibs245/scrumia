# A contribution names no consumer

- icon: venetian-mask
- generic: Any module may add rules or parts, whatever it is about, and none may know who reads them.
- impact: 3
- usage: 4

## Why

- `protects`: Whoever maintains a module would have to list every skill that might ever use its rules, and reopen that list each time a module arrives. A skill left off the list would work without the rule, and nobody would be told.
- `origin`: Skills used to describe other modules' rules in their own prose, and one of these texts ended up in five copies that nothing kept equal. It was then decided that modules offer their rules as data. `docs/adr/0020`

## Contract

- `keyed-by-register` answers `contracts`: `extends.json` keys a contribution by the name of the register it feeds, never by a section named after a consumer.
- `no-consumer-named` [modular-composition/BR-9] answers `duplication`, `maintainability`: A contribution says what it offers and to which register; it does not name, and may not encode, which skill takes it: no skill name, no module name, no "only when the app is Rust". One rule then serves implementation, review and audit, and adding an implementation module reopens no other. A directive meant for some apps only is those apps' own `modules` doing its job.
- `five-fields` answers `contracts`: Each contribution carries a `name`, a `type`, a `when`, a `summary` (one line of what the rule says) and a `read` (the path of the rule inside the module).
