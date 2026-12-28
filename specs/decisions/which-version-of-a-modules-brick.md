# Which version of a module's rule does a project read?

- situation: A module reworded a rule your feature relies on. Do you get the new wording when you update the module, or keep the old one?
- state: settled-by-person
- answer: the-installed-one
- impact: medium
- domain: technical
- moment: design
- about: mechanism/module-contribution.bricks
- settled: 2026-12-26
- said: Chosen in the studio: The one of the installed module, always.
- other-words: After a plugin update changes wording I depend on, will my copy change too?
- other-words: Should I pin an older plugin edition until I choose to move forward?
- other-words: Une mise à jour de plugin qui reformule une règle s'applique-t-elle automatiquement ?
- other-words: Faut-il figer la version d'un plugin tant qu'on n'a pas décidé de la changer ?

## Why

- A project already chooses which version of a module it installs. A second choice, rule by rule, would be one more thing to keep in step.

## Context

- Agents read their other instructions from the installed module: two versions side by side would contradict each other.
- A module says in its changelog what an update changes.

## Options

- `the-installed-one`: The one of the installed module, always.
  - for: Nothing to maintain, and the specs say what the agents follow.
  - against: Updating a module can change what a feature includes.
- `pinned-by-the-project`: The one the project wrote down, until someone moves it.
  - for: Nothing changes without a decision.
  - against: Needs older versions kept somewhere, and a tool to compare them.
