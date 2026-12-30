# The maturity of the specs

- icon: gauge
- area: Specs and studio
- uses: data/maturity-assessment
- sketch: sketches/maturity.html
- implemented: plugins/scrumia-maturity, studio
- impact: 2
- usage: 2

## Why

- `follow`: For who answers for a product over its life: they see which bricks carry a serious risk, and which gaps are accepted on something little used.
- `measure`: The figure itself: the points not analysed and the highest risks, before and after someone acts on what this shows.

## Scope

- `code-is-not-read` (out): Whether the code follows the specs is not looked at.

## Rules

### optional: Apart from what is required

- `never-required`: What a spec must say is asked by the specs themselves, and is the same with or without the module: the check, the steps of a feature and its debt. The module only offers evaluations that make a spec better. An aspect nobody looked at, one ignored on purpose or a high risk is no error, holds back no step, enters no debt and stops no agent.
- `nothing-asked-twice`: What the specs already require is no aspect: a reason to exist, criteria, a test for each criterion, a criterion for each rule. It is shown with the state of the feature, and only there.
- `accepted-gap-is-not-debt`: An aspect ignored on purpose is an accepted gap, counted on its own beside the debt and never added to it. Its spec risk says whether it is worth coming back to.

### aspects: What is looked at

- `aspects` answers `maintainability`: Each aspect is switched on or off by the project: `contracts`, `duplication`, `security`, `observability`, `performance`, `reliability`, `maintainability`, `personal-data` (with GDPR), `accessibility` and `errors`. A project adds its own with a name and the sentence that says what it asks. Setting the module up writes them all on.
- `switched-off`: An aspect switched off is neither asked, counted nor shown. What the specs already say of it stays in them.
- `areas`: A project chooses the areas that are measured, the ones its features already hang from. With none chosen, all are. A shared brick is measured when a measured feature includes it.
- `set-aside`: An aspect left out is either ignored on purpose (a proof of concept, too costly, no infrastructure yet) or not relevant (useless, beside the subject, risk too low), with its reason. Whoever writes the line judges the risk: no number decides it. One that is not relevant counts as treated. A line without its reason is refused, like any line outside the format.
- `included-answers`: An aspect answered by an included brick counts as answered and names that brick. The risks of an included brick are shown apart, under its name.
- `no-rule-on-an-aspect-set-aside`: A rule that answers an aspect the same brick says ignored or not relevant is shown as incoherent, on the page of the feature and by the command. The check says nothing of it.

### confirming: Who confirms

- `counted-then-read-again`: The studio counts what is written, an agent reports what is incoherent, vague or said twice, and a person confirms.
- `to-reread` answers `personal-data`: Confirming writes who confirmed, when, and the fingerprint of the brick and of each brick it includes, without their assessments. A brick is to be read again as soon as one of those differs; one never confirmed is shown as never confirmed.

### risk: The spec risk

- `risk`: The spec risk is an impact times a probability, each from 1 to 4. It is named so on screen too, apart from the `risk/*` label of a ticket. A point or a brick nobody assessed is not analysed: its level is unknown, written 0, and is never shown or sorted as a low risk.
- `treated-is-not-assessed`: Treating an aspect and assessing its risk are two facts: one that is treated with no probability is not analysed. An aspect ignored on purpose may carry its impact and probability.
- `impact-starts-from-the-brick`: The impact of a brick fills in each of its risks to begin with, and each risk may change it.
- `usage-informs-probability`: The usage of a brick and the number of features it reaches are shown beside a risk to help judge its probability. They do not enter the calculation.
- `highest-risk-is-of-the-spec`: The highest risk of a brick is read from its spec only. Bugs make its stability, shown beside it.
- `where-risks-live`: The analysis of the points and the gaps that are accepted are written in the spec; bugs and flaws are tickets, assessed on the same scale.

### stability: Stability

- `stability`: Stability is of a feature. It counts the bugs that name it, as `data/github-labels.a-bug-names-its-feature` says, created in the last 120 hours, open or closed, except those closed as not planned or duplicate: none is stable, one is to watch, two is not stable, three or more is unstable. A single bug with a spec risk of 9 or more makes it unstable.
- `stability-unknown` answers `reliability`, `errors`: When no tracker is composed or its tickets cannot be read, stability is unknown, never stable, and the reason is said. With a tracker the studio cannot read, it offers no count and says: "Unknown. Stability is counted from bugs, and the studio cannot read those kept in Acme yet. Nothing is broken: `scrumia spec maturity`, in a terminal, gives the answer if Acme can list its bugs."
- `stability-waits-for-the-tickets`: The studio reads the tracker for the stability at the same moment as for the open bugs, when the person asks: until then it says it is not read yet. The command reads the tracker when it is run.

### module: A module of its own

- `own-module` answers `maintainability`: Measuring and analysing maturity is a module of its own, `scrumia-maturity`. A project without it has none of its points, views or commands, and its specs are checked as before.
- `its-skills`: The module brings the skill `scrumia-maturity-setup`, which writes its settings, the skill `scrumia-maturity-assess`, which reads bricks, says what is incoherent, vague or said twice and writes nothing before a person confirms, and the command `scrumia-maturity`, which gives what the views show and writes a confirmation.
- `settings`: The module is configured when the project declares it and its `params` hold `aspects`, one switch per name; `areas`, a list, is optional. Both are read through the settings cascade. In the studio, the drawer of the module shows each aspect as a switch and the areas as a text.
- `documented`: The module documents itself in its own folder: how to set it up, what each aspect asks, the format of what is written with a filled example, how each level is computed, and what is shown without a tracker.
- `templates`: The module ships a template for the assessment of a brick and one for the lines a bug ticket carries.

## Screen

### aspects

- `page`: The page of a feature shows a card of its own, apart from how far it is, whose title says it is optional. It lists each aspect switched on and what the spec says of it: treated, ignored on purpose, not relevant or nothing, with the reason; then whether it is to be read again, the accepted gaps and the stability.

### risk

- `highest-risk`: A brick shows its highest risk, with the number of its risks and of its points not analysed beside it.
- `risk-analysis` answers `accessibility`: A risk analysis view lays out the points, their coverage and their risks for all features, each level in a colour and always also in words or a figure.
- `risk-beside-debt`: Among the features that owe the most, the highest spec risk stands beside the debt, under its own name.

### module

- `shipped-hidden`: The studio ships these views and computes them itself. They show only when the module is configured; a project that asks for the `maturity` part without the module sees nothing.

## Criteria

- `absent-module-shows-nothing` (limit) proves `own-module`, `shipped-hidden`: Given a project that does not compose the module, when it is opened in the studio, then no view, column or command of maturity appears. Test: `maturity_shows_only_with_a_module_that_was_set_up`, `studio/tests/window.js`.
- `switched-off-is-not-counted` (limit) proves `aspects`, `switched-off`: Given a project with personal data and GDPR switched off, when a brick is shown, then that aspect is neither listed nor counted as not analysed. Test: `an_aspect_switched_off_is_neither_listed_nor_counted`, `studio/tests/shop.js`.
- `outside-the-areas` (limit) proves `areas`: Given one area chosen, when maturity is shown, then a feature of another area carries no level, and a shared brick carries one only if a feature of the chosen area includes it. Test: `only_the_chosen_areas_are_measured`.
- `set-aside-says-why` (limit) proves `set-aside`: Given a point marked ignored on purpose or not relevant with no reason, when the specs are checked, then it is an error. Test: `an_aspect_set_aside_says_why`.
- `not-analysed-is-not-low` (limit) proves `risk`, `highest-risk`: Given a brick with one assessed risk of 2 and one point nobody assessed, when it is shown, then its highest risk is 2 and one point is counted as not analysed. Test: `a_risk_nobody_assessed_is_unknown_and_never_low`.
- `one-grave-bug` (limit) proves `stability`: Given a feature with a single bug of spec risk 9 opened yesterday, when its stability is shown, then it is unstable. Test: `one_grave_bug_makes_a_feature_unstable`.
- `bugs-are-counted` (nominal) proves `stability`: Given features with one, two and three bugs of low spec risk created today, when their stability is shown, then they are to watch, not stable and unstable. Test: `bugs_of_the_last_days_say_how_stable_a_feature_is`, `the_bugs_of_the_last_hours_are_read_from_the_tickets_not_the_board`.
- `unread-tickets-are-not-stable` (limit) proves `stability-unknown`: Given a project whose tickets cannot be read, when a feature is shown, then its stability is unknown and the reason is said. Test: `tickets_that_cannot_be_read_never_read_as_stable`.
- `not-configured-shows-nothing` (limit) proves `settings`, `shipped-hidden`: Given a project that declares the module with no `aspects`, when it is opened in the studio, then no view of maturity appears and the settings say it is to set up. Test: `a_module_that_is_not_set_up_measures_nothing`.
- `documentation-is-there` (nominal) proves `documented`, `templates`: Given the module as installed, when its folder is read, then it holds what `documented` lists and both templates. Test: `test_the_module_documents_itself`.
- `included-brick-changes` (nominal) proves `to-reread`: Given a feature that includes a brick, when that brick changes, then the feature is shown as to be read again. Test: `a_confirmation_holds_until_a_brick_changes`.
- `nothing-required-changes` (limit) proves `never-required`, `accepted-gap-is-not-debt`: Given an implemented feature that owes nothing, when an aspect is ignored on purpose with the highest risk and the others never looked at, then its step and its debt are the same, the check finds nothing, and one accepted gap is counted. Test: `what_is_required_is_the_same_with_or_without_an_assessment`, `studio/tests/shop.js`.
- `set-aside-and-answered` (limit) proves `no-rule-on-an-aspect-set-aside`: Given a rule that answers an aspect its brick says ignored, when the brick is measured, then the contradiction is said, and the check finds no error. Test: `a_rule_on_an_aspect_set_aside_is_said_and_is_no_error`.
- `included-risk-stays-apart` (nominal) proves `included-answers`, `treated-is-not-assessed`, `impact-starts-from-the-brick`: Given a feature of impact 3 that includes a brick answering accessibility at a risk of 8, when it is measured, then accessibility is treated and names that brick, whose 8 is shown apart. Test: `a_risk_nobody_assessed_is_unknown_and_never_low`.
- `apart-on-the-screen` (nominal) proves `page`, `nothing-asked-twice`, `usage-informs-probability`: Given a feature with six aspects looked at out of ten, when its page is opened, then a card marked optional says so apart from how far the feature is, and an aspect nobody looked at carries no warning. Test: `studio/tests/shop.js`.
- `risks-side-by-side` (nominal) proves `risk-analysis`, `risk-beside-debt`: Given a feature whose highest spec risk is 12 and two others where none is known, when the risks are laid out, then it comes first with its figure and its word, the others are set apart as not known yet, and its 12 stands beside its debt. Test: `studio/tests/shop.js`.
- `asked-with-the-open-bugs` (nominal) proves `stability-waits-for-the-tickets`, `highest-risk-is-of-the-spec`: Given a feature whose tickets nobody asked for, when the person has its bugs counted, then its stability replaces "not read yet" and its highest spec risk is the same. Test: `studio/tests/shop.js`.

## Assessment

- `security` (irrelevant): It reads specs and adds levels to the project files; who may change those is decided by the repository.
- `observability` (irrelevant): A failure shows at once to the person who runs the command or opens the page.
- `performance` (irrelevant): It counts lines in local files, and reads the tracker only when asked.
