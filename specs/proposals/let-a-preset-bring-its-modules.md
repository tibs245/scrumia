# Let one line bring a whole stack

- state: undecided
- reason: The answer is chosen (`what-the-kotlin-preset-brings`): a preset should spare its user six declarations. It is not built, because the module finder reads only what the project declares, and the check on `CLAUDE.md` has to accept a module that came with another.
- touches: mechanism/find-a-module
- touches: mechanism/claude-md-claims

## Changes

- add `mechanism/composition-preset.brings-its-satellites` in Rules: A preset names the modules it goes with. Declaring the preset declares them all, each from the preset's own source, unless the project declares one itself: its own declaration then wins.
- add `mechanism/composition-preset.one-line-is-enough` in Criteria (nominal): Given a project that declares only the preset, when `scrumia-extends implement` is run, then the rules of its satellites are listed too, each under its own module's name.
