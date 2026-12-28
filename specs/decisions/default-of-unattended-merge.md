# How does a project say that nothing merges without a person?

- situation: A project wants a person to approve every change. Its settings file has a line for that, and our own documents show two ways of writing it.
- state: settled-by-person
- answer: own-answer
- impact: medium
- domain: technical
- moment: design
- about: constraint/unattended-merge.nothing-allowed-by-default
- about: constraint/unattended-merge.two-lists-of-paths
- about: feature/dev-flow
- settled: 2026-12-27
- said: Chosen in the studio: Modification plus importante : Voir : https://github.com/tibs245/scrumia/pull/497
- other-words: Which value in the settings file blocks every change from landing on its own?
- other-words: Should a repository write an empty list or the word none to forbid automatic changes?
- other-words: Comment indiquer dans le fichier de configuration qu'aucune modification ne doit partir seule ?
- other-words: Faut-il écrire une liste vide ou le mot none pour interdire les fusions automatiques ?

## Why

- Categories were hard to read and could not say "everything except". Two lists of paths say what may merge and what never may, and nothing may without them.

## Context

- Converting the former specs put side by side two sentences that disagree. Both were kept, because choosing is not a conversion's to do.
- The rule on unattended merges accepts only a list, and names `none` among what is refused. The development flow speaks of a `none` default, and the setup skill wrote `none`.

## Options

- `an-empty-list`: With an empty list, `[]`, which is also the default.
  - for: One shape to read, and what this repository already uses.
  - against: Projects that wrote `none` have to be told.
- `the-word-none`: With the word `none`.
  - for: Reads plainly in the file.
  - against: Two shapes for one setting, and a word misread could open a merge.
- `both`: Either one; `none` is read as an empty list.
  - for: No project breaks.
  - against: The tolerance stays for ever.
- `own-answer`: By leaving `merge_without_person` out, or its `allow` empty: that is the default. The setting holds two lists of paths, `allow` and `never`.
