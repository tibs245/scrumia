# How is an idea that was already settled noticed?

- situation: An agent has a good idea that you already turned down last month. What tells it so?
- state: settled-by-agent
- answer: words-then-reading
- impact: medium
- domain: technical
- moment: development
- about: mechanism/submit-without-duplicate
- settled: 2026-12-24

## Why

- The machine only has to bring the few that look alike; telling whether it is the same question takes a reader, and the agent is one.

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
