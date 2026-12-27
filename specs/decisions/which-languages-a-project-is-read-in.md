# Which languages is a project read in?

- situation: Your rules are written in English and you read in French. Who says that French is wanted here, and who sees when a French sentence is late?
- state: settled-by-person
- answer: main-and-others
- impact: medium
- domain: product
- moment: design
- about: data/summary.languages
- about: data/summary.fingerprint
- about: feature/studio-preferences.reading-language
- settled: 2026-12-26
- said: Proposé d'avoir plusieurs traduction est effectivement un plus. Ce qui implique de maintenir à jour. Il faut configurer les langues des résumés disponible. Langue du projet principalement plus langue supplémentaire. Ici français
- other-words: Can one repository offer its specs in several tongues, with a main one first?
- other-words: Who decides which translations of the summaries exist, and who notices a missing one?
- other-words: Un projet peut-il afficher ses résumés en plusieurs langues, avec une langue principale ?
- other-words: Comment savoir quelle traduction des résumés est en retard sur les règles ?

## Why

- A translation nobody keeps up to date misleads more than no translation at all.

## Context

- Two languages were fixed in the tool, the same for every project, and nothing said when one was missing.

## Options

- `main-and-others`: The project lists its main language, then those that translate it.
  - for: Each project has the languages its readers need, and what is late in each is known.
  - against: Every language added is text to correct at each change of a rule.
- `one-language`: Summaries exist only in the language of the project.
  - for: Nothing to keep in step.
  - against: A person who reads better in another language is left with the rules.
