# Notice that a module was withdrawn

- state: undecided
- reason: The answer is chosen (`check-on-a-withdrawn-module`): the check fails and says what to do. It is not built, because the tool sees that a module is missing without knowing whether its source stopped publishing it or this machine never installed it.
- touches: mechanism/find-a-module
- touches: feature/release-versioning

## Changes

- add `mechanism/find-a-module.withdrawn-read-from-the-source` in Technical: What a source still publishes is read from its marketplace manifest, as the machine last fetched it. With no manifest at hand, the module is reported as not installed, and nothing claims it was withdrawn.
