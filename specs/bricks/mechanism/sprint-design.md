# The design of a sprint

- icon: drafting-compass
- uses: mechanism/sprint-branch
- impact: 2
- usage: 3

## Why

- `serves`: The person launching a sprint sees where its tickets will collide before any work starts, and the agents share the same decisions instead of each inventing its own.
- `origin`: On a project running tickets in parallel, branches that each passed alone broke when merged, and every agent redid the same analysis. `docs/adr/0025`

## Scope

- `what-it-does-not-prevent` (out): Known limit: a lot that removes a symbol another lot uses in a file it creates during the sprint is invisible to any footprint written before it.

## Rules

### analysis: Looking at the batch

- `one-analysis-before-the-sprint` [AC-51]: A sprint is designed once, between its batch and its launch (ADR-0025). The design is one analysis of the batch, specs and code together, made by the roles the batch's surfaces draw: tech always, business when a rule moves, design when a screen does. Executors implement, test and debug along its lines; they do not redo the analysis.
- `footprints-are-the-input` [AC-54]: Every ticket of the batch carries a footprint (what it reuses, creates, retires, and which surfaces it touches) in the work-item form, as `feature/work-item-standard` says.
- `crossed-by-a-tool` [AC-54]: The tracker crosses the footprints against the tree as it is that day (`scrumia ticket overlap`) and reports what only their meeting shows: a non-spec surface two tickets share, a retirement another ticket reuses, two identical creations, a surface that no longer exists. The crossing computes; the design decides. With a tracker that does not cross them, the design says that nothing was crossed.
- `model-the-project-names` answers `maintainability`: The page is written on the model one setting of the team module names (`sprint.design.model`), resolved through the cascade and passed to the role that writes it; when absent, the module's ceiling stands in and the presentation says so. The project chooses the exact model because the design is the one moment the batch is read for everybody.
- `validated-with-the-batch` [AC-51]: The human validates the batch and the design together, at the same moment and in the same presentation as Step 3 of the sprint skill. Launching stays a human decision; the design adds no gate (ADR-0005).

### page: What the design says

- `seams-first` [AC-51]: The design opens with what crosses apps (a shared contract that changes, a migration and its order, a port two tickets need, a spec file two tickets write, a retirement another ticket reads), because that is where lots merge, order is set and a shared surface gets its name.
- `then-one-section-per-app` [AC-51]: Then one section per app, on the files that app's tickets touch, consuming the seams. Per app is the grain of the modules and the reviewers, and the wrong one to start from, since the collisions the design exists for are never inside an app.
- `bounded` [AC-55]: The design names surfaces, an order and shared decisions; it does not design the inside of a ticket. A line that changes neither a file, nor an order, nor a lot has no place in it. One page, one convening.
- `sprint-design-stated-once` answers `duplication`: This is the one statement of the sprint design rule. `scrumia-teams:scrumia-sprint` performs it, `scrumia-sprint-fast` inherits it by citing the sprint's Steps 1 to 3, `scrumia-github-pull-requests:scrumia-ticket` reads its carrier, `scrumia-refine` and `scrumia-split` fill the footprint it consumes. None restates a trigger beside the citation.

### keeping: Where decisions are kept

- `durable-decisions-are-spec-edits` [AC-52]: Durable decisions (the named port, the changed contract, the reserved migration number) are spec edits committed on the sprint branch before the first worktree, in the features' own files under the specs module's authoring rules, with a changelog entry naming the sprint where the specs contract names a changelog. No ticket worktree is cut before them, so every ticket branch inherits them and two executors find the same name in the same file.
- `the-spec-is-the-record` [AC-52] answers `duplication`: A decision that exists only in the design page and not in a spec has not been made: the page is a copy, the spec is the record.
- `the-rest-is-the-draft-pr` [AC-53]: What is true for this sprint and false after it (the order, the merged lots, a condition such as "this ticket leaves the batch if that PR is not merged") is the body of the sprint's own PR. It is what `scrumia-ticket` reads before the ticket, and what gate 3 reads last against the aggregate.
- `draft-before-the-first-worktree` [AC-53]: That PR is opened as a draft right after the design commit is pushed and before the first ticket worktree exists, with no closing keyword yet. Opened only at the gather, it leaves the sprint without a carrier for its design, which is a failure.
- `retired-names-are-grepped`: The design's list of retirements tells the global review which symbols to grep over the merged tree; that grep is the last net.

## Criteria

- `shown-with-the-batch` (nominal) [AC-51] proves `one-analysis-before-the-sprint`, `validated-with-the-batch`, `seams-first`, `then-one-section-per-app`: Given `scrumia-sprint` has built a batch (Step 1) and loaded what the project batches against (Step 2), when the orchestrator prepares Step 3, then a sprint design exists, one page opening with the seams, then one section per app touched by the batch, written by the roles the batch's surfaces draw, and the human is shown the batch and the design together. Test: none automated. Read from the presentation at Step 3.
- `no-design-or-no-seams` (limit) [AC-51] proves `one-analysis-before-the-sprint`, `seams-first`: Given a batch launched with no design, or with per-app sections and no seams, when it is checked, then it is the failure case. Test: none automated. Read from the presentation at Step 3.
- `decisions-before-the-first-cut` (nominal) [AC-52] proves `durable-decisions-are-spec-edits`: Given a sprint design that names a shared port, a changed contract or a reserved migration, when Step 4b is about to cut the first ticket worktree, then those decisions are spec edits committed and pushed on `sprint/<milestone-slug>`, with a changelog entry naming the sprint where the specs contract names a changelog, and the `git merge-base` of every ticket branch is at or after that commit. Test: none automated. Read from the sprint branch's commits and each merge base.
- `decision-only-in-the-page` (limit) [AC-52] proves `the-spec-is-the-record`: Given a decision present in the design page and absent from every spec file, when the design is checked, then it is the failure case. Test: none automated. Compare the page with the specs.
- `draft-pr-carries-the-order` (nominal) [AC-53] proves `the-rest-is-the-draft-pr`, `draft-before-the-first-worktree`: Given the design commit is pushed on the sprint branch, when the orchestrator proceeds to Step 4b and before it cuts the first ticket worktree, then a draft pull request from `sprint/<milestone-slug>` to the default branch exists, whose body carries the order, the merged lots and the conditions of the sprint, and no closing keyword; `scrumia-ticket` reads that body before the ticket's own context, and the sprint's global review reads the aggregate against it. Test: none automated. Read from the draft pull request.
- `crossing-reports-and-decides-nothing` (nominal) [AC-54] proves `crossed-by-a-tool`: Given a milestone whose open tickets carry footprints, one naming a surface that no longer exists in the tree and one retiring a symbol another reuses, when `scrumia-board overlap --milestone "<sprint>"` runs from the repository root, then it reports the stale surface against its ticket and the retirement against the two tickets, with the pair and the surface named, and decides nothing. Test: none automated. Run that command.
- `missing-footprint-is-said` (limit) [AC-54] proves `footprints-are-the-input`, `crossed-by-a-tool`: Given a ticket of the milestone with no footprint, when the crossing runs, then it is reported as such, never silently skipped. Test: none automated. Run that command.
- `inside-of-a-ticket-sent-back` (limit) [AC-55] proves `bounded`: Given a sprint design under review by the human at Step 3, when a line of it designs the inside of a ticket (an algorithm, a class layout, a test list) without naming a surface, an order or a lot it changes, then that line is out of the design and back to the ticket. Test: none automated. Read from the design page.
