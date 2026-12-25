# Show the tickets tied to a feature

- state: undecided
- reason: Seeing which GitHub ticket concerns a feature, only when the tracker module is installed. It would use the connector the board of tickets already has.
- question: What ties a ticket to a feature: the name of the brick written in the ticket, or a label?

## Changes

- change `feature/studio-map.local` @130aa3a1: A window on the files of a local folder. It reads them again at each screen it reloads, because an agent may be writing them, and it reaches the network only when the person opens the tickets of a project, or of a feature, that has a tracker.
- add `feature/studio-map.tickets-of-a-feature` in Screen: A feature lists the tickets the tracker ties to it, with their status, and says when they were read. Without a tracker module, this part does not exist.
- add `feature/studio-map.no-tracker-no-part` in Criteria (limit): Given a project without a tracker module, when a feature is opened, then no part speaks of tickets and no command is run.
