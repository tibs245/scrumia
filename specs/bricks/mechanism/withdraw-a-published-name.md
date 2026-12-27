# How a module withdraws something it published

- icon: undo-2
- impact: 3
- usage: 2

## Why

- `serves`: A project that uses a module, and the module's author. The author can still rename or remove things, and the project is warned in time to adapt instead of finding out when something breaks or quietly changes.
- `origin`: Twelve modules shipped from one repository and nothing said what moving a version number promised a project already using one. The time given before a name disappears was decided with that promise. `docs/adr/0017`

## Scope

- `dependency-check-elsewhere` (out): What the dependency check says of a withdrawn module is `mechanism/find-a-module`'s.

## Rules

### renaming answers `maintainability`: Renaming or removing something

- `unpublished-is-free`: A module may rename or remove anything it does not publish. What it publishes, it keeps reading in the old spelling for a window counted in releases, never in commits, merges or "a while".
- `release-n-renames`: At release N the module renames. Both spellings work, the new one is preferred, and the changelog carries the old one under `Deprecated`, naming the release that removes it: the release and not a version number, which at N is unknowable because it derives from commits not yet written.
- `release-n-plus-one-keeps`: At N+1 both spellings still work.
- `release-n-plus-two-may-remove`: At N+2 or later the old spelling may be removed, under `Removed`, in a commit carrying the breaking signal. A rename and its removal in the same release is a breaking change wearing a deprecation notice.

### whole-module: Withdrawing a whole module

- `withdrawing-the-module-itself`: A withdrawn module has no old spelling to keep working, so its window is one release, not two. N, the last release, carries the breaking signal on its commit; its changelog carries a `Deprecated` entry naming the marketplace action (withdrawal, not a published-name spelling) and a `Removed` entry naming N as the release that removes the module. After N the marketplace manifest no longer carries it, and the install surface says so by the absence of an entry.
- `withdrawal-told-by-absence`: For a withdrawn module, a project that updates to the last release reads its changelog, once, and learns the marketplace action. A clone that already reflects N finds no entry to install, and the manifest's absence is the notice. At install the dependency check meets the same absence. The notice is owed at install of N or later, not on a schedule.
- `withdrawal-checked-by-hand` answers `observability`: Known limit: no validator checks that the last release carried the breaking signal, that its `Deprecated` entry names a withdrawal rather than a rename, or that the manifest no longer carries a module declared withdrawn.

### warnings answers `observability`: How the project is warned

- `told-at-update`: The marketplace clone behind the repository is stale until the marketplace is updated, and the project is told then, by the module's changelog. Nothing polls, and nothing should: a project that never updates is never broken by a change it never took.
- `told-at-install`: The installed cache behind the clone is stale independently, and refreshing one does not refresh the other. Installing replaces the cache, and the same changelog is the notice.
- `told-at-first-use` answers `errors`: A project that skipped a release is caught at first use: a skill reading a published name the module has since renamed fails with a message naming the module, the version that removed the name and its replacement, instead of falling back to a default.
- `never-is-not-an-answer`: A project is always told of a major or a withdrawal. A whole module leaving a marketplace is a breaking change, and reading the changelog is a step of taking an update, not a courtesy.

## Criteria

- `removed-too-early` (limit) [AC-6] proves `release-n-plus-one-keeps`, `release-n-plus-two-may-remove`: Given a module that renamed a published name in release N, both spellings working, when the old spelling is removed in N+1 or in N itself, then the removal is refused as premature: the window is two releases, counted. Test: none automated. The changelog and the commits are read.
- `deprecation-names-its-end` (limit) [AC-7] proves `release-n-renames`: Given a module deprecating a published name in its changelog, when the entry does not name the release that removes it, then it is incomplete: a project cannot plan against an adjective, and the release is named rather than a version number not yet derivable. Test: none automated. The changelog is read.
- `never-updated-never-told` (limit) [AC-8] proves `told-at-update`, `told-at-install`: Given a module that shipped a breaking change, and a project whose marketplace clone and installed cache both predate it, when the project runs, then nothing warns it and nothing breaks, and that is correct: the notice is owed at update and at install. Test: none automated. Such a project is run.
- `skipped-release-still-told` (limit) [AC-9] proves `told-at-install`: Given a name deprecated in release N and removed in N+2, and a project that never took N, when it installs N+2, then the changelog it reads carries both entries, because it is cumulative. Test: none automated. The changelog is read.
- `removed-name-fails-by-name` (nominal) [AC-10] proves `told-at-first-use`: Given a project whose configuration still uses a published name a module has since removed, when a skill of that module reads it for the first time, then it fails with a message naming the module, the version that removed the name and the replacement; it does not fall back to a default, which would hide the removal until something downstream broke. Test: none automated. Such a project is run.
- `withdrawal-at-the-last-release` (nominal) [AC-13] proves `withdrawing-the-module-itself`: Given a module at version N to be withdrawn from its marketplace, when N is published as the last release, then its commit carries the breaking signal, and its changelog a `Deprecated` entry naming the marketplace action and a `Removed` entry naming N. Test: none automated. The manifest, the changelog and the commits are read.
- `withdrawal-is-not-a-rename` (limit) [AC-13] proves `withdrawing-the-module-itself`: Given a module withdrawn without N carrying the breaking signal, or with a `Deprecated` entry naming a published-name spelling, when the last release is checked, then it is non-conforming: a rename and a withdrawal cannot share an entry. Test: none automated. The manifest, the changelog and the commits are read.
- `dependency-check-says-so` (nominal) [AC-14] proves `withdrawal-told-by-absence`, `never-is-not-an-answer`: Given a module withdrawn after N, and a project that took N and has since updated its marketplace clone and installed cache, when its dependency check runs, then it exits non-zero on the module's declaration, naming the module, its source and the marketplace action; that check is the surface that says so, not the changelog the project has already read once. Test: `tools/test_scrumia_extends.py` > `test_ac14_a_withdrawn_module_fails_the_check_and_an_absent_one_does_not`.
- `last-release-never-taken` (limit) [AC-15] proves `told-at-update`: Given a module withdrawn at N, and a project that took N−1 and never updated its clone or cache to N, when the project runs, then nothing warns it and nothing breaks, and that is correct: it learns only when it next takes a release that exposes the absence. Test: none automated. Such a project is run.

## Assessment

- `maintainability` (treated): `withdrawal-checked-by-hand` is a known limit: no tool checks that a module was withdrawn the right way. Probability 2.
