# Show the tickets tied to a feature

- state: undecided
- reason: Seeing which GitHub ticket concerns a feature, only when the tracker module is installed. The studio talks to no network today. It would use the same connector as the board of tickets.
- question: What ties a ticket to a feature: the name of the brick written in the ticket, or a label?

## Changes

- change `feature/studio-map.local` @f6fffdb4: A window on the files of a local folder, read again at each screen it reloads. It talks to no network itself: when a tracker module is installed, the connector that module configures is used, and only when the person opens the tickets of a feature.
- add `feature/studio-map.tickets-of-a-feature` in Screen: A feature lists the tickets the tracker ties to it, with their status, and says when they were read. Without a tracker module, this part does not exist.
- add `feature/studio-map.no-tracker-no-part` in Criteria (limit): Given a project without a tracker module, when a feature is opened, then no part speaks of tickets and no command is run.
