# One test per acceptance criterion

A criterion is a Given / When / Then that can fail. It is written before the code that satisfies it, and it becomes a test.

- **Cited, never copied.** A ticket, a test or a review cites it by the identifier `ac_id_format` gives in `CLAUDE.md`'s `## Specs contract`: `feature/inbox.parallel-writes` where specs are composed, `AC-2` of a feature where each has its directory.
- **The link between the two is written down.** In composed specs the criterion ends with ``Test: `name_of_the_test` ``, and the test is named after the behaviour. In a feature's directory, the test names its `AC-<n>`.
- **It says which rules it proves.** In composed specs, before its colon: `` - `parallel-writes` (limit) proves `nothing-lost`: Given … ``. A criterion that proves no rule shows that one is missing, or that it is not needed.
- **The criteria of a composed feature include those of the bricks it includes.** `scrumia-spec show <feature> --view test` gives them all.
- **No automated test is possible?** Say so where the test would be named, with how it is checked by hand. Never leave it out.
- **The behaviour changes: the criterion changes first**, then its test, then the code.
- **It cannot fail? It is not a criterion.** "The page is fast" tests nothing. Name a state one can set up and a result one can observe.

## Which cases to write

The one path that has to work, first. Then those of this list that apply: nothing there yet, the first and the last, the same thing twice, two people at once, stopped midway, expired or too slow, not allowed.
