# Is a project without a `CLAUDE.md` in error?

- situation: You try ScrumIA on a new folder and have not written the file of instructions for agents yet. Does the check fail?
- state: settled-by-agent
- answer: no-claim
- impact: low
- domain: technical
- moment: development
- about: mechanism/claude-md-claims.no-file-no-claim
- settled: 2026-12-25

## Why

- The check compares what the file claims with what is installed: with no file, there is no claim to be wrong.

## Context

- Converting the former specs put side by side two sentences that disagree. Both were kept, because choosing is not a conversion's to do.
- The spec says it is reported and is not a failure. The code failed.

## Options

- `no-claim`: No: it is said, and the check passes.
  - for: A project that is starting is not stopped.
  - against: The code has to change.
- `an-error`: Yes: the check fails.
  - for: Nobody forgets to write it.
  - against: Imposes a file on projects that chose to have none.
