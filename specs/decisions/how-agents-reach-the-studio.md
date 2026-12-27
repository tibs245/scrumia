# Do agents reach the studio through a command, or through a local server of tools?

- situation: An agent is about to build a feature and needs its rules. Today it types a command in its terminal to read them. The studio could instead hand it ready-made tools, as other applications do for assistants: is that worth it?
- state: settled-by-person
- answer: the-command-alone
- impact: medium
- domain: technical
- moment: design
- about: feature/composed-specs
- about: mechanism/news-for-agents
- settled: 2026-12-26
- said: Garder la commande
- other-words: Is a plain terminal instruction enough, or should assistants get a built-in connector?
- other-words: Must every assistant own a terminal, or could a small background service answer its questions?
- other-words: Faut-il un serveur d'outils pour les assistants, ou suffit-il de la ligne de commande ?
- other-words: Un assistant sans terminal peut-il lire les règles autrement que par une commande ?

## Why

- Everything an agent needs is already one command, that works in any session, in the checks of a pull request, and with the window closed.

## Context

- The window and the command share one engine: a server of tools (MCP) would be a third door to the same room, not a new room.
- A server of tools helps an assistant that has no terminal, and one that should speak with the open window.
- Nobody has met either need yet.

## Options

- `the-command-alone`: Only the command, as today.
  - for: Nothing more to install or to keep up to date, and the same door for people, agents and checks.
  - against: An assistant without a terminal cannot read the specs.
- `a-thin-server`: The same command also answers as a server of tools, a few of them, reading only.
  - for: An assistant without a terminal can ask too, and the calls are easier to frame.
  - against: Its tools are described to the assistant in each session, and there is one more thing to test at each change.
- `a-server-in-the-window`: The open window answers the agents, and shows what they are doing.
  - for: The person sees the brick an agent is reading, and an agent can bring a question to the screen.
  - against: It works only while the window is open, and two programs then write in the same files.
