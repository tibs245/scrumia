# A field and its type

- icon: hash
- impact: 3
- usage: 2

## Why

- `serves`: Whoever builds one side of an exchange, and whoever keeps its data. Both know the exact size of a number, the length of a text and every possible value, without asking the other side or guessing.
- `origin`: Asked by the person this format was made for: from a field named quantity, nobody could tell a small number from a large one or a decimal one. `specs/decisions/how-strict-types-are.md`

## Data

### types: The types one can write

- `line`: One line for each field, `name` (type, limits): what it is. The name says the thing, never how it is stored.
- `text-type`: `text, 1 to 80`: its shortest and its longest, in characters. A text that may be empty is an optional one.
- `integer-type`: `integer, 1 to 999`: a whole number, with its smallest and its largest. From these limits the studio says whether it is a small one (up to 32,767), a normal one (up to 2,147,483,647) or a large one.
- `decimal-type`: `decimal, 0 to 9999.99, 2 decimals`: its smallest, its largest, and how many decimals are kept. An exact number, never a rounded one.
- `choice-type`: `one of paid | cancelled`: the exact list, two values at least. When several fields offer the same list, it is a kind of data of its own, which says what each value means.
- `time-types`: `date` a day, `time` an hour of the day, `datetime` a moment, always with its time zone.
- `plain-types`: `yes or no`, and `identifier`, which tells one thing from the others and is never calculated with.
- `other-data`: `data/<name>` is one of another kind of data. `list of data/<name>, 1 to 100` is several, with the fewest and the most.

### limits: Limits both sides keep

- `marks`: `optional` when it may be absent, `unique` when no two have the same. A field that does not say `optional` is always there.

## Rules

### limits

- `limits-are-mandatory` (essential) answers `contracts`: A text says its length, a number its limits, a decimal its decimals, a list how many it holds. A limit left out is an error: each side would guess its own.
- `no-technology` answers `contracts`: These types belong to no database and to no language. Whoever builds may loosen one or tighten it when the technology asks for it, knowingly, and what the two sides send each other keeps the limits written here.
- `same-thing-same-limits` answers `contracts`: A field of the same name has the same limits in a contract and in the data it carries. Otherwise it is another thing, and takes another name.
- `said-in-words`: Where a person reads a type, it is said with its limits in a few words of the language of the interface, numbers written as that language writes them.

## Scope

- `no-file-nor-pattern` (out): No type says a file, nor the shape a text must have, such as that of an email. The sentence of the field says it, and an example shows what is refused.

## Criteria

- `each-type-with-its-limits` (nominal) proves `integer-type`: Given one field of each type with its limits, when they are read, then each is known, and a whole number says whether it is small, normal or large. Test: `every_type_says_its_limits`.
- `missing-limit-refused` (limit) proves `limits-are-mandatory`: Given a text without a length, a number without limits, a decimal without decimals, a choice of one value or a list without a size, when the specs are checked, then each is an error that shows how to write it. Test: `a_type_that_leaves_something_to_guess_is_refused`.
- `other-limits-are-said` (limit) proves `same-thing-same-limits`: Given a quantity up to 999 in a contract and up to 99 in the data it carries, when the specs are checked, then both are named. Test: `the_same_field_has_the_same_limits_on_both_sides`.
- `told-in-words` (nominal) proves `said-in-words`: Given a field, when it is read in the studio, then its type and its limits are a few words in the language of the interface, with its own way of writing numbers. Test: `studio/ui/tests/contracts.test.ts`.
