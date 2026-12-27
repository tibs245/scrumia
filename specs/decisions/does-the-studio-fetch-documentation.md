# Does the studio also show documentation from the web?

- situation: You want to read the official guide of a library beside your specs. Does the studio fetch it from its site, or only show the files already on your machine?
- state: settled-by-person
- answer: files-on-the-machine
- impact: low
- domain: ux
- moment: design
- about: feature/studio-documentation.on-the-machine-only
- settled: 2026-12-27
- by: tibs245
- said: Chosen in the studio: Only the files already on the machine.
- other-words: Can the app display a library's online guide beside my specs, or only local files?
- other-words: Will the tool fetch a library's official pages online, or only read saved copies?
- other-words: Peut-on lire la doc officielle d'un framework sur son site, à côté des specs ?
- other-words: Le studio va-t-il chercher sur internet le guide officiel d'une bibliothèque logicielle ?

## Why

- The files answer at once, work without a network, and are the ones the agents follow. A site is one click away among the links.

## Context

- Each module already ships its good practices as files.
- Many sites refuse to be shown inside another page.

## Options

- `files-on-the-machine`: Only the files already on the machine.
  - for: Fast, works without a network, and nothing leaves the machine.
  - against: The official documentation is read in the browser.
- `fetched-pages-too`: Pages fetched from a site as well.
  - for: Everything is in one place.
  - against: A copy grows old, some sites refuse, and the studio starts talking to the network.
