# The studio: the ways through the screens

- icon: route
- area: Specs and studio
- uses: data/journey
- uses: constraint/computed-never-stored
- leads: feature/studio-map (a screen of the way is opened)
- reached: anywhere
- sketch: sketches/studio-journeys.html

## Why

- `value`: For the person who designs the product: they follow someone from what they want to where they get it, and see where the way breaks, before that person does.
- `measure`: The figure itself: how many screens nothing leads to, and how many steps no screen offers.

## Rules

- `computed-from-the-screens`: The map of the screens is computed from what each one says it leads to. Nothing is drawn by hand.

## Screen

- `journeys-first`: The journeys come first, each with who takes it, what for, and how many of its steps no screen offers.
- `step-by-step`: A journey opens on its steps in order. Each names its screen, says what the person does there and shows the rule it relies on. Between two steps, what one does to pass is written, or that no screen offers it.
- `sitemap`: The screens stand by the number of moves it takes to reach them from where people arrive. Those opened from anywhere are apart, and so are those nothing leads to.
- `neighbours-light-up`: Pointing at a screen, or reaching it with the keyboard, lights those that lead to it and those it leads to. The moves are also written in words on each screen.
- `nothing-written-yet`: Without any journey or any move, the page says what each is and where it is written.

## Criteria

- `distance-from-the-start` (nominal): Given screens that lead to one another, when the map is computed, then each has its number of moves from where people arrive, and what leads there. Test: `screens_know_how_far_they_are_and_what_leads_there`.
- `every-journey-opens` (nominal): Given the journeys of a project, when each is opened, then it shows, fits and leads only to things that exist. Test: `studio/tests/page.js`.
