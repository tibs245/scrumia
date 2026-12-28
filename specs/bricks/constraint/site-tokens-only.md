# On the site, every value comes from the design tokens

- icon: swatch-book
- impact: 2
- usage: 3

## Why

- `protects`: Visitors, who would meet mismatched shades or text hard to read in one of the two themes, and whoever changes the look: they would correct a colour in one place and miss the copies left elsewhere.
- `origin`: The glow around the accent colour used to be written out separately for each theme, and the two copies stopped matching. `design/tokens.css`

## Rules

- `values-from-the-tokens` answers `maintainability`: What the site draws holds no literal colour, spacing or duration of its own: each is a `var(--token)` of `design/tokens.css`, the only vocabulary. The only literals left are the geometry of a single control that appears once.
- `derived-not-copied` answers `duplication`, `maintainability`: No value is a literal restatement of another token. A wash, a glow or a rim light derived from the accent is a `color-mix()` of `--accent` (`--glow-accent`, `--halo-near`, `--limb-glow`), never that accent's hex spelled out again: a derivation copied by hand stops being one the moment the source token moves.
- `theme-is-a-token-redefinition` answers `maintainability`: A theme is a token redefinition, written once per token as a `light-dark()` pair in `design/tokens.css`; a section writes nothing per theme.
