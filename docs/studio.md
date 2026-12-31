# ScrumIA Studio

A window on a project's specs, for the people who do not read them in an editor. It shows what the product does, what was decided and why, and what waits for an answer. The agents read the same files through one command, `scrumia spec`, whether the window is open or not.

It works on files in the repository. No server, no account, nothing leaves the machine unless you send it.

## What you do with it

| You want to | Where |
|---|---|
| Know what the product does | **Features**, the tree it opens on, or the search, `Ctrl K` or `⌘K` |
| Read one feature | Its page: a drawing of the screen, then rules, constraints, data and criteria, in plain words first |
| Read a large feature | Its parent first, short, with its parts in the tree. Open one, or lay them all flat on one page |
| See what is above and below | **Its place in the tree**, at the top of every page: its parents, its parts, its groups of rules, what it relies on |
| Read or change a group of rules | Its page, from the tree or from its name. **Edit** adds a rule, brings one in, moves it or takes it away |
| Know how far a feature is | The card beside its reason: the four steps from top to bottom, what each one asks and what is missing. Its buttons mark it as implemented, keep it as a draft or mark it obsolete. Its debt, its test coverage, its open bugs and its last change stand under them. Above the tree, keep only the drafts, or what is ready to build |
| Look further than what is asked | Optional, with the module `scrumia-maturity`: a card of its own, **To go further**, says which aspects somebody looked at, the highest spec risk, the gaps you accept and how stable the feature is. It never changes the state or the debt. **Analysis** lays the risks of all features side by side |
| Know what a rule is for | The rule itself: its whole sentence, the criteria that prove it, everything that follows it, and where it belongs |
| Know what a criterion checks | The criterion itself: its example, step by step, and the rules it proves |
| Correct a sentence, or add one | The **Edit** button of the page, or of the rule itself |
| Reuse a rule instead of writing it twice | While editing: at the end of its list, type a few words of it, choose it, or create it on the spot |
| Not write the same thing twice | Above the **Save** bar: what is close to your sentence. **See also**, at the foot of a page. **Analysis**, to look for all of it at once |
| Start a feature, a constraint, a contract | **Create**, above the tree, or type its name in the search |
| Go back | **Previous**, at the top: it names the page you came from |
| Agree on what two apps send each other | **Contracts and data**: each field with its type and its limits, the reasons to refuse, the examples that become tests |
| See what a change reaches | **Relations**: the features, the apps, the contracts, what goes round in a circle, and what to do first |
| Know which version you have, or ask for help | **About**, at the foot of the menu |
| Tell what is not everyone's yet | The marks “Not recorded” and “New on this branch”, wherever you read, and the button that keeps nothing else |
| Follow what a person goes through | **Journeys**: every path on one screen, the good one, the ones that go wrong and the detours |
| Answer what the agents ask | **To do**, then the question: the situation, the answer advised, the reasons |
| See which questions are yours | **To do**, “For me”, once the project settings say who decides on what |
| Read what a module from elsewhere tells your agents | **To do**, or the module in **This project's settings**. They follow it only after your yes, and you are asked again when a file changes. A marketplace you trust in the settings asks nothing |
| See the version of a module, look for updates, update one or all | **This project's settings**, installed. Nothing is updated without a click |
| Add a module, set it up, or find a command | **This project's settings**: installed, browse, guide |
| Put a decision away | Its page: archive it, or delete it |
| Find something in your own words | **Search**, Ctrl K: accents, endings and small slips do not matter |
| Know why a rule exists | Open the rule: the decision behind it, or the aim of its feature |
| Know which branch you change | The coloured button under the project, on every screen |
| Start a branch, or work on another | The same button. The branch gets its name from what it is for: `specs/`, `feat/`, `fix/`… |
| See the branches, only those about specs, what each changes | **Branches**: a tree, each branch under the one it goes on from |
| Work on two branches at once | **Branches**, **More**, “Open it in a folder of its own”. Git calls it a worktree. Its folder is made beside the project, and taken away from the same page |
| Delete a branch you are done with | **Branches**, **More**. Refused while its work is nowhere else. The server is never touched |
| Pass to another project, or add one | The button at the top of the menu |
| Know what git runs in a project | You are shown its scripts before they run, and again only when one changes |
| Decide on an idea | **Roadmap**: now, next, later, declined, each with its reason |
| Know what is heavy, untested or repeated | **Analysis** |
| Know that two branches will clash | **Branches**, which warns before you join them, and prepares the request for your agent |
| Read the tickets | **Tickets**, straight from GitHub: it needs [a key](#the-key-for-github) |
| Send your work without knowing git | **Branches**: a record, then a proposal to review, for the branch you choose. Their texts are filled in for you to correct |

What you save goes into the files of the project. Others see it once you record and send it, from **Branches**. A drawing and a journey are not edited there yet: ask an agent.

A drawing can be seen as a phone, half a screen or a whole one, and alone over the whole window.

Reading takes the language, the letters (OpenDyslexic among them), the size and the colours you choose. Those choices are yours: they stay on your machine.

## No project yet, or modules missing

**My projects** holds two prompts to paste to your agent, for a new project or for one that has code: it installs ScrumIA and writes the first specs with you. Then choose the folder in the studio.

When a project uses modules this machine lacks, **To do** and the settings of the project say which, with one button that installs those of ScrumIA. The commands and a prompt for your agent are under it.

## Installing it

Two programs, on [the releases page](https://github.com/tibs245/scrumia/releases/latest).

**The window**, for whoever reads and decides:

| Your machine | The file | The first time |
|---|---|---|
| Windows | the one ending in `-setup.exe` | “More info”, then “Run anyway” |
| Mac | the one ending in `.dmg` | System Settings, “Privacy & Security”, then “Open Anyway” |
| Linux | `.AppImage`, `.deb` or `.rpm` | make the `.AppImage` executable |

The files are not signed yet, which is why the system may warn. `SHA256SUMS`, beside them, tells whether a file arrived whole. On Windows and on a Mac, each version is opened by a machine before it comes out, not yet used by people: [say what you see](https://github.com/tibs245/scrumia/issues) on another one.

#### Windows

1. Open the `-setup.exe`. If Windows warns, “More info”, then “Run anyway”.
2. Follow the installer: the licence, the folder, then “Install”. It asks for no administrator account.
3. Open ScrumIA Studio from the Start menu, and choose the folder of your project.

To update, install the newer file over it. To remove it: Settings, “Apps”, “Installed apps”.

#### Mac

1. Open the `.dmg`, and drag ScrumIA Studio into Applications. One file serves Apple and Intel processors.
2. Open it from Applications. If macOS refuses: System Settings, “Privacy & Security”, then “Open Anyway”, once.
3. Choose the folder of your project.

To update, drag the newer one over it. To remove it, put it in the Bin.

#### Linux

In the folder of the file, on a system from 2022 or later. Debian, Ubuntu and Mint:

```bash
sudo apt install ./ScrumIA.Studio_*_amd64.deb
```

Fedora, and others with `dnf`:

```bash
sudo dnf install ./ScrumIA.Studio-*.x86_64.rpm
```

Any other, with nothing to install:

```bash
chmod +x ScrumIA.Studio_*_amd64.AppImage && ./ScrumIA.Studio_*_amd64.AppImage
```

To update, do the same with the newer file. To remove it, use the software manager of your system, or delete the AppImage.

#### Checking the file

With `SHA256SUMS` beside it: `sha256sum --ignore-missing -c SHA256SUMS` on Linux, `shasum -a 256 --ignore-missing -c SHA256SUMS` on a Mac. On Windows, `Get-FileHash` gives the number to compare with its line.

#### Links to a page

**Share**, at the top of each page, copies its link, `scrumia://…`. Once the studio is installed, clicking one opens it at that page. With the AppImage, paste it in the search, Ctrl K. Following a link changes nothing: another project or another branch opens only when you say so.

#### Which version you have

**About**, at the foot of the menu, gives it with its date, the help, the licence, and a button that asks GitHub whether a later one is out. Nothing is asked before you press it, and nothing is installed by itself.

### The command

**The command**, `scrumia`, which agents and checks need. One line installs it, and the same line updates it.

Linux:

```bash
mkdir -p ~/.local/bin && curl -fsSL https://github.com/tibs245/scrumia/releases/latest/download/scrumia-linux-x64.tar.gz | tar -xz -C ~/.local/bin
```

Linux on ARM, which has no window:

```bash
mkdir -p ~/.local/bin && curl -fsSL https://github.com/tibs245/scrumia/releases/latest/download/scrumia-linux-arm64.tar.gz | tar -xz -C ~/.local/bin
```

Mac:

```bash
mkdir -p ~/.local/bin && curl -fsSL https://github.com/tibs245/scrumia/releases/latest/download/scrumia-macos-universal.tar.gz | tar -xz -C ~/.local/bin
```

Windows, in PowerShell:

```powershell
mkdir -Force $HOME\.local\bin | Out-Null; curl.exe -fsSLo $env:TEMP\scrumia.zip https://github.com/tibs245/scrumia/releases/latest/download/scrumia-windows-x64.zip; if ($?) { Expand-Archive -Force $env:TEMP\scrumia.zip $HOME\.local\bin }
```

Then `scrumia --version` answers. If it is not found, add the folder `.local/bin` of your account to your `PATH`: it is where Claude Code installs itself too. On Linux, it takes a system from 2022 or later (glibc 2.35).

The archive also holds `scrumia-spec`, the former name of `scrumia spec`. That name is going away: write `scrumia spec`.

### What it needs

Reading and writing specs needs nothing else. For the rest, the screen **This machine** says what is there, what is missing and the line to type to add it:

| Command | Without it |
|---|---|
| `git`, 2.38 or newer | no history, no branches |
| `claude` | the modules cannot be found, installed nor updated |
| `scrumia`, as recent as the window | the agents cannot read the modules nor check the specs |

The last one is for the agents: the window reads the modules with the code of the command `scrumia`, which it does not need installed. The agents, in Claude Code, also need `gh` for the tickets, and on Windows [Git for Windows](https://git-scm.com/download/win), whose `bash` runs the names the modules publish.

On a Mac, the system asks before the studio reads Documents, the Desktop or Downloads. To change the answer: System Settings, “Privacy & Security”, “Files and Folders”.

### The key for GitHub

Reading the tickets and proposing a branch needs one. The studio takes the first it finds: the one given in **This machine**, the variable `GH_TOKEN` or `GITHUB_TOKEN`, the account signed in with `gh auth login`, the account of git. One given in **This machine** is tried, then kept by the system with the passwords, in no file.

| Kind of key | Its rights | When |
|---|---|---|
| Fine-grained, for one project | **Pull requests**: read and write. **Contents**: read. **Issues**: read. For the organization, **Projects**: read | The safest: take this one |
| Classic, for all of them | `repo` (`public_repo` when all are public) and `read:project` | The board belongs to a person: GitHub does not open it to the other kind |

The links of the screen open the page of GitHub with these rights already chosen. The key does not serve to send and receive branches: git does that with its own account. For a GitHub of your company's own, sign in with `gh auth login --hostname <server>`.

### Building them

Both need Rust, and Node 22 or newer with npm.

```bash
cargo install --git https://github.com/tibs245/scrumia scrumia
```

The window, from a clone; [what each system needs](../studio/README.md#window) is in the studio's own README.

```bash
cargo run --release --manifest-path studio/Cargo.toml -p scrumia-studio -- <folder of the project>
```

Without the window, `scrumia spec export studio.html` writes the same screens in one read-only page to send to somebody.

## Noticing what is already written

Out of the box, the studio and the command compare words. They miss the same idea said in other words. A small model that runs on your machine sees it, in English as in French, and nothing leaves the machine.

1. Install [Ollama](https://ollama.com/download), 0.40.7 or newer.
2. Get the model, once:

```bash
ollama pull hf.co/MongoDB/voyage-4-nano-GGUF:Q8_0
```

That is all: the first time, it reads the specs behind the screen, and only what changes after that. A thousand sentences take about a minute without a graphics card. The search gains by it too, at no cost: the answers by words show at once, those close in meaning join them a moment later. “See also” and the analysis only compare what was already read.

The model sets aside up to 6 GB of memory while it works, and gives it back five minutes later. On a small machine, make a lighter one, which takes 1.6 GB and answers the same:

```bash
printf 'FROM hf.co/MongoDB/voyage-4-nano-GGUF:Q8_0\nPARAMETER num_ctx 8192\nPARAMETER num_batch 8192\n' > Modelfile
```

```bash
ollama create voyage-4-nano-light -f Modelfile
```

Then name it for this machine alone, in `.scrumia/config.local.yaml`, under the same keys as below: `model: voyage-4-nano-light`.

A project can choose another model, or a service, in its settings. Whoever works on it then compares alike:

```yaml
modules:
  "tibs245/scrumia:scrumia-specs":
    params:
      compare:
        model: Qwen3-Embedding-8B
        address: https://oai.endpoints.kepler.ai.cloud.ovh.net/v1
```

- A service receives the text of the specs. The studio and the command say so each time.
- Its key goes in `SCRUMIA_MODEL_KEY`, on your machine, never in the project. It is sent to that OVH address only; for another service, name its host in `SCRUMIA_MODEL_HOST`.
- `model: none` compares words, for everybody.

## Its specs

What the studio must do is written in its own format: the `studio-*` files of [`specs/bricks/feature/`](../specs/bricks/feature/). How its code is laid out is in [`studio/README.md`](../studio/README.md).
