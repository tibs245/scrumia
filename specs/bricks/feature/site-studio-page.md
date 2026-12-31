# The page of the studio

- icon: download
- area: The site
- uses: constraint/site-tokens-only
- uses: constraint/site-both-languages
- uses: constraint/site-arrival-motion
- reached: anywhere
- implemented: site
- impact: 3
- usage: 3

## Why

- `value`: For somebody who will never open a terminal, a product owner or a designer: they see what the studio changes for them, and leave with the file for their machine.
- `measure`: The count of downloads GitHub keeps for each file of a release.

## Scope

- `how-to-use-it` (out): Using the studio from day to day is in `docs/studio.md`.

## Screen

### shown: What the page shows

- `one-window-ten-needs`: The uses are screens of one window, `#tour`: a need, a real picture, one or two sentences. They stand above it in three groups, those of the menu of the studio, so that one goes straight to the one that concerns them. Each is named by what the studio allows on that screen ("See the rules"), in the words of a tool; why it matters is the sentence under the picture.
- `real-screens` answers `reliability`: A picture is taken from the studio as it is, on this project or on a sample one the caption names, in both languages and both themes. It follows the theme the reader chose.
- `slides-on-demand` answers `accessibility`: The window slides when the reader asks: a use, an arrow, a finger or the keyboard. It never slides by itself, and does not start again at its end. Without a script the uses are links, and the window slides by hand.
- `says-where-one-is` answers `accessibility`: The bar names the screen shown and its place among the others, and a screen reader hears it once the window has stopped.
- `readable-when-projected`: The window takes the width of the screen up to the real size of the picture, so that a room can read it. On a phone the picture is cropped to what matters rather than shrunk.

### download: Getting the file

- `release-page`: Every download leads to the latest release on GitHub, where the files and their checksums are. The site hosts none and names no version number in a link.
- `which-file`: A table says, for each system, how the name of its file ends and what to do the first time.
- `step-by-step`: For Windows, a Mac and Linux, the page gives the steps from the file to the first project, then how to update, how to remove it, and how to check the file with its sum.
- `honest-about-the-state` answers `security`: The page says that the files are not signed, that the system may warn, and which systems were tried. It is corrected the day one of these changes.
- `agents-command-too`: The command agents need is on the same page of GitHub, and the section says so: the studio alone does not let them check specs.

## Criteria

- `installed-by-following` (nominal) proves `step-by-step`: Given somebody with the file of their system, when they follow its steps, then the studio opens on their project. Test: none automated. Followed by a person on each system.
- `finds-the-file` (nominal) proves `one-window-ten-needs`, `release-page`, `which-file`: Given a visitor on Windows, on a Mac or on Linux, when they reach the end of the page, then they know which file to take and one click opens the page holding it. Test: none automated. Checked by a person once a release is published.
- `names-match-the-release` (limit) proves `which-file`, `agents-command-too`: Given the files `.github/workflows/release.yml` gathers, when their names are compared with the table, then each system finds its own. Test: `tools/test_build_site.py`, `test_the_files_named_are_the_ones_released`.
- `pictures-in-every-form` (limit) proves `real-screens`: Given a picture of the page, when its files are looked for, then it exists in both languages and both themes. Test: `tools/test_build_site.py`, `test_every_picture_exists`.
- `follows-the-window` (a11y) proves `slides-on-demand`, `says-where-one-is`: Given the page open and left alone, when nothing is asked, then the first screen stays; when the arrow key, the arrow or a use is chosen, then the bar names the new screen and its number. Test: `tools/test_site_motion.js`.
- `warned-before-opening` (nominal) proves `honest-about-the-state`: Given a visitor about to download, when they read the table and the note under it, then the warning of their system surprises nobody. Test: none automated. Checked by a person.

## Assessment

- `contracts` (irrelevant): Nothing is sent or received: it is a page built ahead of time.
- `security` (irrelevant): The page is public, takes nothing in and changes nothing on a server.
- `performance` (irrelevant): It is built ahead of time, and its pictures load as one scrolls.
- `personal-data` (irrelevant): Nothing about a visitor is kept or sent.
- `errors` (irrelevant): Nothing is loaded or filled in, so a visitor meets no failure.
