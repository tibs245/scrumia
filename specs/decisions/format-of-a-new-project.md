# Which format do the specs of a new project take?

- situation: Someone starts a project today. Should its specs be written the new way, in small files that include each other, or in one folder per feature as before?
- state: settled-by-person
- answer: composed
- impact: high
- domain: product
- moment: design
- about: feature/composed-specs.new-projects-start-composed
- settled: 2026-12-26
- said: Oui bien sûr, il faut que tous les modules / plugins soient retravaillés pour être adaptés et mis à jour avec le nouveau format
- other-words: Should a fresh repository start with small linked files or with a folder per feature?
- other-words: Is it better to begin today with connected small files, or the old folder layout?
- other-words: Faut-il partir sur de petits fichiers liés entre eux plutôt qu'un dossier par fonctionnalité ?
- other-words: Quelle organisation choisir pour les spécifications : fichiers imbriqués ou dossiers séparés ?

## Why

- Version 1.0 is built around them: the studio, the relations and the journeys show little without them.
- Starting the former way would mean converting later, which is the costly part.

## Context

- The new format was called experimental, and a new project still received the former one.
- Projects that have folders keep them, and convert when they want to.

## Options

- `composed`: Small files that include each other.
  - for: A shared rule is written once, and the studio shows everything.
  - against: A command has to be built on each machine, with Rust and Node.
- `per-feature`: One folder per feature, as before.
  - for: Nothing to install.
  - against: Rules get repeated, and most of the studio stays empty.
