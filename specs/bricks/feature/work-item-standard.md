# Standard work item form

- icon: clipboard-check
- area: How work moves
- uses: constraint/work-item-form
- implemented: plugins/scrumia-github-project
- impact: 2
- usage: 3

## Why

- `value`: For whoever opens an issue on a project running this form: a shape short enough to fill honestly, and complete enough that whoever picks the issue up needs nothing else. It avoids both the long form nobody fills, with its fields reading "N/A", and the free text whose author has to be interviewed.
- `measure`: Each of the three written sections can be verified on its own terms, so an issue's conformity is counted and not a matter of taste.

## Rules

### layout: Layout of a ticket

- `five-sections-in-order` [BR-1] answers `contracts`: An issue carries a title and five sections, in this order: Need (why this exists, from a user's standpoint), Acceptance criteria (what has to be true for it to be finished), Definition of Done, Definition of Ready, Additional information. Whoever opens it writes three (Need, Acceptance criteria, Additional information); the two definitions are composed.
- `no-section-omitted` [BR-1]: No section is optional or omitted when it holds nothing: absent and unanswered are told apart by what is under the heading, not by whether the heading is there.
- `no-heading-for-an-absent-subject` [BR-1]: Security, compliance, performance and their like are not headings. A project to which one applies contributes it to the composed sections; the others never write "N/A". A heading most people fill with nothing makes a form stop being read.
- `title-states-the-outcome` [BR-2]: A title says what is true once the issue is closed, not the task. "Refinement rejects an issue with no criterion that can fail" is a title; "Add a check to the refine skill" is a task, wrong as soon as the work is done differently. It is the only part most readers see, on a board, in a list or in a search.
- `nothing-derivable` [BR-5]: Nothing else a tool computes is written in the issue either, such as an identifier or a column.
- `composed-when-judged-ready` [BR-6]: The two composed sections are not filled when the issue is written but when it is judged ready to start, which is when the project's requirements for it are known. Both are then written into the issue: the Definition of Ready as the decision it records, the Definition of Done because it is followed and ticked during the run.

### need: Need and acceptance criteria

- `need-is-one-user-story` [BR-3]: The need is one sentence, one user, one capability: `As a <user>, I want <capability> so that <outcome>.` The skeleton is prescribed because its slots show an unstated user or a missing purpose: a need that cannot be written this way has no decided beneficiary.
- `user-may-be-an-agent` [BR-3]: A user that is an agent, a role or another module is named as such; the form does not assume a human.
- `criterion-can-fail` [BR-4]: Each acceptance criterion can be shown false. "The user can retrieve their invoice for a closed month" can fail; "the experience is smooth" cannot, and says nothing about whether the work is done.
- `criteria-cite-the-spec` [BR-4] answers `duplication`: Criteria are written in the issue in the form's own words. Where the project runs a specs module, they are also cited by that module's identifiers: the spec holds the authority, the issue the reference.

### footprint: What the ticket touches

- `parent-feature-named` [BR-5]: Additional information names the parent feature, where the rules the issue serves are written, through the specs module's own vocabulary and never as a path typed from memory: a hard-coded path stops being true, unreported, in a project whose specs have another root.
- `footprint-in-four-entries` [BR-5] answers `contracts`: Additional information also carries the footprint, four lists each allowed to be empty and said so. It makes the issue sizeable before anyone opens an editor; a classification is set from it, and a sprint's design crosses it with the batch's other issues (`mechanism/sprint-design`).
- `reuses-must-resolve` [BR-5]: A citation under reuses resolves, or the issue is not ready. That is how a decision already written is found by the issue that needs it: the executor cites, it does not rediscover.
- `surface-vocabulary-from-the-project` [BR-5] answers `maintainability`: The four headings are the form's. What a surface means (what must run alone, what blocks its consumers) is the project's, contributed through the `sprint` register the tracker's crossing reads (`docs/adr/0020`).

### whole-units: Bigger units of work

- `unit-of-value-answers-higher` [BR-7]: A unit of value to be split takes the same five sections, read at its scale: the need names who gains from the whole unit, Additional information names the feature it serves, and the composed sections resolve against what is required before it may be split rather than started.
- `open-questions-on-a-unit-of-value` [BR-7]: Open questions are contributed at the unit-of-value level only. There they are what the split turns into tickets; in a piece of work, an unanswered question is a reason not to start.
- `unit-of-value-has-no-criteria` [BR-7] answers `duplication`: A unit of value carries no acceptance criteria of its own: they live in the feature it serves, and its progress is the state of its children. Restating either in the body makes a second authority that stops matching the first time a child closes.

## Data

### footprint

- `reuses` [BR-5]: A rule, a port or a decision the issue relies on, cited where it is written, in the specs module's vocabulary or as a symbol of the code. Example: `temps-reel/tech.md § Canal inter-processus; TableStandingReadPort`.
- `creates` [BR-5]: What the issue creates, and for whom. Example: `scenes (migration); clocks.is_narrative — for the knowledge-registry and spatial-graph tickets`.
- `retires` [BR-5]: What the issue removes. Example: `freshSceneId("scene-<table>-<n>")`.
- `surfaces` [BR-5]: The apps, directories, files and spec files it touches. Example: `server/turnengine/adapter; core/turn; app/…/SessionHubScreen.kt; navigation-et-ecrans/qa.md`.

## Technical

- `no-app`: No app implements this feature: the `scrumia-ticket-writer` module does.

## Criteria

- `sections-in-order` (nominal) [AC-1] proves `five-sections-in-order`: Given a project running this form, when an issue is opened through it, then it carries a title and the sections Need, Acceptance criteria, Definition of Done, Definition of Ready and Additional information, in that order. Test: none automated. Read an issue just opened.
- `three-things-asked` (nominal) [AC-2] proves `five-sections-in-order`, `composed-when-judged-ready`: Given a project running this form, when an issue is opened, then whoever opens it supplies the need, the criteria and the additional information, and is asked for neither composed section. Test: none automated. Open an issue.
- `need-names-its-beneficiary` (nominal) [AC-3] proves `need-is-one-user-story`: Given an issue being written, when its need is read, then it names a user, a capability and an outcome in one sentence, and a need naming no beneficiary is reported as incomplete. Test: none automated. Judge an issue whose need has no user.
- `unfailable-criterion-reported` (nominal) [AC-4] proves `criterion-can-fail`: Given an issue whose criteria include "the experience is smooth", when it is judged against this form, then that criterion is reported as one that cannot fail, by name, not the section as a whole. Test: none automated. Judge such an issue.
- `parent-resolves-under-the-project-root` (nominal) [AC-5] proves `parent-feature-named`: Given a project whose specs module roots its features somewhere other than the default, when an issue names its parent feature, then the name resolves under that root, and no path from another project's layout appears in the issue. Test: none automated. Write an issue in such a project.
- `composed-sections-wait` (limit) [AC-6] proves `composed-when-judged-ready`, `no-section-omitted`: Given an issue just opened, when its body is read, then Definition of Ready and Definition of Done are present and unanswered; when it is later judged ready to start, both are resolved and written into the body at that moment. Test: none automated. Read the body before and after refinement.
- `absent-subject-absent-heading` (limit) [AC-7] proves `no-heading-for-an-absent-subject`: Given a project running no module that contributes a security requirement, when an issue is opened and later judged ready, then no security heading appears in it and no section reads "N/A". Test: none automated. Read an issue of such a project.
- `task-title-reported` (limit) [AC-8] proves `title-states-the-outcome`: Given an issue titled with a task, when it is judged against this form, then the title is reported, and the report says which of the two, outcome or task, it read. Test: none automated. Judge such an issue.
- `no-derivable-field` (limit) [AC-9] proves `nothing-derivable`, `constraint/work-item-form.no-branch-name`: Given an issue conforming to this form, when its body is read, then it carries no branch name and no value a tool derives from the issue itself. Test: none automated. Read the body.
- `two-agents-one-shape` (limit) [AC-10] proves `five-sections-in-order`: Given one project running this form, when two agents each open an issue on unrelated subjects, then both carry the same sections under the same headings in the same order, and differ in content only. Test: none automated. Compare the two issues.
- `unit-of-value-body` (limit) [AC-11] proves `unit-of-value-answers-higher`, `open-questions-on-a-unit-of-value`, `unit-of-value-has-no-criteria`: Given a work item written at the unit-of-value level, when its body is read, then it carries the same five sections as a piece of work, carries open questions, and states no acceptance criterion of its own, naming the feature that holds them instead. Test: none automated. Read the body of a unit of value.
- `footprint-resolves` (limit) [AC-12] proves `footprint-in-four-entries`, `reuses-must-resolve`: Given an issue judged ready to start, when its Additional information is read, then the footprint has its four entries, empty ones stated as empty, and every entry under reuses resolves: a spec section that exists under the project's specs root, or a symbol found in the code. Test: none automated. Follow each citation.
- `unresolved-citation-is-not-ready` (limit) [AC-12] proves `reuses-must-resolve`: Given an issue whose reuses entry names a section or symbol that does not resolve, when it is judged, then it is not ready and the report names the entry. Test: none automated. Judge an issue citing a missing section.

## Assessment

- `security` (irrelevant): It only says what an issue contains; who may open or change one is the tracker's matter.
- `personal-data` (irrelevant): The included brick says a form processes no personal data.
- `accessibility` (irrelevant): It is the text of an issue; the screen belongs to the tracker.
- `performance` (irrelevant): It is the shape of a short text; nothing in it has a time or a volume to hold.
- `reliability` (irrelevant): It is a form: nothing runs that could stop halfway.
- `observability` (irrelevant): Nothing runs behind it: a missing part is seen by whoever reads the issue.
