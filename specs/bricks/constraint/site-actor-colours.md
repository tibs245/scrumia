# On the site, an actor colour says who acts

- icon: palette
- impact: 2
- usage: 3

## Why

- `protects`: A visitor sees at a glance which steps are theirs and which the agent handles. If the colours are swapped, scattered or too alike, they misread who decides, which is the very thing the site sets out to show.
- `origin`: The old site coloured human and agent steps orange and blue by accident. The distinction was kept and the colours swapped, because coral is Claude's own colour and belongs on the agent. `design/identity.md`

## Rules

- `who-acts`: `--human` marks what a person does or decides, `--agent` what an agent does (`design/identity.md`, decision 1). There is no third actor colour.
- `never-by-colour-alone` answers `accessibility`: Where a colour says who acts, a word beside it, or the heading above, says it too.
- `never-on-scenery`: The sky is scenery, not an actor: neither colour goes on it.
- `human-is-not-the-pointer`: `--human` sits at least 35° of OKLab hue and ΔE 8 from `--accent`, because the one thing marking a person's decision must never be read as the thing that points.

## Criteria

- `read-without-colour` (a11y) proves `never-by-colour-alone`: Given a page printed in grey, when somebody reads it, then they can still tell what a person does from what an agent does. Test: none automated. Checked by a person on each page.
