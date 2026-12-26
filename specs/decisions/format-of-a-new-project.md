# Which format do the specs of a new project take?

- situation: Someone starts a project today. Should its specs be written the new way, in small files that include each other, or in one folder per feature as before?
- state: open
- answer: composed
- impact: high
- domain: product
- moment: design
- about: feature/composed-specs.new-projects-start-composed

## Why

- Version 1.0 is built around them: the studio, the relations and the journeys show little without them.
- Starting the former way would mean converting later, which is the costly part.

## Context

- The new format was called experimental, and a new project still received the former one.
- Projects that have folders keep them, and convert when they want to.

## Options

- `composed`: Small files that include each other.
  - for: A shared rule is written once, and the studio shows everything.
  - against: A command has to be built on each machine, with Rust and Node.
- `per-feature`: One folder per feature, as before.
  - for: Nothing to install.
  - against: Rules get repeated, and most of the studio stays empty.
