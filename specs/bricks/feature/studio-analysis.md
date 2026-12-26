# The studio: what a feature weighs

- icon: weight
- area: Specs and studio
- uses: data/brick
- uses: constraint/computed-never-stored
- sketch: sketches/studio-analysis.html

## Why

- `value`: For the person who designs the product: they see how big a feature really is once its shared rules come with it, what takes the room, and whether it should be split or tightened, before an agent has to hold it.
- `measure`: The figure itself: the words of a feature, before and after someone acts on what this shows.

## Rules

- `counted-not-judged`: Every figure comes from counting the files, so the same specs always give the same figures. No grade is given.
- `big-beside-the-others`: A size is compared with the middle feature of the project, not with a limit chosen in advance.
- `a-named-test-is-not-a-run-test`: A criterion counts as tested when it names an automated test. Whether that test exists or passes is not looked up.

## Screen

- `total`: The first thing shown is the number of words once everything is brought in, and how many times the middle feature that is.
- `bar`: One bar stands for the whole, one part for each brick, in proportion; a brick included several times with other values has one part for each. Its own text has one colour, what it brings in another. Pointing at a part gives its name, its words and its share.
- `parts`: The same parts are listed under the bar with their words, their share and how many others include them. Each unfolds on its text, read with this feature's values.
- `counted-checks`: It says why it exists, it has criteria, every criterion names a test, one covers a limit case, its screen is drawn: each is yes or no, never by colour alone. The longest sentence to read is given beside them.
- `all-features`: One table compares every feature on the same scale, the heaviest first.

## Criteria

- `weighed-with-its-values` (nominal): Given a feature that includes a brick with a parameter, when it is weighed, then the words are those of the text with its value in place. Test: `a_feature_weighs_what_it_includes_with_its_own_values`.
- `manual-check-is-not-a-test` (limit): Given criteria of which one names a test and another says none is automated, when they are counted, then only the first counts. Test: `a_criterion_counts_as_tested_only_when_it_names_an_automated_test`.
- `pointing-names-the-part` (nominal): Given the analysis of a feature, when the pointer is on a part of the bar, then its name, words and share show and its line is marked. Test: `studio/tests/page.js`.
