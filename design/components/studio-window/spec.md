# studio-window

The drawn window of the studio page: a bar, and real screens that slide inside.

## When to use it

To show several screens of one program, one at a time, when a reader picks the one
that concerns them. For a single picture, `.shot` is enough. There is one on the site.

## Anatomy

| Part | Class | What it does |
|---|---|---|
| Uses | `.tour-uses` | Links to the screens, in groups. The one shown wears `aria-current` |
| Bar | `.window-bar` | Three hollow dots, the name of the screen and its place, two arrows |
| Track | `.window-track` | The screens side by side. It scrolls and snaps: the browser does the sliding |
| Screen | `.window-view` | A picture of 1200 × 700, then its caption |

## Rules

- **Never by itself.** No timer, no loop: the arrows stop at both ends.
- **The arrows need a script and appear with it.** The uses and the track work without.
- **The dots are hollow and neutral.** They say "window", not "close": no red, yellow or green.
- **The turn of a screen follows the slide** and is off for whoever asked for less motion.
- **No use is filled when chosen**: the one filled button of the page is the download.
