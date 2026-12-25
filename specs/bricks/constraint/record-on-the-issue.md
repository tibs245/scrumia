# The record is a comment on the ticket's own issue

- icon: message-square-text
- params: record

## Rules

- `comment-on-the-issue` [AC-10, AC-15, AC-16]: {record} is a comment on the ticket's own issue. The issue exists independently of the run, so the comment survives a run that dies before `gh pr create`.
- `pull-request-only-echoes`: The pull request body repeats {record} for whoever reads the diff. That copy is a courtesy, never the record.

## Criteria

- `outlives-the-run` (limit) [AC-10, AC-15, AC-16]: Given a ticket that owes {record}, and whose run dies after posting it and before opening a pull request, when the ticket's issue is read, then {record} is there as a comment. Test: none automated. Read the comments of the issue of an interrupted run.
- `echo-alone-is-no-record` (limit) [AC-10, AC-15, AC-16]: Given {record} written in a pull request body and nowhere else, when the ticket's issue is read, then there is no record: an echo with nothing behind it is invisible to every reader who is not looking at that one pull request. Test: none automated. Read the comments of the issue beside the pull request body.
