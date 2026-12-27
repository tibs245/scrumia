# The scope label

- icon: tag
- impact: 3
- usage: 4

## Why

- `serves`: The manager who sizes a ticket, and everyone who then acts on that size: one test says how far a change reaches, so the same ticket gets the same answer about who is asked and how strong a model runs it.
- `origin`: The former question asked whether a spec file changed, so where the product is specs every ticket came out large, and one sprint overrode all five of its answers. `docs/adr/0015`

## Rules

### test: How far it reaches

- `reach-not-medium`: The second question reads a rule's blast radius, not a file's location. "A business spec changes" means a rule consumed beyond one feature or app changes: a contract another app depends on, a vocabulary another feature reads, an invariant another feature enforces.
- `a-spec-file-moved-is-not-reach`: A ticket that edits files under the specs root without changing a rule another feature or app consumes does not reach `scope/L` on that question; the axis's other questions judge it. Read by file location, every ticket of a repository whose deliverable is specs would be `scope/L`, and an axis overridden on every ticket tells nothing apart.
- `one-test-for-every-reader` answers `duplication`: The test belongs to the axis, not to one of its readers. `scope/*` has two: `feature/execution-policy` reads it for capability, and the manager's entry routing (`feature/agent-team`) for who is asked while the ticket runs. One label read two ways is two labels, and the second drifts because nothing names it. The review owed at exit is not a third reader: it follows the diff's actual scope and reads no label (`docs/adr/0005-validation-gates.md`).
- `stated-here-adopted-by-the-adr` answers `maintainability`: This is where the second question's test is stated; the ADR adopts it by reference and does not paraphrase it. Changing it is itself a `scope/L` change, since other features, the plugins' prose and the label descriptions consume it.

### surfaces: Where the test appears

- `surfaces-point-to-the-owner` answers `duplication`: Every surface that tells a labeller what a tier means (the refinement skill's table, the manager's routing table, the description of the `scope/*` label itself) applies this test and names this brick as where it is defined. None rewords the test.
- `surfaces-let-the-labeller-decide`: A labeller can decide from the surface in front of them; a pointer that leaves them unable to answer is as broken as one more paraphrase. The surface carries the clause in the words of `reach-not-medium`, or the four tier conditions in ADR-0015's words, or, where only one fits, the conditions: never a variant of either.
- `narrowest-surface-sets-the-wording`: The tier conditions are compressed until they fit the narrowest surface, a GitHub label description, which stops at 100 characters, 35 of them spent naming the owner of the test; surfaces with room carry the compressed form too, not a more comfortable one. A surface short of room drops words, never a condition and never the reference to the owner.

## Data

### test

- `scope-label`: `scope/*`, set by the manager at refinement: how far a change reaches. Four values, `S`, `M`, `L` and `XL`, decided by three verifiable questions: how many apps the change touches, whether a rule consumed beyond one feature or app changes, whether an interface contract changes. `docs/adr/0015-scope-measures-reach.md` decided the axis, the questions and the condition of each tier.
- `blast-radius`: How far a rule reaches. It is the same thing the axis calls reach; the two words name one test, stated in this brick.

## Criteria

- `unconsumed-spec-change-stays-below-l` (limit) [AC-3] proves `a-spec-file-moved-is-not-reach`, `reach-not-medium`: Given a ticket that edits only files under the specs root, changing a rule no other feature and no other app consumes, when the manager sets its scope label, then the spec question does not carry it to `scope/L` and the label is decided on the axis's remaining questions. Test: none automated. Checked by reading the ticket and its labels.
- `consumed-rule-reaches-l` (limit) [AC-4] proves `reach-not-medium`: Given a ticket that changes a rule another feature or another app consumes (a contract, a shared vocabulary, an invariant enforced elsewhere), when the manager sets its scope label, then it is `scope/L` on the spec question, however few lines change. Test: none automated. Checked by reading the ticket and its labels.
- `both-readers-same-reading` (limit) [AC-5] proves `one-test-for-every-reader`: Given a ticket whose scope label was set on the blast-radius test, when the execution policy reads it for capability and the manager's entry routing for who is asked while the ticket runs, then both apply the same reading of what "a business rule changes" means and neither restates the test in its own words; carrying the clause verbatim is applying it. Test: none automated. Checked by reading both readers' text.
- `every-surface-applies-the-test` (limit) [AC-21] proves `surfaces-point-to-the-owner`, `surfaces-let-the-labeller-decide`, `narrowest-surface-sets-the-wording`: Given a surface that tells whoever sets a `scope/*` label what a tier means (a refinement skill's table, the manager's routing table, the description a fresh install seeds onto the label), when someone follows it to label a ticket that edits only files under the specs root and changes no rule another feature or app consumes, then the surface carries them below `scope/L` on the spec question, names the owner of the test, and shows the clause or the tier conditions verbatim, so the same string appears wherever it appears. A surface with its own condition and no pointer fails; so does a pointer that leaves the labeller unable to decide without opening it, and a rendering of its own even where it means the same. Test: none automated. Checked by reading the surfaces; no repository check reads a live label's description, which exists only on GitHub, so any review touching scope labelling reads it by hand with `gh label list`.

## Assessment

- `duplication` (treated): The test is shown in several places, and a criterion says no check reads the label text on GitHub. Probability 2.
