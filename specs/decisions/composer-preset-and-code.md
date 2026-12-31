# Does a ready-made choice on the page that composes a project also pick the code modules?

- situation: On the site, you press "Solo script" to start from a ready-made choice. Should the page also decide which languages your project is written in, or leave that to you?
- state: settled-by-person
- answer: method-only
- impact: medium
- domain: product
- moment: design
- about: feature/site-composer
- settled: 2026-12-31
- said: composer presets stay on the method only, the page says so, and no stack is checked when the page loads
- other-words: When I start from a sample situation on the website, does it choose my programming languages too?
- other-words: Why is no language ticked when the page to build my setup opens?
- other-words: Le bouton « Script solo » du site doit-il aussi cocher un langage ?
- other-words: Pourquoi aucune technologie n'est-elle présélectionnée quand on compose son projet sur le site ?

## Why

- A situation is true of a whole project, a language of one app: "Solo script" does not say which one it is written in.
- Rust and SolidJS were ticked for everyone, so whoever touched nothing left with two apps they had not asked for.

## Context

- "Solo script" left Rust and SolidJS ticked, so the file it gave listed two apps.

## Options

- `method-only`: No: it sets the method, the page says so, and no language is ticked on arrival.
  - for: The file holds nothing the visitor did not choose.
  - against: The first file one sees is shorter, and shows no app.
- `whole-composition`: Yes: each ready-made choice comes with a language and an app.
  - for: One press gives a complete example.
  - against: The site would guess a language nobody told it.
