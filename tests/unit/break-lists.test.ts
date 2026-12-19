// Every break list still names code that is there (Mario, Post-v1.4.1: a lesson becomes a check).
//
// A break list (tests/measure/<feature>_breaks.mjs) names lines of the app by their text: each break is one text,
// found exactly once in its file, and what it becomes. An edit to the app can change a line an older list names, and
// the list then breaks nothing while it reads as proof. Three sessions found that late (Post-v0.262.4: 8 of the
// session sheet's 256 breaks; Post-v0.263.0: 18 breaks of five older lists, and one text gone for two sessions), and
// each wrote a paragraph asking the next session to remember `--check`. This file runs it instead: every list's
// `--check`, on every commit that touches the app, the tests or the tools.
//
// This file guards behaviour that must not change: every list was clean on the commit before it too, so its first
// test passes there. Its second test is what shows the check can fire.
import { describe, test } from 'vitest';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const TESTS = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Runs `--check` on every break list in a `tests/measure` folder and answers each list's name, exit code and output. */
async function checkLists(measure: string): Promise<{ list: string; code: number; out: string }[]> {
  const lists = readdirSync(measure).filter((f) => f.endsWith('_breaks.mjs')).sort();
  return Promise.all(lists.map((list) => new Promise<{ list: string; code: number; out: string }>((done) => {
    execFile('node', [join(measure, list), '--check'], { cwd: dirname(measure), maxBuffer: 64 * 1024 * 1024 }, (err, stdout, stderr) => {
      const code = err ? (typeof err.code === 'number' ? err.code : 1) : 0;
      done({ list, code, out: stdout + stderr });
    });
  })));
}

describe('the break lists', () => {
  test('every list answers --check, and every break it holds names a text that is in its file once', async () => {
    const rows = await checkLists(join(TESTS, 'measure'));
    // 23 lists when this was written; a floor, so a folder that moved cannot pass by holding none.
    assert.ok(rows.length >= 23, 'found ' + rows.length + ' break lists');
    const stale = rows.filter((r) => r.code !== 0);
    assert.deepEqual(stale.map((r) => r.list + '\n' + r.out.split('\n').filter((l) => !/^ok\b/.test(l.trim()) && l.trim()).slice(0, 12).join('\n')), [],
      'a break whose text is gone, or is there twice, is pointed at the code as it stands, with its rule unchanged');
    for (const r of rows) assert.ok(r.out.trim() !== '', r.list + ' printed nothing: a list that checks no break is not a check');
  }, 30_000);

  test('the check fires: one line of the app changed under a list turns that list red, and no other', async () => {
    const tmp = realpathSync(mkdtempSync(join(tmpdir(), 'ia-breaks-')));
    try {
      // A copy of the smallest list and of the five files it names, with one of its texts changed in the copy.
      const list = 'maestro-flows_breaks.mjs';
      mkdirSync(join(tmp, 'tests', 'measure'), { recursive: true });
      cpSync(join(TESTS, 'measure', list), join(tmp, 'tests', 'measure', list));
      const files = ['src/wizard/wizard-screen.ts', 'src/deck/deck-writes.ts', 'src/day-detail/cardio-log.ts', 'src/rest-sheet/rest-writes.ts', 'src/this-week/ThisWeek.tsx'];
      for (const f of files) {
        mkdirSync(dirname(join(tmp, 'frontends', 'native', f)), { recursive: true });
        cpSync(join(TESTS, '..', 'frontends', 'native', f), join(tmp, 'frontends', 'native', f));
      }
      const clean = await checkLists(join(tmp, 'tests', 'measure'));
      assert.deepEqual(clean.map((r) => [r.list, r.code]), [[list, 0]], 'the copy is clean before the change');

      const target = join(tmp, 'frontends', 'native', 'src', 'wizard', 'wizard-screen.ts');
      const text = readFileSync(target, 'utf8');
      assert.equal(text.split('  st.draft.name = v;\n').length - 1, 1, "the wizard's line the list names is there once");
      writeFileSync(target, text.replace('  st.draft.name = v;\n', '  st.draft.name = String(v);\n'));
      const red = await checkLists(join(tmp, 'tests', 'measure'));
      assert.equal(red[0]!.code, 1, 'the list is red once its text is gone');
      assert.match(red[0]!.out, /first-program: src\/wizard\/wizard-screen\.ts/);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  }, 30_000);
});
