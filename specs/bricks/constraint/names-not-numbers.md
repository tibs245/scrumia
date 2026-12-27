# Names, not numbers

- icon: case-sensitive
- impact: 2
- usage: 4

## Why

- `protects`: Two people working at the same time each take the next number, and nothing warns them: one identifier then means two different things, and whoever follows it may build or check the wrong one.
- `origin`: The former specs numbered their rules with a counter. Two branches could both take the next number, and git merged them "without a word". `docs/adr/0027`

## Rules

- `a-name-says-what-it-is`: Bricks, facts and proposals are identified by a name in lowercase words joined with hyphens. No counter hands out the next number, so two branches cannot take the same one.
- `the-path-is-the-name`: The file path is the brick's identifier. Two branches creating the same brick collide in git instead of silently sharing it.
- `old-identifiers-still-lead-there` answers `maintainability`: A converted fact keeps the identifiers it had, in square brackets, and they still find it.

## Criteria

- `old-identifier-resolves` (nominal) proves `old-identifiers-still-lead-there`: Given a fact converted from an older identifier, when that identifier is asked for, then its brick answers. Test: `an_old_identifier_still_finds_its_brick`.
