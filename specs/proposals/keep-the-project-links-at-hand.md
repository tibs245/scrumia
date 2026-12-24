# Keep the project's links at hand

- state: undecided
- reason: Production, staging and the official documentation of the libraries in use are looked for every day. A list the project fills costs little, and a module can bring those of its library.
- question: Does a link open in the person's own browser, where their sessions and tools for debugging are, or in a window of the studio for a quick look? Some sites refuse to be shown inside another page.

## Changes

- create `feature/studio-links`: The studio: the links of the project
- add `feature/studio-links.value` in Why: For whoever tests or looks something up: the right staging, the production and the official documentation are one shortcut away.
- add `feature/studio-links.where-they-come-from` in Rules: The project names its own links and its environments; an installed module may add the official documentation of what it covers. An address that only holds on one machine stays in that machine's settings.
- add `feature/studio-links.environment-is-named` in Screen: A link to an environment says which one it is, in words, so that production is never opened for staging.
- add `feature/studio-links.found-by-the-quick-search` in Criteria (nominal): Given a project that names its staging, when the person types "staging" in the quick search, then its link is offered.
