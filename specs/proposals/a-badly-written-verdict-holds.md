# A badly written verdict is still the last word of its role

- state: undecided
- reason: A role approves, then posts a block that does not follow the format. Read as absent, the approval before it would count, and the change would merge over the block. `scrumia-review` already waits there, the careful reading of the rules. The skills also write `Review awaited` on every draft that waits for a role, where the rule asks for it only without drafts: it tells such a draft from one a person keeps unfinished.
- question: After an approval, does a badly written verdict of the same role hold back the merge?
- other-words: Can a change merge alone when a role blocked it but wrote the verdict wrong?
- other-words: How do we tell a draft that waits for a review from an unfinished one?
- other-words: Un avis bloquant mal écrit doit-il empêcher la fusion sans personne ?

## Changes

- add `feature/github-pull-requests.badly-written-is-the-last-word` in Rules: A comment that starts as a verdict of a role and does not follow the format is no verdict, and is still the last word of that role: no earlier approval counts in its place, and the change waits until the role posts again.
- add `feature/github-pull-requests.draft-says-it-waits` in Rules: A draft that waits for a role says so in the first line of its description. A draft without that line is its author's, or its sprint's, and no review marks it ready.
- add `feature/github-pull-requests.blocked-in-the-wrong-form` in Criteria (limit): Given a commit a role approved, then a comment of the same role on it that says Blocked in another form, when gate 3 is read, then a person merges. Test: `tools/test_role_verdict.py`.
- add `feature/github-pull-requests.unfinished-draft-is-left` in Criteria (limit): Given a draft its author keeps unfinished, when a review approves it, then it is still a draft. Test: none automated. Read the pull request after the review.
