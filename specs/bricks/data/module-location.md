# Where a module lives

- icon: folder-search
- impact: 2
- usage: 3

## Why

- `serves`: A module's author can keep it as close as the need is, for one project, for their own projects or for everyone, and whoever runs it knows where to look for its files.

## Scope

- `location-is-not-a-slot` (out): A location is where the files sit. It is not a slot, and not a source in a manifest: a module has one location and may fill zero or one slot.

## Data

- `marketplace` [local-extension/BR-1, module-authoring/BR-2]: For a need of anyone who runs ScrumIA. Reached by anyone who declares it, found wherever the harness installed it, which the harness makes reachable. Its key's source is `<owner>/<repo>`.
- `shared-checkout` [local-extension/BR-1, module-authoring/BR-2]: For a need of one person across their projects. A directory of checkouts shared between those projects, one `<module>/` per entry, which each machine names for itself. Its key's source is `shared`.
- `inside-the-project` [local-extension/BR-1, module-authoring/BR-2]: For a need of this project alone. `modules/<module>/` beside the configuration that declares it, `.scrumia/modules/` where the configuration is where it usually is. Its key's source is `local`.

## Rules

- `exactly-one` [local-extension/BR-1]: A module lives in exactly one of these three places.
- `narrowest-first` [local-extension/BR-5, module-authoring/BR-2]: From narrowest to widest: inside the project, a shared checkout, a marketplace.
- `declared-outside-its-tree` [local-extension/BR-6, module-authoring/BR-3]: What says where a module comes from is the key each project's configuration gives it, `<source>:<module>` (`docs/adr/0021-modules-keyed-by-source.md`), and for a marketplace that marketplace's own manifest. Neither is a file the module contains.
