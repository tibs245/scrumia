# The record is a comment on the ticket's own issue

- icon: message-square-text
- params: record
- impact: 3
- usage: 4

## Why

- `protects`: When a run stops early, what it found disappears with it. Whoever later checks the ticket, or counts how often a problem came back, sees nothing and believes nothing happened.
- `origin`: The signal that a ticket was wrongly sized used to be written only in a pull request, so a run that died before opening one lost it (`plugins/scrumia-github-project/CHANGELOG.md`).

## Rules

- `comment-on-the-issue` [AC-10, AC-15, AC-16] answers `reliability`: {record} is a comment on the ticket's own issue. The issue exists independently of the run, so the comment survives a run that dies before `gh pr create`.
- `pull-request-only-echoes` answers `duplication`: The pull request body repeats {record} for whoever reads the diff. That copy is a courtesy, never the record.

## Criteria

- `outlives-the-run` (limit) [AC-10, AC-15, AC-16] proves `comment-on-the-issue`: Given a ticket that owes {record}, and whose run dies after posting it and before opening a pull request, when the ticket's issue is read, then {record} is there as a comment. Test: none automated. Read the comments of the issue of an interrupted run.
- `echo-alone-is-no-record` (limit) [AC-10, AC-15, AC-16] proves `comment-on-the-issue`, `pull-request-only-echoes`: Given {record} written in a pull request body and nowhere else, when the ticket's issue is read, then there is no record: an echo with nothing behind it is invisible to every reader who is not looking at that one pull request. Test: none automated. Read the comments of the issue beside the pull request body.
