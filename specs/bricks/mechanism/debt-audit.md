# The debt audit

- icon: receipt
- impact: 2
- usage: 1

## Why

- `serves`: A person who suspects one part of the project is piling up debt, where no ticket goes, can have it examined and get issues they can plan.
- `origin`: A module for occasions such as this one was considered and turned down; the audit itself was kept, to be run through the modules already in place. `docs/modules.md`

## Scope

- `for-what-no-ticket-walks-past` (out): Debt met on a ticket's path is already filed as it goes, by Step 4 of `scrumia-ticket`; this occasion is for the rest. Repeated in-passing findings in one area are usually what sends someone looking.

## Rules

- `a-human-call-on-a-named-area`: Its whole trigger is a human call on a named area. Nothing recorded carries an area, so the same area collecting findings is something a human notices, not an event a tool can fire.
- `the-area-comes-first`: The area is named before the audit starts: an audit of "the project" returns a list nobody triages.
- `what-it-reads`: The specs and the code of the area, the issues already filed against it, and the gap between a spec and the code that claims to implement it. The tracker's status pass reports that gap across the project, and, for specs kept as one folder per feature, the specs module's audit of a feature catches an interface contract that drifted from the code; nothing shipped checks the general case file by file, so the reader does it by hand.
- `runs-the-shipped-audits`: Its reading is already done by the audits of the plugged-in modules (such as `scrumia-tdd-audit`, `scrumia-solid-audit`, `scrumia-rust-audit`, `scrumia-solidjs-audit`, `scrumia-design-audit`), each in the module that owns the knowledge its findings need, each observing an area asked for up front and fixing nothing. It neither replaces nor wraps them: it is the occasion on which one or several run. A project with none reads by hand and files the same way.
- `filing-is-its-own-step`: Those audits stop at a list in the session, which dies with it. Turning the findings into issues is this occasion's own step, and what makes it worth naming.
- `situated-and-unlabelled`: What it leaves is issues on the tracker, each with the file or the area, what is wrong and, in one sentence, what it costs to leave it, and nothing else. They carry no `scope/*` or `risk/*`: refinement sets those, and an audit rating its own batch would be refining it.
- `files-never-fixes` [BR-5]: The debt audit files issues and never changes code. Changing code is a ticket, gated by an acceptance criterion.
- `asynchronous`: It is asynchronous: it reads artefacts and writes issues, the roles judge in writing and the human triages a list. Held synchronously, it would end in a spoken list still to be written down, its artefact produced after it and not by it.

## Criteria

- `issues-and-no-code` (limit) [AC-10, BR-5] proves `files-never-fixes`, `situated-and-unlabelled`: Given a debt audit on a named area that finds code worth refactoring, when it closes, then it has filed situated issues and changed no code; the fix goes through a ticket with an acceptance criterion. Test: none automated. Checked by reading the tracker and the diff.
- `the-list-is-filed` (limit) [AC-10] proves `filing-is-its-own-step`: Given an audit run through the shipped audit skills, which end at a list of findings in the session, when it closes, then the findings have been filed: a list that dies with the session is not its artefact. Test: none automated. Checked by reading the tracker.
- `no-label-of-its-own` (limit) [AC-10] proves `situated-and-unlabelled`: Given a debt audit that files its findings as issues, when they reach the board, then they carry no `scope/*` or `risk/*` label of the audit's making. Test: none automated. Checked by reading the issues.
- `no-area-refused` (limit) [AC-11] proves `the-area-comes-first`, `a-human-call-on-a-named-area`: Given a debt audit requested over "the project" with no area named, when the request is read, then it is refused as unscoped before it starts. Test: none automated. Checked by reading the answer.
