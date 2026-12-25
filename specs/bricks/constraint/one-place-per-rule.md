# A rule is written in one place

- icon: map-pin

## Rules

- `include-never-copy`: A rule several features follow is a brick of its own, included by name. A feature that needs it with another value gives that value as a parameter; it does not write the rule again.
- `what-is-shared-is-true-everywhere`: A shared brick says only what holds for every feature that includes it. What holds for one of them stays in that one: a rule shared too far is wrong somewhere without anyone reading it there.
- `not-shared-for-one`: A brick is made when a second feature needs it, or when a part is worth reading alone. Splitting further costs a jump and saves nothing.

## Criteria

- `long-repeat-refused` (limit): Given two facts of eight words or more with the same text, when the specs are checked, then it is an error naming both. Test: `a_ticket_number_and_a_repeated_sentence_are_errors`.
