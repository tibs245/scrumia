# The studio: sharing what one reads with a link

- icon: share
- area: Specs and studio
- leads: feature/studio-map (the page shared is a feature)
- leads: feature/decision-register (the page shared is a decision)
- leads: feature/studio-branches (something is not sent yet, or the page is on another branch)
- leads: feature/studio-projects (the project was never opened here)
- reached: anywhere
- sketch: sketches/studio-sharing.html
- sizes: half, computer
- implemented: studio
- impact: 3
- usage: 2

## Why

- `value`: For whoever wants someone to look at a decision, a feature or a branch: they give one address, instead of explaining where to click.
- `measure`: Not instrumented today; read by asking whether people still describe the way to a page.

## Scope

- `not-with-the-appimage` (out): A click opens nothing for whoever runs the AppImage or the studio from its sources: nothing was installed, so the system does not know the links. They paste them.

## Rules

- `nothing-is-sent-by-sharing` (essential) answers `security`: Sharing only gives an address: it records and sends nothing. When what is on screen is not entirely sent, that is said before the link is copied.
- `the-project-by-its-repository` answers `security`: A link names the project by the address of its repository, which is the same for everyone, then the branch and the page. What the address holds to sign in is left out. A link that names no branch was made on the main one.
- `followed-without-moving-anything` answers `security`: Following a link asks the server what is new and changes nothing here. Another project or another branch opens only when the person asks for it.
- `a-click-only-shows` (essential) answers `security`: Any page of the web can hold a link, so a click does no more than a link pasted: it is read the same way, and only shows where it leads.

## Screen

- `share-button`: Beside the way to the page, one button shows the link and copies it. It is in the window only: a page saved to a file has no project to come back to.
- `pasted-in-the-search`: A link pasted in the quick search is recognised, and Enter follows it.
- `opened-by-a-click`: Once the studio is installed, a link clicked in another program opens it. The first studio still running takes the link and comes to the front; when none runs, one starts, and says which project it would open.
- `what-stands-between` answers `errors`: On the right project and branch, up to date, the page opens at once. Otherwise the screen says what is missing, with the move that settles it: get the project, whose address is given, or open its folder; open the other project; go to the branch; receive what is new. The page can also be opened as it is here.

## Technical

- `declared-to-the-system`: The packages tell Windows, macOS and Linux that `scrumia` links are the studio's. macOS gives the link to the one that runs. Elsewhere the system starts a second, which hands the link to the first and stops; one started on a folder stays a window of its own.
- `form` answers `contracts`: `scrumia://<repository>?in=<folder>&branch=<branch>&at=<page>`.

## Criteria

- `found-on-another-machine` (nominal) proves `followed-without-moving-anything`, `the-project-by-its-repository`: Given two copies of a project, when a link made in one is followed in the other, then the project, the branch and what is new are named and nothing moved. Test: `a_link_finds_the_project_and_the_branch_on_another_machine`.
- `there-and-back` (nominal) proves `what-stands-between`, `pasted-in-the-search`: Given a decision shared from a branch, when its link is pasted on another branch and the person chooses to go there, then the decision opens. Test: `studio/tests/window.js`.
- `clicked-elsewhere` (nominal) proves `opened-by-a-click`, `a-click-only-shows`: Given a studio that runs, when the system starts another with a link, then the first shows where it leads, the second stops and nothing moved. Test: `studio/tests/window.js` on Linux, `studio/tests/opens.js` on Windows; on a Mac the job `pack` of `.github/workflows/release.yml` takes a picture of it.
- `clicked-while-closed` (limit) proves `opened-by-a-click`, `followed-without-moving-anything`: Given no studio that runs, when a link starts one, then it names the project and stays there until the person opens it, and the page of the link follows. Test: `studio/tests/shop.js`, `startedByALink`.
- `a-link-is-no-folder` (limit) proves `declared-to-the-system`: Given what the system gives the program, when it is a link, then it is not taken for the folder of a project. Test: `a_link_given_by_the_system_is_told_from_a_folder`.
- `packages-say-so` (nominal) proves `declared-to-the-system`: Given the packages for Mac and Debian, when they are made, then each declares the links. Test: the job `pack` of `.github/workflows/release.yml`.
- `no-secret-in-a-link` (limit) proves `the-project-by-its-repository`: Given a remote that holds a key, when a link is made, then the key is not in it. Test: `a_project_has_one_name_however_it_is_reached_and_no_secret`.
- `unknown-project-is-said` (limit) proves `what-stands-between`: Given a project never opened here, when its link is followed, then its address and the way to open its folder show. Test: `studio/tests/window.js`.
- `unsent-is-said` (limit) proves `nothing-is-sent-by-sharing`: Given something on screen that is not sent, when its link is asked for, then that is said before the link is copied, and nothing is sent. Test: none automated. Share a page while a change is not sent.

## Assessment

- `observability` (irrelevant): The person sees at once whether a link opened.
- `performance` (irrelevant): It makes and follows one link at a time.
- `personal-data` (irrelevant): A link holds the project address, the folder, the branch and the page, nothing about a person.
