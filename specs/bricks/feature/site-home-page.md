# The home page

- icon: door-open
- area: The site
- part: feature/site-hero
- part: feature/site-run-horizon
- part: feature/site-slot-index
- leads: feature/site-start-page (the first card is chosen)
- leads: feature/site-composer (the second card is chosen)
- leads: feature/site-studio-page (the section of the news is followed)
- reached: start
- impact: 3
- usage: 4

## Why

- `value`: For a visitor who gives the site one minute: read from top to bottom, the page says what ScrumIA is, shows what is new, shows a run and ends on where to go next.
- `measure`: Not instrumented today; read by asking a newcomer to say in their own words what ScrumIA does.

## Scope

- `order-of-the-sections` (in): Its sections come in this order: the hero, what is new, the run in seven steps, the index of slots, one repository with several apps, where to go next.
- `one-page-one-purpose` (out): Installing, composing and extending each have a page of their own (`feature/site-start-page`, `feature/site-composer`, `feature/site-extends-map`). The home page points to them and repeats none.

## Screen

- `the-news`: `#news` shows what the current version brings: the studio first, with a picture of it and its download, then what else is new, one card each. It names the version, and what it says is replaced at the next one.
- `several-apps`: `#monorepo` shows a repository holding several apps: the modules of the whole repository, the one it keeps for itself (`local:`) among them, then what each app adds. It leads to the same picture in the studio and to the configuration file.
- `three-doors`: The page ends on three cards: install, choose the modules, follow an example. Each card is one link.

## Criteria

- `reaches-the-download` (nominal) proves `the-news`: Given a visitor of the home page, when they choose to download the studio, then they are on the releases page of GitHub. Test: none automated. Checked by a person on the page.

## Assessment

- `contracts` (irrelevant): This brick only sets the order of the sections: nothing is sent or received.
- `security` (irrelevant): The page is public, takes in no secret and changes nothing on a server.
- `personal-data` (irrelevant): The page keeps and sends nothing about a visitor.
