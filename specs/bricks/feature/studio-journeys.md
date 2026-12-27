# The studio: the ways through the screens

- icon: route
- area: Specs and studio
- uses: data/journey
- uses: constraint/computed-never-stored
- leads: feature/studio-map (a screen of the way is opened)
- reached: anywhere
- sketch: sketches/studio-journeys.html
- sizes: half, computer
- implemented: studio
- impact: 2
- usage: 2

## Why

- `value`: For the person who designs the product: they follow someone from what they want to where they get it, and see where the way breaks, before that person does.
- `measure`: The figure itself: how many screens nothing leads to, and how many steps no screen offers.

## Rules

### screens: Seeing every screen

- `computed-from-the-screens` answers `duplication`: The map of the screens is computed from what each one says it leads to. Nothing is drawn by hand.

## Screen

- `nothing-written-yet`: Without any journey or any move, the page says what each is and where it is written.

### screens

- `sitemap`: Every screen on one map, by the number of moves it takes to reach it from where people arrive. Those opened from anywhere are apart, and so are those nothing leads to.
- `neighbours-light-up` answers `accessibility`: Pointing at a screen, or reaching it with the keyboard, lights those that lead to it and those it leads to, and draws the arrows. The moves are also written in words in its panel.

### journey: Following one journey

- `whole-journey-at-once`: Each journey is one drawing that holds in the window, whole or half: the main way on one row, what leaves it below, from the screen it leaves to the one where it comes back. Several steps in a row on the same screen are one box. Without the room for a row, the drawing goes down the page.
- `three-ways` answers `accessibility`: The expected way is a whole green line, another way a dashed violet one, a failure a dotted red one. Each has its picture and its words in the key, so that none is told by its colour alone. What makes one leave the main way is written beside the detour.
- `a-screen-is-a-picture-and-a-name`: In a drawing, a screen shows its picture and its name, no more. A click opens the panel beside, which says what one does there and where it leads; the picture in its corner opens its page.
- `journeys-first`: The journeys come first, each with who takes it, and how many of its steps no screen offers.
- `step-by-step`: Under its drawing, a journey gives its steps in order, then those of each detour. Each names its screen, says what the person does there and shows the rule it relies on. Between two steps, what one does to pass is written, or that no screen offers it.

## Criteria

- `detours-drawn` (nominal) proves `whole-journey-at-once`: Given a journey with another way and a failure, when it is laid out, then the main way holds one row, each detour starts after the screen it leaves, and none stands over another. Test: `studio/ui/tests/ways.test.ts`.
- `opens-the-panel-then-the-page` (nominal) proves `a-screen-is-a-picture-and-a-name`: Given the drawing of a journey, when a screen is clicked, then its panel opens and says what one does there; when its corner is, then its page opens. Test: `studio/tests/page.js`.
- `distance-from-the-start` (nominal) proves `sitemap`: Given screens that lead to one another, when the map is computed, then each has its number of moves from where people arrive, and what leads there. Test: `screens_know_how_far_they_are_and_what_leads_there`.
- `every-journey-opens` (nominal) proves `whole-journey-at-once`: Given the journeys of a project, when each is opened, then it shows, fits and leads only to things that exist. Test: `studio/tests/page.js`.

## Assessment

- `security` (irrelevant): It only draws what the specs say and changes nothing.
- `observability` (irrelevant): A failure to draw shows at once on the page.
- `performance` (irrelevant): It draws the screens of one product; nobody waits for it.
- `reliability` (irrelevant): It only reads the specs; drawing them again loses nothing.
- `personal-data` (irrelevant): A journey describes a kind of person, not a real one.
