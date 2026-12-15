#!/usr/bin/env node
// The test ledger (MIGRATION.md section 6, decision 24): every test file of the repo, what became of it when the old
// app was deleted (phase 5's delete step), and what went. Read only on the tests.
//
//   node tests/measure/test-ledger_write.mjs           writes tests/measure/rn-migration_test-ledger.md
//   node tests/measure/test-ledger_write.mjs --check   writes nothing; exit 1 unless every file has a row, every row
//                                                      that stays a file, every row that went no file, and every
//                                                      row's plan agrees with what the file reaches
//
// The decisions are in tests/measure/test-ledger_rows.json, one entry a test file: its plan, what stands in for it
// (`by`), and a note. The counts (tests, assertions) are static, read off each file as rn-migration_inventory.mjs reads
// them: a test or an assertion inside a loop counts once. Whether a file reaches the old page is read from its imports
// (test-ledger_page-reach.mjs). A file that stays is refused when it reaches the old app; a file whose plan sent it
// away with the old app (REPLACE, RETIRE) is refused when it is still there. A file that went has no counts. A file
// that stays may name the old app's paths as data (a scratch repo's files) when its row says why, in `paths`, and
// reaches nothing else of it.
// A stand-in (a CARRIED file, or a file a REPLACE row names) with no break in test-ledger_breaks.json is refused too.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '..', '..');
const OUT = join(HERE, 'rn-migration_test-ledger.md');
const checking = process.argv.includes('--check');

const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const count = (s, re) => (s.match(re) || []).length;
const TEST_RE = /(^|\n)\s*(?:test|it)(?:\.(?:each|skip|only|todo|skipIf|runIf)(?:\([^\n]*?\))?)?\(/g;
const ASSERT_RE = /\bassert(?:\.[a-zA-Z]+)?\(|\bexpect\(/g;
function walk(dir, out = []) {
  const abs = join(REPO, dir);
  if (!existsSync(abs)) return out;
  for (const n of readdirSync(abs)) {
    if (n === 'node_modules') continue;
    const p = join(abs, n);
    if (statSync(p).isDirectory()) walk(relative(REPO, p), out);
    else out.push(relative(REPO, p).split('\\').join('/'));
  }
  return out;
}

// ── every test file, with its static counts ──
const files = [
  ...['tests/unit', 'tests/integration', 'tests/sweeps'].flatMap((d) => walk(d).filter((f) => f.endsWith('.test.ts'))),
  ...walk('backend/test').filter((f) => /\.test\.(ts|js|mjs)$/.test(f)),
].sort();
const stat = new Map(files.map((f) => { const s = stripComments(readFileSync(join(REPO, f), 'utf8')); return [f, { tests: count(s, TEST_RE), asserts: count(s, ASSERT_RE) }]; }));

// ── what each file of tests/ reaches of the page ──
const reach = new Map(JSON.parse(execFileSync(process.execPath, [join(HERE, 'test-ledger_page-reach.mjs'), '--json'], { encoding: 'utf8', maxBuffer: 64 << 20 })).map((r) => [r.file, r]));
const reachesPage = (f) => (f.startsWith('backend/') ? false : !!reach.get(f)?.page);
const BY_PATH = "names the old app's files by path";
/** Whether a file reaches the old app only by naming its paths, which its row says are data. */
const pathsAsData = (f, row) => !!row?.paths && (reach.get(f)?.doors ?? []).every((d) => d.door === BY_PATH);

// ── the decisions ──
const rows = JSON.parse(readFileSync(join(HERE, 'test-ledger_rows.json'), 'utf8'));
const PLANS = {
  KEEP: { page: false, words: 'Reaches nothing of the old app. Untouched, and it stays.' },
  'RE-POINTED': { page: false, words: "Booted the old page to reach the engine or core's state files. Now runs them from core alone (tests/support/core-engine.ts, or core's files imported), the same tests. It stays." },
  SPLIT: { page: false, words: "Held the engine's or the stored state's tests and the page's together. Those now run from core alone and stay; the page's moved, whole, to the file `by` names, which has its own row." },
  CARRIED: { page: false, words: "New in the test ledger's session: the assertions of a test under frontends/app/test, carried onto the Expo app's copy of the same code (or onto a repo tool). It stays." },
  NEW: { page: false, words: "New in the test ledger's session or since, and it stays." },
  'EXPO OWN': { page: false, words: "The Expo app's own test, with nothing of the old app in reach. It stays." },
  FROZEN: { page: false, words: "A walk, frozen (the walkers' freeze, MIGRATION.md section 6, decision 28): what the old page showed at every step is recorded in tests/snapshots/walks/, and the file runs the Expo app alone against that record (tests/support/walk-tape.ts). It stays. Its page half (a tests/support/*-page.ts file, imported only under UPDATE_WALKS=page) and the lines that named it went at the delete step." },
  REPLACE: { page: true, words: 'Went with the old app at the delete step. The Expo tests `by` names hold the behaviour.' },
  RETIRE: { page: true, words: 'Went with the old app at the delete step, and nothing takes its place: the note says what is gone.' },
};
/** The plans whose files went with the old app at the delete step. */
const went = (plan) => PLANS[plan]?.page === true;
const problems = [];
for (const f of files) if (!rows[f]) problems.push(`no row: ${f}`);
for (const f of Object.keys(rows)) if (!stat.has(f) && !went(rows[f].plan)) problems.push(`a row names a file that is not there: ${f}`);
for (const [f, r] of Object.entries(rows)) {
  if (!PLANS[r.plan]) problems.push(`${f}: no such plan as ${r.plan}`);
  else if (went(r.plan)) {
    if (stat.has(f) || existsSync(join(REPO, f))) problems.push(`${f}: the plan is ${r.plan}, and the file is still there`);
    if (r.plan === 'REPLACE' && !(r.by || []).length) problems.push(`${f}: REPLACE names nothing`);
    if (r.plan === 'RETIRE' && !r.note) problems.push(`${f}: RETIRE gives no reason`);
    for (const b of r.by || []) if (!stat.has(b)) problems.push(`${f}: names ${b}, which is not a test file`);
    for (const b of r.by || []) if (r.plan === 'REPLACE' && rows[b] && went(rows[b].plan)) problems.push(`${f}: its stand-in ${b} went too`);
  }
}
for (const f of files) {
  const r = rows[f];
  if (!r) continue;
  const P = PLANS[r.plan];
  if (!P) { problems.push(`${f}: no such plan as ${r.plan}`); continue; }
  if (P.page) continue; // a file that went and is still there, named above
  if (reachesPage(f) && !pathsAsData(f, r)) problems.push(`${f}: the plan is ${r.plan}, and the file reaches the old app`);
  if (r.paths && !reachesPage(f)) problems.push(`${f}: its row says why it names the old app's paths, and it names none`);
  for (const b of r.by || []) if (!stat.has(b) && !(rows[b] && went(rows[b].plan))) problems.push(`${f}: names ${b}, which is not a test file`);
  if (r.plan === 'SPLIT' && !(r.by || []).length) problems.push(`${f}: SPLIT names nothing`);
}
// Every stand-in has its named break (tests/measure/test-ledger_breaks.json; test-ledger_breaks.mjs runs them).
const broken = new Set(JSON.parse(readFileSync(join(HERE, 'test-ledger_breaks.json'), 'utf8')).map((b) => b.test));
for (const [f, r] of Object.entries(rows)) {
  if (r.plan === 'CARRIED' && !broken.has(f)) problems.push(`${f}: CARRIED, and no break names it`);
  if (r.plan === 'REPLACE') for (const b of r.by || []) if (!broken.has(b)) problems.push(`${f}: its stand-in ${b} has no break`);
}
if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`test-ledger: ${problems.length} problem(s)`);
  process.exit(1);
}
const gone = Object.keys(rows).filter((f) => went(rows[f].plan)).sort();
if (checking) { console.log(`test-ledger: ${files.length} files, every one with a row that agrees with what it reaches; ${gone.length} rows of files that went with the old app, none of them still there`); process.exit(0); }

// ── the ledger ──
const L = [];
const P = (s = '') => L.push(s);
const sum = (list) => list.reduce((a, f) => { a.files++; a.tests += stat.get(f).tests; a.asserts += stat.get(f).asserts; return a; }, { files: 0, tests: 0, asserts: 0 });
const short = (f) => f.replace(/^tests\//, '').replace(/^frontends\/app\/test\//, 'app:').replace(/^backend\/test\//, 'backend:');
P('# The test ledger');
P();
P('Written by `node tests/measure/test-ledger_write.mjs` from `tests/measure/test-ledger_rows.json` (the decisions) and the tree (the counts, and what each file reaches). MIGRATION.md section 6, decision 24. Counts are static: a test or an assertion inside a loop counts once.');
P();
const all = sum(files);
P(`${all.files} test files stand, ${all.tests} tests, ${all.asserts} assertions; ${gone.length} went with the old app at the delete step.`);
P();
P('## The plans');
P();
P('| Plan | Files | Tests | Assertions | What it means |');
P('|---|---|---|---|---|');
for (const [plan, v] of Object.entries(PLANS)) {
  if (v.page) { P(`| ${plan} | ${gone.filter((f) => rows[f].plan === plan).length} went | | | ${v.words} |`); continue; }
  const s = sum(files.filter((f) => rows[f].plan === plan));
  P(`| ${plan} | ${s.files} | ${s.tests} | ${s.asserts} | ${v.words} |`);
}
P();
P('## What the delete step removed');
P();
P('Every file whose plan is REPLACE or RETIRE (the rows below that went, each with its stand-in or its reason), `frontends/app` whole (the Angular app, the Cordova project, the legacy source and its build), `tests/harness.js`, and every file of `tests/support` that only those files reached: `app.ts`, `app-copy.ts`, `engine-modules.ts`, `global-setup.ts`, the page halves (`*-page.ts`) and the helpers only the page\'s tests read. The type `App` moved into `tests/support/core-engine.ts` first. The FROZEN walks lost the lines that named their page halves; their records under `tests/snapshots/walks/` are unchanged, and `UPDATE_WALKS=page` went with the page. The root `index.html` stays, the old page frozen at its last build (MIGRATION.md section 6, decision 2): Pages serves it and the backend serves it at `/app/`.');
P();
P('The decisions it made: `tools/tree-at.mjs` stays as it was, for the commits that hold the old app; `scripts/module-blocks.mjs` went, and the import and export blocks of `core/src/engine` are kept by hand; `signing.mjs` moved to `frontends/native/scripts`, with its tests (`unit/native-signing.test.ts`); the two tests that read the old app\'s files (`unit/native-testflight.test.ts`, `unit/native-skip-pill.test.ts`) were made the Expo app\'s own.');
P();
P('## Every file');
P();
P('| File | Tests | Assertions | Plan | Stands in for it, or stood behind it | Note |');
P('|---|---|---|---|---|---|');
for (const f of [...files, ...gone].sort()) {
  const r = rows[f], s = stat.get(f);
  P(`| \`${short(f)}\` | ${s ? s.tests : 'went'} | ${s ? s.asserts : ''} | ${r.plan} | ${(r.by || []).map((b) => '`' + short(b) + '`').join(', ')} | ${r.note || ''} |`);
}
writeFileSync(OUT, L.join('\n') + '\n');
console.log(`test-ledger: wrote ${relative(REPO, OUT)}: ${files.length} files`);
