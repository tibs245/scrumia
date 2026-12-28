# How is an idea that was already settled noticed?

- situation: An agent has a good idea that you already turned down last month. What tells it so?
- state: settled-by-person
- answer: compare-the-meaning
- impact: medium
- domain: technical
- moment: development
- about: mechanism/submit-without-duplicate
- settled: 2026-12-27
- said: Peux-tu prendre en compte et implémenter cette proposition : https://github.com/tibs245/scrumia/pull/498
- other-words: What stops an assistant from suggesting again something we turned down last month?
- other-words: Can a helper tell that a suggestion matches an old refusal, even with other wording?
- other-words: Comment éviter qu'un agent repropose une proposition déjà écartée il y a un mois ?
- other-words: Comment savoir si une suggestion a déjà été refusée, même formulée autrement ?

## Why

- Measured on 100 reworded ideas, in English and French: comparing words found 25, the model kept on the machine found 83 among the first eight shown.
- Nothing is lost without the model: the words are compared as before, and the answer says so.

## Context

- An agent that has a good idea does not know it was already refused for a good reason.
- Reading every decision before each idea would cost too much.

## Options

- `words-then-reading`: The tool shows the short form of those that share the rarer words, and the agent reads and judges.
  - for: Immediate, works offline, and can be explained.
  - against: Misses the same idea said in entirely different words.
- `compare-the-meaning`: A language model compares the meaning.
  - for: Finds the same idea under other words.
  - against: Needs a model or a service in a tool that works without either.
- `at-review`: A person notices when reading the pull request.
  - for: Nothing to build.
  - against: The work is already done by then.
