#!/usr/bin/env node
// Proof for new work, as one command (Mario, Post-v1.4.1: a lesson becomes a check). A test written for a changed
// behaviour must fail on the commit before the change; one that passes on both proves nothing. Six notes in
// CLAUDE.md told a session how to work that out by hand, case by case. This runs the changed test files on a copy of
// the previous commit's tree (tools/tree-at.mjs) and says, for each file and each test, which case it is.
//
//   node tools/prove-red.mjs <previous> <dir> <test file ...>
//       <previous> the commit before the change (HEAD for uncommitted work); <dir> a new folder in the scratchpad;
//       each test file repo-relative under tests/. Prints one verdict a file, and names every test that needs a look.
//   node tools/prove-red.mjs --bare <dir> <test file ...>
//       the same files on this checkout as it stands with the tests' packages alone, which is what CI's tests job
//       has: a test that reads another package's folder is found here, not in CI. Runs the type check too.
//
// The verdicts, per file:
//   RED BY CONSTRUCTION   the file cannot load there: it names a module that commit does not have (`git cat-file -e`
//                         fails on it). Every test in it is red there, and no more is asked.
//   PROVED                every test that is new, or whose file changed, fails there.
//   VACUOUS?              a new test passes there, so it is not testing what it claims. Named; the exit code is 1.
//   GUARD                 a new test passes there and its file says, in these words, that it "guards behaviour that
//                         must not change": it holds a state that was already true. Named, so the claim is read.
//   FAILS WHOLE           the file loads and then fails before its tests run (its wiring changed). That proves nothing
//                         about its assertions: prove each changed assertion on that tree by hand.
//   WIRING ONLY           no test is new and all pass there: nothing changed that a run there could prove.
//
// The judge is pure (tests/unit/prove-red.test.ts); the copy, the run and the git reads are at the bottom.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeTree, writeWorking } from './tree-at.mjs';
import { gitFreeEnv } from './worktree-deps.mjs';

/**
 * Repo-relative paths an error names: every quoted or bare path in its text that ends like a source file, read
 * against the copy's root and against the test file's own folder.
 * @param {string} message the load error
 * @param {string} file the test file, repo-relative
 * @param {string} dir the copy's root
 */
export function pathsNamed(message, file, dir) {
  const out = new Set();
  for (const m of message.matchAll(/[A-Za-z0-9_./@-]*[A-Za-z0-9_@-]\.(?:mjs|cjs|js|ts|tsx|json|yaml|yml)/g)) {
    const p = m[0].replace(/^\/{2,}/, '/'); // a file:// URL's path starts with three slashes
    if (p.startsWith(dir + '/')) out.add(relative(dir, p));
    else if (p.startsWith('/')) continue;
    else if (p.startsWith('.')) out.add(relative(dir, resolve(dir, dirname(file), p)));
    else out.add(p);
  }
  out.delete(file);
  return [...out].filter((p) => !p.startsWith('..') && !p.includes('node_modules'));
}

/**
 * One file's verdict on the previous commit's tree.
 * @param {{
 *   file: string,
 *   tests: { name: string, status: 'passed' | 'failed' | 'skipped' }[],  what ran there, by full name
 *   loadError: string | null,  the file's own error when it failed outside any test
 *   missing: string[],         modules the error names that the previous commit does not have
 *   was: (name: string) => boolean,  whether the previous commit's file already held a test of that name
 *   guards?: boolean,          the file says it "guards behaviour that must not change"
 * }} q
 * @returns {{ verdict: string, ok: boolean, lines: string[] }}
 */
export function judgeRed(q) {
  if (q.tests.length === 0) {
    if (q.missing.length) {
      return { verdict: 'RED BY CONSTRUCTION', ok: true, lines: [`cannot load there: ${q.missing.join(', ')} ${q.missing.length === 1 ? 'is' : 'are'} not in that commit (git cat-file -e); every test in it is red there`] };
    }
    if (q.loadError !== null) {
      return { verdict: 'FAILS WHOLE', ok: false, lines: ['fails there before a test runs, on nothing that commit lacks: ' + q.loadError.split('\n')[0].slice(0, 200), 'this proves nothing about its assertions: prove each changed assertion on that tree by hand'] };
    }
    return { verdict: 'NO TESTS', ok: false, lines: ['registered no tests there: a file that registers no tests is a failure, never a pass'] };
  }
  const fresh = q.tests.filter((t) => !q.was(t.name));
  const vacuous = fresh.filter((t) => t.status === 'passed');
  const red = fresh.filter((t) => t.status === 'failed');
  const older = q.tests.filter((t) => q.was(t.name));
  const olderRed = older.filter((t) => t.status === 'failed');
  const count = `${red.length} new test(s) fail there, ${vacuous.length} new pass there; of ${older.length} older, ${olderRed.length} fail there`;
  if (vacuous.length && q.guards) {
    return { verdict: 'GUARD', ok: true, lines: [count, ...vacuous.map((t) => 'passes there: ' + t.name), 'its file says it guards behaviour that must not change: read that the claim holds for each test named'] };
  }
  if (vacuous.length) {
    return { verdict: 'VACUOUS?', ok: false, lines: [count, ...vacuous.map((t) => 'passes there: ' + t.name), 'a test that passes on both is not testing what it claims, unless its file says it guards behaviour that must not change'] };
  }
  if (!fresh.length && !olderRed.length) return { verdict: 'WIRING ONLY', ok: true, lines: [count, 'no test is new and all pass there: nothing here that a run there could prove'] };
  return { verdict: 'PROVED', ok: true, lines: [count, ...olderRed.map((t) => 'an older test, changed, fails there: ' + t.name)] };
}

/** Vitest's JSON report, cut to what the judge reads: each file's tests by full name, and its own error. */
export function readReport(json, testsDir) {
  const by = new Map();
  for (const f of json.testResults || []) {
    by.set(relative(dirname(testsDir), f.name), {
      tests: (f.assertionResults || []).filter((a) => a.status === 'passed' || a.status === 'failed').map((a) => ({ name: a.fullName.trim(), status: a.status })),
      loadError: (f.assertionResults || []).length === 0 && f.status === 'failed' ? String(f.message || 'failed with no message') : null,
    });
  }
  return by;
}

function main() {
  const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const [first, dirArg, ...files] = process.argv.slice(2);
  if (!first || !dirArg || !files.length || files.some((f) => !f.startsWith('tests/'))) {
    console.error('usage: node tools/prove-red.mjs <previous> <dir> <tests/... file ...>\n       node tools/prove-red.mjs --bare <dir> <tests/... file ...>');
    process.exit(2);
  }
  const dir = resolve(dirArg);
  const env = gitFreeEnv();
  const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', env, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 256 * 1024 * 1024 });
  const inTests = files.map((f) => f.slice('tests/'.length));
  const vitest = (out) => spawnSync('npx', ['vitest', 'run', ...inTests, '--reporter=json', '--outputFile', out], { cwd: join(dir, 'tests'), encoding: 'utf8', env: { ...process.env, CI: '' } });

  if (first === '--bare') {
    const plan = writeWorking(repo, dir);
    if (!plan.ok) { console.error('prove-red: ' + plan.why); process.exit(2); }
    const out = join(dir, 'prove-red.json');
    const run = vitest(out);
    const report = existsSync(out) ? readReport(JSON.parse(readFileSync(out, 'utf8')), join(dir, 'tests')) : new Map();
    let bad = 0;
    for (const f of files) {
      const r = report.get(f);
      const failed = r ? r.tests.filter((t) => t.status === 'failed') : [];
      const ok = r && r.loadError === null && r.tests.length > 0 && failed.length === 0;
      if (!ok) bad++;
      console.log(`${f}: ${ok ? 'passes with the tests\' packages alone (' + r.tests.length + ' tests)' : 'FAILS with the tests\' packages alone'}`);
      if (r && r.loadError) console.log('  ' + r.loadError.split('\n')[0].slice(0, 220));
      for (const t of failed) console.log('  fails: ' + t.name);
      if (!r) console.log('  no result: ' + (run.stderr || '').split('\n').slice(-3).join(' ').slice(0, 220));
    }
    const tsc = spawnSync('npx', ['tsc', '-p', '.'], { cwd: join(dir, 'tests'), encoding: 'utf8' });
    console.log(`type check (tsc -p tests): ${tsc.status === 0 ? 'clean' : 'FAILS'}`);
    if (tsc.status !== 0) { bad++; console.log((tsc.stdout || '').split('\n').slice(0, 12).map((l) => '  ' + l).join('\n')); }
    console.log(`prove-red: this checkout as it stands, in ${dir}`);
    process.exit(bad ? 1 : 0);
  }

  const ref = git('rev-parse', '--short', first).trim();
  const plan = writeTree(repo, first, dir, files);
  if (!plan.ok) { console.error('prove-red: ' + plan.why); process.exit(2); }
  const out = join(dir, 'prove-red.json');
  const run = vitest(out);
  if (!existsSync(out)) { console.error('prove-red: Vitest wrote no report there:\n' + (run.stderr || run.stdout || '').split('\n').slice(-12).join('\n')); process.exit(2); }
  const report = readReport(JSON.parse(readFileSync(out, 'utf8')), join(dir, 'tests'));
  const has = (p) => { try { git('cat-file', '-e', `${first}:${p}`); return true; } catch { return false; } };
  let bad = 0;
  for (const f of files) {
    const r = report.get(f) || { tests: [], loadError: 'Vitest reported nothing for this file' };
    let old = '';
    try { old = git('show', `${first}:${f}`); } catch { /* a new test file was not there before */ }
    const missing = r.loadError === null ? [] : pathsNamed(r.loadError, f, dir).filter((p) => !has(p) && existsSync(join(repo, p)));
    // A test was there before when the old file holds its title; Vitest's full name ends with it.
    const titles = [...old.matchAll(/(?:test|it)(?:\.\w+)?\(\s*(['"`])((?:\\.|(?!\1).)*)\1/g)].map((m) => m[2].replace(/\\(['"`])/g, '$1'));
    const guards = existsSync(join(repo, f)) && /guards behaviour that\s+(?:\/\/\s*)?must not change/.test(readFileSync(join(repo, f), 'utf8'));
    const v = judgeRed({ file: f, tests: r.tests, loadError: r.loadError, missing, guards, was: (name) => titles.some((t) => name.endsWith(t)) });
    if (!v.ok) bad++;
    console.log(`${f}: ${v.verdict}`);
    for (const l of v.lines) console.log('  ' + l);
  }
  console.log(`prove-red: on ${ref}'s tree, in ${dir}`);
  process.exit(bad ? 1 : 0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
