# Where are questions and decisions kept?

- situation: In six months, someone wonders why it was done this way. Where do they look?
- state: settled-by-person
- answer: one-file-each-with-the-specs
- impact: medium
- domain: product
- moment: development
- about: data/decision.file
- about: feature/decision-register
- settled: 2026-12-25
- said: Garder dans le dépôt
- other-words: Should each recorded choice sit as its own document inside the code repository?
- other-words: Is it better to put every answer in the tickets, or in a file beside the code?
- other-words: Faut-il consigner chaque choix dans un fichier versionné avec le code ?
- other-words: Où archiver les réponses données pour que quelqu'un les retrouve plus tard ?

## Why

- The answer is needed where the rule is read, by people and agents who never saw the conversation.
- One file each: two branches that add one never conflict.

## Context

- A first tool kept questions on the machine until answered, then forgot them.
- An example project keeps one file per decision beside its guides, and finds it clear but wordy.

## Options

- `one-file-each-with-the-specs`: One file each in `specs/decisions/`, versioned with the specs.
  - for: Reviewed with the code, and found from the feature it concerns.
  - against: Public if the repository is: nothing private may be written there.
- `in-the-tickets`: In the tickets.
  - for: Where the discussion happens.
  - against: Sinks when the ticket closes, and cannot be listed by feature.
- `on-the-machine`: On each person's machine.
  - for: Private.
  - against: Nobody else sees what was decided.
