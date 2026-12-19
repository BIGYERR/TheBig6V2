---
name: session-start
description: Verify the canonical Iron Asylum artifact and handoff agree before any work. Run at the start of every session, or when Mario says "session start" / "where are we".
---
**PRIORITY 1 (Mario, Post-V239): semantic versioning.** Every version this skill reads, prints or writes is `MAJOR.MINOR.PATCH` with a lowercase v (`v0.240.0`), never a future `V<N>` or a bare integer. `V1` to `V239` are history and keep their names (V239 = 0.239.0). A future `V<N>` found anywhere is a defect: use the dotted form and report the correction. CLAUDE.md, PRIORITY 1, has the names.

Report the six lines `node tools/session-start.mjs` prints. Do not begin design or edits while it prints a `!` line.

0. **Your own worktree first (One chat per worktree).** If this chat's folder is the main checkout
   (`git rev-parse --git-dir` equals `git rev-parse --git-common-dir`) and the branch is `dev`, run step 1 there
   first (it reads the other worktrees, which a chat inside a worktree cannot), then call `EnterWorktree` on a
   branch named `chat/<work>` for the work Mario has asked for. `EnterWorktree` cuts its branch from `origin/main`
   and names it `worktree-<name>`: before any edit, run `git branch -m chat/<work>` and
   `git reset --hard refs/heads/dev`, and read `git log -1` back as `dev`'s HEAD. Then `node tools/worktree-deps.mjs`
   (it borrows the apps' packages from the main checkout, or names the `npm ci` to run) and `npm ci` in `tests/`.
1. **`node tools/session-start.mjs`** (`--clear` also deletes every `chat/*` branch merged into `origin/dev` that no
   worktree holds; `--no-tests` skips the tests). It prints FILE, HANDOFF, GIT, QUEUE, DEPLOY and TESTS, each read
   from its own source, and a `!` line for anything at odds: a header that lags the file, a version with no digest
   line (a build was dropped: stop and tell Mario), a hooks folder that is not the relative `.githooks`.
2. **The other worktrees it lists are yours to judge.** One it calls REMOVABLE (clean, nothing unlanded) is removed
   only when no open chat holds it: `mcp__ccd_session_mgmt__list_sessions`, each row's `cwd`, and an open chat
   without a check mark whose title names the worktree's work holds it too. Then, from the main checkout,
   `git worktree remove --force <path>` and `rm -rf` on its iOS build folder
   (`~/Library/Caches/iron-asylum-ios/worktrees/<name>`), each as a command of its own. One it calls STALE is named
   to Mario with its branch, each unlanded commit's subject, its age, its size and a recommendation (land it, keep
   the branch and remove the folder, or drop both); nothing is removed until he answers.
3. Uncommitted changes in `index.html` are a red flag (it is frozen): ask Mario before proceeding. A red test is
   reported before any work, never worked around.

When the work touches the engine or what a program prescribes, print the before-picture for the live program:
`bash -c 'set -eo pipefail; cd tests && node --no-warnings measure/program-output_grid.ts --grid' | head -40`

Report, adding to the GIT line what you did in step 2 (`worktrees removed <n>, kept <names>, stale <names>`):
```
FILE     core/src/version.ts  M.m.p  (index.html frozen at 1.1.2)
HANDOFF  header vM.m.p / digest line: present|MISSING
GIT      clean|dirty, HEAD <sha> <msg>, last tag vM.m.p
QUEUE    <§12 ruled-and-unbuilt items, one line>
DEPLOY   local M.m.p (HEAD <sha>, +a/-b origin)  dev M.m.p  main M.m.p  next M.m.p (N) <state>|skipped|none
TESTS    <n> pass, <n> fail (tests/unit, tests/integration)
```
