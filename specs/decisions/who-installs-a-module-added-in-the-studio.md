# Who installs a module added from the studio?

- situation: You find a module in the settings and choose the folder it should work on. Does the studio install it for you, or give you a command to run?
- state: settled-by-person
- answer: the-studio
- impact: medium
- domain: product
- moment: design
- about: feature/studio-settings.installs-then-writes
- settled: 2026-12-26
- said: Construire les réglages (la maquette montrait : le bouton installe le module, puis ajoute une ligne à la configuration)
- other-words: After I pick a plugin in settings, must I run something in the terminal myself?
- other-words: Will the app fetch a chosen plugin and register it, or only show a command?
- other-words: Une fois le module choisi dans les réglages, l'outil le télécharge-t-il lui-même ?
- other-words: Faut-il taper soi-même une commande après avoir sélectionné un module ?

## Why

- Whoever does not use a terminal can add a module on their own.
- The installation is done by Claude Code, which the person already has, and for this project only.

## Context

- A line in the configuration without the module on the machine breaks the project of the others.

## Options

- `the-studio`: The studio installs it, then writes its line.
  - for: One click, and it works.
  - against: The studio runs one more command on the machine.
- `the-person`: The studio prepares the command, the person runs it.
  - for: Nothing runs without being read.
  - against: Whoever does not know the terminal stops there.
