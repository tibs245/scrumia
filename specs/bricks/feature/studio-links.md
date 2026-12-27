# The studio: the links of the project

- icon: link
- area: Specs and studio
- uses: mechanism/module-contribution
- reached: anywhere
- sketch: sketches/studio-links.html
- sizes: half, computer
- implemented: studio
- impact: 2
- usage: 2

## Why

- `value`: For whoever tests or looks something up: the right staging, the production and the official documentation are one shortcut away.
- `measure`: Not instrumented today; read by asking whether people still keep these addresses in a file or a chat of their own.

## Rules

- `where-they-come-from` answers `security`: The project names its own links and its environments; an installed module may add the official documentation of what it covers. An address that only holds on one machine stays in that machine's settings, and a page exported from the studio leaves it out.
- `web-addresses-only` answers `security`, `errors`: A link is a web address. Anything else is refused and said, and the window opens no address but these links, the pages of a module of ScrumIA, a ticket on screen and a pull request.

## Screen

- `own-browser`: A link opens in the person's own browser, where they are signed in and have their tools.
- `environment-is-named`: A link shows its name and its whole address, so that production is never opened for staging. The project's come first, then each module's under its name.
- `searched-too`: The quick search offers a link by its name.
- `no-link-no-screen`: Without any link, neither the screen nor its place in the menu and the search exists.

## Data

- `setting`: A name and an address each, under `links` of `settings.studio` in `.scrumia/config.yaml`, or in `.scrumia/config.local.yaml` for one machine. An empty address there takes a link away on that machine.

## Criteria

- `found-by-the-quick-search` (nominal) proves `searched-too`: Given a project that names its public site, when the person types part of that name in the quick search, then its link is offered. Test: `studio/tests/page.js`.
- `opens-outside` (nominal) proves `own-browser`, `where-they-come-from`: Given a link of a module, when it is chosen in the window, then the person's browser gets its address. Test: `studio/tests/window.js`.
- `other-address-refused` (limit) proves `web-addresses-only`: Given an address that is none of the links, when the page asks for it, then the window refuses. Test: `studio/tests/window.js`.
- `machine-address-stays` (limit) proves `where-they-come-from`: Given an address written in the machine's own settings, when the studio is exported, then the page does not hold it. Test: `studio/tests/window.js`.

## Assessment

- `performance` (irrelevant): It lists a handful of links and nobody waits for it.
- `reliability` (irrelevant): It only reads names and addresses, and the person's browser does the opening.
- `observability` (irrelevant): A refused address is said to the person at once, and nothing goes on behind the screen.
- `personal-data` (irrelevant): It holds addresses of the project and nothing about a person.
