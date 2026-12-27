# One advisor for every step of a project

- state: next
- reason: Whoever starts with ScrumIA has to know which of some thirty skills to call, and nothing says how to choose a setting. `scrumia-init` writes defaults without explaining them, `scrumia-compose` handles modules, `/next` reads the board only. One door listens to a need or a problem at any step, explains, and recommends what to do next and with whom. `/next` stays beside it: it reads the board and answers without being told anything. It copies nothing: each module already declares its commands, its settings and its documentation in its `studio.json`. Its first page of advice is the one `say-by-paths-what-may-merge` asks for: both share it, and it is written once.
- touches: mechanism/module-contribution
- touches: mechanism/consult-a-role
- touches: constraint/unattended-merge

## Changes

- create `feature/advisor`: The advisor
- add `feature/advisor.value` in Why: For the person who runs a project with ScrumIA and does not know which skill, role or setting they need. They say what they need, or what goes wrong, in their own words. They understand their situation, and leave with the step that fits and the right expert.
- add `feature/advisor.measure` in Why: Not instrumented today. What would show it: people who reach the right skill without having been given its name.
- add `feature/advisor.every-step` in Rules: It helps to set up and configure a project, scope an idea, specify a feature, get a ticket ready, build, review, and take stock of quality.
- add `feature/advisor.listens-first` in Rules: It starts from a need or a problem told in everyday words. When two readings would lead to different steps, it asks one question before recommending.
- add `feature/advisor.explains-then-recommends` in Rules: It says what it understood, explains what is at stake and the choices there are, then recommends one step and why. The person can stop at the explanation.
- add `feature/advisor.beside-next` in Rules: `/next` stays: it says from the board alone which step of the workflow comes next. The advisor answers a need or a problem the person brings. Asked only what comes next, it hands over to `/next` instead of giving a second answer.
- add `feature/advisor.advice-is-not-imposed` in Rules: A good practice is given with its reason and with what is risked without it. The person who decides otherwise is not blocked, and is not told again in the same exchange.
- add `feature/advisor.starts-from-the-project` in Rules: Before advising, it reads the composition and, where a tracker module is present, the board. It asks the person only what it could not read.
- add `feature/advisor.answers-from-the-documentation` in Rules: A question on a practice or a setting is answered from the documentation the installed modules declare, and the answer names the page. When no page covers it, the advisor says so, and gives its own view as such.
- add `feature/advisor.keeps-no-copy` in Rules: It reads the commands, settings and documentation of the installed modules each time, and carries no list of them. A good practice is written once, in the documentation of the module whose subject it is: the advisor opens that page, and a practice that is missing is added there, never in the advisor. A module added tomorrow is known without changing the advisor.
- add `feature/advisor.hands-over-to-one` in Rules: It hands over to one expert, a skill or a standing role, says why that one, and passes on what the person already said so they do not repeat it. A role is called on the condition of `mechanism/consult-a-role`, and on no other.
- add `feature/advisor.does-not-do-the-work` in Rules: It writes no spec, no code, no ticket and no setting itself: the expert does. It starts one that writes only once the person has agreed.
- add `feature/advisor.missing-expert-is-said` in Rules: When no installed module covers the need, it says so and names the module that would, when it knows of one. It never plays the expert in its place.
- add `feature/advisor.lets-experts-be-called-directly` in Rules: Every skill stays reachable by its own name. The advisor is a help, never a mandatory step.
- add `feature/advisor.new-project` in Criteria (nominal): Given a repository without `.scrumia/config.yaml`, when the person asks where to start, then the advisor proposes `scrumia-init` and says what it will do. Test: none automated. Read from its answer.
- add `feature/advisor.idea-goes-to-scoping` in Criteria (nominal): Given a project with `scrumia-discovery` and `scrumia-specs`, when the person brings an idea whose behaviour is undecided, then the advisor hands it to `scrumia-brainstorm` with what they said, and not to the implementation. Test: none automated. Read from its answer.
- add `feature/advisor.setting-explained` in Criteria (nominal): Given a module whose documentation covers a setting, when the person asks what to put in it, then the answer fits the folders of their project, names the page it comes from, and changes no file. Test: none automated. Read from its answer and the state of the repository.
- add `feature/advisor.problem-explained` in Criteria (nominal): Given a project where agents build things nobody asked for, when the person says so, then the advisor explains where it can come from in this project, recommends one step such as refining the tickets, and says why before handing over. Test: none automated. Read from its answer.
- add `feature/advisor.advice-declined` in Criteria (limit): Given an advice to put `.github/workflows/**` in `never`, when the person chooses not to, then the advisor carries on with their choice. Test: none automated. Read from its answer.
- add `feature/advisor.next-is-next` in Criteria (limit): Given a project with tickets on its board, when the person only asks what comes next, then the advisor hands over to `/next`. Test: none automated. Read from its answer.
- add `feature/advisor.undocumented-is-said` in Criteria (limit): Given a question no installed module documents, when the person asks it, then the advisor says that no page covers it before giving its view. Test: none automated. Read from its answer.
- add `feature/advisor.absent-module-is-said` in Criteria (limit): Given a project without a design module, when the person asks for a design review, then the advisor says that the project lacks one, names `scrumia-design`, and does not do the review itself. Test: none automated. Read from its answer.
- add `feature/advisor.added-module-is-known` in Criteria (nominal): Given a module added to the project that declares a command, when the person describes the need that command meets, then the advisor hands over to it, with no change to the advisor. Test: none automated. Read from its answer.
