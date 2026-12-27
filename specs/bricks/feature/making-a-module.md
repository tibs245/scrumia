# Making a module, and publishing it

- icon: package-open
- area: Modules
- part: feature/module-authoring
- part: feature/module-anatomy
- part: feature/release-versioning
- impact: 2
- usage: 1

## Why

- `value`: For whoever writes a module others will rely on: a known shape, a check that says what is wrong, and a version number that tells users whether an update asks anything of them.
- `measure`: Not instrumented today; read from what the check finds on a module sent for review.

## Scope

- `using-one` (out): Declaring a module in a project is `feature/composing-a-project`.

## Assessment

- `accessibility` (irrelevant): It has no screen of its own: what it prints is plain text in the person's own tool.
