# What can be computed is never written down

- icon: calculator
- impact: 3
- usage: 4

## Why

- `protects`: A stored copy drifts from the truth and is still believed. People then plan, change or approve on a wrong answer, and two branches that both rewrite it get in each other's way.
- `origin`: Six months with another method, which wrote progress into project files: they were wrong within days and still read as right (`docs/adr/0008`). The composed specs extended this to everything that can be worked out (`docs/adr/0027`).

## Rules

- `no-derived-file` answers `duplication`: Who depends on a brick, what a feature includes, which tickets a proposal opens and what is out of date are computed each time they are asked for. No file holds them, so none can be stale or conflict in a merge.
- `progress-stays-in-the-tracker`: The specs and the proposals never say how far the work is. That is the tracker's.
