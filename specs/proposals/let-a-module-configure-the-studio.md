# Let a module configure the studio

- state: undecided
- reason: A project should get only the rules, links and screens of the modules it installs, and installing one must not ask a person who is not technical to compile anything. So the studio carries the technical parts, light and asleep, and a module only says which to show and how.
- question: Is a module's brick always read from its installed version, or can a project pin one?
- question: When a module needs a part the studio does not have, is it asked for here, or may a module one day ship its own?

## Changes

- create `mechanism/module-contribution`: What an installed module adds to the specs and the studio
- add `mechanism/module-contribution.parts-ship-with-the-studio` in Rules: What needs code (a connector to GitHub or Jira, a board, a page viewer, a list of links) is part of the studio and does nothing until something asks for it. Nobody compiles anything to add a module.
- add `mechanism/module-contribution.a-module-configures` in Rules: A module names the parts it wants and gives their settings: tickets shown the GitHub way, a Kanban board or a roadmap, a section of documentation and its sources.
- add `mechanism/module-contribution.bricks` in Rules: A module may ship bricks. A project that runs it includes them by name, prefixed by the module, like its own; nothing is copied into the project. The Kotlin module could bring what to show for Kotlin code, a test module the link between criteria and tests.
- add `mechanism/module-contribution.data-only` in Rules: What a module ships is read, never run: text and declarations, no code inside the window. Trust in the marketplace covers what a module says, not what it could do on the machine.
- add `mechanism/module-contribution.nothing-when-absent` in Rules: Without the module, none of its bricks, links or screens exist, and no setting mentions them.
- add `mechanism/module-contribution.absent-leaves-no-trace` in Criteria (limit): Given a project that does not run a module, when its specs are listed and the studio is open, then nothing of that module shows.
- add `mechanism/module-contribution.unknown-part-is-said` in Criteria (limit): Given a module that asks for a part this studio does not have, when the project opens, then the studio names the module and the part, and shows everything else.
- add `mechanism/module-contribution.included-by-name` in Criteria (nominal): Given a project that runs a module shipping a brick, when a feature includes that brick, then its text is read from the module and weighed with the feature.
- use `feature/composed-specs` -> mechanism/module-contribution
