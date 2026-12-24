# Read the ticket statuses from the board in the issues table

- state: declined
- reason: Already refused in the specification of the issues table: the mod would need the network and an answer for a board that does not reply. The agent reports the status, with a sentence the person can check.

## Changes

- change `feature/issues-table.reported-not-read` @7b2b86dd: The mod reads each ticket's status from the board when the pane opens.
