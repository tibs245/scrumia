# A rule is written in one place

- icon: map-pin
- impact: 3
- usage: 4

## Why

- `protects`: When a rule is copied, someone corrects one copy and forgets the others. The next reader, person or agent, lands on an old copy and builds what was already abandoned, with nothing to show that the texts disagree.
- `origin`: The specs of three modules said the same things three times, and correcting one left two untouched. The format made of small shared files was chosen to end that. `docs/adr/0027`

## Rules

- `include-never-copy` answers `duplication`, `maintainability`: A rule several features follow is a brick of its own, included by name. A feature that needs it with another value gives that value as a parameter; it does not write the rule again.
- `what-is-shared-is-true-everywhere`: A shared brick says only what holds for every feature that includes it. What holds for one of them stays in that one: a rule shared too far is wrong somewhere without anyone reading it there.
- `not-shared-for-one`: A brick is made when a second feature needs it, or when a part answers alone a question its reader has, without the rest. Splitting further costs a jump and saves nothing.
- `nearest-to-its-users`: What features share belongs to the closest feature above all that use it; used by one, to that one; used across an area, to the area. That place is worked out each time, never written, so it stays right when features move or when one more uses it.
- `generic-on-purpose`: What serves several areas says why it is meant for the whole product, on the `generic` line of its head. Without it, the check asks: either somebody means it, or two things that only look alike were joined.

## Criteria

- `long-repeat-refused` (limit) proves `include-never-copy`: Given two facts of eight words or more with the same text, when the specs are checked, then it is an error naming both. Test: `a_ticket_number_and_a_repeated_sentence_are_errors`.
- `place-follows-its-users` (limit) proves `nearest-to-its-users`, `generic-on-purpose`: Given a brick used by two parts of one feature, when a feature of another area starts using it, then its place goes from that parent to nowhere without any file being moved, and the check asks whether it is meant for the whole product. Test: `a_shared_brick_belongs_to_the_closest_feature_above_all_that_use_it`.
