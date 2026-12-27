# The studio: what each person reads with

- icon: settings-2
- area: Specs and studio
- reached: anywhere
- sketch: sketches/studio-preferences.html
- sizes: half, computer
- implemented: studio
- impact: 2
- usage: 3

## Why

- `value`: For anyone who reads specs for hours, and for a reader the usual typeface tires or stops. They choose once and find it in every project, without imposing it on the others.
- `measure`: Not instrumented today; read by asking the people who use the studio whether they changed it.

## Rules

### kept: Where your choices stay

- `personal` answers `personal-data`: A preference belongs to a person, not to a project. It is kept in their own configuration folder and no repository holds it, so it is chosen once for all projects.
- `applied-at-once`: A choice applies when it is made. There is nothing to save.
- `unreadable-is-said` answers `reliability`, `errors`: A preference file that cannot be read is reported and left as it is, never replaced by the defaults.

## Screen

- `own-account` answers `personal-data`: Which of those who decide the person is. Asked the first time they settle something, then remembered: it signs their answers and tells them which questions are for them.

### kept

- `where-it-is-kept`: The page says which file holds the choices. The copy that opens in a browser keeps them there.

### look: How the screen looks

- `typeface` answers `accessibility`: Standard, monospace, OpenDyslexic, or the one of the system. Each name is written in its own typeface. The drawings of the screens keep their hand, except for who chose OpenDyslexic: they are lettered in it too.
- `every-typeface-fits` answers `accessibility`: With any typeface and at any width, no word is cut in two and nothing scrolls sideways.
- `theme`: The system's, light or dark. Each has its own colours: by day a head is filled with the hue of its kind; by night it is dark, only tinted, with the hue on its mark and under it, and a drawing becomes light pencil on a dark page.
- `movement` answers `accessibility`: As the system asks, or none.
- `own-marks`: For each kind of brick and for the acceptance criteria, a colour and a symbol among those offered, emoji included. Two of them never wear the same colour: choosing one that is taken swaps them. The shape of the frame and the name stay, so the type is always readable. For each module of the project, a colour and a picture. One button goes back to the first settings.

### words: Your reading language

- `language`: The words of the studio are in English or in French, the system's unless one is chosen. What the tool says of a file stays in English.
- `reading-language`: When the project lists several languages, titles, areas and summaries are read in the one chosen, the interface's at first. What is missing in it is read in the main one. The rules stay as the project wrote them.

## Data

### kept

- `file` answers `maintainability`: `scrumia/preferences.json` under `XDG_CONFIG_HOME`, else `APPDATA`, else `~/.config`. Keys: `language`, `reading-language`, `font`, `theme`, `motion`, `menu`, `github`, `<kind>-colour` and `<kind>-symbol` for each kind and for `criterion`, `module:<name>:colour` and `module:<name>:icon`. A key this version does not know is kept.

## Criteria

- `kept-between-openings` (nominal) proves `personal`: Given a typeface chosen in the window, when the window reads its page again, then the typeface is applied, and the project holds nothing of it. Test: `studio/tests/window.js`.
- `one-folder-for-all-projects` (nominal) proves `personal`, `file`: Given a person's environment, when the path of their preferences is asked for, then it is in their configuration folder and does not depend on the project. Test: `preferences_live_in_the_persons_own_folder`.
- `unreadable-file-left-alone` (limit) proves `unreadable-is-said`: Given a preference file that is not valid, when a choice is made, then the choice is refused with the reason and the file is unchanged. Test: `choosing_keeps_what_it_does_not_know_and_never_overwrites_what_it_cannot_read`.
- `widest-typeface-fits` (a11y) proves `every-typeface-fits`: Given OpenDyslexic on a screen 390 pixels wide, when the main screens are opened, then nothing scrolls sideways. Test: `studio/tests/page.js`.
- `no-word-cut` (a11y) proves `every-typeface-fits`: Given OpenDyslexic, when the main screens are opened at any width, then no word is cut in two. Test: `studio/tests/page.js`.
- `both-languages-whole` (limit) proves `language`: Given the interface in French, when every screen is opened, then no sentence of the studio is left in English. Test: `studio/tests/words.js`, `studio/tests/page.js`.
- `colours-swap` (nominal) proves `own-marks`: Given two kinds, when one takes the colour of the other, then the other takes its former one. Test: `studio/tests/page.js`.
- `read-in-another-language` (nominal) proves `reading-language`: Given a project in two languages, when the second is chosen for its texts, then titles, areas and summaries are in it, the interface stays as it was, and the search finds their words. Test: `studio/tests/page.js`.
- `night-colours-are-their-own` (nominal) proves `theme`: Given the same page by day and by night, when its head and its drawing are looked at, then neither keeps the colours of the day. Test: `studio/tests/page.js`.

## Assessment

- `observability` (irrelevant): A choice that fails shows at once on the person's own screen.
- `performance` (irrelevant): It keeps a handful of choices; nobody waits for it.
- `contracts` (irrelevant): Only the studio writes and reads this file.
