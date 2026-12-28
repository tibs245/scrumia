# From Acceptance Criteria to Tests

> Every acceptance criterion in scope becomes at least one test, and the link stays visible.

## Prerequisites

- [01-the-cycle](01-the-cycle.md) — this guide feeds the "next invariant" of the cycle's red step.
- [06-test-levels](06-test-levels.md) — a criterion is covered at a level, and Rule 4 below says which one.

## Rules

### Rule 1: Every criterion in scope becomes at least one test

If the project writes acceptance criteria — whatever specs module carries them — each criterion in scope becomes at least one test, and the link stays visible: its identifier, in the form the specs contract gives as `ac_id_format`, in the test name or in an adjacent comment.

```
// feature/checkout.empty-cart    specs made of bricks: the criterion has a name
// AC-3                           one directory per feature: it has a number
```

A criterion the feature takes from a shared file it includes is in scope like its own. A spec that names the test beside the criterion makes the same link from the other end: that criterion is covered, as long as the test exists.

### Rule 2: Without formal criteria, draw invariants from the request itself

Write them at the top of the suite. A ticket with no verifiable invariant does not get coded in TDD — it gets sent back to scoping.

### Rule 3: Cover the nominal case, then the systematic edge cases

Zero, boundary, duplicate, concurrency, cancellation, expiration, insufficient permissions. These are the cases that produce bug tickets.

### Rule 4: A criterion is covered at the lowest level where it can fail

Rule 1 says every criterion gets a test; this one says where that test lives. Take the criterion's invariant to [06-test-levels, Rule 3](06-test-levels.md) and keep the **lowest** level that can actually go red on it — a criterion about a calculation is not covered by an end-to-end journey that happens to walk through it, and a criterion about what a constraint refuses is not covered by a unit test, which cannot fail on it whatever it asserts.

One criterion may need more than one level: the calculation at unit, what the store persists of it at integration. Each level's test cites the same identifier, and the mapping stays readable in both directions.

## Settings

Under this module's own `params:` in `.scrumia/config.yaml`, beside the key of the app
that lists it:

```yaml
apps:
  - name: api
    modules:
      "tibs245/scrumia:scrumia-tdd":
        params:
          ac_mapping: strict    # strict: every criterion cited by a test; loose: correspondence checked at PR
          exempt_paths: []      # paths declared outside TDD (prototypes, generated/)
```

Read the effective value through `scrumia-extends --settings <this module's key> --app <app> --legacy practices.scrumia-tdd`, never out of the file — `settings.practices.scrumia-tdd` is where it sat before, and the resolver still reads it for the deprecation window.

`ac_mapping: strict` enforces Rule 1 at commit time — no criterion without a citing test. `ac_mapping: loose` defers the check to PR review, for projects that iterate faster than they can keep the citation current. `exempt_paths` names the paths carved out of this guide and of [04-where-tdd-stops](04-where-tdd-stops.md) — prefer a declared exemption there over a silent one here.
