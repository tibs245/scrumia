# Does the Kotlin preset bring its six companion modules by itself?

- situation: You start a Kotlin mobile app and add our ready-made pack. Is that enough, or do you still have to add six other modules by hand?
- state: settled-by-person
- answer: one-line-brings-all
- impact: medium
- domain: product
- moment: design
- about: mechanism/composition-preset
- settled: 2026-12-25
- said: Construire le pack
- other-words: If I add the ready-made pack for a mobile app, will its helper pieces come along?
- other-words: Is one starter bundle enough for a phone app, or must I add its extras manually?
- other-words: Le paquet prêt à l'emploi pour application mobile installe-t-il seul ses modules annexes ?
- other-words: Faut-il ajouter à la main les six compléments après avoir choisi le pack mobile ?

## Why

- Sparing seven declarations is the reason to have a preset at all.

## Context

- Converting the former specs put side by side two sentences that disagree. Both were kept, because choosing is not a conversion's to do.
- The rule promises everything in one entry; its criterion declares the preset along with the six others.

## Options

- `one-line-brings-all`: Yes: one line declares them all.
  - for: What anyone expects from a preset.
  - against: Finding modules has to learn that one can bring others, and the six come even to a project that wanted five.
- `declare-each`: No: the project declares each of them, and the preset adds the rules that join them.
  - for: Works today, and shows exactly what is installed.
  - against: Seven lines to copy, and one is easily forgotten.
