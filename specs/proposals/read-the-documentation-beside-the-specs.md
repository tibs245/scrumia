# Read the documentation beside the specs

- state: undecided
- reason: Each module already ships its good practices as files, and nobody opens them. A reading section would show those of the installed modules, and the pages a project adds.
- question: Only text and HTML files already on the machine, or also pages fetched from a site?

## Changes

- create `feature/studio-documentation`: The studio: the documentation at hand
- add `feature/studio-documentation.value` in Why: For whoever builds or reviews: the good practices the project follows are one search away, instead of somewhere in the folder of a module.
- add `feature/studio-documentation.sources` in Rules: The section gathers sources: the guides of each installed module, and the folders or files the project names. Each page says which source it comes from.
- add `feature/studio-documentation.read-only` in Rules: Nothing is edited there, and a page shown runs no script.
- add `feature/studio-documentation.searched-too` in Screen: The quick search answers with these pages, after the features and the rules.
- add `feature/studio-documentation.module-guides-listed` in Criteria (nominal): Given a project that runs a module shipping guides, when the section is opened, then they are listed under that module and open for reading; without the module, they are not there.
