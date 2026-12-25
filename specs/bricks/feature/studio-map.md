# The studio: reading a brick and its relations

- icon: waypoints
- area: Specs and studio
- uses: data/brick
- uses: constraint/computed-never-stored
- sketch: sketches/studio-map.html

## Why

- `value`: For the person who designs the product. They see what features are made of, what a change reaches and what does not hold together, without opening files one by one.
- `measure`: Not instrumented today; read by using it on a real design session.

## Screen

- `map`: Shared bricks on one side, features on the other, a line for each inclusion. Pointing at a brick, or reaching it with the keyboard, lights up everything tied to it, directly or not.
- `brick`: It opens on what it is about: why it exists, beside a card that counts its rules, its criteria, its bricks, and names what it shares them with. Its relations, what it weighs and its tickets are in other tabs, because they answer other questions.
- `every-rule`: All the rules that hold for the feature are on its page, those of the bricks it includes too, read with this feature's values. They are gathered brick by brick under a head that says where they come from and how many features a change would reach.
- `types-stand-out`: Each type of information has its icon, its name, a line that says what it answers, and one place on the page, always in the same order.
- `show-and-hide`: Each type of information can be hidden and shown again, and so can the rules by where they come from, with how many there are. What is hidden stays so from one brick to the next.
- `length`: The rules are read by their titles, each opening on its text, or in full.
- `numbered-sketch`: The sketch stands beside the rules it draws, joined by a number. What the person has without the feature is grey.
- `readers`: Ready-made readings choose the types for a product reader, a developer or a tester.
- `relations`: One brick stands in the centre, what it includes on one side gathered by kind, the features it shares them with on the other gathered by area. A solid line includes directly, a dashed one through another brick. One sentence says how many features a change can reach. Pointing at a brick lights up its lines, choosing it opens the drawer, and any brick can be put in the centre.
- `narrow-screen`: On a narrow screen the lines disappear and the columns stack; everything remains reachable.

## Technical

- `local`: A window on the files of a local folder. It reads them again at each screen it reloads, because an agent may be writing them, and it reaches the network only when the person opens the tickets of a project, or of a feature, that has a tracker.
- `copy`: The same interface can be written as one file that opens in a browser, read only.

## Criteria

- `every-brick-is-on-the-map` (nominal): Given a folder with composed specs, when the map is opened, then it shows every brick. Test: `studio/tests/window.js`.
- `markup-stays-text` (limit): Given a fact holding markup, when the copy is written, then it shows as text and closes nothing. Test: `the_exported_page_carries_its_data_and_cannot_be_broken_by_it`.
- `narrow-screen-fits` (a11y): Given a screen 390 pixels wide, when each screen is opened, then nothing scrolls sideways. Test: `studio/tests/page.js`.
- `keyboard-lights-the-map` (a11y): Given the map, when a brick receives the keyboard focus, then what it is tied to is lit, even when the page scrolls under a mouse that does not move. Test: `studio/tests/page.js`.
- `brought-rules-are-shown` (nominal): Given a feature that includes shared bricks, when its page is opened, then every rule that holds for it is there, once. Test: `studio/tests/page.js`.
- `hidden-until-asked` (nominal): Given a type of information hidden on one brick, when another brick is opened, then it is hidden there too, and one control brings it back. Test: `studio/tests/page.js`.
- `relations-both-ways` (nominal): Given a feature, when its relations are opened, then what it includes and the features that share it are drawn, and lines tie them. Test: `studio/tests/page.js`.
