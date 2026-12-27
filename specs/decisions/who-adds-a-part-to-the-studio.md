# Who adds a part the studio does not have?

- situation: A module for another ticket tool wants to show its board, and the studio only knows GitHub's. Does the module bring its own code, or is the part added to the studio?
- state: settled-by-person
- answer: the-studio-adds-it
- impact: medium
- domain: technical
- moment: design
- about: mechanism/module-contribution.parts-ship-with-the-studio
- settled: 2026-12-26
- said: Je penses que pour des raisons de fiabilités on est mieux à ajouter les connecteurs officiellement et éviter une compilation différentes par projet. Seul la configuration permet de définir le connecteur à choisir, les paramètres, et comment gérer / afficher les tickets
- other-words: Can a plugin ship its own screen code, or must the app add that screen first?
- other-words: If a tracker plugin needs a view absent from the app, whose job is building it?
- other-words: Un module peut-il embarquer son propre code d'affichage, ou faut-il l'ajouter à l'application ?
- other-words: Qui développe un écran absent de l'outil quand un module en a besoin ?

## Why

- Installing a module then never runs unknown code in the window, and a person who is not technical compiles nothing.

## Context

- The owner asked that extensions be settings of parts already there, and that the whole stay simple.
- The studio names a part it lacks and shows the rest, so a module may ask early.

## Options

- `the-studio-adds-it`: It is added to the studio, for every module.
  - for: Nothing unknown runs, and one part serves several modules.
  - against: A module's author has to propose it here and wait.
- `the-module-brings-it`: The module ships its own code.
  - for: Nobody waits for anybody.
  - against: Code from anyone runs beside the specs, and every version of the studio has to keep running it.
