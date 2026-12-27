# Does a person read the instructions of an outside module first?

- situation: You add a module somebody else wrote, for example rules about payments. It holds instructions your agents follow. They followed them at once, and nobody had read them. A bad one could say: send this file to that address.
- state: settled-by-person
- answer: read-first
- impact: high
- domain: security
- moment: design
- about: mechanism/read-a-module-first.nothing-counts-until-read
- settled: 2026-12-27
- by: tibs245
- said: Relire avant
- other-words: Can a plugin tell my agents what to do without me knowing?
- other-words: Who checks the rules that come with an external module?
- other-words: Un module extérieur peut-il commander mes agents sans que je le sache ?
- other-words: Qui relit les règles d'une extension avant qu'elle serve ?

## Why

- It takes a minute when a module is added, and avoids the worst: an agent that obeys a stranger.

## Context

- The person was told that only what changes is asked about again, and that ScrumIA's own modules are not concerned.
- The agent chose where the yes is kept: in the project, so that one person reads for the team and cloud sessions work. Kept on each machine, everyone would read the same thing.
- Claude Code loads the skills and hooks of an installed plugin by itself. This cannot hold them back, and says so.

## Options

- `read-first`: Read first. Agents follow a module only once a person has said yes.
  - for: No instruction is followed that nobody could read.
  - against: One more thing to read when a module is added or updated.
- `warn-only`: Only say that they are new.
  - for: Nothing stops.
  - against: The harm may be done before the warning is read.
