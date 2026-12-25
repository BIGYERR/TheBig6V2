# Iron Asylum — standing rules for every agent in this repo

Principles and pointers. A rule a tool can hold is a check (Checks, below); what is written here is what no tool
can decide. The history is `docs/lessons/log.md`; the long record is `IRON_ASYLUM_HANDOFF_1_1.md` (architecture
§3–§8, rulings §11f, open items §12, digest at the tail).

## PRIORITY 1: semantic versioning (Mario, Post-V239). It outranks everything below.
Every version is `MAJOR.MINOR.PATCH`. **Nobody writes or says a future release as `V<N>` or as a bare integer**: not in
chat with Mario, a brief, a ruling, a report, a file or folder name, a script, a commit message, the handoff or memory.
Mario has had to repeat this more than once; a session that makes him say it again has broken this rule.
- **The past is integer, the future is dotted.** Builds 1 to 239 are `V1` to `V239` (each one is v0.N.0; V239 = 0.239.0)
  and keep their tags, digest lines and file names. `Post-V239` is the right label for a pass made after
  V239 and before the first dotted release. Every release from `0.239.1` on is `v<MAJOR.MINOR.PATCH>`. Example: the build
  once called "V240" is `v0.240.0`.
- **Names: a version appears only where a version belongs** (Versioning, below, has the full list): `core/src/version.ts`;
  the tag `v0.240.0`; the commit subject `v0.240.0: <one line>`; the digest line `- **v0.240.0** — …`; the
  release line of a decision entry in `docs/decisions/<feature>.md`; and a scratch copy of a release's body,
  `base_v<previous>.html`, where `<previous>` is the version HEAD carries, never "N-1".
- **Feature files carry no version** (Mario, Post-v0.239.1). Tests are `tests/unit/<feature>.test.ts` and
  `tests/integration/<feature>.test.ts`, snapshots `tests/snapshots/<feature>.json`, rulings
  `docs/decisions/<feature>.md`, measure scripts `tests/measure/<feature>_<question>.js` (`.mjs` when it needs ES modules: `tests/` is CommonJS, Post-v0.262.0; Test layout). No
  `v<version>_rulings/` folder is made. Files written before Post-v0.239.1 keep their names (`tests/measure/v0.240.0_*`).
- **Code** reads, compares and prints a version only through `tests/semver.js` (or `@ia/core`'s `semver`): never `+version`, a
  string compare, `'V'+n` or arithmetic on a version. `SV.tag(v)` prints the label: `V239` for an old build, `v0.239.1` for a new one.
- **Mario picks PATCH, MINOR or MAJOR** before every release (Versioning). Nobody infers it.
- **A future `V<N>` anywhere is a defect.** One found in a brief, a template, a handoff line, a file name or an agent's
  return is corrected to the dotted form before it is used or repeated, and the correction is reported. builder and
  gatekeeper do not load this file, so every agent file and skill carries this section at its top.

### Versioning (hard)
- `VERSION` in `core/src/version.ts` (`MAJOR.MINOR.PATCH`) is the ground truth: three integers. The root
  `index.html`'s `ia-version` meta stays at 1.1.2. Code reads and compares
  versions only through `tests/semver.js` (or `@ia/core`'s `semver`): `parse`, `cmp`, `lookup`, `fromHtml`. Never
  `+version`, a string compare, or arithmetic on a version; a version used with a numeric operator throws on purpose.
- **Before: builds 1 to 239** each carried one integer N. Every one of them is **v0.N.0** (V239 = 0.239.0). Their
  tags stay `V<N>` and their digest lines stay `**V<N>**`, and their files keep their names (`v<N>_rulings/`); never
  rewrite them. Every reader takes a bare integer N as 0.N.0, so bodies
  from git history still parse and compare.
- **After: from 0.239.1 on**, each release bumps exactly one part and zeroes the parts to its right.
  - **PATCH** (0.239.0 → 0.239.1): a bug fix. No new capability, no change to what a program prescribes, no stored-format change.
  - **MINOR** (0.239.1 → 0.240.0): a feature or a feature group, or a ruling that changes what a program prescribes.
  - **MAJOR** (→ 1.0.0): a breaking change (stored data that needs a migration) or a milestone Mario declares. The app
    is pre-1.0 until he says so.
- **Mario picks the bump, every release.** Before the first builder dispatch, the main session asks him PATCH, MINOR
  or MAJOR with `AskUserQuestion`: the recommended option first, every option naming the number it produces and one
  line on why. A bump is never inferred from the queue, the handoff or an earlier chat. A pass that leaves
  `core/src/version.ts` unmoved asks no bump (Mario, Post-v0.262.1): it is a `Post-v<version>` pass, standing
  ruling 1, whatever it changes in the tests, the tools, the docs or the beta app. If the build grows past the
  class he picked, ask again before the meta is written. Never out of order, never two sessions on one number;
  builder writes the number Mario named and nothing else.
- The release version is `core/src/version.ts`'s. The root `index.html` is the old page, frozen at 1.1.2 since the
  delete step, and its `ia-version` no longer moves. The previous version is the release HEAD carries, never "N-1".
  Tag each release once Mario has merged it: `node tools/land.mjs --tag v<version>`.
- **Grep the file, never trust a label.** Filename, chat title, memory and handoff can all lag the artifact.

## Security (Mario, Post-v0.261.3): this repo is PUBLIC, and bots clone it
600+ clones from 120+ cloners in two weeks, with Mario the only human visitor. **Treat every commit as permanently
public**: every branch, tag and pull request ref on GitHub, every commit message, every Actions log and artifact. Deleting
a file does not take it out of history, and a secret that reached GitHub once is burned.
- **Never hardcode** an API key, token, password, private key, connection string or database URL: not in code, tests,
  scripts, docs, the handoff, a measure report, a decision file or a commit message. A test uses an obvious fake
  (`'secret'`, a key it generates itself).
- **Every secret is an environment variable.** Locally `backend/.env` (gitignored; `backend/.env.example` lists every
  setting with placeholder values only), in production Heroku config vars (`backend/scripts/heroku.sh setup`), in CI
  GitHub repository secrets, which only Mario enters (Native). A CI step writes one to disk under `$RUNNER_TEMP`, never
  under the checkout, whose `temp/` is uploaded as a run-log artifact.
- **Never commit `.env` or any file holding a secret** (`.env.*`, `*.p8`, `*.p12`, `*.pem`, `*.key`, `*.mobileprovision`,
  a keychain, `.npmrc`; and anything under `frontends/app/`, which held `build.json` until the delete step). `.gitignore` covers them; never `git add -f` one.
- **Before every commit, read the staged diff (`git diff --cached`, the sources; `index.html` is their build) for
  anything that looks like a credential**: a long random string, a `key`/`token`/`secret`/`password` assignment, a URL
  with `user:pass@`, a `BEGIN … PRIVATE KEY` block. If one is there, stop: unstage it, commit nothing, and tell Mario the
  file and line. Never commit it "to fix in the next commit".
- **The page and the iOS app cannot keep a secret.** Everything in `index.html` or the app bundle is public, whatever
  environment variable it was built from. A key that must stay secret lives behind the backend. A token the athlete's
  own sign in grants lives in the Keychain alone (D354).
- **Known non-secrets, so no session churns on them:** the local dev login admin / asylum (local only: production refuses
  `/admin` until `ADMIN_USER` and `ADMIN_PASSWORD` are Heroku config vars, and production's password is never that one);
  the bug report's Web3Forms access key (a client key Web3Forms publishes for use in page source); the scratch-path UUIDs
  in `tests/measure/`; the tests' fake keys.
- **A secret found in git history** is rotated first, then reported to Mario with its file, commit and service.
  Rewriting history and force-pushing are his call alone, never made without his yes in chat.
- **Mario's own data is not the repo's** (Post-v0.262.4). What is read off his phone, a backup of his or the
  simulator's copy of one reaches a tracked file as counts only: never a program's name, a note, a date or a load
  of his. A script that reads it stays in the scratchpad, and a screenshot of it is never committed (Progress's
  measure read his three programs from a scratch copy and wrote how many charts, rows and entries each draws).

## When something goes wrong (Mario, Post-v1.4.1)
**The first question is what check would have caught it.** Build that check: a test, a hook or a guard in a tool,
red on the commit before it (`node tools/prove-red.mjs`), with a twin that shows it fire. Write prose only for a
judgement no tool can make, in one line, here or in the hat's checklist. The incident goes to `docs/lessons/log.md`
as one entry. A rule in the way is never worked around silently: say so, and the fix is a check or a wording
change Mario approves.

## What this is
The Asylum: an iOS app (Expo and React Native, `frontends/native`) that builds multi-week hybrid strength and cardio
programs from a seeded, deterministic engine (`buildProgram(cfg)` in `core/`). Doctrine: the NSW Physical Training
Guide for test goals, the race plans for race goals (`doctrine/*.txt`, gitignored). The root `index.html` is the old
page, frozen at 1.1.2. Mario is the sole developer, product owner and primary user.

## Roles: four hats, ONE context, no subagents (Mario, 2026-10-12)
Mario: "please stop using multi-agent? our context required is too big and it is much cheaper and efficient to have just 1
context at work at a time ... we do NOT spin up agents like that ever again (unless I explicitly ask for it)".
- **The main session does all the work itself, in this one context.** No subagents, no parallel agents, no agent worktrees,
  unless Mario explicitly asks for one in chat (a chat's own worktree, One chat per worktree, is the chat itself, not an agent). `.claude/settings.json` makes every `Agent`/`Task` launch ask Mario
  first; never ask to launch one on your own initiative.
- **The four roles are hats worn in order, and `.claude/agents/<hat>.md` is each one's checklist: read it when you
  put the hat on.** measure (the before-picture, numbers with denominators, no ruling), coach (what should ship,
  against the measured numbers), builder (narrow edits under `core/` and `frontends/native/`, and the feature's
  tests), gatekeeper (proof).
- **The order binds:** measure, then the ruling written to `docs/decisions/<feature>.md` (Mario concurs on doctrine),
  then the edit, then the proof. **Proof blocks ship:** green CI on the commit Mario releases, each test for a changed
  behaviour red on the previous release, every changed behaviour tested, every diff hunk classified.

## What is Mario's
- **Push only when Mario asks**, with `node tools/land.mjs` from the worktree (local `dev` fast-forwarded and pushed in one step; One chat per worktree), and never wait on CI (Mario, Post-v0.250.0): the push runs the full suite there and Mario reviews it himself; read a run (`gh run list --branch dev --limit 1`, `gh run view <id>`, `gh run download <id>`) only when he asks. **Mario opens every pull request into `main` himself, by hand, after reviewing those results; no agent ever opens one (Mario, Post-V239).**
- The TestFlight lane's seven repository secrets are entered by Mario alone. No agent handles a secret or asks for one in chat.
- **He is asked only for doctrine calls:** which pattern or quality survives, ship or hold, anything that changes his
  own program. Siting, form, test scope, order of work and tooling shape are the session's to decide and record.
- **Everything put to him ships with a recommendation:** what you would do and why, then the strongest
  counter-argument. His decisions are named by ruling (P-ACTIVE, D177), never by a bare number.
- The next chat's prompt waits for the merge, and for his word on the build when the merge put one on his phone; what
  he finds is fixed in the chat that built it. "Skip the phone" gives it at once, the check as its first step.
- A finished chat closes its worktree after that word, never before (`node tools/land.mjs --close`).

## Session rhythm
- Versions are not tied to chats. A compaction is not a stop: re-read the tree (`node tools/session-start.mjs`).
- One chat per worktree: a chat commits on `chat/<work>`, `dev` is the landing strip and only ever holds pushed
  commits, `main` moves only by Mario's pull request, and Heroku deploys `main`.
- Measure before designing. A measure run during a wait is said, stays uncommitted, and is reported in its own turn.
- Design before coding: a ruling with its rationale and its before and after grid, appended to the feature's decision
  file. Coaching correctness outranks technical convenience.
- A ruling is "the next D-code" until its registry line is written. Right before the edit, re-read HEAD, the
  version and the registry: another chat may have shipped.
- Standing ruling 1: a tests-only pass is not a version. `tests: Post-v<version> <one line>` (or `docs:`), no tag,
  a digest line named for what it was.
- Stage by path, never `git add -A`. A golden file in a rebase conflict is regenerated on top of what landed first.
- After a push, post the pull request summary in one fenced block: every commit `land.mjs` printed, one section a
  version or pass, in plain words (what changes for the athlete, the ruling, the proof, what is not seen).

## Checks: what a tool already holds
The why is in each tool's head.
| tool | holds |
|---|---|
| `tools/guard.mjs` (`.githooks/pre-commit`, `commit-msg`) | no secret, no future `V<N>`, no versioned file name, `index.html` frozen, a D-code with its decision file, no taken number, the record agreeing with itself, the subject's version, a golden file moved only with a D-code or `Golden: <why>` |
| `tools/check.mjs` (`.githooks/pre-commit`) | the 60-second check, four lanes; says what ran beside it when it hits its limit |
| the other hooks, `tools/land.mjs` | no commit on `dev`, the `Chat:` trailer, a worktree never pushes, one chat a push, `--tag`, `--close`, the pull request's commits |
| `tools/claims.mjs` | the next free D-code and version across every branch |
| `tools/session-start.mjs`, `tools/worktree-deps.mjs` | the six session-start lines, the deploy picture (`--deploy`), every worktree's state, `--clear`; a worktree's borrowed packages |
| `tools/prove-red.mjs`, `tools/tree-at.mjs` | each changed test on the previous commit's tree, case by case; `--bare` for CI's packages alone |
| `tests/unit/break-lists.test.ts` | every break list's `--check` |
| `tests/unit/handoff-record.test.ts` | header, digest line, registry, the frozen page |
| `tests/sweeps/program-output.test.ts`, `tests/integration/program-shape.test.ts` | any change to what the engine prescribes, or to a program's shape |
| `tests/integration/native-store.test.ts`, `tests/unit/stored-state.test.ts` | stored state the same to the byte |
| `.github/workflows/pipeline.yml`, `tools/ci-proof.mjs`, `ci-restart.mjs` | the full suite on every push to `dev` and pull request; what CI keeps (`CACHE_EPOCH`, "fresh") |
| `frontends/native/scripts/ios.mjs`, `testflight.mjs` | the simulator build (refuses an edit made under it), the kept app, a build that goes up once |
| `tests/measure/native-sim_store.mjs`, `npm run measure` | the simulator's store saved and put back; a measure script run |
| the harness's own guard | a script runs from a scratchpad file; in a worktree git runs alone, paths in full |

## Test layout and proof
- Where a test goes: `tests/unit` pure logic, `tests/integration` programs and screens, `tests/sweeps` the slow
  lattices (CI only), `tests/snapshots` golden files, `tests/maestro` the app's journeys, `tests/measure` measure
  scripts and their reports (`<feature>_<question>`).
- A test file is named for its feature, and a test's name says the behaviour in plain words.
- Shared types and logic come from `@ia/core`, never a copy; new shared logic goes in `core/`.
- Oracles are typed by hand from the ruling, the doctrine or date arithmetic, never asked of the app. Seeds are
  pinned, clock fields stripped, and a program equals itself built twice before it is compared.
- Every behaviour a ruling changes is matched to a named test. Every hunk on `core/`, `frontends/native/` and
  `tests/snapshots/` is classified against the ruling; a removal that was not ruled is a regression.
- A golden file or a walk record (sealed, never edited by hand) moves only by ruling, never to turn a test green. `HALF_MANNY` moves only by
  ruling: coach prints the new digest first and the build must equal it. When a ruling moves program output, run
  every sweep locally, in the background, before the release commit.
- Rulings live in `docs/decisions/<feature>.md`: date, D-code, who ruled, the finding, what changes, what does not,
  the release. A re-ruling is a new entry. A ruling carried unchanged into another frontend keeps its D-code.
- When a measure refutes a ruling's premise, the edit parks and coach re-rules. A test that cannot pass is a measure.
- A declared constant nothing reads gets its assertion wired, not deleted, and is never re-pointed without a `grep -c`.
- An instrument is shown to fire before its silence is read. A count in a record is one a command printed.
- A proving pipeline is `bash -c 'set -eo pipefail; …'`; an empty diff is a failure, not a clean result.
- A command over a minute runs in the background, its output in a file. Temp files go in the scratchpad. The repo
  lives outside iCloud. Never read `index.html`.

## Architecture invariants
- `prog.weeks` is rebuilt from `cfg + seed` on every boot and persisted: `ia_programs` carries the whole grid and
  `refreshProgram` reads it back. It holds no overlays; what the athlete saw is read from `ia_hist_`.
- Week freeze is per day. Injury overlays pierce untrained days only; trained days stay byte-identical.
- `exStoreKey()` / `EX_KEY_ALIAS` is the single writer of `ia_exw_` slug keys.
- Stored state is read and written only through `iaStore` (`core/src/engine/state-store.ts`).
- `cfg` is never mutated by the engine; `buildProgram` is a pure function of `cfg`. Anything computed for one build
  is deleted before the cfg is stored.
- Race sessions are D357's tables (`docs/decisions/race-plans.md`): the source plans with ruled changes. Check it, then
  `doctrine/*.txt`, before calling one a defect. Session names are the app's own (D269). No test asserts taper
  monotonicity, volume ratios or rep ceilings on them.
- Race goals route to the race plans and pin program length; test goals stay NSW. Race day is found by subtype, never
  by position, and alignment counts back from the race (`raceAlignment`).

## Copy rule (Mario, standing)
No mid-sentence hyphens or em-dashes in anything the athlete reads. Short declarative sentences. The app sounds like
a coach. Spec separators inside a prescription (`4×5 — RPE 8`) are structural and exempt. A hyphenated word (warm-up,
single-arm) keeps its hyphen (D321). A label joins its parts with the middle dot, `Run · INT · Planned` (D319), and
reads in sentence case (D263, D320). No user-facing "Nike" strings. Coaching doctrine is in `.claude/agents/coach.md`.

## Files
- `core/` (`@ia/core`: the engine, the stored state, the domain types, the version), `frontends/native/` (The
  Asylum), `frontends/` (the website and the admin), `backend/` (the server only).
- `tests/` (the only suite), `tools/` (the checks; `node tools/logs.mjs` is the first place to look when a run went
  wrong).
- `docs/decisions/` (rulings), `docs/lessons/` (the log), `docs/design/` (the design system), the handoff (one
  digest line a version, folded with the `handoff-update` skill).
- `cd backend && npm run dev`, from this chat's own worktree every time, shows a change and proves nothing.
- A brief to an agent, only when Mario asks for one, carries the ruling and PRIORITY 1 pasted.
