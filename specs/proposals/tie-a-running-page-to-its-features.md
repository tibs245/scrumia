# Tie a running page to its features

- state: later
- reason: Seen from a page being built, know which feature and which rules each part comes from. It needs marks in the page, so work in every project, and whether marks are needed at all is not known.
- question: Are marks in the page needed, or is knowing the address of a feature's page enough?
- question: Local only, or staging as well?

## Changes

- create `feature/studio-page-link`: The studio: from a running page to its specs
- add `feature/studio-page-link.value` in Why: For whoever tests a page: they point at a part and read the rules it should follow.
- add `feature/studio-page-link.never-in-production` in Rules: The marks exist in a local build. They are absent from what is delivered to production, not merely hidden.
- add `feature/studio-page-link.absent-from-production` in Criteria (limit): Given a production build, when its files are searched, then no mark is found.
