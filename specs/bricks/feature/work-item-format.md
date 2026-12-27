# Work item format

- icon: notebook-pen
- area: How work moves
- uses: constraint/work-item-form
- uses: constraint/no-secret-in-what-is-shared
- implemented: plugins/scrumia-github-project
- impact: 3
- usage: 3

## Why

- `value`: For whoever writes or picks up an issue, a human or a standing role: issues that read the same whichever agent wrote them and whichever tracker holds them. The shape is fixed and the content is composed from the modules the project runs, so looking alike and looking like this project stop being a trade.
- `measure`: An issue's conformity is a verdict a module renders, so drift is counted from the verdicts: how many issues were opened without a criterion that can fail, how many ran under an unresolved alert.

## Scope

- `a-second-form-sits-beside` (out): What this repository's own form contains is `feature/work-item-standard`'s: it is one instance of this standard. A second form would sit beside it without restating what both are held to.

## Rules

### choosing: Choosing a form

- `declared-by-a-module` [BR-1] answers `contracts`: A project declares the shape of its work items by running a module that owns it, in the `work-item-form` position, which publishes a contract the other modules read. The tracker renders that form and calls its judgement.
- `form-and-tracker-change-apart` [BR-1] answers `maintainability`: Changing tracker keeps the form: issues carry the same sections before and after. Changing form keeps the tracker: nothing in it needs editing.
- `bounded-by-title-body-labels` [BR-8] answers `contracts`: A form may require anything a tracker can express as a title, a body and labels. Beyond that portability stops, since some trackers let a project declare fields and others fix them. A richer form is allowed; it is then a form for the trackers that can carry it, and says so.

### judging: Judging a ticket

- `judgement-ships-with-the-form` [BR-3] answers `duplication`: The form says how an issue is written and also decides whether a given issue meets it, both in one module: a check written apart from its rules is a second rendering, and it drifts.
- `judged-by-one-text` [BR-3] answers `duplication`: Whether an issue may be started and whether it may be executed are one question asked at two moments, written once. Written twice, one gate accepts what the other refuses.
- `severity-from-the-caller` [BR-3]: The form returns what it found; whether that stops the caller is the caller's decision. Refinement may refuse to promote an issue on the verdict under which execution goes on once a person has authorised the gap: nobody is waiting on the first, the second is a run in flight.

### gaps: When something is missing

- `someone-must-decide` [BR-4] answers `errors`: A form never refuses work outright: it raises what is missing and requires an explicit decision before the work goes on. Either the gap is fixed, or someone with the standing to do so authorises proceeding without it. Continuing on neither is not an answer.
- `authorisation-is-human-and-specific` [BR-4] answers `security`: An authorisation is a human's, about this gap, on this work item, and recorded as such. It is not a mode switched on once, nor a level of autonomy covering everything in advance.
- `nobody-there-stops-the-work` [BR-4]: Where there is nobody to decide, the work stops and escalates; alerting and proceeding would enforce nothing exactly where nothing is watching. The accepted price is that unattended work stops on gaps a person would wave through in seconds: the remedy is to fix the gap, not to widen the authorisation.
- `without-a-form` answers `reliability`, `errors`: With no module in the `work-item-form` position, the tracker's own minimum stands (a criterion that can fail, a feature named) and the report says no form was read. A form that is declared and cannot be read is a gap like any other: someone decides.
- `verdict-and-answer-recorded` [BR-4] answers `observability`: The verdict and the answer to it are recorded where the work item lives and outlive the run. That makes it countable how often a gap was waved through rather than closed, and which one: the sign that a rule is being routed around.

### writing: How rules are written

- `one-rule-per-file` [BR-2] answers `maintainability`: A form is not a template file but a set of rules, each stating one thing in its own file, distributed through registers so that a consumer receives exactly those that apply to what it is doing. A project wanting a lighter form drops rules and a regulated one adds some, without editing an existing rule: a form is recomposed, not forked.
- `condition-answerable-without-the-rule` [BR-7]: Every contributed rule states when it applies, and one that does not apply is not read. Its condition is answered from what the reader already has: the project's composition, the app's modules, a configuration flag, what the work item plainly states. "When the project runs unit tests" qualifies; "when relevant" does not.
- `unrecognised-condition-is-silent` [BR-7]: A condition nobody recognises as applying gives a rule nobody applies, with no error and no gap in the output. That is the price of filtering, and why the burden is on the condition's wording and not on the reader's diligence.

## Technical

- `no-app`: No app implements this feature: a module in the `work-item-form` position does, and whichever module fills the `tracker` slot consumes it.

## Criteria

- `survives-a-change-of-tracker` (nominal) [AC-1] proves `form-and-tracker-change-apart`: Given a project running a form module and a tracker module, when the tracker module is replaced by one for a different tool, then issues written afterwards carry the same sections, in the same order, under the same headings, and no file of the form module was edited to make that true. Test: none automated. Compare issues written before and after.
- `tracker-states-no-form` (nominal) [AC-2] proves `constraint/work-item-form.tracker-renders`: Given a project running a form module, when the tracker module is read for what an issue must contain, then it names no section, field or writing rule of its own, and every such statement refers to the form module. Test: none automated. Read the tracker module.
- `file-with-two-rules-is-a-defect` (nominal) [AC-3] proves `one-rule-per-file`: Given a form module, when its rules are read, then each file states one rule, and a file stating two is reported as a defect, not accepted as a grouping of related material. Test: none automated. Read the module's rule files.
- `one-text-at-both-moments` (nominal) [AC-4] proves `judged-by-one-text`: Given a form module supplying a judgement, when the text deciding that an issue may be started is compared with the one deciding that it may be executed, then they are the same text, read from one file. Test: none automated. Follow both gates to the file they read.
- `same-verdict-two-severities` (nominal) [AC-5] proves `severity-from-the-caller`: Given one issue and a verdict reporting a missing element, when refinement and execution each ask for it, then the verdict is identical, and refinement may decline to promote the issue while execution proceeds once authorised, neither outcome coming from the form. Test: none automated. Ask for the verdict from both.
- `fixed-or-authorised` (nominal) [AC-6] proves `someone-must-decide`, `authorisation-is-human-and-specific`: Given a verdict reporting a missing element, when work on the issue goes on, then either the element was supplied or a human authorised proceeding without it, and the authorisation names the gap it was given for. Test: none automated. Read the issue's record.
- `unmet-condition-not-read` (limit) [AC-8] proves `condition-answerable-without-the-rule`: Given a project that runs no testing module and a contributed rule whose condition names one, when the rules for writing an issue are assembled, then that rule is absent from what the reader receives. Test: none automated. Assemble the rules in such a project.
- `vague-condition-is-a-defect` (limit) [AC-9] proves `condition-answerable-without-the-rule`: Given a contributed rule whose condition is "when relevant", or any wording answerable only by reading the rule, when the module carrying it is checked, then the condition is reported as a defect and the check names the rule's file. Test: none automated. Check a module carrying such a condition.
- `nobody-to-decide` (limit) [AC-11] proves `nobody-there-stops-the-work`: Given a verdict reporting a missing element and a run with no human available to answer, when the work would otherwise go on, then it stops and escalates, and no authorisation is inferred from the silence, a level of autonomy or a mode set earlier. Test: none automated. Run unattended on an issue with a gap.
- `record-outlives-the-run` (limit) [AC-12] proves `verdict-and-answer-recorded`: Given a run that starts work on an issue under an authorised gap, when it is interrupted before producing any other artefact, then the verdict and the authorisation are still readable against that issue, which can be counted as authorised rather than fixed. Test: none automated. Interrupt a run and read the issue.
- `too-rich-form-says-so` (limit) [AC-14] proves `bounded-by-title-body-labels`: Given a form requiring something a title, a body and labels cannot express, when it is read, then it states which trackers can carry it, and a project composing it with one that cannot is told at composition time, not on the first issue. Test: none automated. Compose such a form with a strict tracker.
- `declared-and-not-read` (limit) proves `without-a-form`: Given a project that declares a form module this machine lacks, when a ticket is to be executed, then the run asks before going on; in a project that declares none, it goes on and its report says so. Test: none automated. Run a ticket in both projects.

## Assessment

- `observability` (treated): The verdicts are recorded, but the specs note that nobody is named to read them. Probability 2.
- `performance` (irrelevant): The form is read for one ticket at a time, and nobody waits on it.
- `personal-data` (irrelevant): The form asks for nothing about a person, as the shared rules it includes say.
- `accessibility` (irrelevant): It has no screen of its own: tickets are read in the tracker.
