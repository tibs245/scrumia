# Show the tickets tied to a feature

- state: undecided
- reason: Seeing which GitHub ticket concerns a feature, only when the tracker module is installed. The studio talks to no network today.
- question: Does the studio ask the tracker module's own command, so that GitHub, Jira or none all look the same to it?

## Changes

- change `feature/studio-map.local` @f6fffdb4: A window on the files of a local folder, read again at each screen it reloads. It talks to no network itself: when a tracker module is installed, it asks that module's command, and only when the person opens the tickets of a feature.
- add `feature/studio-map.tickets-of-a-feature` in Screen: A feature lists the tickets the tracker ties to it, with their status, and says when they were read. Without a tracker module, this part does not exist.
- add `feature/studio-map.no-tracker-no-part` in Criteria (limit): Given a project without a tracker module, when a feature is opened, then no part speaks of tickets and no command is run.
