# The studio: what it is and who makes it

- icon: info
- area: Specs and studio
- reached: anywhere
- sketch: sketches/studio-about.html
- sizes: half, computer
- implemented: studio
- impact: 2
- usage: 1

## Why

- `value`: For whoever installs the studio, or meets a problem in it: they know which version they have, whether a later one is out, who makes it, where to ask, and what is not promised.
- `measure`: Not instrumented today; read by counting the problems reported without a version.

## Rules

### version: Which version it is

- `version-and-day`: The version is the one of the package, and the day is the one of the last commit it was built from. Built away from its history, the studio says no day rather than a wrong one.
- `asked-on-demand` answers `personal-data`: GitHub is asked for the last version when the person presses the button, never before, and without a key.
- `never-installs-itself` answers `security`: A later version is told with its day and the page that holds it. The person downloads it and installs it: the packages are not signed, so the studio could not know who made one.

### licence: What is promised

- `summary-is-not-the-licence` answers `legal`: The screen, the site and the README sum the licence up in the same words: free, open source, as it is, without warranty, no result promised. Each says that only the text of the licence counts, and leads to it.

## Screen

- `four-parts`: This version, help, who makes it, licence and warranty, in this order: what one comes for first is at the top.
- `independent` answers `legal`: The screen says that the project is neither affiliated with Anthropic nor endorsed by it.

## Technical

- `pages-are-named-once` answers `security`: The addresses the screen leads to are in the engine, and the window opens no other from this screen.

## Criteria

- `no-day-without-history` (limit) proves `version-and-day`: Given a studio built where git does not answer, when it says what it is, then it gives its version and no day. Test: `a_build_without_its_history_gives_no_day`.
- `published-version-is-read` (nominal) proves `asked-on-demand`: Given the last version as GitHub describes it, when it is read, then its number and its day are kept, and an answer that names none is refused. Test: `a_published_version_is_read_with_its_day`.
- `told-and-not-installed` (nominal) proves `asked-on-demand`, `never-installs-itself`, `four-parts`: Given the screen open, when nothing is pressed, then GitHub hears nothing; when the button is pressed and a later version is out, then its number shows with the page to get it. Test: `studio/tests/window.js`.
- `only-its-pages` (limit) proves `pages-are-named-once`: Given an address the screen does not name, when the window is asked to open it as one of them, then it is refused. Test: `only_the_pages_of_the_screen_are_opened`.
- `licence-within-reach` (nominal) proves `summary-is-not-the-licence`, `independent`: Given somebody who asks what is promised, when they read the last two parts, then they know that nothing is, that Anthropic is not behind it, and where the licence is. Test: none automated. Read by a person.

## Assessment

- `performance` (irrelevant): It shows a few sentences, and asks one small thing when told to.
- `contracts` (irrelevant): It only uses the interface GitHub publishes.
