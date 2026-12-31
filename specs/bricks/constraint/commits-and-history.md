# What a commit carries, and who may rewrite one

- icon: git-commit-horizontal
- impact: 4
- usage: 4

## Why

- `protects`: Whoever reads the history to learn what a ticket delivered, or which modules a change touched, gets a partial answer that looks complete, and version numbers come out wrong. A rewrite in the wrong place erases work a colleague had already saved.
- `origin`: A count over the first 116 commits: none named what it touched, and a search for one ticket found only one of the four commits its proposal had delivered. `docs/adr/0017`

## Scope

- `scope-is-not-the-label` (out): A commit's scope and a ticket's `scope/*` label are different words that happen to match. The label measures how far a change reaches and decides which model runs it (`feature/execution-policy`); a commit's scope names what the change touches, with no size judgement. Neither is derivable from the other, nor read where the other is expected.
- `spellings-are-the-trackers` (out): The spelling of the reference trailer and of the closing keyword, and which of them the tool acts on, belong to whichever feature fills the tracker slot.
- `worth-is-release-versionings` (out): What each type and scope is worth for a version is `feature/release-versioning`'s. Here is only that they are written, and how many tokens a scope may carry across which namespaces.

## Rules

### writing: Writing a commit

- `type-and-scope` [AC-16]: Every commit carries a type and a scope: `<type>(<scope>): <subject>`. The scope is mandatory here, on top of a standard that makes it optional, because which modules a change touches has to be readable from history without opening a diff.
- `vocabulary-is-written-once`: Which types exist and what each is worth for a version are written once, in `feature/release-versioning`. The four namespaces a scope may draw its token from are written once, in section 2 of `docs/adr/0017-version-bump-and-commit-signal.md`. Nothing else lists either.
- `one-list-three-uses`: The same vocabulary of types names the branch and titles the reviewable proposal, so a branch prefix that appears in no type list cannot exist.

### scopes: Naming what changed

- `one-commit-per-scope` [AC-13]: A commit spanning several scopes is split into one commit per scope by default. Where the change genuinely does not make sense split apart, the scope carries them comma-separated (`feat(specs,core): …`), across any of the four namespaces, not modules only.
- `only-modules-bump` [AC-13]: Naming more than one token changes nothing about what bumps: only the module tokens actually named bump, at the level `feature/release-versioning` gives its type and no other. An app, a feature or a `repo` token riding alongside buys nothing.
- `star-is-an-escape-hatch` [AC-13]: `<type>(*):` is not a fifth namespace. `*` stands for "touches more scopes than are worth naming individually", typically past three. It is a judgement on informativeness, not a count: nothing forbids it earlier, and nothing requires it past three.
- `star-hides-no-module` [AC-13]: `*` derives no bump and never stands in for a module: every module a commit changes is named individually, comma-separated alongside `*` or any other token (`refactor(specs,*): …`), or a per-module bump would no longer be derivable from history.

### history: Tracing and rewriting history

- `every-commit-references-its-item` [AC-16]: Every commit of a branch references the work item it belongs to. Redundant is fine; incomplete is not: a lookup that returns some of a ticket's commits is worse than one that returns none, because it reads complete.
- `one-closing-statement`: There is exactly one closing statement per change, carried by the reviewable proposal rather than by a commit, so that what closed a work item stays answerable.
- `who-may-rewrite` [AC-17] answers `security`: Rewriting a branch's own history is allowed; rewriting the default branch's is not. Squashing a correction into the commit it fixes is allowed on epic and ticket branches and banned on the default branch, and only the executor that owns a branch may do it there.
- `why-the-boundary` [AC-17]: The targets are commits already pushed, so the rewrite needs a force push, and during a sprint several worktrees share one `.git`, where a sibling may already have fetched the branch. A force push on anything a sibling reads destroys work that was committed precisely so it could not be lost.

## Criteria

- `missing-scope-refused` (limit) [AC-16] proves `type-and-scope`: Given a commit written as `feat: <subject>`, with no scope, when it is checked against this commit rule, then it is non-conforming. Test: none automated. Read from the commit history.
- `partial-references-refused` (limit) [AC-16] proves `every-commit-references-its-item`: Given a branch delivering one work item, where some of its commits reference that item and some do not, when the item's commits are looked up from history, then the lookup is incomplete and the branch is non-conforming; referencing every commit is redundant rather than wrong. Test: none automated. Read from the branch's commits.
- `own-branch-only` (nominal) [AC-17] proves `who-may-rewrite`, `why-the-boundary`: Given a correction squashed into an earlier commit with a force push, when the target is the ticket's own branch and the executor that owns it runs the rewrite, then it is allowed; and when the target is the default branch, or a branch another run is reading, it is refused. Test: none automated. Read from the branch's history and who rewrote it.
- `two-namespaces-in-one-commit` (nominal) [AC-13] proves `one-commit-per-scope`: Given a commit atomic across a `repo`-scoped file and an app-scoped file, `design/tokens.css` mirrored into `site/assets/tokens.css`, the change not sensibly splittable, when the commit is written, then the scope carries both tokens comma-separated (`design(repo,site): …`) rather than being refused for naming two tokens that are not two modules. Test: none automated. Read from the commit history.
- `bump-from-the-module-token` (limit) [AC-13] proves `only-modules-bump`: Given a commit whose comma-separated scope names a module alongside an app, a feature or `repo`, when the version bump is derived, then only the module token named bumps, at the level `feature/release-versioning` gives its type. Test: none automated. Read from the commit and the bump derived from it.
- `module-under-star-refused` (limit) [AC-13] proves `star-hides-no-module`: Given a commit that changes a module, scoped `refactor(*): …` with the module named nowhere, when it is checked against this commit rule, then it is non-conforming; the conforming form is `refactor(<module>,*): …`. Test: none automated. Read from the commit and its files.
- `star-past-three` (nominal) [AC-13] proves `star-is-an-escape-hatch`, `star-hides-no-module`: Given a commit spanning more scopes than are worth naming individually, more than three, when the scope is written, then it may be `refactor(*): …`, which derives no bump on its own; a commit that also needs a module to bump names that module's real token alongside it (`refactor(specs,*): …`). Test: none automated. Read from the commit history.

## Assessment

- `security` (treated): The limit on rewriting history is a written rule, and this brick names nothing that stops a forced push. Probability 2.
