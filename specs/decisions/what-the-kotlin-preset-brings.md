# Does the Kotlin preset bring its six companion modules by itself?

- situation: You start a Kotlin mobile app and add our ready-made pack. Is that enough, or do you still have to add six other modules by hand?
- state: settled-by-agent
- answer: one-line-brings-all
- impact: medium
- domain: product
- moment: design
- about: mechanism/composition-preset
- settled: 2026-12-25

## Why

- Sparing seven declarations is the reason to have a preset at all.

## Context

- Converting the former specs put side by side two sentences that disagree. Both were kept, because choosing is not a conversion's to do.
- The rule promises everything in one entry; its criterion declares the preset along with the six others.
- Not built yet: until the proposal `let-a-preset-bring-its-modules` is taken, the six are declared by hand, and the rules say so.

## Options

- `one-line-brings-all`: Yes: one line declares them all.
  - for: What anyone expects from a preset.
  - against: Finding modules has to learn that one can bring others.
- `declare-each`: No: the project declares each of them, and the preset adds the rules that join them.
  - for: Works today, and shows exactly what is installed.
  - against: Seven lines to copy, and one is easily forgotten.
