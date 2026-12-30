# What else holds back a merge without a person

- state: undecided
- reason: Two cases the rules do not settle. A role approves, then posts a block that does not follow the format: read as absent, the approval before it would count and the change would merge over the block. The skill already waits there, since waiting is the careful side. A person asks for changes in a review on GitHub: nothing reads it, and where the repository does not protect its branch, the change merges.
- question: Should a review on GitHub that asks for changes hold back a merge without a person?
- other-words: Can a change merge alone when a role blocked it but wrote the verdict wrong?
- other-words: Does "Request changes" on GitHub stop an automatic merge?
- other-words: Un avis bloquant mal écrit doit-il empêcher la fusion sans personne ?
- other-words: « Demander des modifications » sur GitHub arrête-t-il la fusion automatique ?

## Changes

- add `feature/github-pull-requests.badly-written-is-the-last-word` in Rules: A comment that starts as a verdict of a role and does not follow the format is no verdict, and is still the last word of that role: no earlier approval counts in its place, and the change waits until the role posts again.
- add `feature/github-pull-requests.requested-changes-hold` in Rules: A review on GitHub that asks for changes, posted by an account that may write to the repository and not withdrawn since, holds back a merge without a person.
