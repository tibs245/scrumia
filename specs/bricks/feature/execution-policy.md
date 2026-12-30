# The execution policy

- icon: cpu
- area: How work moves
- uses: data/scope-label
- uses: constraint/no-record-proves-nothing (record = "deviations", claim = "a run that followed the policy")
- uses: constraint/no-silent-substitute (missing = "a label, a cell or a setting the policy needs")
- implemented: studio/model-choice, plugins/scrumia-teams, plugins/scrumia-github-project
- impact: 2
- usage: 4

## Why

- `value`: For whoever executes a ticket and the humans reviewing which model ran it: the model comes from two labels set independently at refinement, not from a judgement improvised when execution starts, and a disagreement with the grid can be counted. Without it a grid can ship inverted, parse cleanly and run a whole sprint with the weak model where the risk is.
- `measure`: The deviation record, queried by cell: how often a cell was overridden or a split refused, and in which direction. Who reads that count, and how often, is still open.

## Scope

- `out-of-scope` (out): Not here: the mechanics of the command that enacts the policy (its flags, its output, how it detects a broken grid), which implements these criteria and is not specified by them; which model a role runs as, which lives in the role's own agent (`feature/agent-team`).
- `the-grid-is-the-projects` (out): Which model runs a cell is the project's call and changes with the vendor's releases, so neither the cells, the order nor the ceiling is written in this spec: a second statement would go stale.
- `a-wrong-routing-costs-a-rerun` (out): The policy handles no personal data, payment or user content, and touches no app. A wrong routing costs a rerun, not an unrecoverable loss.
- `attribution-unchecked` (out): Nothing checks that attribution: an agent can write a human's name against its own decision and this rule would not catch it. Making what an agent writes to the tracker attributable by a machine is separate, open work.
- `venue-is-the-trackers` (out): Which artefact holds the durable record (an issue comment, a row in a file) is the tracker's to say; `feature/github-tracking` names the one used on GitHub and gives its shape.
- `counting-is-a-humans` (out): Who reads the accumulated records, and when, is not set: nothing watches them or raises a hand, and surfacing them automatically is not owed. A human asks the question, because the answer ends in editing the grid, which a human owns, and a threshold nobody agreed on would cry wolf or stay silent with no way to tell which.

## Rules

### sizing: Rating a ticket

- `two-independent-axes`: Scope and risk answer different questions and are never collapsed into one number. A one-line change to a payment rule is `scope/S risk/critical`; a mechanical rename across two apps is `scope/L risk/low`. A single axis would serve one of the two and mishandle the other: the grid spends capability where an error costs, not where the diff is.
- `set-at-refinement`: Both labels are set at refinement, by the manager, on verifiable questions.
- `a-project-keeps-its-words`: A project does not relabel its backlog to adopt the policy. It configures a prefix per axis (so `size:` or `T-shirt/` is read as it is) and an alias table per axis (`size:S → S`, `risk:red → critical`).
- `aliases-add-no-level`: Aliasing translates and adds no level: each axis keeps four values, because the grid is defined over them. A project that needs a fifth is asking to change the policy and says so.

### answer: Getting a model

- `one-reader` answers `duplication`: A caller asks the policy and acts on the instruction it answers with. It does not open the grid or derive the decision from the labels: that would be a second implementation, agreeing on the easy cases and diverging on those it never considered (the fallback for a missing label, the assumption stated, the split preference, the outright refusal).
- `oversized-prefers-a-split`: A cell may say the ticket is too big as it stands. That is a preference, not a refusal: split first, into tickets that can each ship on their own, never into pieces that only make sense delivered together.
- `indivisible-takes-the-fallback`: Only if the work is genuinely indivisible (one migration, one contract that cannot be delivered by halves) does it run on the fallback the cell names, and the refused split is recorded as a deviation.
- `outright-refusal`: A cell may refuse outright, naming no fallback. The ticket then returns to refinement, and no caller turns that refusal into a fallback on its own authority.

### gaps: When something is missing

- `no-scope-label`: Without a `scope/*` label the ticket was never sized: the policy runs the configured unlabeled default and says the label was missing, so the caller asks for refinement.
- `no-risk-label`: Without a `risk/*` label the policy assumes the configured default and names the value it assumed, so a riskier ticket can be flagged on the spot. An assumption that is stated can be contradicted.
- `no-cell` answers `observability`, `errors`: Where the grid has no cell for the pair, the unlabeled default runs and the hole is reported.
- `without-a-grid-no-model` answers `errors`, `reliability`: Where no grid resolves at all, the policy answers no model: it names what it could not resolve and proposes the next step.
- `unread-is-not-unlabeled` answers `errors`, `reliability`: Where the ticket itself cannot be read, the policy answers no model and says why. It is not a ticket without labels: that answer would run a critical ticket on the unlabeled default, and say something false about it.
- `stand-ins-are-named`: Where the grid resolves but a default or a label prefix is not configured, the policy uses its own built-in value and names it in the answer.

### order: Keeping the grid sound

- `the-order-is-declared` answers `duplication`, `maintainability`: The order is declared, not inferred, since model names carry none. It is declared once, in the project's configuration beside the grid, so the two are read and edited together.
- `climbing-never-descends`: Along the capability order the project declares, no cell is less capable than a cell it dominates: climbing either axis never descends the order.
- `like-compared-with-like`: `split_or_<model>` names the model taken if the split is refused: a fallback, not a place on the order, so it is not compared with a bare model. A check that did would report a correct grid as broken and teach its reader to ignore it.
- `fallbacks-climb-too`: Split-preferring cells are not exempt: their fallbacks are compared with each other along the same order. A row whose fallback descends as risk climbs is inverted, and more dangerous, being taken when a split has already been refused.
- `no-order-is-reported` answers `observability`: A grid with no declared order cannot be checked, and that is reported: a check that silently does not run misleads as much as one that cries wolf.
- `ceiling`: The project declares a ceiling beside the order, and no cell names a model above it, neither a bare cell nor the fallback of a split-preferring one. It is a spending judgement: a cell above it bills at that rate on every ticket it matches, and nobody rereads a grid that works.
- `above-the-ceiling-by-hand`: Above the ceiling, the choice is made per ticket by the human who wants it there, as an override recorded as a deviation with its reason.

### record: Writing down a departure

- `no-reason-non-compliant`: A deviation recorded without its reason is non-compliant, not an entry to complete later.
- `stated-at-decision-time`: Whoever decides the deviation states the reason in the answer that announces it, while it can still be contradicted. The policy's own answer carries only the obligation to state one, since a deviation happens after the policy has spoken.
- `one-venue-for-both-kinds`: The durable record lives in one venue, the same for both kinds: a reader who must look in two places will look in one.
- `written-before-the-work-starts` answers `reliability`: Whoever runs the ticket writes the record, once the run is launched and before its work starts. Not earlier: a model chosen for a ticket never launched would count a run that never happened. Not later: a record written at the end dies with a run that fails halfway.
- `override-is-a-humans` answers `security`: An override is a human's by definition, and an agent writing one records whose it was. An agent running on a model the policy did not name and nobody chose has overridden nothing: it failed to follow the policy, and recording that as an override files a defect as a decision.
- `fielded-not-prose`: The record is fielded, so that how many deviations a cell had, and which way they leaned, is a query and not a reading of every ticket. Deviations leaning the same way on one cell are that cell asking to be adjusted, a signal that survives only if it can be counted.
- `never-read-back` answers `maintainability`: The policy's answer stays the default and nothing reads the record back to choose a model. A past deviation is evidence for editing the cell, never a precedent that changes what the cell answers today: when the grid should say something else, the grid is edited.

## Data

### sizing

- `risk`: What it costs if the change is wrong, carried by a `risk/*` label: `low`, `medium`, `high` or `critical`.

### answer

- `cell`: The entry of the grid where scope and risk cross.
- `decision`: What the policy returns for a ticket: a model to run on, or a preference to split that carries a fallback model.
- `grid`: One cell per scope and risk pair, declared by the project in the team module's `execution` settings, beside the capability order and the ceiling that govern it.

### departure: What counts as departing

- `deviation`: A run that did not happen the way the execution policy preferred. Two events make one, a human override or a refused split, and both answer the one question a reader has: did this ticket run the way the policy preferred, and if not, why?
- `deviation-kind`: Override: the policy chose one model, a human chose against its answer, another ran. Refused split: the cell preferred a split, the executor judged the work indivisible, and the ticket ran on the fallback the cell names.
- `deviation-chosen`: What the policy chose.
- `deviation-ran`: What actually ran.
- `deviation-reason`: Why. Without it the record says only that someone disagreed, which nobody can review or tell from a mistake.
- `deviation-cell`: The scope × risk entry of the grid the ticket fell on. Repetition is counted on it.
- `deviation-who-decided`: An override is answerable to someone, and a fallback taken by an executor is not the same event.

## Technical

- `who-enacts-it`: `scrumia-pick-model`, shipped by whichever module fills the `team` slot, enacts the policy; `scrumia-sprint` and Step 0 of `scrumia-ticket` consume it.

## Criteria

- `small-but-critical` (nominal) [AC-1] proves `two-independent-axes`: Given a ticket that changes one line of a payment rule, labeled `scope/S risk/critical`, when the policy is asked which model runs it, then it answers from the S × critical cell: the risk is not inferred from the size. Test: `studio/model-choice/tests/choice.rs` > `the_risk_is_not_inferred_from_the_size`.
- `caller-follows-the-instruction` (nominal) [AC-2] proves `one-reader`: Given a caller about to execute a labeled ticket, when it needs to know which model to run on, then it asks the policy and acts on the instruction, and neither reads the matrix nor derives the decision from the labels itself. Test: none automated. Checked by reading the caller.
- `indivisible-runs-on-the-fallback` (limit) [AC-6] proves `indivisible-takes-the-fallback`: Given a ticket whose cell says `split_or_<model>`, when the executor judges the work genuinely indivisible (one migration, one contract that cannot ship by halves), then it runs on the fallback the cell names, and the refusal of the split is recorded with its reason. Test: none automated. Checked by reading the ticket's record.
- `divisible-is-split` (limit) [AC-6] proves `oversized-prefers-a-split`, `indivisible-takes-the-fallback`: Given the same ticket, but the work can be delivered as parts that each ship on their own, when the executor decides, then it splits and does not take the fallback, which is not an alternative of equal standing. Test: none automated. Checked by reading the tickets.
- `missing-scope-is-said` (limit) [AC-8] proves `no-scope-label`: Given a ticket carrying no `scope/*` label, when the policy is asked which model runs it, then it answers with the configured unlabeled default and states that the ticket carried no scope label, so refinement can be asked for. Test: `studio/model-choice/tests/choice.rs` > `a_ticket_without_a_size_runs_on_the_default_and_the_answer_says_so`.
- `assumed-risk-is-named` (limit) [AC-9] proves `no-risk-label`: Given a ticket carrying no `risk/*` label, when the policy is asked which model runs it, then it names in its answer the risk value it assumed. Test: `studio/model-choice/tests/choice.rs` > `the_risk_that_was_assumed_is_named`.
- `hole-is-reported` (limit) [AC-10] proves `no-cell`: Given a scope and risk pair the grid defines no cell for, when the policy is asked which model runs the ticket, then it answers with the unlabeled default and reports the missing cell, and does not choose a neighbouring cell on its own authority. Test: `studio/model-choice/tests/choice.rs` > `a_pair_without_a_cell_runs_on_the_default_and_is_reported`.
- `own-labels-resolve` (limit) [AC-11] proves `a-project-keeps-its-words`, `aliases-add-no-level`: Given a project labelling its backlog `size:S` and `risk:red`, with the matching prefixes and aliases configured, when the policy reads one of its tickets, then it resolves them to the axes' own values and answers normally; the project relabels nothing, and no fifth level enters through a synonym. Test: `studio/model-choice/tests/choice.rs` > `a_project_keeps_the_labels_it_has`.
- `inverted-grid-not-executed` (limit) [AC-12] proves `climbing-never-descends`: Given a matrix whose cells descend along the declared order as risk climbs, when the policy is read, then the inconsistency is reported and not executed. Test: `test_a_grid_that_descends_the_order_is_said`.
- `split-cell-is-no-descent` (limit) [AC-13] proves `like-compared-with-like`: Given a grid where a row's cell names a bare model and the row above it names `split_or_<model>`, when the climbing invariant is checked, then the pair is not reported as a descent, and a correct grid is not reported as broken. Test: `test_a_grid_that_descends_the_order_is_said`.
- `inverted-fallbacks-reported` (limit) [AC-14] proves `fallbacks-climb-too`: Given a row of split-preferring cells whose fallback descends along the declared order as risk climbs, when the climbing invariant is checked, then the row is reported as inverted, exactly as a row of bare models would be. Test: `test_a_grid_that_descends_the_order_is_said`.
- `missing-order-reported` (limit) [AC-15] proves `the-order-is-declared`, `no-order-is-reported`: Given a configuration carrying a matrix with no capability order declared beside it, when the policy is read, then the missing declaration is reported, and the grid is not assumed sound. Test: `test_a_grid_that_descends_the_order_is_said`.
- `above-the-ceiling-not-executed` (limit) [AC-16] proves `ceiling`, `above-the-ceiling-by-hand`: Given a grid whose cell, a bare model or the fallback of a `split_or_<model>`, names a model above the ceiling declared beside the order, when the policy is read, then the cell is reported and not executed; above the ceiling is reached only by a human override recorded as a deviation. Test: `test_a_grid_that_descends_the_order_is_said`.
- `no-grid-no-model` (limit) [AC-22] proves `without-a-grid-no-model`: Given a configuration from which no grid resolves at all, no layer of the settings cascade carrying one or the block being empty, when the policy is asked which model runs a ticket, then it names what it could not resolve, proposes the next step and answers no model. This stays distinguishable from a hole in a grid that resolves: a broken installation answered with the unlabeled default would run every ticket on it while reporting nothing a caller acts on. Test: `tools/test_settings_cascade_model.py` > `test_no_policy_at_all_stops_the_tool`, `test_an_empty_policy_block_is_not_a_policy`.
- `unread-ticket-no-model` (limit) proves `unread-is-not-unlabeled`: Given a ticket that cannot be read, because it does not exist, the network is down, nobody is signed in or the project has no tracker, when the policy is asked which model runs it, then it answers no model, fails, and says why, in the words of the tracker when it answered. Test: for a tracker that refuses, `tools/test_settings_cascade_model.py` > `test_a_ticket_that_cannot_be_read_gets_no_model`; for a ticket that does not exist and a project without a tracker, `studio/cli/tests/ticket.rs` > `the_model_is_chosen_from_what_the_tracker_answers`.
- `built-in-values-are-named` (limit) [AC-22] proves `stand-ins-are-named`: Given a grid that resolves beside no configured unlabeled default, risk default or label prefixes, when the policy is read, then it answers from the grid and names each value its own implementation stood in for, so nobody takes a built-in value for the project's choice. Test: `tools/test_settings_cascade_model.py` > `test_a_policy_without_its_defaults_says_so`, `test_one_configured_prefix_does_not_cover_the_other`.
- `reason-missing-is-reported` (limit) [AC-7] proves `no-reason-non-compliant`, `deviation-reason`: Given a ticket that ran on a model other than the one the policy chose, by human override or by refused split, when the deviation is recorded, then the record carries what the policy chose, what actually ran and why; a record missing the reason is reported as non-compliant and not accepted as a note to complete later. Test: none automated. Checked by reading the ticket's record.
- `both-kinds-one-record` (limit) [AC-17] proves `one-venue-for-both-kinds`, `deviation-kind`: Given one ticket whose model a human overrode and another whose split the executor refused as indivisible, when a later reader asks of either whether it ran the way the policy preferred and why not, then both answers are in the same venue, each record naming its kind; a second venue for either kind fails, and so does one venue that cannot tell the two apart. Test: none automated. Checked by reading both records.
- `countable-by-query` (limit) [AC-18] proves `fielded-not-prose`, `deviation-cell`: Given several tickets that deviated on the same scope × risk cell, when someone asks how often that cell was deviated from and in which direction, then the records are queried on the cell they name and returned together; a record that can only be found one ticket at a time fails, complete or not. Test: none automated. Checked by a human running the query.
- `history-changes-no-answer` (limit) [AC-19] proves `never-read-back`: Given a cell whose recorded deviations all lean the same way, when the policy is asked which model runs the next ticket on that cell, then it answers what the cell says, unchanged; a caller that consults past deviations to pick a model is running a second policy. Test: none automated. Checked by reading the policy's answer.
- `departure-is-not-an-override` (limit) [AC-20] proves `override-is-a-humans`: Given a run that used a model the policy did not name and no human chose, when it is recorded, then it is not filed as a human override and not counted among the deviations the grid is judged by. Test: none automated. This guards the vocabulary, not the behaviour: an agent's departure and a human's override arrive as the same comment, and what should happen to such a run stays unspecified until a machine can check attribution.

## Assessment

- `security` (treated): The scope says nothing checks who wrote a departure, so an agent can sign as a person. Probability 2.
- `observability` (treated): The scope says nobody is named to read the departures, so a bad cell may stay unseen. Probability 2.
- `performance` (irrelevant): It picks one model for one ticket, so there is nothing to be fast at.
- `accessibility` (irrelevant): It has no screen of its own: it answers in plain text inside the session.
