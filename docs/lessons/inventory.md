# The rules inventory (Post-v1.4.1, 2026-12-17)

Every rule and incident note in `CLAUDE.md`, `.claude/agents/*.md` and `.claude/skills/*/SKILL.md`, each in one
class. This is the list Mario said yes or no to.

**He said yes to every class, and to merging Versioning into PRIORITY 1 with its kept sentences, on 2026-12-18.**
The checks were built first and the prose cut after. What was built differs from the plan below in six places:

- **C2** asks a golden file that changes or is removed for a D-code or a line `Golden: <why>`, and asks nothing of
  one a commit adds: of the last 40 commits that touched `tests/snapshots/`, 14 named no D-code, and 8 of those
  only added files.
- **C4** also runs in the commit guard, on any commit that touches the handoff, core's version or a page in the
  repo root, so a docs commit is read too.
- **C7** also ends each step's whole process group at the limit, so nothing of a stopped check runs on.
- **C11** `--close` checks, removes the iOS build folder and names the last step: removing the folder the session
  stands in stays the session's own (`ExitWorktree`).
- **A thirteenth check**, not in the plan: `tests/unit/rules.test.ts` holds `CLAUDE.md` under 20 KB, PRIORITY 1 and
  Security to their bytes, every pointer to a file that is there, and PRIORITY 1 at the top of every hat and skill.
- **To fit 20 KB**, the lines that belong to one hat moved to that hat's checklist, which is read when the hat is
  put on: coaching doctrine to `coach.md`, break lists to `gatekeeper.md`, the simulator's look to `measure.md`, the
  engineering lines to `builder.md`. Sizes as `wc -c` printed them after the cut: `CLAUDE.md` 19,894; the agent
  files 10,580, 7,157, 8,961 and 10,137; the skills 4,197, 3,559 and 4,365; `docs/lessons/log.md` 29,524.

The tables below are as he read them. Sizes as `wc -c` printed them on 75a62e6:
`CLAUDE.md` 89,964 bytes; the agent files 10,118 (builder), 6,061 (coach), 8,249 (gatekeeper) and 8,721 (measure);
the skills 4,299 (handoff-update), 7,300 (session-start) and 5,176 (ship). The row counts below are counted by a
script from this file's own tables.

| class | meaning | what happens on his yes | rows |
|---|---|---|---|
| KEPT | he ruled it not up for cutting | stays, word for word; a check is added where one can help | 22 |
| ENFORCED | a tool, hook or test already enforces it | the prose becomes one line pointing at the tool | 34 |
| AUTOMATABLE | a check could catch it | the check is built first (red on the commit before, with an always-fire twin), then the prose is cut | 42 |
| JUDGEMENT | no tool can decide it | one line of principle, no incident, no date | 66 |
| OBSOLETE | it names something that is gone | deleted | 24 |

The incident behind a row goes to `docs/lessons/log.md` with its date and its numbers, whatever the row's class. No
session loads that file by default.

Row ids name the source: P priority 1, S security, W what this is, R roles, SR session rhythm, PL pipeline, TL test
layout, PR proof for new work, F friction report, ST standing rulings, V versioning, EI engineering invariants, AI
architecture invariants, CD coaching doctrine, AM answering Mario, CR copy rule, TD token discipline, DC delegation
carry, DM dev mode, N native, FL files; AG the agent files, SK the skills.

## The checks to build (AUTOMATABLE)

Twelve checks replace the 42 AUTOMATABLE rows. Each gets a test that is red on the commit before it, and a twin
that shows it can fire.

| check | what it is | when it runs | rows it replaces |
|---|---|---|---|
| C1 staged guard | `tools/guard.mjs --staged`, called by `.githooks/pre-commit` before the 60-second check. Refuses: (a) a credential in the staged diff, or a staged file whose name is a secret's (`.env`, `*.p8`, `*.p12`, `*.pem`, `*.key`, `*.mobileprovision`, `.npmrc`), with the known non-secrets as its allow list; (b) a future `V<N>` (N of 240 or more) in an added line; (c) a new file under `tests/` or `docs/decisions/` named for a version; (d) any change to the root `index.html`; (e) a D-code registry line that moves with no decision file holding the new D-code; (f) a version or D-code another branch already holds (`tools/claims.mjs`) | every commit, under 1 s | S4 S5 P1 P7 P4 FL1 SR4 SR5 V5c |
| C2 message guard | `tools/guard.mjs --message`, a new `.githooks/commit-msg`. Refuses: a subject that names a version when `core/src/version.ts` did not move, or does not name the one it moved to; a future `V<N>` in the message; a changed golden file or walk record (`tests/snapshots/**`) with no D-code in the message | every commit | P3 ST1 SR11b TL6 TL8b ST5b |
| C3 break lists | `tests/unit/break-lists.test.ts`: every `tests/measure/*_breaks.mjs` answers `--check`, and every break's text is in its file once. Measured: 23 lists, about 5,800 breaks, 3 s for all | the 60-second check, CI | EI7f EI7g EI11a |
| C4 the record | `tests/unit/handoff-record.test.ts`: the handoff's header names core's version; exactly one digest line holds it; the D-code registry's "highest" and "next free" agree; the repo root holds one HTML file, and its `ia-version` is 1.1.2 | the 60-second check, CI | V1b V9 SK-S1 SK-S2 SK-S3 SK-H7 |
| C5 session start | `node tools/session-start.mjs`: prints the six report lines (FILE, HANDOFF, GIT, QUEUE, DEPLOY, TESTS), each read from its own source, and for every other worktree whether it is clean and landed, how old its work is and how big it is. `--clear` removes the merged branches no worktree holds. It removes no folder: whether an open chat holds one is the session's to read | session start, after a push, after a merge | SR6 SR17 SK-S0b SK-S0c SK-S0d SK-S4 SK-S5 SK-S6 PL3b |
| C6 prove red | `node tools/prove-red.mjs <previous> <test files>`: makes the previous commit's tree (`tree-at.mjs`), runs the changed test files there and prints, per file and per test, one of: fails there (proved), passes there (vacuous), cannot load because a module it imports is not in that commit (proved by `git cat-file -e`, named). `--bare` runs them on this checkout's files with the tests' packages alone, as CI's tests job has them | the gatekeeper hat, before a release commit | PR2 PR2b PR2c PR2d PR2e PR2f EI19 EI21 AG-G-B SK-SHIP-B |
| C7 the check says why | `tools/check.mjs`: when it hits its limit it names what was running beside it (a booted simulator, other Vitest or TypeScript processes, the load) and what to do; it warns at the start when a simulator is booted. A change to `.github/` runs the tests lane (three test files read the pipeline) | the 60-second check | PL5 PL5b PL5c |
| C8 no edit under a build | `frontends/native/scripts/ios.mjs`: the digest of `src/`, `index.ts` and core is read when a simulator build starts and when it ends; a difference fails `sim` and says to build again | every simulator build | N4 |
| C9 the simulator's store | `tests/measure/native-sim_store.mjs save / restore / seed`: stops the app, reads the data container's path afresh, copies the store aside or back (its `-wal` and `-shm` removed) and prints the hash each time; `restore` refuses when the hash it puts back is not the one it saved | the simulator's look | N9 N9b N9c N9d |
| C10 measure runs | `npm run measure -- <script>` in `tests/package.json`, with the resolver the Expo app's imports need | measure scripts | EI15 AG-M1b |
| C11 landing says more | `tools/land.mjs`: after the push it prints the commits the pull request will carry (`origin/main..origin/dev`), the summary's skeleton; `--close` removes a finished chat's worktree, its branch and its iOS build folder, and refuses unless the tree is clean and nothing is unlanded | push, the chat's end | SR16b PL3 |
| C12 CI proves itself | built in Part A of this pass: `ios.mjs build --prove-bundle`, `tools/ci-proof.mjs verdict`, `tests/unit/ci-proof.test.ts` | CI | (new rules, written as checks from the start) |

## KEPT: not up for cutting (22 rows)

Recommendation: keep every word, and add the check named. Strongest case against: PRIORITY 1 and Versioning say the
same thing twice (rows P and V below); merging them would save about 2.5 KB and risks nothing if every sentence
survives. I recommend that merge and list it as a question, since it touches protected text.

| id | rule | check added | incident |
|---|---|---|---|
| P1 | every version is `MAJOR.MINOR.PATCH`; a future release is never `V<N>` or a bare integer | C1b, C2 | Mario repeated it more than once (Post-V239) |
| P2 | the past is integer (`V1` to `V239`), the future dotted; `Post-V239` is the label between | none | |
| P3 | a version appears only where a version belongs (the list) | C2 for the commit subject | |
| P4 | feature files carry no version | C1c | Post-v0.239.1 |
| P5 | code reads a version only through `tests/semver.js` | already: a numeric operator on a version throws, `tests/unit/semver.test.ts` | |
| P6 | Mario picks PATCH, MINOR or MAJOR before every release | none: his call | |
| P7 | a future `V<N>` anywhere is a defect, corrected and reported; every agent file and skill carries the section | C1b | |
| S1 | the repo is public and bots clone it: every commit is permanent | none | 600+ clones, 120+ cloners in two weeks |
| S2 | never hardcode a key, token, password or connection string; a test uses an obvious fake | C1a | |
| S3 | every secret is an environment variable; a CI step writes one under `$RUNNER_TEMP` | none | |
| S4 | never commit `.env` or a file holding a secret; never `git add -f` one | `.gitignore` today; C1a by file name | |
| S5 | read the staged diff for a credential before every commit; stop and tell Mario | C1a does the reading on every commit; the rule stays | |
| S6 | the page and the app cannot keep a secret | none | |
| S7 | the known non-secrets | they become C1a's allow list | |
| S8 | a secret found in history is rotated, then reported; rewriting history is Mario's call | none | |
| S9 | Mario's own data reaches a tracked file as counts only | none | Post-v0.262.4 |
| R1 | no subagents unless Mario asks | already: `.claude/settings.json` asks him on every launch | Mario, 2026-10-12 |
| SR13 | Mario opens every pull request into `main` himself | already: `.githooks/pre-push` | Post-V239 |
| N2c | no agent handles a secret or asks for one in chat; only Mario enters the seven | none | |
| V2 to V4, V7, V8 | the Versioning section: ground truth, the two eras, the three bump classes, the names, the tag | see the merge question | |
| V5 | Mario picks the bump, by `AskUserQuestion`, recommendation first; a pass that leaves the version unmoved asks none | none | Post-v0.262.1 |
| SR12 | push only when Mario asks, with `tools/land.mjs`; never wait on CI | already: the push hook | Post-v0.250.0 |

## ENFORCED: a tool already does it (34 rows)

Recommendation: cut each to a one-line pointer. Strongest case against: a pointer tells a session the tool exists
but not why, so a session that finds the tool in its way has less to stop it working around it. The log keeps the
why, and each tool's own head comment already carries it.

| id | rule | enforced by | incident |
|---|---|---|---|
| SR2a | a chat never commits on local `dev` | `.githooks/pre-commit` | 2026-11-08: one chat's push carried another's release |
| SR2b | every commit carries its `Chat:` trailer | `.githooks/prepare-commit-msg` | |
| SR2c | a push of `dev` carries one chat; `land.mjs` refuses while `dev` holds unpushed commits | `.githooks/pre-push`, `tools/land.mjs`, `tests/unit/landing.test.ts` | V238's final hash went red on another session's files |
| PL2 | a worktree never pushes; only local `dev` and tags reach GitHub | `.githooks/pre-push` | Post-V239: `dev` forked, 4 ahead and 3 behind |
| SR14 | a merged release is tagged with `land.mjs --tag`, which refuses a commit that is not that version on `main` | `tools/land.mjs` | Post-v0.261.5: a worktree could make the tag and not push it |
| SR5b | the next D-code and version are read across every branch | `tools/claims.mjs`, `tests/unit/claims.test.ts` (C1f runs it at commit) | Post-v0.259.4: D281 and 0.259.3 were already held; v0.254.0's D265 |
| PL4 | local proof is 60 seconds, hard, in four lanes, on every commit | `tools/check.mjs`, `.githooks/pre-commit` | |
| PL6a | a worktree borrows the main checkout's packages, package by package; a `file:` package is its own | `tools/worktree-deps.mjs`, `tests/unit/worktree-deps.test.ts` | Post-v0.259.1, Post-v0.261.0 |
| PL6c | a landing names each folder whose lockfile changed and the `npm ci` to run | `tools/land.mjs` | Post-v0.262.0: the widget plugin |
| PL7 | the full suite runs in CI on every push to `dev` and every pull request | `.github/workflows/pipeline.yml` | |
| PL1c | `main` changes only by a pull request from `dev` whose checks passed | branch protection, the `PR source is dev` job | |
| EI12 | a session that adds or removes a file under `frontends/native/src` runs the whole of unit and integration | the pre-commit check runs both whole when the app changes | Post-v0.262.4, Post-v0.263.0 |
| EI6a | a test file that registers no tests is a failure | Vitest fails a file with no test | Post-v0.239.1: four files ran green without their lattices |
| TL8a | a walk record is never edited by hand | each test's entries carry a seal (`tests/support/walk-tape.ts`, `tests/unit/walk-tape.test.ts`) | the walkers' freeze |
| TL4b | a field the engine adds, drops or retypes turns a test red | `tests/integration/program-shape.test.ts`, its sweep | |
| TL2 | every test is strict TypeScript run by Vitest; `tests/` is its own package | `tests/package.json`, the type check in every lane | |
| AI4 | stored state is read and written only through `iaStore`; a change leaves every golden record the same to the byte | `tests/integration/stored-state.test.ts`, its sweeps, `tests/sweeps/data-backup.test.ts` | v0.261.2 |
| TL1e | any change to what the engine prescribes shows as a reviewable diff | `tests/sweeps/program-output.test.ts`, the 864-config lattice | |
| V2b | a copy of the version rule outside the repo must agree with `tests/semver.js` | the backend's own test loads both | |
| V6 | a build goes up to TestFlight once | `frontends/native/scripts/testflight.mjs gate`, `tests/unit/native-testflight.test.ts` | D288, D347 |
| N2a | the lane skips, green, while any secret is unset or the merge changed no file of the app | the same gate | |
| N2b | the lane's wiring: three jobs, seven secrets, the gate told only whether each is set | `tests/unit/native-testflight.test.ts` | |
| N3a | `ios/` is generated and never committed | `.gitignore` | |
| N3b | a fast simulator build skips prebuild only while `ios/` is current | `scripts/prebuild-stamp.mjs`, `tests/unit/native-shell.test.ts` | Post-v0.262.1 |
| EI1 | a script for an interpreter runs from a file, never piped in or as a long heredoc | Claude Code's own guard refuses the command | Post-v0.260.0, Post-v0.262.4, Post-v0.263.0: about ten refusals in one session |
| EI2b | in a worktree, a compound command it cannot read through is refused | the same guard | Post-v0.257.0, Post-v0.261.2, Post-v0.262.0 |
| EI27b | which of the app's files read the date, and which write | `tests/unit/native-shell.test.ts` lists them by rule | |
| CR1b | a dash between words in the injury sheet's lines | `tests/unit/change-sheet-model.test.ts` | D321 |
| SR15d | the run a next-chat prompt names is the one the leg prints | `testflight.mjs leg` prints the run | Post-v0.262.4: a prompt named the Pages build's run |
| FL-hooks | hooks are on per clone (`git config core.hooksPath .githooks`) | a worktree carries the hooks of its commit | |
| DM1 | the dev container rebuilds what is saved and reloads the page | `backend/scripts/dev-watch.ts`, `backend/README.md` | |
| TL3 | how to run the tests and the type check | `tests/package.json` scripts | |
| PR8b | every legacy gate row was mapped or dropped for a written reason | `docs/test-migration.md` | |
| PL-CI | what CI keeps between runs and how to clear it | the pipeline file's head, `tools/ci-proof.mjs` | Part A of this pass |

## AUTOMATABLE: build the check, then cut the prose (42 rows)

Recommendation: build all twelve checks. The two that pay most are C3 (three paragraphs of break-list procedure
become a 3-second test that every commit runs) and C6 (six incident notes about the previous-release proof become
what one command prints). Strongest case against: C5, C9 and C11 are tools a session has to remember to run, so
they move the rule from "remember the steps" to "remember the command", which is smaller but not nothing; and
twelve tools are twelve things to keep working. If you want fewer, I would drop C9 (the simulator's store) first:
it cannot be tested end to end without a simulator.

| id | rule | check | incident |
|---|---|---|---|
| SR4 | a D-code travels with its decision file, in one commit | C1e | v0.250.0 carried the D258/D259 line while `speed-work.md` stayed untracked |
| SR5 | never name a D-code before it is in the registry; read it with `claims.mjs` as the file is written | C1f | Post-v0.254.0, Post-v0.259.4 |
| V5c | a number another chat took first: take the next of the class, and say so | C1f names who holds it | Post-v0.259.4: 0.259.3 shipped as 0.259.4 |
| FL1 | `index.html` is frozen and never edited | C1d | the delete step, v1.3.0 |
| ST1 | a tests-only pass is not a version: `tests: Post-v<version> …`, no tag | C2 | |
| SR11b | the commit subject is `v<version>: <one line>` | C2 | |
| TL6 | a snapshot moves only when a ruling moves program output; never regenerated to turn a test green | C2: a changed golden file names its D-code | |
| TL8b | a walk record is regenerated only when a ruling moves what the app shows | C2 | the walkers' freeze |
| ST5b | a HALF_MANNY digest moves only with its ruling | C2 | standing ruling 5 |
| EI7f | a break list written earlier is read against the code before it runs again (`--check`) | C3 | Post-v0.263.0: a break whose text had been gone since the swap sheet's session |
| EI7g | a session whose edits change a file an older list names runs that list's `--check` before its commit | C3 | Post-v0.262.4: 8 of the session sheet's 256 breaks, found only after the build |
| EI11a | a session that changes a line other features' tests name runs every older list's `--check` first | C3 | Post-v0.263.0: 18 breaks of five older lists |
| V1b | the root `index.html`'s `ia-version` stays 1.1.2 | C4 | |
| V9 | a version with no digest line means a build was dropped | C4 | |
| SK-S1 | session start step 1: the version on disk, and exactly one HTML file in the root | C4, C5 | |
| SK-S2 | step 2: the version the handoff claims (and the grep that printed nothing from a script) | C4, C5 | Post-v0.262.4: `[^\n]` in the system's grep |
| SK-S3 | step 3: the digest line for that version | C4, C5 | |
| SK-H7 | handoff-update element 7: one digest line, counted with its em-dash | C4 | |
| SR6 | session start confirms the version, the handoff and the deploy picture | C5 | |
| SR17 | the deploy picture: local, `dev`, `main` and TestFlight, each from its own source, never one inferred from another | C5 prints the block | |
| SK-S0b | session start clears finished worktrees: the three conditions, from the main checkout | C5 reports two of the three; the open chats are the session's to read | Post-v0.263.0: the Profile page's chat could not read the GPS chat's files |
| SK-S0c | then deletes merged `chat/*` branches no worktree holds | C5 `--clear` | 2026-11-27: twenty-seven merged branches |
| SK-S0d | then names work more than 7 days old that no chat holds | C5 | 2026-11-27: `native-this-week`, 13 days, 4.1 GB |
| SK-S4, S5, S6 | steps 4 to 6: git state, the deploy picture, the feature tests | C5 | |
| PL3b | session start removes other finished worktrees and their iOS build folders | C5 | 2026-11-24: twenty-five worktrees, 58 GB, Docker stopped |
| PL3 | a finished chat closes its worktree, only when the tree is clean and nothing is unlanded | C11 `--close` | Post-v0.263.0: the cardio goals chat closed at the merge, before the phone |
| SR16b | every push ends with the pull request summary of `origin/main..origin/dev` | C11 prints the commits; the words stay the session's | Post-v0.259.3 |
| PR2 | each new or changed test fails on the previous commit, on a copy of its tree | C6 | Post-v0.260.0: assembled by hand, the copy took four tries |
| PR2b | a new file that cannot load there fails by construction; `git cat-file -e` is the proof | C6 prints it | Post-v0.257.0 |
| PR2c | a test added to an existing file for a module that release lacks is proved the same way | C6 | Post-v0.261.4: 17 of 19 tests |
| PR2d | a file whose wiring also changed fails there whole: prove each changed assertion on that tree too | C6 names the file as "fails whole" | Post-v0.261.0 |
| PR2e | when it cannot load at all, the changed assertions are copied alone and run on both trees | C6 names it; the copying stays by hand | Post-v0.262.4: six assertions |
| PR2f | a file whose wiring alone changed proves nothing new and needs no run | C6 names it | Post-v0.261.8 |
| EI19 | a new test that reads another package's folder is run once where that package is not installed | C6 `--bare` | Post-v0.262.0: three files green locally, red in CI |
| EI21 | run every new or changed test against the previous release first | C6 | |
| AG-G-B, SK-SHIP-B | the gatekeeper's and the ship skill's step B, the same case law twice | C6 | |
| PL5 | the 60-second check runs alone, never beside the sweeps, a break check or a simulator build | C7 names what ran beside it | Post-v0.262.3 |
| PL5b | after a check that hit its limit, wait until its test processes have ended | C7 | Post-v0.263.0: hit the limit twice, passed in 49.8 s on a quiet Mac |
| PL5c | the check runs with no simulator booted | C7 | Post-v0.263.0: a Live Activity at 95% of a core for two hours; 57.3 s booted, 37.9 s shut down |
| N4 | no file under `frontends/native` or `core` is edited while its simulator build runs | C8 | Post-v0.262.2: two helpers moved during a build |
| N9, N9b, N9c, N9d | the simulator's store is saved aside before the first build, a test phone's keys written, the copy put back with both hashes named; the container's path is read again after every install | C9 | Post-v0.262.4; Post-v0.263.0: three builds, three paths; 3 of 36 keys changed by a launch |
| EI15, AG-M1b | a measure script that imports the Expo app's files runs under node with a resolver | C10 | Post-v0.262.3 |

## JUDGEMENT: one line each (66 rows)

Recommendation: keep each as one line with no story and no date. Strongest case against: several of these lines
were written because the one-line version had already failed once ("measure first" existed before the measure that
ran ahead of its turn). The answer under the new rule is that a line which keeps failing is a check nobody has
found yet, not a longer paragraph.

| id | the line that stays | what goes to the log |
|---|---|---|
| W1 | what the app is: an iOS app that builds hybrid programs from a seeded, deterministic engine; NSW for test goals, the race plans for race goals; Mario is developer, owner and first user | the delete step's history |
| R2 | four hats in one context, in order: measure, coach, builder, gatekeeper; the ruling is written before the edit | |
| R3 | proof blocks ship: green CI on the released commit, each changed-behaviour test red on the previous release, every changed behaviour tested, every hunk classified | |
| SR1 | versions are not tied to chats; a compaction is not a stop: re-read the tree before the next step | |
| SR3 | a rebase conflict in a golden file is regenerated on top of what landed first, never resolved by hand | |
| SR7 | measure before designing; a measure run during a wait stays uncommitted and is reported in its own turn | Post-v0.262.2, 0.262.3, 0.262.4 |
| SR8 | design before coding: a ruling with its rationale and its before and after grid, appended to the feature's decision file; coaching correctness outranks convenience | |
| SR9 | right before the edit, re-read `HEAD`, the version and the registry: another chat may have shipped | V202 |
| SR11 | stage by path, never `git add -A` | Post-V238 |
| SR15 | the next chat's prompt waits for the merge, and for Mario's word on the build when the merge put one on his phone; what he finds is fixed in the chat that built it | Post-v0.261.7, Post-v0.263.0 |
| SR15b | "skip the phone" gives the prompt at once, with the check as its first step | |
| PL1 | a chat commits on `chat/<work>`; `dev` is the landing strip; `main` is Mario's pull request; Heroku deploys `main` | |
| PL6b | a chat that adds a package removes the borrowed folder and installs its own first | Post-v0.262.0 |
| TL1 | where a test goes: `unit` pure logic, `integration` programs and screens, `sweeps` the slow lattices (CI only), `snapshots` golden files, `maestro` the app's journeys | |
| TL4 | shared types and logic come from `@ia/core`, never a copy; new shared logic goes in `core/` | |
| TL5 | a test file is named for its feature; a test's name says the behaviour in plain words | |
| TL7 | when a ruling moves program output, run every sweep locally before the release commit | v0.250.0: two sweep censuses went red in CI |
| TL8c | a walk record holds nothing the next release changes (the version, the date, the machine) | Post-v1.1.0 |
| PR3 | every behaviour a ruling changes is matched to a named test | |
| PR4 | every hunk is classified against the ruling; a removal that was not ruled is a regression | |
| PR5 | oracles are typed by hand from the ruling, the doctrine or date arithmetic; seeds pinned, clocks stripped, a program equal to itself before it is compared | |
| PR6 | rulings live in `docs/decisions/<feature>.md`: date, D-code, who ruled, the finding, what changes, what does not, the release; a re-ruling is a new entry | |
| PR7 | a ruling carried unchanged into another frontend keeps its D-code | Post-v0.262.0, D286 |
| ST3 | a declared constant nothing reads gets its assertion wired, not deleted, and is never re-pointed without a `grep -c` | |
| ST5 | `HALF_MANNY` moves only by ruling; coach prints the new digest before the build, and the build must equal it | |
| ST7 | when a measure refutes a ruling's premise, the edit parks and coach re-rules; a test that cannot pass is a measure too | V221, D177 |
| ST8 | Mario is asked only for doctrine calls: what survives, ship or hold, anything that changes his program | |
| V10 | grep the file, never trust a label | |
| EI2 | a pipeline that proves something is `bash -c 'set -eo pipefail; …'`; an empty diff is a failure, not a clean result | |
| EI4 | a count written into a record is one a command printed; a sum names its parts | Post-v0.262.4: "143 files" |
| EI7a | a slow check runs its fast half first, in the background, in parts | Post-v0.261.2, 0.262.2, 0.262.3 |
| EI7b | a new break list runs one part first; what it lets through is closed before the whole set runs | Post-v0.262.4: 139 breaks ran whole twice |
| EI7c | a break that turns nothing red is read before a test is written for it | |
| EI7d | a break taken off a list is replaced in place; copies of a stopped run are made again | Post-v0.263.0 |
| EI8 | a break list for a screen is written after the screen's look is settled | Post-v0.263.0: the recording screen's eleven fixes |
| EI9 | before a break list runs, read the tests for the five kinds of gap: sorted input, a condition taken one way, an edge value never fed, data no walk makes, a line no test reads | Post-v0.262.4: Progress, 8 of 213 |
| EI10 | a walk counts each kind of thing its screen can draw, read off the model's builders, with a floor for each | Post-v0.262.4: seven of eight run cards drawn by no walk |
| EI11 | new behaviour is wired beside the lines other features' tests name, not through them | Post-v0.263.0: the live bar, 13 assertions |
| EI13 | an instrument is shown to fire before its silence is read | Post-v0.261.5, Post-v0.262.0: the Swift symbol search |
| EI14 | a walk that holds a copy of what the app holds says so; two results that differ only by a fresh process point at something shared | Post-v0.262.3 |
| EI17 | a screen built when its tab opens loses what it held: test leaving and coming back | Post-v0.263.0: the Bugs tab |
| EI18 | a value out of another realm is compared as text or JSON | Post-v0.262.4 |
| EI24 | a control the website or the admin loses is grepped for in `tests/e2e` | Post-v0.258.1; the Docker prune note |
| EI25 | a test of an all or nothing write refuses after a write the undo must take back | Post-v0.261.8 |
| EI26 | a harness stub that accepts a callback must be able to run it | |
| EI27 | code that times work reads `performance.now()`, never `Date.now()`; a journey waits for what a tap changed | Post-v0.262.0: 865 builds as one block |
| EI29 | in a rename, a map keyed by the old names is rewritten last; no alias maps to itself | |
| EI30 | a conditional write with no else is a latch; a claim sits on the item it describes | |
| EI31 | pool and post-filter reason about a movement through the same lens | |
| EI32 | strip comments before any "is this token gone" scan | |
| EI33 | prove a reported bug at the reporter's seed, on the simulator, on a copy of his backup | D279 |
| EI35 | a Python edit script uses literal bytes | |
| EI36 | temp files go under the session's scratchpad | |
| EI37 | the repo lives outside iCloud | 2026-10-12 |
| AI1 to AI3, AI5 to AI8 | the architecture invariants as they stand: `prog.weeks` rebuilt and persisted, the per-day freeze, `exStoreKey`, a pure `buildProgram`, verbatim race sessions, routing, `raceAlignment` | V202's measure |
| CD | the coaching doctrine section, as it stands (ten lines) | |
| AM | every question to Mario ships with a recommendation, then the strongest counter-argument; decisions are named by ruling, never by a bare number | V220 |
| CR | the copy rule, as it stands | |
| TD | run a long command in the background, its output in a file; never read `index.html`; grep first | |
| DC | a brief to a builder or gatekeeper agent, only when Mario asks for one, carries the ruling and the standing lines | |
| DM2 | dev mode shows and proves nothing; start it from this chat's own worktree every time | Post-v0.263.0 |
| N5 to N8 | the simulator: booted by the panel's attach alone; a tap's result is read from the second screenshot; taps go one at a time; a motion is read from its frames against a control; a bug is proved with a drag that rests | Post-v0.262.3, 0.262.4, 0.263.0 |
| N10 to N14 | a new screen is measured against its reference before Mario's phone sees it: every screen read before the first setting changes, the pictures looked at as pictures, a look build's force taken out before the simulator is read as the code | Post-v0.263.0: the cardio goals step built seven times |
| N16 | a mockup of a system surface is drawn after the simulator has shown what iOS does with it | Post-v0.263.0: the rest clock |
| FL | the files list, cut to what is not obvious from the tree | |
| F-new | when something goes wrong, the first question is what check would have caught it; build that check; write prose only for a judgement no tool can make, one line | replaces the friction report's "the fix is a wording change" |

## OBSOLETE: it names something gone (24 rows)

Recommendation: delete all 24. Strongest case against: three of them (EI16, EI34, N15) describe traps of holding a
second frontend equal to a first, which will matter again if a web or Android frontend is ever built. The log keeps
them for that day.

| id | rule | what is gone |
|---|---|---|
| SR3b | `index.html` is regenerated after a rebase, never resolved by hand | nothing builds it; it is frozen |
| SR17b | Pages can report `built` while several commits behind | Pages serves the frozen page; the deploy picture left it out at the delete step |
| TL8d | a walk keeps the start it had; a tally is counted after its comparison; the hand-change script | the freeze is done; the records are sealed |
| TL8e | a test of the old page moves to `<feature>-page.test.ts`, plan RETIRE | the page's tests went at the delete step |
| PR8 | the legacy gate suite is gone | it has been gone since Post-v0.239.1; the sentence only says so |
| F1 | the friction report | replaced by F-new, on Mario's word |
| ST2, ST4, ST6 | standing rulings 2, 4 and 6, kept as "retired" placeholders | the gate suite and subagents |
| EI6b | count a ported file's tests against the original | the port ended at phase 3 |
| EI16 | a walk equal to the bare page asks whether an Angular screen provides each function | the Angular screens and the page |
| EI20 | a check that searches a binary is shown to find what is there | the same rule as EI13, said twice |
| EI22, EI23 | every hunk classified; pin the seed | the same rules as PR4 and PR5, said twice |
| EI28 | Angular screens draw at their next change detection | the app's Angular screens |
| EI34 | `let` and `const` do not land on the VM context; `navigator` needs `defineProperty` | the page's VM harness; `tests/support/core-engine.ts` carries the note where it is used |
| AI9 | zoom-locked viewport, no service worker | the PWA |
| N1 | the old app's iOS lanes went at the delete step | they went |
| N15 | a stand-in for one of WebKit's controls is tried in Safari first, every clause typed | the migration is complete: nothing stands in for WebKit now |
| N10b | today's markup drawn by WebKit as the reference for a new screen | there is no "today's app" to hold the Expo app equal to |
| AG-B1 | builder: "era-row keys", the scratch baseline `base_v<previous>.html` | the gate suite, the page |
| AG-B2 | builder and standing ruling 6: slices of four edits, the watchdog that killed long briefs | subagents (V192, V193) |
| AG-G1 | gatekeeper: "never modify `index.html`, its source files" | its sources |
| AG-M1 | measure, mode A: a phone bug is reproduced on the app's web bundle in Safari | the web bundle went at the delete step; `CLAUDE.md` already says so |
| AG-M2 | measure: "create them with a Bash heredoc" | it contradicts EI1: a script is written with the Write tool |
| SK-H3 | handoff-update element 3: promote a lesson to the handoff's section 10b | replaced by F-new: name the check, and the incident goes to the log |
| DM1b | the description of what the dev container mounts and writes | `backend/README.md` holds it |

## What this adds up to

`CLAUDE.md` after the cut, by the lines that stay: the 22 KEPT rows as they are (about 9 KB), 34 pointers, 66
one-line judgements, the files list. My estimate is 17 to 19 KB against the 20 KB target, and I will report the
size a command prints, not this estimate.

Out of scope, and the same disease: the handoff's section 10b, "Standing lessons", is about 325 lines of the same
kind of incident prose. It is not loaded by default the way `CLAUDE.md` is. I recommend a later pass, not this one.
