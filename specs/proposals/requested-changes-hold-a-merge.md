# Changes requested on GitHub hold back a merge without a person

- state: undecided
- reason: A person asks for changes in a review on GitHub. Nothing reads it before a merge without a person, and where the repository does not protect its branch, the change merges.
- question: Should a review on GitHub that asks for changes hold back a merge without a person?
- other-words: Does "Request changes" on GitHub stop an automatic merge?
- other-words: « Demander des modifications » sur GitHub arrête-t-il la fusion automatique ?

## Changes

- add `feature/github-pull-requests.requested-changes-hold` in Rules: A review on GitHub that asks for changes, posted by an account that may write to the repository and not withdrawn since, holds back a merge without a person.
- add `feature/github-pull-requests.person-asked-for-changes` in Criteria (limit): Given a change that meets every other condition, when a person who may write to the repository has asked for changes on GitHub, then it waits for a person. Test: none automated. Read the reviews of the pull request and who merged it.
