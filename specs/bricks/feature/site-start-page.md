# The page that gets started

- icon: play
- area: The site
- uses: constraint/site-tokens-only
- uses: constraint/site-both-languages
- uses: constraint/site-arrival-motion
- leads: feature/start-with-an-agent (one would rather have an agent do it)
- leads: feature/site-composer (one would rather choose the modules oneself)
- leads: feature/site-studio-page (one asks which file to download)
- reached: anywhere
- implemented: site
- impact: 3
- usage: 3

## Why

- `value`: For whoever decided to try: from nothing installed to a first feature described, without reading anything else.
- `measure`: Not instrumented today; read by watching a newcomer follow the page.

## Scope

- `why-is-elsewhere` (out): What ScrumIA is, and why, is on the home page. This page only says what to do.

## Screen

- `agent-first`: Before the steps, two prompts to copy have an agent do it all: one for a new project, one for a project that has code. The page says that the same prompt is pasted again after the restart, and links to what the agent follows.
- `what-is-needed-first`: The tools it takes stand before the first step, each with what is lost without it, and the page says which step checks them.
- `one-step-one-action`: Five steps, in the order they are done: add ScrumIA, describe the project, restart Claude Code, describe a feature, ask what comes next. A step holds one action and its command, ready to copy.
- `commands-really-exist` answers `reliability`: Every command shown is one a module of the marketplace ships today, written in full with the name of its module.
- `restart-is-a-step`: Restarting is a step of its own: modules load only when a session opens, and skipping it fails without a word.
- `former-version`: `#migrate` tells a project on the former version what to do, line by line, how to update, and how to stay on it meanwhile. The commands are those that work on a machine where the marketplace is already installed. It goes away when that version is no longer kept.

## Criteria

- `first-feature` (nominal) proves `what-is-needed-first`, `one-step-one-action`, `restart-is-a-step`: Given somebody with Claude Code and a git repository, when they follow the five steps, then an agent asks its questions about their feature. Test: none automated. Followed by a person.
- `prompt-is-copied` (nominal) proves `agent-first`: Given the start page, when a prompt is copied, then the clipboard holds it whole. Test: none automated. Looked at in a browser, wide and narrow.
- `no-invented-command` (limit) proves `commands-really-exist`: Given the page and the reference, when each `/module:command` they show is looked for in `plugins/`, then it exists. Test: `tools/test_build_site.py`, `test_the_commands_shown_exist`.

## Assessment

- `contracts` (irrelevant): Nothing is sent or received: it is a page built ahead of time.
- `security` (irrelevant): The page is public, takes nothing in and changes nothing on a server.
- `performance` (irrelevant): It is built ahead of time, and its pictures load as one scrolls.
- `personal-data` (irrelevant): Nothing about a visitor is kept or sent.
- `errors` (irrelevant): Nothing is loaded or filled in, so a visitor meets no failure.
