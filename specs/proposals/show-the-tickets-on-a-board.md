# Show the project's tickets, as a board or a roadmap

- state: undecided
- reason: The project-management view the studio lacks. The roadmap it has holds ideas, not tickets. Needs the module to configure the studio first, and a connector.
- question: The tracker module already has a command that reads the GitHub board. Does the studio's connector call it, or replace it?
- question: Does the board only show, or can a card be moved from it?
- touches: feature/studio-home
- touches: feature/github-tracking

## Changes

- create `feature/studio-board`: The studio: the tickets of the project
- add `feature/studio-board.value` in Why: For the person who follows the work: they see what is ready, running and done beside the features it concerns, without leaving for the tracker.
- add `feature/studio-board.shown-the-trackers-way` in Rules: The columns, their order and their names are the tracker's. The project chooses between columns side by side and a roadmap by sprint.
- add `feature/studio-board.read-time-said` in Screen: The board says when it was read and offers to read it again. What could not be read is said, never shown as empty.
- add `feature/studio-board.no-tracker-no-view` in Criteria (limit): Given a project without a tracker module, when the studio opens, then no view speaks of tickets and nothing reaches the network.
