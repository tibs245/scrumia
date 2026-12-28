# Writing the specs by hand

- icon: pencil
- area: Specs and studio
- uses: data/brick
- uses: data/summary
- uses: data/contract
- uses: mechanism/submit-without-duplicate
- leads: feature/studio-map (what was written is saved and read)
- leads: feature/studio-home (writing something new is given up)
- reached: anywhere
- sketch: sketches/studio-editing.html
- implemented: studio
- impact: 4
- usage: 3

## Why

- `value`: For whoever sees a sentence that is wrong or missing, and knows what it should say. They correct it where they read it, without an editor, without the format of the files, and without asking an agent.
- `origin`: Asked for by the first person who reads specs in the studio all day: most of what is shown should be open to a hand.
- `measure`: Not instrumented today; read by watching whether small corrections still go through an agent.

## Scope

- `drawings-and-journeys` (out): The drawing of a screen, its sizes and the names a shared brick asks for are changed by an agent or in an editor. So is a journey.

## Rules

### finding: Opening what to change

- `a-module-is-read-only`: A brick that comes with a module has no Edit button: it is changed in its module.

### linking: Finding and linking rules

- `already-written-is-shown` answers `performance`: What is new or reworded is compared with all that is written, while it is typed. It never holds up the saving: only the person knows whether two sentences say one thing.

### saving: Saving what was written

- `only-what-changed-moves` answers `reliability`: Saving writes the lines that changed and leaves every other line of the file as it was. All that was written together is saved together, or nothing is.
- `nothing-broken-is-saved` answers `errors`: What would make the specs no longer hold is refused, and the screen says what is wrong. What is still missing is listed before anyone presses Save, and choosing one leads to it.
- `never-over-somebody-else` answers `reliability`, `errors`: What an agent or a person changed in the files since the page was opened is not written over. The page says so, and offers to start again from what they say now.
- `a-name-is-followed`: A rule that takes another name, or goes to another brick, is followed everywhere it was named: what replaces it, the summaries, the drawings, the journeys, the decisions and the ideas.
- `drafts-wait`: What is written and not saved waits while the person reads other pages, and is there when they come back. It does not outlive the window.
- `nothing-lost-in-silence` answers `reliability`: Closing the window or opening another project, with something written and not saved, asks first and names the pages it is on. Staying is the first answer. What was written in one project never shows in another.
- `limit-quit-on-mac`: Known limit: on a Mac, quitting the whole application from its menu or with its shortcut does not ask.

## Screen

### finding

- `where-it-opens`: Every page about a brick has an Edit button in the colour of what one mostly does, and so has every rule once unfolded, which opens on that rule. A rule that comes from a shared brick opens that brick, and says how many features it touches.
- `one-line-at-a-time`: The page where a brick is written is laid out as the one where it is read: the same coloured head, the same lists in the same order, the same sentences at the same size. A sentence that speaks for several rules is one line there too. The parts the brick does not have are offered by name below.
- `opens-over-the-page`: Pressing a line opens it over the page, in a large window that takes the whole screen when it is narrow. All there is to that line can be read and changed there. A shared brick opens with its whole page, and one of its lines opens over it, with a way back.
- `fits-any-window` answers `accessibility`: The pages that write fit a narrow window and the widest letters, and are whole in the language of the interface.
- `without-a-mouse` answers `accessibility`: Every page that writes can be used with the keyboard alone: a line is reached, opened, changed, closed and saved. Closing it gives the keyboard back to the line it came from.

### linking

- `link-by-searching`: Each list ends with one field that adds to it. A few words find what is already there and belongs in that list: a constraint, a mechanism, a contract, a kind of data, or one of their rules or criteria. Choosing a rule links the brick that holds it. What is linked already is said, and cannot be chosen twice.
- `already-written`: What is close to what is being written is shown where it is written, and again just above the bar that saves: the closest first, three at once, each beside the sentence of the person it resembles. One opens it, or uses it instead: what was being written goes, and the link takes its place. The bar says how many there are, for whoever has not scrolled so far. Nothing close, and the section is not there.
- `share-a-rule`: The same field finds the rules of the other features. Choosing one takes it out into a shared brick that both link to. The only criterion of a feature stays where it is.
- `make-on-the-way`: The same field makes something new from the words typed: a line of that list, or a constraint, a mechanism, a contract or a kind of data. It opens over the page, already linked, already named, and asks only for what it cannot do without. A list that nothing existing can join has a button in place of the field.

### saving

- `kept-until-saved`: Closing that window keeps what was written, Cancel takes it back, and everything is saved together from the page.

### writing: Filling in a line

- `short-sentence-asked-again`: When the full sentence changes and the short one does not, the screen asks whether the short one is still right. Nobody answers, and it is marked to be checked.
- `three-steps-of-a-criterion`: A criterion is written in three fields, given, when and then, and a fourth for its test. One written another way stays one sentence.
- `what-a-criterion-proves`: Under these fields, the rules it proves are chosen by searching among those of the page, those of the bricks it includes too. A rule shows the criteria that prove it, and starts a new one that already names it.
- `groups-and-parts`: A line chooses its group in a list or starts a new one, which asks for a name and one sentence. A feature chooses the ones it is made of by searching, among those that have no parent yet. A shared brick may say why it is for the whole product.
- `a-group-is-written-whole`: The groups of a brick are listed on its page, and each opens with all it holds. There one gives it a name and a sentence, adds a line, brings in one already written, edits one or takes it away. Undone, a group leaves its rules in place; it can also go with them. An empty one is not kept, and says so.
- `only-what-cannot-be-computed`: A feature asks where it is built, among the apps of the project, what is owed, one sentence each, whether it is kept as a draft, and whether it is to go and why. The rest of its state is worked out.
- `a-type-is-chosen`: A field of a contract or of a kind of data chooses its type in a list, and is asked the limits that type needs.

### creating: Creating and removing

- `start-from-nothing`: A Create button on the features, on the contracts and on the data, and the quick search, start a new one of any kind.
- `edit-an-area`: The page of an area changes its name, its icon, its colour and what it covers, over the page. The features that are in it follow. A new area is made the same way from a feature.
- `delete`: A brick nothing relies on can be deleted, after one question. When something does, the screen says what.

## Technical

### saving

- `one-writer`: The window never writes a file itself: the engine reads what is sent, writes it in the format of the specs, reads it back, and compares.

## Criteria

- `groups-and-parts-are-kept` (nominal) proves `groups-and-parts`: Given a feature whose rule is put in a new group and to which a part is added, when it is saved, then its file has the heading of the group and the line of the part, and nothing else moved. Test: `a_group_and_what_a_feature_is_made_of_are_written_from_the_screen`.
- `group-made-by-hand` (nominal) proves `a-group-is-written-whole`, `only-what-cannot-be-computed`: Given a feature without groups, when one is made, a rule brought in and another written there, and an app chosen, then the file holds the group with both rules and the app; when the group is undone, then its rules are still there. Test: `studio/tests/editing.js`.
- `one-sentence-rewritten` (nominal) proves `only-what-changed-moves`: Given a feature, when one sentence is rewritten and saved, then its file holds the new sentence and every other line is the same. Test: `studio/tests/editing.js`.
- `cancelled` (limit) proves `kept-until-saved`: Given a line opened over the page and rewritten, when Cancel is pressed, then the page says what it said before and nothing waits to be saved. Test: `studio/tests/editing.js`.
- `shared-brick-whole` (nominal) proves `opens-over-the-page`: Given a feature linked to a constraint, when a rule of the constraint is rewritten without leaving the page of the feature, then saving that page writes the file of the constraint. Test: `studio/tests/editing.js`.
- `linked-to-something-new` (nominal) proves `make-on-the-way`: Given words nothing answers, when a constraint is made from them and saved, then its file is there and the feature uses it. Test: `studio/tests/editing.js`.
- `said-already` (nominal) proves `already-written`: Given a rule of another feature, when the same thing is typed in other words, then the section shows that rule, and using it instead shares it and leaves nothing written twice. Test: `studio/tests/editing.js`.
- `rule-taken-out-and-shared` (nominal) proves `share-a-rule`: Given a criterion of another feature, when it is chosen to be shared, then a new brick holds it, both features use that brick, and neither repeats it. Test: `studio/tests/editing.js`.
- `contract-from-nothing` (nominal) proves `start-from-nothing`, `a-type-is-chosen`: Given nothing, when a contract is filled in field by field and saved, then its file holds each type with its limits. Test: `studio/tests/editing.js`.
- `left-and-found-again` (limit) proves `drafts-wait`: Given a sentence not saved, when another page is read, then the sentence is still there on the way back. Test: `studio/tests/editing.js`.
- `changed-meanwhile` (limit) proves `never-over-somebody-else`: Given a file changed since the page was opened, when the page is saved, then nothing is written. Test: `what_changed_meanwhile_is_not_written_over`.
- `relied-on` (limit) proves `delete`: Given a brick others use, when its deletion is asked for, then it is refused and they are named. Test: `a_brick_goes_once_nothing_relies_on_it`.
- `narrow-and-french` (a11y) proves `fits-any-window`: Given a narrow window, French and the widest letters, when the pages that write are opened, then nothing leaves the screen sideways and nothing is left in English. Test: `studio/tests/editing.js`.
- `criterion-started-from-its-rule` (nominal) proves `what-a-criterion-proves`: Given a rule that nothing proves, when a criterion is started from it and saved, then the file says that this criterion proves this rule. Test: `studio/tests/editing.js`.
- `proof-follows-its-rule` (nominal) proves `a-name-is-followed`: Given a rule renamed, moved or deleted in the studio, when it is recorded, then the criteria that proved it name it as it is now, or no more. Test: `a_criterion_follows_the_rules_it_proves`.
- `leaving-asks` (limit) proves `nothing-lost-in-silence`: Given a sentence not saved, when the window is closed, then it says what would be lost; staying, the sentence is there; the same when another project is opened. Test: `studio/tests/editing.js`.
- `written-with-the-keyboard` (a11y) proves `without-a-mouse`: Given a feature, when a sentence is reached, changed and saved with the keyboard alone, then its file holds the new sentence. Test: `studio/tests/editing.js`.

## Assessment

- `reliability` (treated): Agents may write the same files while a person is editing them. Probability 2.
- `accessibility` (treated): No rule speaks of what a screen reader says. Probability 2.
- `observability` (irrelevant): The person is at the screen when a save is refused and reads why at once.
- `personal-data` (irrelevant): Only the text of the specs is written, and nothing about a person is kept.
