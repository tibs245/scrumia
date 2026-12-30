# From 0.6 to 1.0

What 1.0 changes for a project that already runs ScrumIA, what you must do, and how to wait.

## Do I have to do something?

| Your project | What to do |
|---|---|
| Has specs in `features/` | **Nothing at once.** They keep working. Move them [when you want to](#moving-the-specs) |
| Has a file in `.scrumia/impl/` or `.scrumia/practices/` | [Move it](#overrides-change-folder) |
| Names a module `scrumia-practice-…` | [Rename it](#three-modules-changed-name) |
| Has `auto_merge` | [Say what may merge, as paths](#what-may-merge-without-you-is-two-lists-of-paths) |
| Tracks its tickets on GitHub | [Turn one automation on](#github-moves-the-merged-cards) |
| Uses `scrumia-roadmap` | [One refusal to know](#a-sprint-that-contradicts-its-tickets-is-refused) |
| None of these | [Update](#updating), and read each module's changelog |

## Updating

In a terminal, refresh the marketplace, then update each module you use:

```bash
claude plugin marketplace update scrumia
```

```bash
claude plugin update scrumia-core@scrumia
```

Restart Claude Code afterwards: modules load when a session opens.

## Staying on 0.6 meanwhile

The `maintenance/v0.6` branch keeps the former version for the time of a migration. In the project's `.claude/settings.json`, give the marketplace that branch:

```json
{
  "extraKnownMarketplaces": {
    "scrumia": {
      "source": { "source": "github", "repo": "tibs245/scrumia", "ref": "maintenance/v0.6" }
    }
  }
}
```

A machine that already has the marketplace keeps the one it knows, whatever the project says. Remove it, add it with its branch, then install your modules again. **Removing it uninstalls its modules and their saved options**; your project's files do not move.

```bash
claude plugin marketplace remove scrumia
```

```bash
claude plugin marketplace add "tibs245/scrumia#maintenance/v0.6"
```

```bash
claude plugin install scrumia-core@scrumia
```

`claude plugin list` shows the versions installed.

The day the project moves, take `ref` out of its settings and do the same three steps with `tibs245/scrumia`, without a branch.

## What is new

- **Specs made of small files that include each other.** A rule several features follow is written once. New projects start with this format.
- **[ScrumIA Studio](studio.md)**, a window to read the specs, answer questions and send work.
- **Decisions and proposals beside the specs**: why it was done so, and what was thought of and not approved.
- **Modules can bring others**: declaring `scrumia-kotlin-multiplatform-mobile` declares the six it needs.

## Moving the specs

One feature at a time, over weeks if needed. Both formats are searched together meanwhile.

1. Install the command that reads them: [how](studio.md#installing-it).
2. Run `/scrumia-specs:scrumia-specs-setup` and say you are moving to composed specs. It creates `specs/` and leaves `features/` alone.
3. Ask for one feature: "convert `features/business/orders` with scrumia-brick". Take one that several others rely on: its shared rules serve the next ones.
4. Have somebody else, or another agent, compare both versions rule by rule. **Do not skip this**: it found something in every conversion made so far.
5. Delete the former directory, repoint what cited it, and run `scrumia spec check`.
6. After the first one, run `/scrumia-core:scrumia-init`. It shows that the specs contract in `CLAUDE.md` changed: accept the new one, and the other modules follow.

Criteria are now cited by name, `feature/orders.paid-once`, no longer by number. The former number stays in brackets beside the criterion, so older tickets can still be followed.

## Overrides change folder

`.scrumia/impl/<module>.md` and `.scrumia/practices/<module>.md` become one folder:

```bash
mkdir -p .scrumia/overrides && git mv .scrumia/impl/*.md .scrumia/overrides/
```

Do the same with `.scrumia/practices/` when you have it. **For the implementation modules and `scrumia-rhf`, a file left in the former folder is not read, and nothing warns you.**

## Three modules changed name

| Before | Now |
|---|---|
| `scrumia-practice-tdd` | `scrumia-tdd` |
| `scrumia-practice-solid` | `scrumia-solid-principles` |
| `scrumia-practice-tanstack-query` | `scrumia-tanstack-query` |

Projects on 0.6.1 already have the new names. Coming from 0.6.0, correct `.scrumia/config.yaml` and `.claude/settings.json`, then install the new ones: nothing redirects from the former name.

## What may merge without you is two lists of paths

`auto_merge` is no longer read, whatever it holds. Until you write what replaces it, every merge waits for you. Where nothing was allowed, remove the line: nothing else changes.

```yaml
autonomy:
  level: autonomous
  merge_without_person:
    allow: ["docs/**"]
    never: []
```

`allow` says what may merge without you, `never` what may not, and `never` wins. The review that lets a change merge alone now has to come from another GitHub account than the author's, unless you write `verdict_from: any_account` beside `level`. It is written on the pull request, with the commit it read: one left on a ticket lets nothing merge. [What to write in them](../plugins/scrumia-github-project/guides/what-may-merge-without-a-person.md).

## GitHub moves the merged cards

No skill moves a card to `Done` at the merge any more. GitHub does, when its automation is on: on the project's page, the menu, **Workflows**, then **Item closed**, set to `Done`. `scrumia-board doctor` says whether it is on.

## A sprint that contradicts its tickets is refused

`scrumia-roadmap` used to record it with a mark. It now refuses, and says how to go on: correct the state, or say on purpose that it holds over the tickets.

## Checking

```bash
scrumia-extends --check
```

It names each declared module that is missing, or that its marketplace no longer has.
