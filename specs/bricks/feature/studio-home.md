# The studio: the tree of features and the quick search

- area: Specs and studio
- uses: data/brick
- sketch: sketches/studio-home.html

## Why

- `value`: For whoever opens the project, whatever they came for. The tree says what the product does without assuming a role, and one shortcut leads from anywhere to a feature, a rule or the view that suits the moment.
- `measure`: Not instrumented today; read by watching how someone new finds a feature they were told about.

## Screen

- `tree`: The window opens on every feature, one card per area with its icon, its colour and what it covers, in the order the project gives. A line holds a name and marks, never a cut sentence. A feature unfolds on the bricks it includes, and those on theirs.
- `no-area`: Features that name no area have a card of their own, last. Those still in the older format follow, as not converted yet.
- `tags`: Marks say what a feature holds: a screen, accessibility, a contract, data, no automated test, ideas waiting, decisions waiting. They are computed from the specs. The same marks, with their names and their counts, sit above the tree and keep only the features that have all those chosen.
- `colour-means-area`: Colour says the area and nothing else, and never alone: the icon and the name are always there. What waits for a person stays blue.
- `drawer`: Choosing a feature opens a drawer beside the tree: what it is for in full, its marks with their names, its size, how many criteria have a test, the decisions about it, the ideas waiting on it, what it is made of, and the way to read it whole.
- `views`: Six views on the same specs: the features, the map to explore what is tied to what, the roadmap, the decisions, what waits for a person, and the analysis. A view of the links appears when the project or a module names one. So does a view of the documentation.
- `to-do`: What waits for a person gathers the open questions, what an agent settled alone, the ideas ready to be approved, the ideas nobody has sorted, and what does not hold together. It is computed from the specs; tickets are not in it.
- `quick-search`: Ctrl K, or ⌘ K on a Mac, opens the search from any screen; so does the button at the top. Before anything is typed it offers the views, and the preferences. Typing narrows the views, the features, the links, the shared bricks, the decisions and the ideas by name, then adds the rules that answer, and the pages of the documentation.
- `keyboard-only`: The arrows move through the answers, Enter opens the one marked, Escape closes and gives the focus back.

## Criteria

- `opens-on-the-tree` (nominal): Given a folder with composed specs and one feature in the older format, when the window opens on it, then every feature shows in the tree and the older one is listed as not converted. Test: `studio/tests/window.js`.
- `unfolds-on-its-bricks` (nominal): Given the tree, when a feature is unfolded, then the bricks it includes show under it, and unfold in turn. Test: `studio/tests/page.js`.
- `drawer-without-leaving` (a11y): Given the tree, when a feature is chosen with the keyboard and the drawer closed with Escape, then the drawer showed its whole purpose and the focus is back on the feature. Test: `studio/tests/page.js`.
- `tags-narrow-the-tree` (nominal): Given features of which some have a contract, when that mark is chosen, then only those remain. Test: `studio/tests/page.js`.
- `shortcut-to-a-feature` (a11y): Given any screen, when the person presses the shortcut, types part of a name and presses Enter, then that feature opens, without a mouse. Test: `studio/tests/page.js`.
- `shortcut-to-a-view` (nominal): Given the search just opened, when nothing is typed, then the six views and the preferences are offered, and choosing one opens it. Test: `studio/tests/page.js`.
- `no-answer-is-said` (limit): Given words nothing matches, when they are typed, then the search says so and Enter leads nowhere. Test: `studio/tests/page.js`.
- `escape-gives-the-focus-back` (a11y): Given the search opened from a link that had the focus, when the person presses Escape, then the search closes and the link has the focus again. Test: `studio/tests/page.js`.
