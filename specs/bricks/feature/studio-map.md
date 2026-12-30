# The studio: reading a brick and its relations

- icon: waypoints
- area: Specs and studio
- uses: data/brick
- uses: constraint/computed-never-stored
- uses: data/summary
- leads: feature/studio-home (the area of the feature is chosen)
- leads: feature/studio-editing (a sentence of it is corrected)
- leads: feature/studio-analysis (the tab of its weight is opened)
- leads: feature/studio-board (the tab of its tickets is opened)
- leads: feature/decision-register (a decision about it is opened)
- leads: feature/studio-proposals (an idea about it is opened)
- reached: anywhere
- sketch: sketches/studio-map.html
- sizes: half, computer
- implemented: studio
- impact: 3
- usage: 4

## Why

- `value`: For the person who designs the product. They see what features are made of, what a change reaches and what does not hold together, without opening files one by one.
- `measure`: Not instrumented today; read by using it on a real design session.

## Scope

- `code-not-read` (out): What a change reaches is worked out from the specs: the code is not looked at.

## Rules

- `half-written-file` answers `errors`: A file that cannot be read, or not whole, never empties the window: all the rest is shown, and To do names that file and what is wrong in it. It is right again by itself once the file is.
- `read-at-once` answers `performance`: A project of a thousand bricks is read in less than a second on an ordinary computer.

## Screen

### page: Reading one brick

- `brick`: It opens on what it is about: why it exists, its place in the tree, open, then its figures, all beside how far it is. The figures are one card: it counts its rules, its constraints, its contract and its criteria, names the features it works with, and lists the decisions and the ideas about it. Its relations, what it weighs and its tickets are in other tabs, because they answer other questions.
- `counts-agree`: The figures of the card, of the choices and of the heads of the lists are the same, under the same names. A line that sums up several rules says how many.
- `every-rule`: All the rules that hold for the feature are on its page, those of the bricks it includes too, read with this feature's values. Each line of a list carries the picture of its brick; opened, it names that brick and how many features a change would reach.
- `rules-and-their-criteria`: Each rule says how many criteria prove it, or that none does, and opens on them. Each criterion says under its sentence which rules it proves, and leads to them. Neither has to be guessed from its place in the list.
- `one-rule-one-page`: A rule, a constraint or a criterion opens on a page of its own: its whole sentence, why it exists, the feature or the brick it is in, the criteria that prove it or the rules it proves, and every feature that follows it, whether that is one or the whole product.
- `read-by-subject`: A page is read by subject: each group folds its rules, screens and criteria under its name and one sentence, so the page is short first and opens where the person looks. The lists by type stay one press away. A group is not a feature: the page says so.
- `general-view-then-flat`: A feature made of others shows its parts in the tree, each with what it is for, unfolding on what it includes. Laid flat, it shows all that its parts hold on one page, each line naming the part it comes from.
- `place-in-the-tree`: Every page about a brick, a group or a rule shows the tree around it, open: its area and the features above it, itself marked, then what is under it, parts, groups and shared bricks. Each leads to its page. A shared brick shows who uses it. More than eight of them fold under one line.
- `one-group-one-page`: A group opens on a page of its own: its name, its sentence, its place in the tree, then all it holds by type with what proves it. In the window, one edits it from there.
- `where-it-belongs`: A shared brick says where it belongs: the one feature that uses it, the closest above several, an area, or the whole product with the reason.
- `why-a-rule`: Opened, a rule says why it exists: the decisions taken about it, then the aim of the feature or of the brick it is in. When nobody wrote a reason for it alone, that is said, so that a silence is not taken for a reason.
- `why-a-shared-brick`: A constraint opens on what it protects, a mechanism or a kind of data on what it serves, each with where it comes from, before what it asks for. The drawer says it first, and so does one of its rules when it is opened from a feature. An origin nobody wrote down is said to be missing.
- `replaced-rules-are-hidden`: A rule that another one replaces for this feature is left out, and not counted. One choice, off until asked for, shows them crossed out in their place, each with the rule that replaces it. The rule that replaces says so, and the shared one says where it gives way.
- `numbered-sketch`: The sketch stands beside the rules it draws, joined by a number, at the size of each screen it is made for: phone, half screen, whole screen. It is laid out at that width, then shrunk to the room there is. What a rule draws is filled where it stands, its number on the corner: nothing in the drawing moves for it. A thick plain frame is a card that holds others, a thin one with a pattern is a section, a dotted one a detail. What the person has without the feature is grey. One action shows it large, over the whole window with nothing beside it, whatever the size chosen.
- `see-also`: In the window, the page of a brick ends with four at most of what says something close elsewhere while nothing links them. Nothing close, and it is not there.

### sorting: Choosing what to read

- `lists-in-order`: They are read as lists, one per type, always in this order: rules, constraints, contract and data, acceptance criteria, technical, scope. The scope is folded: agents always read it, people seldom need it. The screen comes before them, drawn or listed. In each, the essential comes first. A rule the drawing shows is read beside it.
- `types-stand-out`: Each type wears its own colour, frame and picture across the whole head of its list, with its name, a line that says what it answers, and the number of rules. The drawing of a screen has a plain head: it is looked at, not read as a list.
- `origin`: A line whose rule comes from a module names it, with its colour and picture. A line that names none is a rule of this project.
- `show-and-hide`: Each type of information can be hidden and shown again, and so can each origin when there are several. What is hidden stays so from one brick to the next. The panel of these choices folds, and leaves its room to the page.
- `length`: Three lengths. Summaries say in plain words, in the person's language, what the rules say, and open on the rules word for word. Titles name the rules. In full shows them all. A rule nobody summed up shows its title.
- `old-summary-is-said`: A summary whose rules changed since is marked to be read again, and still shows.
- `readers`: Ready-made readings choose the types for a product reader, a developer or a tester. All that is shown or hidden is chosen in one card, as wide as the page and above the lists it acts on; folded, it says what is chosen.

### ties: What goes with a brick

- `relations`: One brick stands in the centre, what it includes on one side gathered by kind, the features it shares them with on the other gathered by area. A solid line includes directly, a dashed one through another brick. Pointing at a brick lights up its lines, choosing it opens the drawer, and any brick can be put in the centre.
- `ties-are-told-apart`: What two features have in common is named, or shown by its pictures when there are several. Those that only follow the same constraint are listed apart, after those that use the same data or mechanism, because following one rule does not make two features work together.
- `map` answers `accessibility`: Shared bricks on one side, features on the other, a line for each inclusion. Pointing at a brick, or reaching it with the keyboard, lights up everything tied to it, directly or not.
- `narrow-screen` answers `accessibility`: On a narrow screen the lines disappear and the columns stack; everything remains reachable.

### impact: Before changing something

- `what-a-change-reaches`: The relations open on what changing this brick would touch: how many features and how many of them no test covers, which apps, which contracts. The page says it is worked out from the specs.
- `circles-are-shown`: When apps each wait for the other, or kinds of data each hold the other, the circle is drawn with the way round, what it costs, and one way to undo it.
- `advice-before-a-change`: What is worth doing first follows, each with its reason: write a missing test, finish the examples of a contract, change it on its own when several features are reached, keep the former answer for a while as soon as one app calls it, leave what a feature shares as it is. Nothing is said when nothing is needed.

## Technical

### window: The window and its copy

- `local` answers `security`: A window on the files of a local folder. It reads them again at each screen it reloads, and when the person comes back to it, even from a window beside it, because an agent may be writing them, and it reaches the network only for what needs it: the tickets of a tracker, a translation, the branches (`feature/studio-branches`), adding or updating a module (`feature/studio-settings`) and following a link (`feature/studio-sharing`). When the person set up a model on another machine to compare texts, the text compared is sent to it, and the screen says so.
- `copy` answers `security`: The same interface can be written as one file that opens in a browser, read only. It asks nothing of any address, whatever the project writes in its drawings. What a fact holds shows as text, markup included.

## Criteria

- `every-brick-is-on-the-map` (nominal) proves `map`: Given a folder with composed specs, when the map is opened, then it shows every brick. Test: `studio/tests/window.js`.
- `close-without-a-link` (nominal) proves `see-also`: Given a rule that another feature says in other words, when the page of either is read, then it names the other. Test: `studio/tests/editing.js`.
- `the-copy-asks-nobody` (limit) proves `copy`: Given a drawing that names an address outside, when the copy is read, then nothing is asked of it. Test: `studio/tests/page.js`.
- `markup-stays-text` (limit) proves `copy`: Given a fact holding markup, when the copy is written, then it shows as text and closes nothing. Test: `the_exported_page_carries_its_data_and_cannot_be_broken_by_it`.
- `narrow-screen-fits` (a11y) proves `narrow-screen`: Given a screen 390 pixels wide, when each screen is opened, then nothing scrolls sideways. Test: `studio/tests/page.js`.
- `keyboard-lights-the-map` (a11y) proves `map`: Given the map, when a brick receives the keyboard focus, then what it is tied to is lit, even when the page scrolls under a mouse that does not move. Test: `studio/tests/page.js`.
- `brought-rules-are-shown` (nominal) proves `every-rule`: Given a feature that includes shared bricks, when its page is opened, then every rule that holds for it is there, once. Test: `studio/tests/page.js`.
- `shared-brick-tells-its-reason` (nominal) proves `why-a-shared-brick`: Given a shared brick, when its page, its drawer, or one of its rules on a feature is opened, then what it protects or serves is there; an origin nobody wrote down is said to be missing. Test: `studio/tests/page.js`.
- `replaced-rule-crossed-out` (nominal) proves `replaced-rules-are-hidden`: Given a feature that overwrites a shared rule, when its page is opened, then that rule is not there; when the replaced rules are asked for, then it is crossed out, and opened, it names the one that takes its place. Test: `studio/tests/page.js`.
- `scope-is-folded` (nominal) proves `lists-in-order`: Given a brick with a scope, when its page is opened, then the scope is there, folded, with how many lines it has. Test: `studio/tests/page.js`.
- `read-again-on-return` (limit) proves `local`: Given the window beside another, never hidden, when the person comes back to it, then the project is read again, once. Test: `studio/ui/tests/return.test.ts`.
- `drawing-alone` (nominal) proves `numbered-sketch`: Given a drawing, when it is shown large, then nothing stands beside it, each size can still be chosen, and Escape brings the page back. Test: `studio/tests/page.js`.
- `same-figures` (nominal) proves `counts-agree`: Given a feature, when its card and its lists are read, then each figure of the card is the one at the head of the list of that name. Test: `studio/tests/page.js`.
- `ordered-lists` (nominal) proves `lists-in-order`, `origin`: Given a feature, when its page is opened, then the types come in their order, the essential first in each, and a line names its origin when a module brings it. Test: `studio/tests/page.js`.
- `origin-hidden` (nominal) proves `show-and-hide`: Given rules from the project and from a module, when the module is hidden, then only the project's rules are left. Test: `studio/tests/page.js`.
- `summary-opens-on-its-rules` (nominal) proves `length`: Given a summary, when it is opened, then the rules it sums up are there word for word. Test: `studio/tests/page.js`.
- `hidden-until-asked` (nominal) proves `show-and-hide`: Given a type of information hidden on one brick, when another brick is opened, then it is hidden there too, and one control brings it back. Test: `studio/tests/page.js`.
- `relations-both-ways` (nominal) proves `relations`: Given a feature, when its relations are opened, then what it includes and the features that share it are drawn, and lines tie them. Test: `studio/tests/page.js`.
- `impact-is-counted` (nominal) proves `what-a-change-reaches`, `circles-are-shown`: Given a contract that three apps and two features rely on, when its relations are opened, then these figures are shown, with the circle those apps make. Test: `studio/tests/shop.js`.
- `advice-has-its-reason` (nominal) proves `advice-before-a-change`: Given a contract with an example that has no test and a feature that no test covers, when its relations are opened, then both are advised first. Test: `studio/ui/tests/contracts.test.ts`.
- `circle-said-once` (limit) proves `circles-are-shown`: Given apps that call one another round, when the circles are looked for, then each is given once, with the way round. Test: `a_circle_is_said_once_with_the_way_round`.
- `constraint-is-a-loose-tie` (limit) proves `ties-are-told-apart`: Given two features that only include the same constraint, when the relations of one are opened, then the other is listed apart, with the name of that constraint. Test: `studio/tests/page.js`.
- `criterion-leads-to-its-rule` (nominal) proves `rules-and-their-criteria`: Given a criterion that proves a rule, when their feature is read, then the rule says how many prove it and opens on that criterion, and the criterion leads to the rule; a rule that none proves says so. Test: `studio/tests/page.js`.
- `rule-says-why` (nominal) proves `why-a-rule`: Given a rule a decision is about and another nobody explained, when each is opened, then the first leads to the decision, and the second shows the aim of its brick and says nobody wrote its reason. Test: `studio/tests/page.js`.
- `rule-page-shows-its-use` (nominal) proves `one-rule-one-page`, `read-by-subject`, `general-view-then-flat`, `where-it-belongs`: Given a rule of a constraint several features include, when it is opened from a subject of one of them, then its page names its criteria and all these features. Given a part, when its page opens, then it is marked in the tree there, which leads to its parent. Given a parent feature, when it is laid flat, then the rules of its parts are on its page, and a brick only they share says it belongs there. Test: `studio/tests/page.js`.
- `tree-and-group-in-sight` (nominal) proves `place-in-the-tree`, `one-group-one-page`: Given a feature with groups, when its page opens, then the tree shows its parent and its groups with nothing to unfold, and choosing a group opens a page with every rule it holds. Test: `studio/tests/page.js`.
- `broken-meanwhile` (limit) proves `half-written-file`: Given a project on screen, when an agent leaves one of its files half written, then the features are still there and To do names the file; when the file is finished, then To do says nothing of it. Test: `studio/tests/window.js`.
- `thousand-bricks` (limit) proves `read-at-once`: Given a project of a thousand bricks, when it is checked by the released engine, then the answer comes within a second. Test: none automated. Time `scrumia spec check` on such a project.

## Assessment

- `accessibility` (treated): On this brick only the map says what the keyboard does, not the other reading screens. Probability 2.
- `contracts` (irrelevant): It only shows the specs, and nothing is agreed between two apps here.
- `personal-data` (irrelevant): It shows the text of the specs and keeps nothing about a person.
