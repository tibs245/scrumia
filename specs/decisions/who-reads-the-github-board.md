# Does the studio read the GitHub board itself, or through the command that agents already use?

- situation: You and an agent both look at the tickets. Do you read them the same way?
- state: settled-by-person
- answer: its-own-connector
- impact: medium
- domain: technical
- moment: design
- about: feature/studio-board.its-own-reader
- settled: 2026-12-27
- by: tibs245
- said: Chosen in the studio: By itself, straight from GitHub.
- other-words: Should the interface query the project directly, or reuse the helper scripts?
- other-words: Would the screen and the helper each pull tickets separately, or share one reader?
- other-words: L'écran doit-il interroger GitHub directement, ou passer par l'outil déjà utilisé ?
- other-words: Faut-il un second lecteur des tickets dans l'application, ou un seul partagé ?

## Why

- Nothing else to install: a person who only has the studio sees the tickets.

## Context

- The command exists, is tested, and says when its answer is partial.

## Options

- `the-agents-command`: Through the same command as the agents.
  - for: One reader, one answer.
  - against: Needs the tracker module and GitHub's own tool on the machine.
- `its-own-connector`: By itself, straight from GitHub.
  - for: Nothing else to install.
  - against: Two readers to keep right, and an access key to hold.
