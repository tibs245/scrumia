# The studio: what a feature weighs

- icon: weight
- area: Specs and studio
- uses: data/brick
- uses: constraint/computed-never-stored
- leads: feature/studio-map (a feature or one of its bricks is read)
- reached: anywhere
- sketch: sketches/studio-analysis.html
- sizes: half, computer

## Why

- `value`: For the person who designs the product: they see how big a feature really is once its shared rules come with it, what takes the room, and whether it should be split or tightened, before an agent has to hold it.
- `measure`: The figure itself: the words of a feature, before and after someone acts on what this shows.

## Rules

- `counted-not-judged`: Every figure comes from counting the files, so the same specs always give the same figures. No grade is given.
- `big-beside-the-others`: A size is compared with the middle feature of the project, not with a limit chosen in advance.
- `a-named-test-is-not-a-run-test`: A criterion counts as tested when it names an automated test. Whether that test exists or passes is not looked up.

## Screen

- `total`: The first thing shown is the number of words once everything is brought in, and how many times the middle feature that is.
- `bar`: One bar stands for the whole, one part for each brick, in proportion; a brick included several times with other values has one part for each. A colour stands for each kind: its own text, constraints, data, mechanisms.
- `every-part-explains-itself`: Pointing at a part of any bar, or reaching it with the keyboard, says what it is, how many words and which share, what that kind of brick means and whom a change to it would reach. A legend says the same without pointing.
- `parts`: The same parts are listed under the bar with their words, their share and how many others include them. Each unfolds on its text, read with this feature's values.
- `counted-checks`: It says why it exists, it has criteria, every criterion names a test, one covers a limit case, its screen is drawn: each is yes or no, never by colour alone. The longest sentence to read is given beside them.
- `all-features`: The table of all features compares them on the same scale, the heaviest first, each with its own bar. Before it, what stands out is said in a sentence: those that weigh more than twice the middle one, and those no automated test covers, each named. Under a feature, what it does not have yet is written out.
- `said-twice`: On request, the screen lists the sentences that may say one thing, side by side, the closest first. It says that many are two different things: a person decides.

## Criteria

- `weighed-with-its-values` (nominal): Given a feature that includes a brick with a parameter, when it is weighed, then the words are those of the text with its value in place. Test: `a_feature_weighs_what_it_includes_with_its_own_values`.
- `manual-check-is-not-a-test` (limit): Given criteria of which one names a test and another says none is automated, when they are counted, then only the first counts. Test: `a_criterion_counts_as_tested_only_when_it_names_an_automated_test`.
- `pointing-names-the-part` (nominal): Given the analysis of a feature and that of all, when the pointer is on a part of a bar, then its name, its words, its share and what it means show, and in the first its line is marked. Test: `studio/tests/page.js`.
- `pair-is-named` (nominal): Given one rule written in two features in other words, when repetitions are looked for, then both sentences stand side by side. Test: `studio/tests/editing.js`.
