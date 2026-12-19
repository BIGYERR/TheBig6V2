// Proof for new work, as one command (tools/prove-red.mjs; Mario, Post-v1.4.1: a lesson becomes a check). A new or
// changed test must fail on the commit before the change. CLAUDE.md carried six notes on the cases a session met
// working that out by hand; the judge below names each case from what ran on the previous commit's tree. The tables
// are typed by hand, from those cases.
import { describe, test } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

type Ran = { name: string; status: 'passed' | 'failed' | 'skipped' };
type Verdict = { verdict: string; ok: boolean; lines: string[] };
interface ProveRed {
  pathsNamed(message: string, file: string, dir: string): string[];
  judgeRed(q: { file: string; tests: Ran[]; loadError: string | null; missing: string[]; was: (name: string) => boolean; guards?: boolean }): Verdict;
  readReport(json: unknown, testsDir: string): Map<string, { tests: Ran[]; loadError: string | null }>;
}
const TOOLS = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'tools');
const P = (await import(pathToFileURL(join(TOOLS, 'prove-red.mjs')).href)) as ProveRed;

const never = (): boolean => false;
const DIR = '/scratch/prev';

describe('a file that cannot load on the previous commit', () => {
  test('is red by construction when the module it names is not in that commit', () => {
    const v = P.judgeRed({ file: 'tests/unit/guard.test.ts', tests: [], loadError: 'Cannot find module', missing: ['tools/guard.mjs'], was: never });
    assert.deepEqual(v, { verdict: 'RED BY CONSTRUCTION', ok: true, lines: ['cannot load there: tools/guard.mjs is not in that commit (git cat-file -e); every test in it is red there'] });
    assert.equal(P.judgeRed({ file: 'f', tests: [], loadError: 'x', missing: ['a.mjs', 'b.mjs'], was: never }).lines[0], 'cannot load there: a.mjs, b.mjs are not in that commit (git cat-file -e); every test in it is red there');
  });

  test('fails whole when it loads nothing and that commit lacks nothing it names: its assertions are proved by hand', () => {
    const v = P.judgeRed({ file: 'f', tests: [], loadError: 'TypeError: getPartSkips is not a function\n    at f:12', missing: [], was: never });
    assert.equal(v.verdict, 'FAILS WHOLE');
    assert.equal(v.ok, false);
    assert.equal(v.lines[0], 'fails there before a test runs, on nothing that commit lacks: TypeError: getPartSkips is not a function');
  });

  test('a file that registers no tests is a failure, never a pass', () => {
    assert.deepEqual(P.judgeRed({ file: 'f', tests: [], loadError: null, missing: [], was: never }),
      { verdict: 'NO TESTS', ok: false, lines: ['registered no tests there: a file that registers no tests is a failure, never a pass'] });
  });

  test('the modules an error names are read against the copy and against the test file', () => {
    const file = 'tests/unit/maestro-flows.test.ts';
    assert.deepEqual(P.pathsNamed("Cannot find module 'file:///scratch/prev/tools/guard.mjs' imported from /scratch/prev/tests/unit/guard.test.ts", 'tests/unit/guard.test.ts', DIR), ['tools/guard.mjs']);
    assert.deepEqual(P.pathsNamed('Failed to resolve import "../maestro/second-try.mjs" from "unit/maestro-flows.test.ts". Does the file exist?', file, DIR), ['tests/maestro/second-try.mjs', 'unit/maestro-flows.test.ts']);
    assert.deepEqual(P.pathsNamed("ENOENT: no such file or directory, open '/scratch/prev/.githooks/commit-msg'", file, DIR), [], 'a file with no source ending is not a module');
    assert.deepEqual(P.pathsNamed('Cannot find package /scratch/prev/tests/node_modules/x/index.js and /elsewhere/y.mjs', file, DIR), [], 'a package, or a path outside the copy, is not the commit\'s');
  });
});

describe('a file that runs on the previous commit', () => {
  const ran = (name: string, status: Ran['status']): Ran => ({ name, status });
  const was = (name: string): boolean => name.startsWith('old ');

  test('is proved when every new test fails there', () => {
    const v = P.judgeRed({ file: 'f', tests: [ran('new a', 'failed'), ran('new b', 'failed'), ran('old c', 'passed')], loadError: null, missing: [], was });
    assert.deepEqual(v, { verdict: 'PROVED', ok: true, lines: ['2 new test(s) fail there, 0 new pass there; of 1 older, 0 fail there'] });
  });

  test('an older test whose assertion changed and fails there is named as proved', () => {
    const v = P.judgeRed({ file: 'f', tests: [ran('old c', 'failed'), ran('old d', 'passed')], loadError: null, missing: [], was });
    assert.deepEqual(v, { verdict: 'PROVED', ok: true, lines: ['0 new test(s) fail there, 0 new pass there; of 2 older, 1 fail there', 'an older test, changed, fails there: old c'] });
  });

  test('a new test that passes there is named, and the proof is refused', () => {
    const v = P.judgeRed({ file: 'f', tests: [ran('new a', 'failed'), ran('new b', 'passed')], loadError: null, missing: [], was });
    assert.equal(v.verdict, 'VACUOUS?');
    assert.equal(v.ok, false);
    assert.deepEqual(v.lines.slice(0, 2), ['1 new test(s) fail there, 1 new pass there; of 0 older, 0 fail there', 'passes there: new b']);
  });

  test('unless its file says it guards behaviour that must not change: then it is named and let through', () => {
    const v = P.judgeRed({ file: 'f', tests: [ran('new b', 'passed')], loadError: null, missing: [], was, guards: true });
    assert.equal(v.verdict, 'GUARD');
    assert.equal(v.ok, true);
    assert.equal(v.lines[1], 'passes there: new b');
  });

  test('a file with no new test and nothing red there changed its wiring alone', () => {
    const v = P.judgeRed({ file: 'f', tests: [ran('old c', 'passed'), ran('old d', 'passed')], loadError: null, missing: [], was });
    assert.equal(v.verdict, 'WIRING ONLY');
    assert.equal(v.ok, true);
  });

  test('a skipped test is neither proof nor a pass', () => {
    const v = P.judgeRed({ file: 'f', tests: [ran('new a', 'failed'), ran('new s', 'skipped')], loadError: null, missing: [], was });
    assert.equal(v.verdict, 'PROVED');
    assert.equal(v.lines[0], '1 new test(s) fail there, 0 new pass there; of 0 older, 0 fail there');
  });
});

describe("Vitest's report", () => {
  test('is read by file: each test by its full name, and the file\'s own error when no test ran', () => {
    const json = {
      testResults: [
        { name: DIR + '/tests/unit/a.test.ts', status: 'failed', message: '', assertionResults: [
          { fullName: ' group one passes', status: 'passed' }, { fullName: 'group two fails', status: 'failed' }, { fullName: 'group skipped', status: 'pending' }] },
        { name: DIR + '/tests/unit/b.test.ts', status: 'failed', message: 'Cannot find module x\n  at y', assertionResults: [] },
      ],
    };
    const r = P.readReport(json, DIR + '/tests');
    assert.deepEqual(r.get('tests/unit/a.test.ts'), { tests: [{ name: 'group one passes', status: 'passed' }, { name: 'group two fails', status: 'failed' }], loadError: null });
    assert.deepEqual(r.get('tests/unit/b.test.ts'), { tests: [], loadError: 'Cannot find module x\n  at y' });
    assert.equal(r.get('tests/unit/c.test.ts'), undefined);
  });

  test('the tool makes its copies with tree-at, on the previous commit and on this checkout as it stands', () => {
    const tool = readFileSync(join(TOOLS, 'prove-red.mjs'), 'utf8');
    assert.ok(tool.includes('const plan = writeTree(repo, first, dir, files);'));
    assert.ok(tool.includes('const plan = writeWorking(repo, dir);'));
    assert.ok(tool.includes("git('cat-file', '-e', `${first}:${p}`)"), 'what a commit lacks is read from git, never guessed from the error');
  });
});
