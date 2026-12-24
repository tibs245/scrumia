# Let a module bring its own bricks

- state: undecided
- reason: A project should get only the rules, links and screens of the modules it installs. A small project without GitHub or Jira then carries none of their weight.
- question: Is a module's brick always copied from its installed version, or can a project pin one?

## Changes

- create `mechanism/module-contribution`: What an installed module adds to the specs
- add `mechanism/module-contribution.bricks` in Rules: A module may ship bricks. A project that runs it includes them by name, prefixed by the module, like its own; nothing is copied into the project. The Kotlin module could bring what to show for Kotlin code, a test module the link between criteria and tests.
- add `mechanism/module-contribution.data-only` in Rules: What a module ships is read, never run: text and declarations, no code inside the window. Trust in the marketplace covers what a module says, not what it could do on the machine.
- add `mechanism/module-contribution.nothing-when-absent` in Rules: Without the module, none of its bricks, links or screens exist, and no setting mentions them.
- add `mechanism/module-contribution.absent-leaves-no-trace` in Criteria (limit): Given a project that does not run a module, when its specs are listed and the studio is open, then nothing of that module shows.
- add `mechanism/module-contribution.included-by-name` in Criteria (nominal): Given a project that runs a module shipping a brick, when a feature includes that brick, then its text is read from the module and weighed with the feature.
- use `feature/composed-specs` -> mechanism/module-contribution
