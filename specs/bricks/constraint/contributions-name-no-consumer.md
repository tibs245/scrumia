# A contribution names no consumer

## Contract

- `keyed-by-register`: `extends.json` keys a contribution by the name of the register it feeds, never by a section named after a consumer.
- `no-consumer-named`: Nothing in a contribution names a consumer, which lets one rule reach implementation, review and audit without an edit at the other end.
- `five-fields`: Each contribution carries a `name`, a `type`, a `when`, a `summary` (one line of what the rule says) and a `read` (the path of the rule inside the module).
