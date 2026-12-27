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

## Why

- `value`: For the person who designs the product. They see what features are made of, what a change reaches and what does not hold together, without opening files one by one.
- `measure`: Not instrumented today; read by using it on a real design session.

## Screen

- `map`: Shared bricks on one side, features on the other, a line for each inclusion. Pointing at a brick, or reaching it with the keyboard, lights up everything tied to it, directly or not.
- `brick`: It opens on what it is about: why it exists, beside a card that counts its rules, its constraints, its contract and its criteria, names the features it works with, and lists the decisions and the ideas about it. Its relations, what it weighs and its tickets are in other tabs, because they answer other questions.
- `counts-agree`: The figures of the card, of the choices and of the heads of the lists are the same, under the same names. A line that sums up several rules says how many.
- `every-rule`: All the rules that hold for the feature are on its page, those of the bricks it includes too, read with this feature's values. Each line of a list carries the picture of its brick; opened, it names that brick and how many features a change would reach.
- `why-a-shared-brick`: A constraint opens on what it protects, a mechanism or a kind of data on what it serves, each with where it comes from, before what it asks for. The drawer says it first, and so does one of its rules when it is opened from a feature. An origin nobody wrote down is said to be missing.
- `replaced-rules-are-hidden`: A rule that another one replaces for this feature is left out, and not counted. One choice, off until asked for, shows them crossed out in their place, each with the rule that replaces it. The rule that replaces says so, and the shared one says where it gives way.
- `lists-in-order`: They are read as lists, one per type, always in this order: rules, constraints, contract and data, acceptance criteria, technical, scope. The scope is folded: agents always read it, people seldom need it. The screen comes before them, drawn or listed. In each, the essential comes first. A rule the drawing shows is read beside it.
- `types-stand-out`: Each type wears its own colour, frame and picture across the whole head of its list, with its name, a line that says what it answers, and the number of rules. The drawing of a screen has a plain head: it is looked at, not read as a list.
- `origin`: A line whose rule comes from a module names it, with its colour and picture. A line that names none is a rule of this project.
- `show-and-hide`: Each type of information can be hidden and shown again, and so can each origin when there are several. What is hidden stays so from one brick to the next. The panel of these choices folds, and leaves its room to the page.
- `length`: Three lengths. Summaries say in plain words, in the person's language, what the rules say, and open on the rules word for word. Titles name the rules. In full shows them all. A rule nobody summed up shows its title.
- `old-summary-is-said`: A summary whose rules changed since is marked to be read again, and still shows.
- `numbered-sketch`: The sketch stands beside the rules it draws, joined by a number, at the size of each screen it is made for: phone, half screen, whole screen. It is laid out at that width, then shrunk to the room there is. What a rule draws is filled where it stands, its number on the corner: nothing in the drawing moves for it. A thick plain frame is a card that holds others, a thin one with a pattern is a section, a dotted one a detail. What the person has without the feature is grey. One action shows it large, over the whole window with nothing beside it, whatever the size chosen.
- `readers`: Ready-made readings choose the types for a product reader, a developer or a tester.
- `relations`: One brick stands in the centre, what it includes on one side gathered by kind, the features it shares them with on the other gathered by area. A solid line includes directly, a dashed one through another brick. Pointing at a brick lights up its lines, choosing it opens the drawer, and any brick can be put in the centre.
- `see-also`: In the window, the page of a brick ends with four at most of what says something close elsewhere while nothing links them. Nothing close, and it is not there.
- `what-a-change-reaches`: The relations open on what changing this brick would touch: how many features and how many of them no test covers, which apps, which contracts. It is worked out from the specs, not from the code, and the page says so.
- `circles-are-shown`: When apps each wait for the other, or kinds of data each hold the other, the circle is drawn with the way round, what it costs, and one way to undo it.
- `advice-before-a-change`: What is worth doing first follows, each with its reason: write a missing test, finish the examples of a contract, change it on its own when several features are reached, keep the former answer for a while when several apps call it. Nothing is said when nothing is needed.
- `ties-are-told-apart`: What two features have in common is named, or shown by its pictures when there are several. Those that only follow the same constraint are listed apart, after those that use the same data or mechanism, because following one rule does not make two features work together.
- `narrow-screen`: On a narrow screen the lines disappear and the columns stack; everything remains reachable.

## Technical

- `local`: A window on the files of a local folder. It reads them again at each screen it reloads, and when the person comes back to it, even from a window beside it, because an agent may be writing them, and it reaches the network only when the person asks for it: they open the tickets of a project, or of a feature, that has a tracker, or they have a decision translated.
- `copy`: The same interface can be written as one file that opens in a browser, read only. It asks nothing of any address, whatever the project writes in its drawings.

## Criteria

- `every-brick-is-on-the-map` (nominal): Given a folder with composed specs, when the map is opened, then it shows every brick. Test: `studio/tests/window.js`.
- `close-without-a-link` (nominal): Given a rule that another feature says in other words, when the page of either is read, then it names the other. Test: `studio/tests/editing.js`.
- `the-copy-asks-nobody` (limit): Given a drawing that names an address outside, when the copy is read, then nothing is asked of it. Test: `studio/tests/page.js`.
- `markup-stays-text` (limit): Given a fact holding markup, when the copy is written, then it shows as text and closes nothing. Test: `the_exported_page_carries_its_data_and_cannot_be_broken_by_it`.
- `narrow-screen-fits` (a11y): Given a screen 390 pixels wide, when each screen is opened, then nothing scrolls sideways. Test: `studio/tests/page.js`.
- `keyboard-lights-the-map` (a11y): Given the map, when a brick receives the keyboard focus, then what it is tied to is lit, even when the page scrolls under a mouse that does not move. Test: `studio/tests/page.js`.
- `brought-rules-are-shown` (nominal): Given a feature that includes shared bricks, when its page is opened, then every rule that holds for it is there, once. Test: `studio/tests/page.js`.
- `shared-brick-tells-its-reason` (nominal): Given a shared brick, when its page, its drawer, or one of its rules on a feature is opened, then what it protects or serves is there; an origin nobody wrote down is said to be missing. Test: `studio/tests/page.js`.
- `replaced-rule-crossed-out` (nominal): Given a feature that overwrites a shared rule, when its page is opened, then that rule is not there; when the replaced rules are asked for, then it is crossed out, and opened, it names the one that takes its place. Test: `studio/tests/page.js`.
- `scope-is-folded` (nominal): Given a brick with a scope, when its page is opened, then the scope is there, folded, with how many lines it has. Test: `studio/tests/page.js`.
- `read-again-on-return` (limit): Given the window beside another, never hidden, when the person comes back to it, then the project is read again, once. Test: `studio/ui/tests/return.test.ts`.
- `drawing-alone` (nominal): Given a drawing, when it is shown large, then nothing stands beside it, each size can still be chosen, and Escape brings the page back. Test: `studio/tests/page.js`.
- `same-figures` (nominal): Given a feature, when its card and its lists are read, then each figure of the card is the one at the head of the list of that name. Test: `studio/tests/page.js`.
- `ordered-lists` (nominal): Given a feature, when its page is opened, then the types come in their order, the essential first in each, and a line names its origin when a module brings it. Test: `studio/tests/page.js`.
- `origin-hidden` (nominal): Given rules from the project and from a module, when the module is hidden, then only the project's rules are left. Test: `studio/tests/page.js`.
- `summary-opens-on-its-rules` (nominal): Given a summary, when it is opened, then the rules it sums up are there word for word. Test: `studio/tests/page.js`.
- `hidden-until-asked` (nominal): Given a type of information hidden on one brick, when another brick is opened, then it is hidden there too, and one control brings it back. Test: `studio/tests/page.js`.
- `relations-both-ways` (nominal): Given a feature, when its relations are opened, then what it includes and the features that share it are drawn, and lines tie them. Test: `studio/tests/page.js`.
- `impact-is-counted` (nominal): Given a contract that three apps and two features rely on, when its relations are opened, then these figures are shown, with the circle those apps make. Test: `studio/tests/shop.js`.
- `advice-has-its-reason` (nominal): Given a contract with an example that has no test and a feature that no test covers, when its relations are opened, then both are advised first. Test: `studio/ui/tests/contracts.test.ts`.
- `circle-said-once` (limit): Given apps that call one another round, when the circles are looked for, then each is given once, with the way round. Test: `a_circle_is_said_once_with_the_way_round`.
- `constraint-is-a-loose-tie` (limit): Given two features that only include the same constraint, when the relations of one are opened, then the other is listed apart, with the name of that constraint. Test: `studio/tests/page.js`.
