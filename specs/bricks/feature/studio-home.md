# The studio: the tree of features and the quick search

- icon: list-tree
- area: Specs and studio
- uses: data/brick
- leads: feature/studio-map (a feature is read whole)
- leads: feature/decision-register (a question that waits is opened)
- leads: feature/studio-proposals (an idea that waits is opened)
- leads: feature/studio-projects (no project is there to open)
- leads: feature/studio-editing (something new is created)
- reached: start
- sketch: sketches/studio-home.html
- sizes: half, computer
- implemented: studio
- impact: 3
- usage: 4

## Why

- `value`: For whoever opens the project, whatever they came for. The tree says what the product does without assuming a role, and one shortcut leads from anywhere to a feature, a rule or the view that suits the moment.
- `measure`: Not instrumented today; read by watching how someone new finds a feature they were told about.

## Scope

- `tickets-not-waited-for` (out): Tickets are not part of what waits for a person: `feature/studio-board` shows them.

## Screen

- `to-do`: What waits for a person gathers the open questions, what an agent settled alone, the ideas ready to be approved, the ideas nobody has sorted, and what does not hold together. It is computed from the specs.

### tree: The tree of features

- `tree`: The window opens on every feature, one card per area with its icon, its colour and what it covers, in the order the project gives. The cards take the whole width. A line holds a brick's mark, its name and what it holds, never a cut sentence. A feature unfolds on the bricks it includes, and those on theirs; one control unfolds them all, another hides the marks.
- `parts-under-their-parent`: A feature made of others stands once, and unfolds on them, then on what it includes and what they share. What an area shares is folded at the end of its card, and what serves the whole product has a card of its own, last.
- `no-area`: Features that name no area have a card of their own, last. Those still in the older format follow, as not converted yet.
- `tags`: Marks say what a feature holds: a screen, accessibility, a contract, data, no automated test, debt, ideas waiting, decisions waiting. They are computed from the specs. The same marks, with their names and their counts, sit above the tree and keep only the features that have all those chosen.
- `kept-by-state`: How far the features are, by name and by count, sits above the tree too: choosing one or several states keeps the features at any of them. In the tree, a feature says its state when it is not implemented, and a parent how many of its parts are.
- `marks-of-a-brick`: Wherever a brick is named, it carries a mark: the colour and the shape of the frame say its kind, the picture inside says which brick it is. No two bricks of a project share a picture. The head of a page or a card about one brick wears the colour of its kind.
- `area-is-a-tag` answers `accessibility`: The area shows as a pale tag with its icon and its name. What waits for a person stays blue. Colour is never alone: a shape, a picture or a word says the same.
- `change-a-picture`: The drawer offers another picture for a brick, among those nobody carries. The choice is written with the brick, so everyone sees it. The copy that opens in a browser offers none.
- `drawer` answers `accessibility`: Choosing a brick opens a drawer: what it is for, in plain words and in the person's language, what it holds, its size, how many criteria have a test, the decisions about it, the ideas waiting on it, what it is made of and what includes it, and the way to read it whole or see its relations. On a wide window it stands beside the screen, which stays usable. On a narrower one it lies over the page and holds the keyboard until it is closed.

### search: Searching from anywhere

- `quick-search`: Ctrl K, or ⌘ K on a Mac, opens the search from any screen; so does the button at the top of the menu. Before anything is typed it offers the screens. Typing narrows the screens, the features, the links, the shared bricks, the decisions, the ideas and the journeys by name, then adds the rules that answer, and the pages of the documentation.
- `searched-as-one-speaks`: Accents, capitals and small words do not count, another ending is the same word, and a word mistyped is read as the nearest one the project writes, which is said. A decision is also found by the other ways its question is asked.
- `keyboard-only` answers `accessibility`: The arrows move through the answers, Enter opens the one marked, Escape closes and gives the focus back.
- `whole-answers`: The last of the rules found leads to a page with all that is close to the words typed, each with more of its text. A sentence found is shown whole, never cut.
- `close-in-meaning` answers `performance`, `reliability`: In the window and when a model is there, what says the same in other words, or in another language, joins the answers a moment later, under a heading of its own. The words never wait for it.
- `nothing-found` answers `errors`: Words that match nothing are said so. In the window, the search offers instead to create something by that name.

### moving: Finding your way around

- `views`: A menu on the left leads to every screen, gathered by what one comes for: understand, decide, move forward, the project, then, apart, what holds for all one's projects. Journeys, contracts and data, tickets, documentation and links are there when the project or a module brings some. Tickets, branches and projects are in the window only. On a narrow screen the menu folds. On a wide one the person folds it to its pictures, and finds it so the next time.
- `always-beside-the-page`: On a wide screen the menu stays whole, from the top of the window to its bottom, however far the page is scrolled. A page ends where what it shows ends, never in a blank. The mark of ScrumIA stands at its top left, beside the name, and stays when the menu is folded.
- `where-one-stands`: Under a screen of the menu, one line gives the way back from the menu to here, each step a link, and the menu marks the first of them. A brick shows its area, whatever way one came.
- `previous`: On every page reached from another, a Previous button names the page one came from and goes back to it, where it was scrolled and with the drawer that was open. A page that leaves for another on its own, as when a decision is deleted, is not one of the steps. Opened directly, a page offers the one above it instead.
- `movement-that-explains` answers `accessibility`: A screen appears, a drawer slides, a list unfolds, in half a second at most, so that the eye follows what changed. Nothing moves for whoever asked their system or the studio for no movement.

### opening: Opening the window

- `opening` answers `performance`: Until the project is read, the window shows the mark. Two of its slots land, and the empty one looks for the project. The project fills it, and it grows into the screen. On a project already read, this lasts under two seconds; a click or a key ends it sooner. An exported copy, which has nothing to read, opens at once.
- `which-project`: Opened outside any project, the window asks for a folder instead of showing an empty tree.

## Criteria

- `opens-on-the-tree` (nominal) proves `tree`, `no-area`: Given a folder with composed specs and one feature in the older format, when the window opens on it, then every feature shows in the tree and the older one is listed as not converted. Test: `studio/tests/window.js`.
- `opening-gives-way` (nominal) proves `opening`: Given a project to open, when the window starts, then the mark shows until the project is read, then leaves the whole screen to it. Test: `studio/tests/window.js`.
- `opening-without-movement` (a11y) proves `opening`, `movement-that-explains`: Given someone who asked for no movement, when the window starts, then the mark stands still and leaves as soon as the project is read. Test: `studio/tests/window.js`.
- `unfolds-on-its-bricks` (nominal) proves `tree`: Given the tree, when a feature is unfolded, then the bricks it includes show under it, and unfold in turn. Test: `studio/tests/page.js`.
- `menu-folded-by-choice` (nominal) proves `views`: Given the menu folded, when the page is opened again, then it is still folded, its places keep their names for who hears them, and one action unfolds it. Test: `studio/tests/page.js`.
- `menu-stays-in-sight` (nominal) proves `always-beside-the-page`: Given any screen of a wide window, when it is scrolled to its end, then the menu takes the whole height, what was last read is on screen, and the mark is at its top left. Test: `studio/tests/window.js`.
- `drawer-over-the-page` (a11y) proves `drawer`: Given a window too narrow for both, when a drawer opens over the page, then the keyboard is in it, and closing it gives the keyboard back to what opened it. Test: `studio/tests/page.js`.
- `drawer-without-leaving` (a11y) proves `drawer`: Given the tree, when a feature is chosen with the keyboard and the drawer closed with Escape, then the drawer showed its whole purpose and the focus is back on the feature. Test: `studio/tests/page.js`.
- `parts-unfold` (nominal) proves `parts-under-their-parent`: Given a feature made of others, when its line is unfolded, then its parts are under it and nowhere else in the card. Test: `studio/tests/page.js`.
- `picture-for-everyone` (nominal) proves `change-a-picture`: Given a brick in the window, when another picture is chosen for it, then its file holds the new one and nothing else changed. Test: `studio/tests/window.js`.
- `picture-already-taken` (limit) proves `change-a-picture`, `marks-of-a-brick`: Given a picture another brick carries, when it is asked for, then it is refused and that brick is named. Test: `a_picture_is_given_once_and_written_with_the_brick`.
- `tags-narrow-the-tree` (nominal) proves `tags`: Given features of which some have a contract, when that mark is chosen, then only those remain. Test: `studio/tests/page.js`.
- `drafts-alone` (nominal) proves `kept-by-state`: Given features at several states, when the drafts are chosen, then only they remain; chosen again, all are back. Test: `studio/tests/page.js`.
- `shortcut-to-a-feature` (a11y) proves `quick-search`, `keyboard-only`: Given any screen, when the person presses the shortcut, types part of a name and presses Enter, then that feature opens, without a mouse. Test: `studio/tests/page.js`.
- `found-as-one-speaks` (nominal) proves `searched-as-one-speaks`, `whole-answers`: Given a question typed in one's own words, or with a letter wrong, when it is searched, then what answers is found and its sentence is whole. Test: `studio/ui/tests/closeness.test.ts`, `studio/tests/page.js`.
- `found-in-other-words` (nominal) proves `close-in-meaning`: Given a rule written in English and a model, when it is searched in French, then it is offered. Test: `studio/tests/editing.js`.
- `shortcut-to-a-view` (nominal) proves `quick-search`: Given the search just opened, when nothing is typed, then every screen is offered, and choosing one opens it. Test: `studio/tests/page.js`.
- `no-answer-is-said` (limit) proves `nothing-found`: Given the copy that opens in a browser and words nothing matches, when they are typed, then the search says so and Enter leads nowhere. Test: `studio/tests/page.js`.
- `escape-gives-the-focus-back` (a11y) proves `keyboard-only`: Given the search opened from a link that had the focus, when the person presses Escape, then the search closes and the link has the focus again. Test: `studio/tests/page.js`.
- `the-way-back-is-written` (nominal) proves `where-one-stands`: Given any screen that is not in the menu, when it is opened, then the way to it shows, ends with it, and every step leads somewhere. Test: `studio/tests/page.js`.
- `back-to-where-one-was` (nominal) proves `previous`: Given a page reached from another, when Previous is chosen, then the first is back, named beforehand on the button. Test: `studio/tests/page.js`.

## Assessment

- `accessibility` (treated): This is where everyone starts, and no rule says what a screen reader hears. Probability 2.
- `performance` (treated): No time is set for the first reading of a project or for the search, on screens everyone uses. Probability 2.
- `security` (irrelevant): It shows the specs of a project on one machine; its only write is the picture of a brick.
- `observability` (irrelevant): The person sees a failed search or screen at once.
- `personal-data` (irrelevant): It shows the specs and keeps nothing about a person; the one choice kept is a folded menu.
