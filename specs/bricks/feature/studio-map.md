# The studio: the map and the reading of a brick

- uses: data/brick
- uses: constraint/computed-never-stored
- sketch: sketches/studio-map.html

## Why

- `value`: For the person who designs the product. They see what features are made of, what a change reaches and what does not hold together, without opening files one by one.
- `measure`: Not instrumented today; read by using it on a real design session.

## Screen

- `map`: Shared bricks on one side, features on the other, a line for each inclusion. Pointing at a brick, or reaching it with the keyboard, lights up everything tied to it, directly or not.
- `not-converted`: Features still in the older format are listed under the map and open on their summary and links.
- `brick`: It opens on what it is about: why it exists, its screen, then its rules. What it includes and what it weighs are in another tab, because they answer another question.
- `numbered-sketch`: The sketch stands beside the rules it draws, joined by a number. What the person has without the feature is grey.
- `readers`: The same brick is narrowed for a product reader, a developer or a tester.
- `problems`: Everything the check finds is listed, and each leads to its brick.
- `narrow-screen`: On a narrow screen the lines disappear and the columns stack; everything remains reachable.

## Technical

- `local`: A window on the files of a local folder. It reads them again at each screen it reloads, because an agent may be writing them, and it talks to no network.
- `copy`: The same interface can be written as one file that opens in a browser, read only.

## Criteria

- `opens-on-the-project` (nominal): Given a folder with composed specs, when the window opens on it, then the map shows every brick and every unconverted feature. Test: `studio/tests/window.js`.
- `markup-stays-text` (limit): Given a fact holding markup, when the copy is written, then it shows as text and closes nothing. Test: `the_exported_page_carries_its_data_and_cannot_be_broken_by_it`.
- `narrow-screen-fits` (a11y): Given a screen 390 pixels wide, when each screen is opened, then nothing scrolls sideways. Test: `studio/tests/page.js`.
- `keyboard-lights-the-map` (a11y): Given the map, when a brick receives the keyboard focus, then what it is tied to is lit, even when the page scrolls under a mouse that does not move. Test: `studio/tests/page.js`.
