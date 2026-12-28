# How does an agent at work learn that a rule or an answer changed?

- situation: Two agents are working, and you change a rule one of them is using. How does it find out?
- state: settled-by-person
- answer: computed-from-git
- impact: medium
- domain: technical
- moment: development
- about: mechanism/news-for-agents
- settled: 2026-12-27
- said: Chosen in the studio: A short message computed on demand: the names of what changed, and how to read each.
- drawing: sketches/news-for-agents.html
- other-words: How can a helper catch up on what was modified since it began?
- other-words: Is there a quick summary of recent edits that a parallel worker can request?
- other-words: Comment un assistant qui travaille en parallèle est-il informé des modifications récentes ?
- other-words: Comment prévenir les autres sessions en cours qu'une règle a changé ?

## Why

- Git already knows what changed. A list kept by hand is forgotten, and conflicts whenever two branches add to it.

## Context

- Several agents work at once; an answer given to one can change what another is writing.
- Sending every answer to everyone costs each of them their attention.

## Options

- `computed-from-git`: A short message computed on demand: the names of what changed, and how to read each.
  - for: Never out of date, nothing to maintain, a few lines long.
  - against: Someone has to pass it on, or the agent has to ask for it.
- `a-changelog-file`: A changelog file, completed at each change.
  - for: Can explain in words why it matters.
  - against: One more thing to write, and conflicts between branches.
- `pushed-to-sessions`: The studio sends it to the open sessions by itself.
  - for: Nobody has to think of it.
  - against: Ties the studio to one agent tool, and interrupts work that is not concerned.
