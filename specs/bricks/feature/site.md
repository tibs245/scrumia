# The public site

- icon: globe
- area: The site
- part: feature/site-ground-and-shell
- part: feature/site-home-page
- part: feature/site-start-page
- part: feature/site-studio-page
- part: feature/site-composer
- part: feature/site-extends-map
- part: feature/site-module-pages
- impact: 3
- usage: 3

## Why

- `value`: For whoever hears about ScrumIA for the first time: they understand what it does, see what a project would really run, and leave with a command to try it.
- `measure`: Not instrumented today: the site measures no visitor.

## Scope

- `two-languages` (in): Every page exists in English and in French.
- `the-guides` (out): How to use ScrumIA from day to day is in the documentation of the repository. These pages take a newcomer to a first feature, and point there for the rest.

## Rules

- `seen-once-published` answers `observability`: Publishing ends by reading the live home page in both languages. When it does not answer, the publication is marked as failed, and GitHub writes to whoever started it. Nothing watches the site between two publications.

## Criteria

- `page-that-does-not-answer` (limit) proves `seen-once-published`: Given a publication after which the French home page answers an error, when the workflow ends, then it has failed. Test: none automated. Read `.github/workflows/pages.yml`.

## Assessment

- `contracts` (irrelevant): This brick only groups the parts of a static site: nothing is sent between two apps.
- `security` (irrelevant): The site is public, takes in no secret and changes nothing on a server.
- `personal-data` (irrelevant): The site measures no visitor and asks them for nothing about themselves.
