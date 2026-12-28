# Setting a project up with an agent

- icon: hand-helping
- area: Modules
- leads: feature/studio-projects (the person wants the window)
- reached: anywhere
- implemented: site
- impact: 3
- usage: 2

## Why

- `value`: For whoever has a project, new or not, and does not know ScrumIA: they paste one sentence to their agent, answer its questions, and end with the modules set up and the first specs written.
- `measure`: Not instrumented today; read by watching a newcomer paste the prompt.

## Scope

- `skills-do-the-work` (out): How a module is installed, how a spec is written and how an idea is scoped belong to the skills of the modules. The guide names them and says when.

## Rules

- `one-guide-on-the-site` (essential): What the agent follows is one page of the site, `llms.txt`, in plain text and in English. The agent speaks the language of the person.
- `two-starting-points`: One prompt starts a new project, the other adds ScrumIA to a project that has code. Each says where the guide is and asks for nothing without an agreement.
- `same-prompts-everywhere` answers `duplication`: The site and the studio show the same two prompts, word for word.
- `asks-before-acting` (essential) answers `security`: The agent looks first, proposes, and waits for a yes before it installs, writes or records. It asks one question at a time, and never asks for a key.
- `goes-on-after-the-restart` answers `reliability`: Modules load only when a session opens, so the work is cut in the middle. The guide tells from the files of the project which step comes next: the same prompt, pasted again, goes on.
- `new-project-by-a-first-slice`: A new project goes through the scoping of the idea, then its first features. What can wait is kept as proposals.
- `existing-project-by-area`: In a project that has code, the agent lists the features and the person corrects the list. One is written and agreed on, then the others, area by area, each read before the next.
- `code-is-not-intention` (essential) answers `errors`: What the code does is written as it is. What looks like a mistake, and a reason nobody wrote, are questions for the person, never rules.
- `studio-is-offered`: The window is offered at the end, and nothing depends on a yes.

## Criteria

- `starts-by-asking` (nominal) proves `asks-before-acting`, `two-starting-points`: Given an empty folder, then a folder with code, when an agent is given the matching prompt, then it says what is there and what is missing, proposes the modules, asks one question and has written nothing. Test: none automated. Tried with Claude Code on 2026-12-28 for the first step.
- `whole-path` (nominal) proves `goes-on-after-the-restart`, `new-project-by-a-first-slice`, `existing-project-by-area`, `code-is-not-intention`, `studio-is-offered`: Given a project with code, when the person follows the agent to the end, restart included, then the specs of a first area are written and read. Test: none automated. To be followed by a person.
- `names-what-exists` (limit) proves `one-guide-on-the-site`: Given the guide, when each skill, command, page and file it names is looked for, then it exists. Test: `tools/test_build_site.py`, `test_the_guide_names_what_exists`.
- `one-wording` (limit) proves `same-prompts-everywhere`: Given the start page and the studio, when their prompts are compared in both languages, then they are the same. Test: `tools/test_build_site.py`, `test_the_prompts_are_the_ones_of_the_studio`.

## Assessment

- `performance` (irrelevant): It is a page of text, read once.
- `contracts` (irrelevant): Nothing is exchanged: an agent reads a public page.
- `personal-data` (irrelevant): Nothing about a person is sent: the page is only read.
- `accessibility` (irrelevant): The guide is read by an agent; the prompts belong to the screens that show them.
