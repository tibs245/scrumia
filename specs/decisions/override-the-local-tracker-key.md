# Can a project choose the key of its local tracker?

- situation: Without GitHub, tickets are kept on your machine, in a place chosen from the project's folder. Can you point the project at another place?
- state: settled-by-agent
- answer: yes-for-tests
- impact: low
- domain: technical
- moment: design
- about: feature/local-tracking.key-from-the-main-root
- about: feature/local-tracking.key-override
- settled: 2026-12-25

## Why

- Tests need a store of their own, and the variable is already described.

## Context

- Converting the former specs put side by side two sentences that disagree. Both were kept, because choosing is not a conversion's to do.
- One rule derives the key from the folder's path and nothing else. Another lets `$SCRUMIA_TRACKER_KEY` replace it.

## Options

- `yes-for-tests`: Yes, through the environment variable; otherwise the path decides.
  - for: Tests and projects that share a store on purpose are possible.
  - against: A variable left behind points at the wrong tickets.
- `never`: No, the path alone decides.
  - for: One store per project, whatever the machine.
  - against: Tests have to build a folder of their own each time.
