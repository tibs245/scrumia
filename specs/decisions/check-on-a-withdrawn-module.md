# Does the dependency check fail when a module was withdrawn?

- situation: Your project uses a module, and its author removes it from the marketplace. Does your next check stop you, or carry on?
- state: settled-by-person
- answer: it-fails
- impact: medium
- domain: technical
- moment: development
- about: mechanism/find-a-module.withdrawn-declaration
- about: mechanism/find-a-module.check-surface
- settled: 2026-12-27
- said: Chosen in the studio: Yes, naming the module and what to do.
- other-words: If a plugin disappears from the marketplace, will my project still pass its verification?
- other-words: My project's tool vanished from the marketplace; will the next run quietly continue?
- other-words: Que se passe-t-il si un paquet retiré du catalogue reste installé dans mon projet ?
- other-words: Mon projet continue-t-il à fonctionner quand un module disparaît de la place de marché ?

## Why

- The project declares rules it no longer receives, and nothing else would tell it.

## Context

- Converting the former specs put side by side two sentences that disagree. Both were kept, because choosing is not a conversion's to do.
- One rule exits with an error on a withdrawn module. The rule on what the check prints says nothing of any absent module.
- A withdrawn module is told from one this machine never installed by the listing of its marketplace, as last fetched.

## Options

- `it-fails`: Yes, naming the module and what to do.
  - for: A project never runs without rules it believes it has.
  - against: A project breaks the day a marketplace removes something.
- `it-says-so`: No, but it prints it.
  - for: Nothing breaks from outside.
  - against: A line in a log is easily missed.
