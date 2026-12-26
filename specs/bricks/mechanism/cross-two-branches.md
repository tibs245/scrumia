# Crossing two branches

- icon: git-compare
- uses: constraint/computed-never-stored

## Why

- `serves`: Whoever is about to merge two branches of specs. Before merging, they learn which changes contradict each other or must be read together, where git says nothing.
- `origin`: In the former format two branches took the same next number and git merged them without a word. The composed specs were meant to catch branches that disagree before the merge. `docs/adr/0027`

## Rules

- `contradiction`: Both sides reword a fact differently, add the same name with two texts, or one removes what the other rewords. So is anything the two would break once merged though each is sound alone, a decision left about a rule that is gone included.
- `read-again`: One side changes a brick, the other changes something that includes it, or begins to include it. Nothing says they disagree; someone has to read them together.
- `what-it-cannot-see`: Two sentences in two facts that contradict each other in meaning only. A person or an agent reads for that.

## Criteria

- `found-on-real-branches` (nominal): Given two branches that reword the same fact, when they are crossed, then it is a contradiction and the command fails. Test: `crossing_reads_real_branches`.
- `found-though-git-merges` (limit): Given a branch that adds a parameter to a brick and another that includes that brick anew, when they are crossed, then the missing value is a contradiction. Test: `contradictions_git_would_merge_are_found`.
- `separate-facts-are-quiet` (nominal): Given two branches that add facts to two features, when they are crossed, then nothing is reported. Test: `branches_that_write_different_facts_do_not_cross`.
