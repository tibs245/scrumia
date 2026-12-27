# What may merge without a person

By default, nothing. A project that wants more says it with two lists of paths, under this module's `params:` in `.scrumia/config.yaml`:

```yaml
autonomy:
  level: autonomous
  merge_without_person:
    allow: ["docs/**"]
    never: []
```

- `allow`: the paths that may merge without you. Empty or absent, nothing does.
- `never`: the paths that always wait for you. It wins over `allow`.
- A pattern is read from the root of the repository, and `**` crosses folders.
- One file outside `allow`, or in `never`, and the whole change waits for you.

The paths are one condition among four. The others, and the paths that always wait without being written, are in [the rule](https://github.com/tibs245/scrumia/blob/main/specs/bricks/constraint/unattended-merge.md).

This page is advice. Nothing refuses or reports a setting that does without it.

## Start narrow

Begin with what breaks nothing when it is wrong, such as `docs/**`. Add a folder once you have merged several changes there without correcting any.

## With a wide `allow`

`**` allows everything that is neither in `never` nor protected. Put in `never` what costs the most when it is wrong, and what keeps the agents in check:

| What | Why | For example |
|---|---|---|
| Signing in | A mistake opens the door | `src/auth/**` |
| Payments | A mistake costs money | `src/payment/**` |
| Personal data | A leak cannot be taken back | `src/customers/**` |
| Infrastructure | One line can stop everything | `infra/**` |
| Database migrations | Lost data does not come back with a revert | `migrations/**` |
| What runs the checks | A change could loosen its own checks, then merge unseen | `.github/workflows/**` |
| What instructs the agents | Same, for the rules they follow | `CLAUDE.md`, `.claude/**` |

```yaml
merge_without_person:
  allow: ["**"]
  never:
    - "src/auth/**"
    - "src/payment/**"
    - "src/customers/**"
    - "infra/**"
    - "migrations/**"
    - ".github/workflows/**"
    - "CLAUDE.md"
    - ".claude/**"
```

The names are examples: write those of your project. A folder renamed or added later is not in `never` until you write it.

## Coming from `auto_merge`

`auto_merge` is no longer read, and allows nothing. Remove it, and write the paths of each category it named in `allow`. Without `merge_without_person`, every merge waits for you.
