# Release versioning

- icon: rocket
- area: Modules
- uses: mechanism/withdraw-a-published-name
- implemented: plugins/scrumia-core, tools
- impact: 3
- usage: 3

## Why

- `value`: For a project that has adopted a module and is deciding whether to take an update, and for whoever ships that module: a number that says on its own whether the update asks anything of the project, a stated window before a renamed thing disappears, and a stated moment at which the project is told. The alternative is reading a diff to find out whether it is about to break, or finding out at runtime.
- `measure`: Not instrumented today: nothing computes a version from history, nothing checks a commit against this rule, and nothing counts the modules that shipped a change with their number frozen; the gap is read from the changelog and the manifest, by hand.

## Scope

- `commit-content-is-elsewhere` (out): What a commit message must carry and who may rewrite a branch are `feature/dev-flow`'s; the GitHub spellings of a commit's reference and of the single close are `feature/github-tracking`'s, since neither survives a tracker with no issues. This feature says what the type and scope are worth, not that they are written.
- `changelog-format-is-elsewhere` (out): The changelog file format is `feature/feature-format`'s and the modules' own; a module's six categories are not a spec changelog's four.
- `release-slot-left-open` (out): Whether a `release` slot exists, which module would fill it, and whether the derivation is ever automated. It is open, and deliberately not decided.

## Rules

### number: What the number promises

- `what-a-release-is`: A release is a version published to the marketplace: a manifest whose number moved, reachable by a project that updates. Not a commit and not a merge; several merges land between two releases.
- `under-stated-is-a-defect`: A project that takes a patch or a minor and then breaks has found a defect in the module, not a consequence it should have anticipated. That is what makes the number worth reading.
- `shifted-below-one`: Below `1.0.0`, where every module ships today, the mapping shifts by one: what is a major moves the minor, what is a minor moves the patch, a patch stays a patch. The obligation shifts with the number: a minor there means act; a patch means anything from a fix to a feature, so read the changelog. A project reading the table unshifted would take a minor without acting and break on a rename inside it.
- `reaching-one-lifts-the-shift`: Below `1.0.0` a consumer cannot tell a feature from a fix by the number and reads the changelog for anything finer than "something moved". Reaching `1.0.0`, a decision taken per module, lifts the shift.

### from-commits: How commits set it

- `the-module-is-the-unit`: The unit that bumps is the module, never the repository: a project pinning one module is not moved by another's release.
- `read-off-the-commit`: The bump is read off the commit, not chosen. Two things decide it: the type, and whether the scope names a module.
- `one-definition-of-the-types` answers `duplication`: The `type-*` lines under `Data` are the one definition of the commit types, each with its level and its changelog category. Every other surface cites them and lists none, since a second copy is a second definition. The category is a proposal: the entry is a human's sentence to a consumer.
- `types-change-here`: A type is added, changed or withdrawn by changing those lines. The change applies to the commits written after it: no number already published is computed again.
- `no-module-no-bump`: A bump happens only where the scope names a module. A commit scoped to an app, a feature or the repository moves no number, whatever its type; a change to a spec bumps nothing, since a feature carries no version.
- `every-named-module-and-no-other`: A commit naming several modules bumps every module it names, at the same level, and no other. Inferring the modules from the paths touched would bump modules whose only change is their own version line.
- `specs-type-names-no-module`: A `specs` commit is scoped to a feature or to `repo`, never to a module, so that no commit is both a bump and none.
- `type-against-the-surface`: The type is chosen against the published surface, not against the files touched. A change that adds something a project can use is a feature; one that makes existing behaviour do what it was already meant to do is a fix; the types that move nothing a consumer reads or runs are for changes that do exactly that. Editing what a skill instructs is never one of those.
- `enforced-by-nothing`: Known limit: no validator reads a commit message, no script derives a number, and no release run exists. Until a gate does, conformance is a habit, and a module's version is moved by whoever edits its manifest.

### breaking: Changes that ask for action

- `breaking-signal-is-owed`: A change to the published surface that a project must act on owes the breaking signal, whatever its type: `!` on the type, or a `BREAKING CHANGE:` footer. Owed, not offered.
- `act-means-to-keep-working`: "Must act on" means must act on to keep working, not will notice a difference. The test: does the change break anything on an old project, or under its old practices? The project's already-produced commits staying valid, and no config key it already set moving, are evidence toward no; neither suffices, since a published name invoked in its old spelling breaks even when both hold.
- `the-commit-is-authoritative`: The commit's breaking signal is the authoritative assertion of breakage, because the version is derived from history.
- `changelog-and-signal-agree`: A specs changelog's `Breaking:` field, where a project keeps one (`data/spec-changelog`), describes another object for another reader: a rule under the specs root, which carries no version. Where one change touches both a module and a spec, both are written and must agree. `Breaking: yes` with no signal behind it, or the reverse, is a defect that the review at gate 2 reconciles.

### studio-packages: Publishing the studio

- `studio-packaged-on-three-systems`: A tag `v<version>` packages the studio for Linux, macOS and Windows, and the `scrumia` command for these and for Linux on ARM, with the sums that verify them. One archive for each system holds the command, and `scrumia-spec`, its second name, for as long as that name is kept. A tag that is not the version of the studio builds nothing.
- `a-person-publishes` answers `security`: The packages arrive in a draft. A person reads it and publishes it; nothing does so on its own.
- `message-from-a-template`: The draft opens on the message of `.github/release-notes.md`: what is new, what to do, what breaks, the file for each system, help and licence. A person fills it in, and the list of changes GitHub makes follows it.
- `installers-look-like-the-studio`: The window of the Mac image and the installer of Windows carry the mark and the colours of `design/components/installer/`, name who publishes the studio, and the one of Windows shows the licence, warranty included, before it installs.
- `packages-not-signed`: Known limit: Microsoft does not vouch for the packages, and Apple does only when the certificate is among the secrets of the repository. Without it, macOS and Windows warn the first time they are opened.

## Data

### number

- `published-surface`: The config keys a module reads under `settings.<slot>`; the contract block it writes into `CLAUDE.md`; the names of the skills and commands it ships; the scripts other modules invoke by path; and what its skills instruct an agent to do, with the artefacts they produce, since in a module made of prose the instruction is the deliverable. Not the content of a project's own specs, which the module never owns, and not its internals, which it may reshape freely.
- `patch`: Promises that nothing on the published surface moved. The project owes nothing and takes it without reading.
- `minor`: Promises that something is available that was not, or something the project sees changed, and that nothing it already does stops working. The project owes nothing, and reads the changelog to learn what moved.
- `major`: Says that something the project depends on changed shape. The project acts; the changelog names the change and its replacement.

### from-commits

- `type-feat`: `feat`, a capability the module did not have. Minor. Filed under `Added`.
- `type-fix`: `fix`, a defect in behaviour that already existed. Patch. Filed under `Fixed`.
- `type-refactor`: `refactor`, the shape changed and the behaviour did not. Patch. Filed under `Changed`.
- `type-docs`: `docs`, prose that describes without instructing, such as a README or a rationale. Patch. Filed under `Changed`.
- `type-chore`: `chore`, tooling and housekeeping, nothing a consumer reads or runs. Patch. No entry.
- `type-design`: `design`, what a user sees changes: a token, a component, a page. Minor. Filed under `Changed`.
- `type-specs`: `specs`, a rule under the specs root changes. No level, since a spec carries no version. No module entry: a project that keeps a spec changelog writes it there.
- `type-test`: `test`, only tests and what runs them change. Patch. No entry.
- `type-ci`: `ci`, only the automation that checks or publishes changes. Patch. No entry.
- `type-style`: `style`, only the layout of the source changes, neither what runs nor what is seen. Patch. No entry. A change in what a user sees is `design`.
- `type-revert`: `revert`, an earlier commit that was never released is undone. Patch. No entry. Undoing something released is not a `revert`: it is typed by what it does to the published surface, with the breaking signal only where something breaks.

## Criteria

- `instruction-typed-as-prose` (nominal) [AC-1] proves `type-against-the-surface`: Given a commit typed as one that moves nothing a consumer reads or runs (prose, housekeeping, a reshaping) whose diff changes what a skill instructs an agent to do, when it is checked, then the type is wrong and the commit non-conforming: the type had to be the one whose level matches what the change does to the published surface. Test: none automated. The commit is read against its diff.
- `module-at-fault` (nominal) [AC-2] proves `under-stated-is-a-defect`, `published-surface`: Given a module released at a level whose promise is "nothing owed", when a project that already used it takes the update and one of its config keys, skill names, contract keys, invoked script paths or skill instructions no longer works, then the module is at fault, not the project, and the release should have carried the level that obliges one, read through the shift below `1.0.0`. Being named or behaving differently is not by itself "no longer works". Test: none automated. The manifest, the changelog and the commits are read.
- `unlisted-type` (limit) proves `one-definition-of-the-types`, `types-change-here`: Given a commit typed with a word that no `type-*` line gives, `perf` for one, when it is checked, then it is non-conforming until the line is added here. Test: none automated. The commit is read.
- `scope-without-a-module` (limit) [AC-3] proves `no-module-no-bump`: Given a commit with a level-bearing type whose scope names an app, a feature under the specs root or the repository, when versions are derived, then no module's version moves, and that is the correct outcome rather than a change that went unversioned. Test: none automated. The commit is read.
- `two-modules-named` (limit) [AC-4] proves `every-named-module-and-no-other`, `the-module-is-the-unit`: Given one atomic change across two modules, both named in its scope, when versions are derived, then exactly those two bump, at the same level, and no module moves for merely sitting in the same repository. Test: none automated. The commit and the manifests are read.
- `breaking-below-one` (limit) [AC-5] proves `shifted-below-one`, `reaching-one-lifts-the-shift`: Given a module at `0.4.0` and a commit carrying the breaking signal, when its next version is derived, then it is `0.5.0` and not `1.0.0`, which is a per-module decision nothing about this change makes. Test: none automated. The manifest is read.
- `minor-below-one-obliges` (limit) [AC-5] proves `shifted-below-one`: Given a project reading `0.5.0` where it had `0.4.0`, when it decides what it owes, then it owes what a major obliges; a project told it may take that minor without acting has been given the unshifted table. Test: none automated. What the project was told is read.
- `commit-decides-breakage` (limit) [AC-11] proves `the-commit-is-authoritative`, `changelog-and-signal-agree`: Given a change whose specs changelog entry says `Breaking: yes` while no commit behind it carries the breaking signal, or the reverse, when the module's version is derived, then the commit's signal decides the number, and the review at gate 2 reconciles the two rather than preferring whichever was written later, since no release run exists to catch it afterwards. Test: none automated. The entry and the commits are compared in review.
- `signal-withheld` (nominal) [AC-12] proves `breaking-signal-is-owed`: Given a commit, of any type, that renames or removes something on the published surface or changes what a skill instructs in a way a project must adapt to, when it is written without `!` and without a `BREAKING CHANGE:` footer, then it is non-conforming. Test: none automated. The commit is read against its diff.
- `future-runs-only-owe-no-signal` (limit) [AC-12] proves `act-means-to-keep-working`: Given a change to the published surface whose only effect is that the project's future commits or runs look different, nothing already produced ceasing to be valid and no config key already set moving, when it is checked, then it owes no breaking signal, and a commit without `!` for that reason is conforming, not withholding. Test: none automated. The commit is read against its diff.

- `image-is-laid-out` (nominal) proves `installers-look-like-the-studio`: Given the Mac image as it is packed, when it is opened, then its window was laid out, with its picture. Test: the job `pack` of `.github/workflows/release.yml`, which also takes a picture of it for a person to look at.
- `message-names-the-files` (nominal) proves `message-from-a-template`: Given the files the workflow gathers, when the message is read, then each system finds its own there, and no other is named. Test: `tools/test_build_site.py`, `test_the_files_named_are_the_ones_released`.

## Assessment

- `security` (treated): The studio packages are not signed, as `packages-not-signed` says, so a user cannot be sure who made them. Impact 4, probability 2.
- `maintainability` (treated): No tool reads commits or sets numbers, as `enforced-by-nothing` says, so a version can be wrong or stay frozen. Probability 3.
- `personal-data` (irrelevant): Version numbers, tags and change notes keep nothing about a user.
- `accessibility` (irrelevant): It has no screen: it is about version numbers, commits and published files.
- `performance` (irrelevant): A version changes now and then and is read from one file, so nobody waits.
