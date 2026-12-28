# Tickets, from their form to where they live

- icon: list-todo
- area: How work moves
- part: feature/work-item-format
- part: feature/work-item-standard
- part: feature/github-tracking
- part: feature/local-tracking
- impact: 3
- usage: 4

## Why

- `value`: For whoever asks for a piece of work and whoever does it: a ticket is written the same way wherever it is kept, on GitHub or on the machine, so changing tracker changes neither what is asked nor how it is checked.
- `measure`: Not instrumented today; read by asking, when a ticket is refused, whether its form or its content was at fault.

## Scope

- `one-tracker` (in): A project keeps its tickets in one place, chosen by the tracker module it runs.
- `path-of-a-ticket` (out): What happens to a ticket once it is taken is `feature/dev-flow`.
