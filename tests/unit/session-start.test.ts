// Session start's judges (tools/session-start.mjs; Mario, Post-v1.4.1: a lesson becomes a check). The tool prints
// the six lines a session used to gather by hand, and says of every other chat's worktree whether it can go. What a
// tool cannot read stays the session's: whether an open chat holds a worktree, and what to do with stale work.
// Tables typed by hand; the last test deletes merged branches in a real repository in a temp folder.
import { describe, test } from 'vitest';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

type Tree = { name: string; dirty: boolean; unlanded: number; ageDays: number };
interface SessionStart {
  STALE_DAYS: number;
  queueOf(handoff: string, width?: number): string[];
  judgeWorktree(w: Tree): 'removable' | 'stale' | 'held';
  mergedBranches(merged: string[], held: string[]): string[];
  hooksNote(value: string | null): string | null;
  deployLine(d: { local: string | null; branch: string; head: string; ahead: number | null; behind: number | null; dev: string | null; main: string | null; next: string | null }): string;
}
interface WorktreeDeps { gitFreeEnv(): NodeJS.ProcessEnv }
const TOOLS = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'tools');
const S = (await import(pathToFileURL(join(TOOLS, 'session-start.mjs')).href)) as SessionStart;
const W = (await import(pathToFileURL(join(TOOLS, 'worktree-deps.mjs')).href)) as WorktreeDeps;

describe("another chat's worktree", () => {
  const tree = (over: Partial<Tree>): Tree => ({ name: 'x', dirty: false, unlanded: 0, ageDays: 0, ...over });

  test('clean and landed can go, whatever its age', () => {
    assert.equal(S.judgeWorktree(tree({})), 'removable');
    assert.equal(S.judgeWorktree(tree({ ageDays: 40 })), 'removable');
  });
  test('work in progress is held: uncommitted files, or commits not on origin/dev', () => {
    assert.equal(S.judgeWorktree(tree({ dirty: true })), 'held');
    assert.equal(S.judgeWorktree(tree({ unlanded: 5, ageDays: 2 })), 'held');
    assert.equal(S.judgeWorktree(tree({ unlanded: 1, ageDays: 7 })), 'held', 'seven days is not yet over seven');
  });
  test('unlanded work over seven days old is stale, and is named to Mario', () => {
    assert.equal(S.STALE_DAYS, 7);
    assert.equal(S.judgeWorktree(tree({ unlanded: 1, ageDays: 8 })), 'stale');
    assert.equal(S.judgeWorktree(tree({ unlanded: 1, ageDays: 13 })), 'stale', 'native-this-week, 2026-11-27: one commit, 13 days');
    assert.equal(S.judgeWorktree(tree({ dirty: true, ageDays: 9 })), 'stale');
  });
});

describe('the hooks folder', () => {
  test('the relative .githooks says nothing; a full path or none is named, with the command that puts it right', () => {
    assert.equal(S.hooksNote('.githooks'), null);
    assert.equal(S.hooksNote('/Users/x/TheBig6V2/.githooks'),
      "core.hooksPath is /Users/x/TheBig6V2/.githooks: every worktree runs that folder's hooks, not its own commit's. The rule is the relative path: git config core.hooksPath .githooks");
    assert.equal(S.hooksNote(null), 'core.hooksPath is not set: no hook runs here. Set it once per clone: git config core.hooksPath .githooks');
    assert.equal(S.hooksNote(''), S.hooksNote(null));
  });
});

describe('merged branches', () => {
  test('a chat branch merged into origin/dev that no worktree holds is listed; dev, a held branch and others are not', () => {
    assert.deepEqual(S.mergedBranches(['dev', 'chat/watch', 'chat/ci-and-rules', 'chat/deck', 'main', 'worktree-x'], ['dev', 'chat/ci-and-rules']), ['chat/deck', 'chat/watch']);
    assert.deepEqual(S.mergedBranches([], ['dev']), []);
  });

  test('--clear deletes them in a real repository, and keeps the branch whose work is not on origin/dev', () => {
    const tmp = realpathSync(mkdtempSync(join(tmpdir(), 'ia-session-')));
    try {
      const origin = join(tmp, 'origin.git'), repo = join(tmp, 'repo');
      // The pre-commit hook runs this with git's GIT_* variables set (its index file); the temp repositories are their own.
      const git = (dir: string, ...a: string[]) => execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'core.hooksPath=/dev/null', ...a], { stdio: 'pipe', env: W.gitFreeEnv(), encoding: 'utf8' });
      execFileSync('git', ['init', '-q', '--bare', '-b', 'dev', origin], { env: W.gitFreeEnv() });
      execFileSync('git', ['init', '-q', '-b', 'dev', repo], { env: W.gitFreeEnv() });
      git(repo, 'remote', 'add', 'origin', origin);
      const commit = (file: string) => { writeFileSync(join(repo, file), file); git(repo, 'add', file); git(repo, 'commit', '-q', '-m', file); };
      commit('a');
      git(repo, 'checkout', '-q', '-b', 'chat/landed'); commit('b');
      git(repo, 'checkout', '-q', 'dev'); git(repo, 'merge', '-q', '--ff-only', 'chat/landed');
      git(repo, 'push', '-q', 'origin', 'dev');
      git(repo, 'checkout', '-q', '-b', 'chat/unlanded'); commit('c');
      git(repo, 'checkout', '-q', 'dev');
      git(repo, 'fetch', '-q', 'origin');

      const merged = git(repo, 'branch', '--merged', 'refs/remotes/origin/dev', '--format=%(refname:short)').split('\n').filter(Boolean);
      const gone = S.mergedBranches(merged, ['dev']);
      assert.deepEqual(gone, ['chat/landed']);
      for (const b of gone) git(repo, 'branch', '-D', b);
      assert.deepEqual(git(repo, 'branch', '--format=%(refname:short)').split('\n').filter(Boolean).sort(), ['chat/unlanded', 'dev']);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});

describe('the queue and the deploy picture', () => {
  test("the queue is the lead-in of each entry of the handoff's section 12, and stops at the next section", () => {
    const handoff = ['## 11f. Standing decisions', '- **Not this one.** It is section 11.', '## 12. Open / carried forward',
      '- **ON HOLD (Mario, 2026-12-17): not ruled, not built.** Four items.', 'a line that is not an entry',
      '- **' + 'A long entry that goes on '.repeat(8) + '** and its text', '## Recent sessions (digest)', '- **v1.4.1** — Patch.'].join('\n');
    const q = S.queueOf(handoff, 40);
    assert.deepEqual(q, ['ON HOLD (Mario, 2026-12-17): not ruled,…', 'A long entry that goes on A long entry …']);
    for (const line of q) assert.equal(line.length, 40, 'cut to the width asked for, the mark included');
    assert.deepEqual(S.queueOf('# no section twelve'), []);
  });

  test('the deploy line prints each value as read, and a question mark for one that could not be', () => {
    assert.equal(S.deployLine({ local: '1.4.1', branch: 'chat/x', head: 'a1b2c3d', ahead: 1, behind: 0, dev: '1.4.1', main: '1.4.0', next: '1.4.0 (140) processed' }),
      'DEPLOY   local 1.4.1 (chat/x a1b2c3d, +1/-0 origin/dev)  dev 1.4.1  main 1.4.0  next 1.4.0 (140) processed');
    assert.equal(S.deployLine({ local: '1.4.1', branch: 'chat/x', head: 'a1b2c3d', ahead: null, behind: null, dev: null, main: null, next: null }),
      'DEPLOY   local 1.4.1 (chat/x a1b2c3d, +?/-? origin/dev)  dev ?  main ?  next ?');
  });

  test('the tool reads dev and main out of the remote refs and TestFlight from its own leg, and removes no folder', () => {
    const tool = readFileSync(join(TOOLS, 'session-start.mjs'), 'utf8');
    assert.ok(tool.includes("remoteVersion('refs/remotes/origin/dev')") && tool.includes("remoteVersion('refs/remotes/origin/main')"));
    assert.ok(tool.includes("'testflight.mjs'), 'leg'"));
    assert.equal(/worktree['"`, ]+remove|rmSync|rm -rf/.test(tool), false, 'whether an open chat holds a worktree is the session\'s to read');
  });
});
