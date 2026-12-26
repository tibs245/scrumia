# In which language does a person read a decision?

- situation: Ten decisions wait for you, written in English, and you read more easily in French.
- state: settled-by-person
- answer: translated-on-request
- impact: medium
- domain: product
- moment: design
- about: feature/decision-register.translation-only-helps-reading
- about: feature/decision-register.translate-on-request
- settled: 2026-12-26
- said: Concernant les décisions je pense que ce serais bénéfique mais de manière temporaire. Dans l'outils. La traduction étant que du confort mais un risque de qui-quopros lié à la traduction. De plus inutile que ce soit permanent.

## Why

- Once the choice is recorded, a decision is seldom read again: a translation kept in the project would be work for nobody.
- A translation may say something else than the text it translates, so it must never be what is recorded.

## Context

- The summaries of the bricks are translated for good, because they are read again and again. The roadmap, the documentation and the drawings need no lasting translation.

## Options

- `translated-on-request`: The studio translates it when the person asks, and forgets it.
  - for: Nothing to keep up to date, and the original stays the only reference.
  - against: It takes a few seconds, and needs Claude Code on the machine.
- `kept-in-the-project`: Each decision is translated in a file, as the summaries are.
  - for: Read at once, with no tool.
  - against: Two texts of one decision, which may come to disagree.
