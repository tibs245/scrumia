# Where does a link of the project open?

- situation: You click on your staging site in the studio. Does it open in your usual browser, or inside the studio?
- state: settled-by-person
- answer: own-browser
- impact: low
- domain: ux
- moment: design
- about: feature/studio-links.own-browser
- settled: 2026-12-27
- said: Chosen in the studio: In your usual browser.
- other-words: Should a test site address launch in my regular browser or a built-in panel?
- other-words: Do I keep my logins and extensions when a preview address is clicked?
- other-words: Faut-il ouvrir la préversion dans le navigateur habituel plutôt que dans l'outil ?
- other-words: Peut-on prévisualiser un site de test sans quitter l'application ?

## Why

- You are already signed in there, and your debugging tools are there.

## Context

- Many sites refuse to be shown inside another page.

## Options

- `own-browser`: In your usual browser.
  - for: Sessions, bookmarks and tools are there; works with every site.
  - against: Leaves the studio.
- `studio-window`: In a window of the studio.
  - for: A quick look without leaving.
  - against: Signed out everywhere, and some sites stay blank.
