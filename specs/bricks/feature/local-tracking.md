# Local tracking

- icon: folder-kanban
- area: How work moves
- impact: 4
- usage: 1

## Why

- `value`: For a project whose tracker slot is empty (no platform account, no remote, no quota, privacy, no network) and for whoever wants the method run end to end without one: the rules that let a tracker live entirely on disk. Without them such a project cannot run the method, and one that finds itself needing a tracker has only the platform's shape to copy.
- `for-whom`: The project lead, whose tracker slot must stay empty; the agent, who writes to the shared store from a linked worktree without knowing where it was set up; the operator, who sets the store up once per machine and never touches it again.
- `measure`: The time during which a sprint's five concurrent worktrees all address one store and one another, and the absence of any "X saw a stale view of Y" defect across a sprint that follows these rules.

## Scope

- `out-of-scope-records` (out): The shapes of the records (fields, log format and index) are left to the ticket-file record and the index, not written yet (`specs/proposals/finish-the-local-tracker.md`). Both read the store's address as a parameter.
- `out-of-scope-lock-timeout` (out): How a write behaves against the lock's timeout, contention and crash recovery, and what the operator sees when a writer dies holding the lock, belong to the ticket-file record.
- `out-of-scope-ticket-identity` (out): A ticket's identity, the allocator that mints it and the high-water mark that keeps an id from being reused belong to the ticket-file record; here it is only said that they live under the lock.
- `out-of-scope-other-machines` (out): State across machines, and any replication, are out of scope: a store on several hosts or filesystems would need a distributed lock and a consensus algorithm, and would be a different feature.
- `store-backup` (out): Backing up the store is the operator's; this feature does not own it.
- `other-mechanisms` (out): Two writers is the ticket-file record's to answer. No consistency constraint is the index's, plus the high-water mark in the ticket-file record.
- `no-screen-no-personal-data` (out): The store has no interface and its ticket files hold no personal data: their contents are the user's own. Its threat model is the lock and the one-machine precondition.

## Rules

- `answers-no-lock-only`: Of the three mechanisms `docs/adr/0008` names (two writers, no lock, no consistency constraint), this feature answers one: no lock. A mechanism left unanswered by the part of the design that owes it stops the design there.

### place: Where the store lives

- `outside-the-repository`: The store is a directory on the machine that runs the method. No ticket file, index, log, lock, counter or derived artefact is written inside the project tree. It is held outside, not gitignored inside: `docs/adr/0008` applies to a project without a platform too, since a state file in the tree has the same two writers, missing lock and missing consistency constraint.
- `one-store-for-all-worktrees`: A sprint of N concurrent worktrees addresses one store, not N: every read sees every write, and `git worktree remove` changes nothing about who addresses what. A worktree derives the same key as the main checkout; it reads no second configuration and carries no path of its own.
- `path-in-the-local-config`: The store's path is recorded in `.scrumia/config.local.yaml`, layer 3 of the settings cascade that `scrumia-extends` reads (`feature/local-extension`), gitignored and never committed. `.scrumia/config.yaml` carries no path that names one machine.
- `path-not-derived`: The path is not derived from the project's name, from `HOME` or from an environment variable. Recorded, it is portable (a new machine sets its store up in one step), visible (the file's job is to be the per-machine configuration) and overridable in a file, so the next run and CI read what one run did.

### setup: Setting up a machine

- `never-a-second-store` answers `reliability`: The tool never silently initialises a store, at a default location or elsewhere: two stores at two places is the defect the recorded path exists to prevent. A path that is missing or cannot be reached is reported as an absence.
- `first-run-on-a-machine` answers `errors`: When no store exists at the expected path, the tool says so, naming the path and the operator step that creates the store.
- `attach-is-asked`: When a store is reachable on the machine but not at the derived path, the tool offers to attach it, once, interactively, stating both paths. The operator's affirmation is required, never assumed or inferred, and the attachment is recorded.
- `recorded-path-without-a-directory` answers `reliability`, `errors`: When the path is recorded but its directory does not exist, the tool reports the path and what it expected there, then waits. It means that what lived there is gone, whatever the cause (deleted by hand, lost in a backup, never brought to the new machine); what follows is the operator's decision.

### address: How the store is found

- `key-from-the-main-root`: The store is keyed by the normalised path of the repository's main root, and by nothing else unless `$SCRUMIA_TRACKER_KEY` replaces it (`key-override`), through a deterministic function: any other input would break the one store every worktree sees. The key names a directory under `$CONFIG_LOCAL/tracker/`; it is one per project, derived, and never carried in a versioned file.
- `common-dir-not-toplevel`: The main root comes from `git rev-parse --git-common-dir`, which resolves to the same `.git` from the main checkout, any linked worktree and any directory inside either. It never comes from `--show-toplevel`, which answers the worktree's own root: a different directory, so a different store each time. A module that looked for the store beside the config would find a plausible wrong path in a worktree and never fail.
- `project-name-is-not-the-key`: The key does not come from `<owner>/<repo>`. Two repositories of the same name on one machine are told apart by the second choosing a distinct path under `<id>`, not by a tie-breaker invented by the resolution.

### writing: Writing without losing lines

- `lock-is-an-atomic-mkdir`: A writer takes the lock by an atomic `mkdir` of a sentinel directory under `$STORE/locks/<name>`, holds it for the duration of its write and releases it by removing the directory. It adds no dependency.
- `lock-is-mandatory` answers `reliability`: Every writer takes the lock, always. A write without it is a defect the store does not tolerate: two writers read the file, both rename atomically, the second wins the whole file and the first's appended lines vanish. That lost update is prevented, never accepted, because the ticket file is the source of truth the rest of the store is rebuilt from.
- `log-in-the-file-needs-the-lock`: With the exclusive lock held for the whole read-modify-write, an append-only event log inside the ticket file is permitted: the writer reads the file, appends one event and writes it back atomically. Without the lock it is forbidden, because read-modify-write gives up atomic append.
- `lock-per-record`: A ticket's lock is its own and so is the index's: they do not contend for one global lock, so writes run in parallel as far as their records allow.

### one-machine: Why only one machine

- `one-machine-one-filesystem`: The lock, the atomic append and the `O_EXCL` creation the id allocator relies on hold on one machine and one filesystem, and none holds across NFS, a network share or a container filesystem that mounts remote storage. This is a precondition of the design, met because the store sits on the machine that runs the method, not something it degrades on.

### costs: What this choice costs

- `cost-clone`: Cloning gives no state, on purpose: a clone that needs state attaches an existing store.
- `cost-backup`: Backing up the project does not back up the store, which cannot be rebuilt from the repository, nor the reverse.
- `cost-move`: Moving or renaming the project orphans the store: the new path derives another key. The tool names the absence as on a fresh machine and the operator derives again or attaches.
- `cost-delete`: Deleting the repository does not delete the store, which stays where the method put it.
- `cost-same-name`: Two projects of the same `<owner>/<repo>` on one machine share a key. The collision is reported, never resolved silently: the operator installs them under distinct paths, or attaches an existing store to the second.

## Data

### place

- `store`: The directory outside the repository that holds the tracker's records, indexes, locks and high-water mark. It is not the tracker but the place the tracker writes to.
- `path-key`: `tracker.store` in `.scrumia/config.local.yaml`, for example `/Users/<you>/.local/share/scrumia/tracker`. It is the only key this feature writes in that shared file, and a single scalar: separate keys for the index, locks or journal would invite splitting the store across paths. A later need adds a key under `tracker` without moving the store's root.
- `config-local`: `$CONFIG_LOCAL` is the directory the cascade's layer 3 is read from, set by `--config` or by the project's default (`.scrumia/config.local.yaml` beside `.scrumia/config.yaml`).

## Technical

- `no-app`: No app implements this feature: the store is the implementation.

### setup

- `setup-step`: On a new machine the operator runs `mkdir -p "$(scrumia-extends --print-tracker-key)"` once. The option prints the key without reading it; the tool never creates the path itself. A machine that already holds a store prints the same key, and the operator decides to attach, share or start clean.

### address

- `key-derivation`: `store_key = sha256(canonical(main_root)).hex()[:16]`. Step 1: `git rev-parse --git-common-dir`. Step 2: `cd "$(dirname "$git_common_dir")" && pwd -P`, the canonical absolute path of the main checkout. Step 3: `sha256`, first 16 hexadecimal characters: long enough that two repositories on one machine are very unlikely to collide, short enough for filesystems with different path limits.
- `hash-is-not-security`: The hash is a stable transformation, not a security primitive. A collision is reported and the operator renames one project; the tool does not guess which one wins.
- `key-override`: `$SCRUMIA_TRACKER_KEY`, when set, replaces the derived key, to point a test at a fixture or let two related projects share a store on purpose. Changing the path in the file would also change what the derivation gives; the variable separates the two without editing the file.

### writing

- `taking-the-lock`: `mkdir "$STORE/locks/$ticket_id.lock"` with back-off and bounded retries, then `trap 'rmdir "$lock_dir"' EXIT`.
- `stale-lock-is-detected`: A process that dies holding the lock leaves its directory behind. The next writer, once its small retry budget is spent, detects it by an mtime older than a budget the operator sets with `--stale-lock=T`. The failure is named and the recovery is the operator's choice, never a silent rename.
- `id-allocator-lock`: Ticket ids will be minted from `$STORE/id.highwater`, opened with `open(O_CREAT|O_EXCL)`, which holds one 64-bit integer; each mint reads, increments and writes it under a store-wide lock, `locks/id.lock`, distinct from the per-ticket ones. It is the one value that cannot be rebuilt from the ticket files, and the only place where the store serialises work that otherwise runs in parallel.
- `reader-takes-no-lock`: A reader opens the file without the write lock and sees the old version or the new one, never a mix. The index is the cache that absorbs read latency, and its rebuild from the ticket files restores consistency if it drifts.

### one-machine

- `why-mkdir`: `mkdir` works on every local filesystem a project is likely to find on its home machine, container filesystems where `O_EXCL` varies by host included. Network drives are not supported, and the documentation of the tracker says so.
- `rejected-flock`: `flock(2)` on a file descriptor is rejected: it does not hold across NFS and depends on the filesystem honouring POSIX locks.
- `rejected-lockfile`: An `O_EXCL` lockfile is rejected: same limit on NFS, plus a window between the file's creation and its first byte where the lock is held and the file holds nothing. With `mkdir` the sentinel is the lock.
- `filesystem-requirements`: Beyond the one machine and filesystem: the filesystem honours atomic `mkdir` (local POSIX filesystems do, NFSv3 without `mkdir` semantics does not), and one user identity writes, since the lock directory's permissions are per user.

## Criteria

- `outside-and-addressed-from-the-local-file` (nominal) [AC-1] proves `outside-the-repository`, `path-in-the-local-config`, `path-not-derived`: Given a project whose `.scrumia/config.yaml` carries the composition and whose `.scrumia/config.local.yaml` is gitignored, when this spec is read end to end, then it says that no part of the tracker (ticket files, indexes, logs, locks, high-water mark) is written inside the repository, names `.scrumia/config.local.yaml`, layer 3 of the cascade, as the resolution, and names no environment variable, `$HOME` or project name as the resolution path. Test: none automated. Read the spec.
- `five-worktrees-one-store` (nominal) [AC-2] proves `one-store-for-all-worktrees`, `common-dir-not-toplevel`: Given a main checkout and four linked worktrees, when the store's address is derived from any of the five, then all five derive the same path, through `git rev-parse --git-common-dir`, its parent normalised to one main-root path, and one key under `$CONFIG_LOCAL/tracker/`; the spec names that command as the one to use and `--show-toplevel` as the one not to. Test: none automated. Derive the key from each of the five.
- `a-write-is-seen-everywhere` (nominal) [AC-2] proves `one-store-for-all-worktrees`: Given one of those five writing a transition, when any other reads, then it sees the transition; and after `git worktree remove` on one, the remaining four still derive the same key and see the same store. Test: none automated. Write from one worktree and read from the others.
- `absent-store-is-named` (nominal) [AC-3] proves `first-run-on-a-machine`, `never-a-second-store`: Given a machine where the project has never run and no store under the derived key, when the tool resolves the store's path, then it reports the expected path and the operator step required, the method does not proceed, and no empty store is created at a default location. Test: none automated. Run on a fresh machine.
- `existing-store-is-offered` (nominal) [AC-3] proves `attach-is-asked`, `never-a-second-store`: Given a store at another path of the same machine, reachable by this user, when the tool resolves the store's path, then it offers to attach it, naming both paths and requiring the operator's affirmation; once affirmed, the project's record points at the attached store, and no second store is initialised without the operator knowing. Test: none automated. Run with a store placed elsewhere.
- `writing-discipline-is-stated` (nominal) [AC-4] proves `lock-is-an-atomic-mkdir`, `lock-is-mandatory`, `log-in-the-file-needs-the-lock`: Given the writing discipline, when this spec is read end to end, then the lock is an atomic `mkdir` (an `O_EXCL` sentinel), `flock` and lockfiles appear only as rejected, an event log in the file is permitted with the lock and forbidden without it, the lost update is described as prevented, and a write without the lock is named as a defect with its consequence. Test: none automated. Read the spec.
- `precondition-and-costs-are-stated` (nominal) [AC-5] proves `one-machine-one-filesystem`, `cost-clone`, `cost-move`, `cost-same-name`: Given a reader of the locking and append rules, when they read them, then the one-machine, one-filesystem precondition is stated there as a design precondition that the lock, the atomic append and the `O_EXCL` creation all require, `flock` and lockfiles are rejected on those grounds and not on style, and the costs are listed: cloning, backup, moving or renaming, deleting, and two projects of the same name. Test: none automated. Read the spec.
- `one-mechanism-answered` (nominal) [AC-6] proves `answers-no-lock-only`: Given the three mechanisms of `docs/adr/0008`, when this spec is read for which one it answers, then it says no lock, and says that two writers and no consistency constraint are not answered here and who answers them, and that an unanswered mechanism stops the design. Test: none automated. Read the spec.

## Assessment

- `reliability` (treated): What happens when a writer dies holding the lock is left to a record that is not written yet. Probability 2.
- `security` (irrelevant): The store is on the person's own machine and one user writes to it.
- `personal-data` (irrelevant): The brick says the ticket files hold no personal data: their content is the user's own.
- `accessibility` (irrelevant): The store has no screen.
- `performance` (irrelevant): It holds the tickets of one project on one machine, and no one waits on a large volume.
- `observability` (irrelevant): Nothing runs in the background: a failure shows to whoever is writing.
