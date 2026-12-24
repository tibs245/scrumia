# ADR-0027 — Specs are composed of bricks, read by an engine in Rust

**Status**: proposed — 2026-12-24, tried on the `scrumia-2027` branch

## Context

The per-feature format ([ADR-0004](0004-feature-splitting.md)) bounds what a reader opens to one feature. It does not bound repetition between features, nor inside one:

- The specs of the three session mods said three times that writes go through one queue, that a malformed call is refused with its reason, that nothing is written in the repository, and what counts as typed by the person. Correcting one left two.
- Identifiers come from a counter. Two branches both take the next one, and git merges them without a word.
- The changelog and the end of `qa.md` are where every ticket writes, so parallel tickets conflict there.
- A reader who needs one rule opens the whole file that holds it.

In a trial on another project's specs, two agents, one reading as a product person and one as a developer, answered the same eight questions with 62 % fewer words read, for answers graded the same. Each case was run once, and the text had also been condensed, so part of the gain is not the format's.

## Decision

**A spec is a set of small files that include each other by name.** The format is `specs/bricks/data/brick.md`, written in itself; the skill that writes it is `scrumia-brick`.

- The path is the identifier, and a fact has a name, never a number.
- A shared rule is a brick with parameters. A shared brick says only what holds for all that include it.
- Nothing computed is stored: dependents, tickets and staleness are worked out when asked.
- Reading is asking: a brick comes with the *list* of what it includes, not the text. The first version poured everything in, and close to half of what agents read was repetition.

**One engine, in Rust, behind both the command line and the window.** It has no dependency but the reading of JSON. The window (`studio/`, Tauri) is a local view on the files; the same interface can be exported as one read-only page.

**Conversion is one feature at a time**, each compared with its original by someone who did not write it. The engine reads both formats, so nothing disappears from the search meanwhile.

## Consequences

**What we gain**: a rule corrected once is corrected everywhere it applies; a change says which features it reaches; two branches that contradict each other are found before the merge.

**What we accept**

- Two formats side by side until the last feature is converted.
- A compiled tool to install, where the rest of ScrumIA is Markdown and shell. Without it the bricks remain readable files, but nobody assembles them.
- A mistake in a shared brick is wrong in every feature at once. The first conversion made exactly that one, seven criteria true of one mod and shared with another, and only the outside comparison found it.
- Contradictions in meaning between two sentences are not detected: only a reader sees them.
- The skills of the other modules still read the per-feature contract. They reach composed specs through `scrumia-specs-find`.

## Rejected alternatives

- **Storing the specs in a database or as JSON.** The tool would be simpler and every review harder: a pull request has to show sentences.
- **Transclusion markers inside the existing files.** It keeps the numbers, the reflowed paragraphs and the shared end of file, which are what conflicts.
- **Generating the assembled feature into the repository.** It is one more file that is wrong as soon as someone forgets to run the generator.
- **Converting everything at once.** Each conversion needs its comparison; twenty-eight unread ones would be worth less than one read.
