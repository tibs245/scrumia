# Dev flow — brainstorming vs execution

**Status**: active

## In brief

Two paths, kept deliberately apart: brainstorming turns an idea into a scoped
ticket, human-led and agent-challenged; execution turns a scoped ticket into a
reviewable PR, agent-led with the human validating at the end. This feature
owns the code-cycle process that execution runs on; a tracker feature only
traces it onto its own tool. `business.md` carries who decides on each path,
the mechanics of the cycle, and the ownership rule against a tracker feature.

## Links

- Implemented by: none — this business feature is enacted directly by the plugin
  composition (`scrumia-discovery`, `scrumia-github-project`, `scrumia-teams`), not
  by app code.
- Defers to: `features/business/execution-policy/` for which model executes a scoped
  ticket. This feature says the human validates at the end of execution, not which
  model does the executing.
- Consumed by: `features/business/github-tracking/` — it binds this feature's abstract
  cycle to GitHub's concrete artefacts (a PR, a column, a milestone). Whichever
  feature fills the tracker slot plays that role; none of them redefines the process.
- Defers to: `features/business/release-versioning/` for what a commit's type and scope
  are *worth* — which bump each earns, and what a bump promises a project. This feature
  says a commit carries them; that one says what they buy.
- Defers to: `features/business/agent-team/` for who the roles are — this feature says gate
  2's scoping signal is addressed to the manager, that one says what a manager is and owns.
- Defers to: the module the app extends for its testing practice (today `scrumia-tdd`) for
  what a test level *is* — what unit, integration and end-to-end each need to run and each
  assert. This feature says when each level runs; that module says what each one is, and
  neither restates the other.
- Defers to: `features/business/ceremonies/` for what happens beside the ticket path —
  which occasions are admitted, on what trigger, and what each leaves behind. This
  feature owns the gates, which are decision points inside the path and not ceremonies.

## Files present

| File | Read it when |
|---|---|
| `business.md` | need who decides what on each path, where the human gate sits and the four cumulative conditions that open it, the self-widening rule and the constraints any category list must satisfy, when gate 2 owes a scoping signal and to whom, what a commit must carry, who may rewrite a branch, who owns the code cycle, when a sprint is designed and where its decisions ride, which test level runs at which moment and how a gate derives what it runs, or how the end-of-sprint checks start together |
| `qa.md` | need the brainstorming content validation gate (Gate 0), the autonomy gates on execution (Gates 1–3), the three moments at which each test level runs, the parallel start of the end-of-sprint checks, the cumulative-conditions scenario for gate 3, the `auto_merge` eligibility rules (the value-space rule, the `not_run`-verdict rule, the partial-credit rule, the self-widening rule, the single-definition rule), or what routes gate 2's review and what its scoping signal owes, as falsifiable scenarios |
| `CHANGELOG.md` | need history of this feature's changes |

