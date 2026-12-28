# The audit of a module

- icon: microscope
- impact: 2
- usage: 2

## Why

- `serves`: A module's author, or someone judging one before adopting it: they are told what only reading can show, such as a muddled file or a rule copied from elsewhere, cheaply enough to ask at every change.
- `origin`: A module is written in prose, and a program cannot judge its meaning: the rules that need a reader were given to an agent with closed questions.

## Rules

- `takes-what-has-to-be-read` [BR-5]: It takes what has to be read to be judged: whether a file answers two questions, whatever its length, whether an index carries what it should route to, whether a paragraph restates another module's rule instead of pointing at it, and whether an outward reference carries what the module needs or only its reason.
- `a-skill-not-a-binary`: The audit is a skill of `scrumia-core`: a closed checklist an agent answers over one module, one question at a time, one file at a time.
- `no-rule-of-its-own` [BR-11] answers `duplication`: Every question is one of the anatomy standard's rules, phrased as a question, closed, on one concern, and answerable from one file at a time. The audit is not a second standard. A question it cannot ask that way belongs to the procedural check or to neither.
- `cheap-or-never-run` [BR-11]: The questions are written so the cheapest model available can answer them. That is the condition of the audit running at all: one that costs as much as a review is run once, when the standard is written, and never again.
- `never-rewrites-what-it-criticises` [BR-6]: It is held to writing nothing the more strictly, being the surface that could plausibly offer to rewrite the file it just judged.
- `url-read-once-that-day` [BR-13]: The audit opens each publication URL on the day it runs, reads no cache, makes no second attempt and does not guess at a redirect. A publication that moves later is not found again here. A blank `homepage` is a conditional field that should have been absent: the procedural check's, not a URL to open.

## Criteria

- `two-questions-in-one-file` (nominal) [AC-12, BR-2] proves `takes-what-has-to-be-read`: Given a module file that answers two distinct questions a reader could arrive with, when the audit runs over the module, then a finding names it. Test: none automated. Run `scrumia-module-audit` on such a module.
- `long-on-one-question` (limit) [AC-12, BR-2] proves `takes-what-has-to-be-read`: Given a file that answers one question at length, when the audit runs, then no finding is raised against it: length is never the trigger, in either direction. Test: none automated. Run `scrumia-module-audit` on such a module.
- `index-carrying-a-rule` (nominal) [AC-13, BR-3] proves `takes-what-has-to-be-read`: Given a module whose entry point lists what it ships and also states a rule found nowhere else, when the audit runs, then a finding names the entry point: content reachable only through the index is content the index carries. Test: none automated. Run `scrumia-module-audit` on such a module.
- `closed-questions` (nominal) [AC-15, BR-11] proves `no-rule-of-its-own`: Given the audit's checklist, when each question is read, then it admits a yes or no answer, names exactly one rule of this standard, can be answered from a single file without the rest of the module in context, and states no rule the standard does not hold. Test: none automated. Read the checklist question by question.
- `operative-doc-cited` (nominal) [AC-17, BR-12] proves `takes-what-has-to-be-read`: Given a module whose skill applies a rule it does not state and points at a document outside the module for it, when the audit runs, then a finding names the reference. The question covers a bare path in prose as well as a link: asking only about links would pass a module that writes every one the other way. Test: none automated. Run `scrumia-module-audit` on such a module.
- `provenance-cited` (limit) [AC-17, BR-12] proves `takes-what-has-to-be-read`: Given a skill that states the rule and points outward only for the reason behind it, or a module citing with its licence an external source nobody can vendor, when the audit runs, then no finding is raised. Test: none automated. Run `scrumia-module-audit` on such a module.
- `publication-that-does-not-resolve` (nominal) [AC-23, BR-13] proves `url-read-once-that-day`: Given a manifest carrying `repository` or `homepage`, when the audit runs, then a URL that does not resolve that day is a finding naming the file and the unresolvable field, never the manifest as a whole, with BR-13 cited by absolute URL. Test: none automated. Run `scrumia-module-audit` on such a module.
- `no-publication-field` (limit) [AC-23, BR-13] proves `url-read-once-that-day`: Given a manifest carrying neither `repository` nor `homepage`, when the audit runs, then no finding is raised. Test: none automated. Run `scrumia-module-audit` on such a module.
