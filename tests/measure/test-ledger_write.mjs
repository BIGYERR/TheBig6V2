#!/usr/bin/env node
// The test ledger (MIGRATION.md section 6, decision 24): every test file of the repo, what becomes of it when the old
// app is deleted (phase 5's delete step), and what the delete step may and may not remove. Read only on the tests.
//
//   node tests/measure/test-ledger_write.mjs           writes tests/measure/rn-migration_test-ledger.md
//   node tests/measure/test-ledger_write.mjs --check   writes nothing; exit 1 unless every file has a row, every row a
//                                                      file, and every row's plan agrees with what the file reaches
//
// The decisions are in tests/measure/test-ledger_rows.json, one entry a test file: its plan, what stands in for it
// (`by`), and a note. The counts (tests, assertions) are static, read off each file as rn-migration_inventory.mjs reads
// them: a test or an assertion inside a loop counts once. Whether a file reaches the old page is read from its imports
// (test-ledger_page-reach.mjs). A plan that says a file needs no page (KEEP, RE-POINTED, CARRIED) is refused when the
// file reaches it; a plan that sends a file away with the page is refused when the file does not.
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
  ...walk('frontends/app/test').filter((f) => f.endsWith('.test.ts')),
  ...walk('backend/test').filter((f) => /\.test\.(ts|js|mjs)$/.test(f)),
].sort();
const stat = new Map(files.map((f) => { const s = stripComments(readFileSync(join(REPO, f), 'utf8')); return [f, { tests: count(s, TEST_RE), asserts: count(s, ASSERT_RE) }]; }));

// ── what each file of tests/ reaches of the page ──
const reach = new Map(JSON.parse(execFileSync(process.execPath, [join(HERE, 'test-ledger_page-reach.mjs'), '--json'], { encoding: 'utf8', maxBuffer: 64 << 20 })).map((r) => [r.file, r]));
const reachesPage = (f) => (f.startsWith('frontends/app/test/') ? true : f.startsWith('backend/') ? false : !!reach.get(f)?.page);

// ── the decisions ──
const rows = JSON.parse(readFileSync(join(HERE, 'test-ledger_rows.json'), 'utf8'));
const PLANS = {
  KEEP: { page: false, words: 'Reaches nothing of the old app. Untouched, and it stays.' },
  'RE-POINTED': { page: false, words: "Booted the old page to reach the engine or core's state files. Now runs them from core alone (tests/support/core-engine.ts, or core's files imported), the same tests. It stays." },
  SPLIT: { page: false, words: "Held the engine's or the stored state's tests and the page's together. Those now run from core alone and stay; the page's moved, whole, to the file `by` names, which has its own row." },
  CARRIED: { page: false, words: "New in the test ledger's session: the assertions of a test under frontends/app/test, carried onto the Expo app's copy of the same code (or onto a repo tool). It stays." },
  NEW: { page: false, words: "New in the test ledger's session or since, and it stays." },
  'EXPO OWN': { page: false, words: "The Expo app's own test, with nothing of the old app in reach. It stays." },
  FROZEN: { page: false, words: "A walk, frozen (the walkers' freeze, MIGRATION.md section 6, decision 28): what the old page showed at every step is recorded in tests/snapshots/walks/, and the file runs the Expo app alone against that record (tests/support/walk-tape.ts). It stays. Its page half (a tests/support/*-page.ts file, imported only under UPDATE_WALKS=page) goes with the old app, and the lines that name it go then." },
  REPLACE: { page: true, words: 'Goes with the old app. The Expo tests `by` names hold the behaviour.' },
  RETIRE: { page: true, words: 'Goes with the old app, and nothing takes its place: the note says what is gone.' },
  OPEN: { page: true, words: "May NOT be removed yet. The note says what has to happen first: the delete step's own decision for a tool's test. The stored state's golden walks left this plan at the walkers' freeze, their every launch recorded." },
  'EXPO ON PAGE': { page: true, words: "The Expo app's own test, still standing on the old app: a walk that asks the page at every tap, or a test that reads the old app's files. May NOT be removed, and the old page's boot may not go, until it is frozen (the walkers' freeze, its own session)." },
};
const problems = [];
for (const f of files) if (!rows[f]) problems.push(`no row: ${f}`);
for (const f of Object.keys(rows)) if (!stat.has(f)) problems.push(`a row names a file that is not there: ${f}`);
for (const f of files) {
  const r = rows[f];
  if (!r) continue;
  const P = PLANS[r.plan];
  if (!P) { problems.push(`${f}: no such plan as ${r.plan}`); continue; }
  if (P.page !== reachesPage(f)) problems.push(`${f}: the plan is ${r.plan}, and the file ${reachesPage(f) ? 'reaches' : 'does not reach'} the old app`);
  for (const b of r.by || []) if (!stat.has(b)) problems.push(`${f}: names ${b}, which is not a test file`);
  for (const b of r.by || []) if (r.plan === 'REPLACE' && rows[b] && !['EXPO OWN', 'EXPO ON PAGE', 'FROZEN', 'CARRIED', 'NEW', 'KEEP', 'RE-POINTED', 'SPLIT'].includes(rows[b].plan)) problems.push(`${f}: its stand-in ${b} is itself ${rows[b].plan}`);
  if ((r.plan === 'REPLACE' || r.plan === 'SPLIT') && !(r.by || []).length) problems.push(`${f}: ${r.plan} names nothing`);
  if ((r.plan === 'RETIRE' || r.plan === 'OPEN') && !r.note) problems.push(`${f}: ${r.plan} gives no reason`);
}
// Every stand-in has its named break (tests/measure/test-ledger_breaks.json; test-ledger_breaks.mjs runs them).
const broken = new Set(JSON.parse(readFileSync(join(HERE, 'test-ledger_breaks.json'), 'utf8')).map((b) => b.test));
for (const f of files) {
  const r = rows[f];
  if (!r) continue;
  if (r.plan === 'CARRIED' && !broken.has(f)) problems.push(`${f}: CARRIED, and no break names it`);
  if (r.plan === 'REPLACE') for (const b of r.by || []) if (!broken.has(b)) problems.push(`${f}: its stand-in ${b} has no break`);
}
if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`test-ledger: ${problems.length} problem(s)`);
  process.exit(1);
}
if (checking) { console.log(`test-ledger: ${files.length} files, every one with a row that agrees with what it reaches`); process.exit(0); }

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
P(`${all.files} test files, ${all.tests} tests, ${all.asserts} assertions.`);
P();
P('## The plans');
P();
P('| Plan | Files | Tests | Assertions | What it means |');
P('|---|---|---|---|---|');
for (const [plan, v] of Object.entries(PLANS)) {
  const s = sum(files.filter((f) => rows[f].plan === plan));
  P(`| ${plan} | ${s.files} | ${s.tests} | ${s.asserts} | ${v.words} |`);
}
P();
const stays = sum(files.filter((f) => !PLANS[rows[f].plan].page));
const goes = sum(files.filter((f) => ['REPLACE', 'RETIRE'].includes(rows[f].plan)));
const held = sum(files.filter((f) => ['OPEN', 'EXPO ON PAGE'].includes(rows[f].plan)));
P(`Stays, with nothing of the old app in reach: ${stays.files} files, ${stays.tests} tests, ${stays.asserts} assertions. Goes with the old app, each with a stand-in or a reason: ${goes.files} files, ${goes.tests} tests, ${goes.asserts} assertions. Held, not to be removed yet: ${held.files} files, ${held.tests} tests, ${held.asserts} assertions.`);
P();
P('## What the delete step may remove, and what it may not');
P();
P('**It may remove**, once the two conditions below are met: every file whose plan is REPLACE or RETIRE; the tests under `frontends/app/test` whose plan is REPLACE or RETIRE (all but one, which is OPEN); `tests/support/app.ts`, `app-copy.ts`, `engine-modules.ts`, `global-setup.ts`, `tests/harness.js` and the page halves of the support modules (`pace-clock-page.ts`, `test-length-page.ts`, `race-date-page.ts`, `injury-overlays-page.ts`, `swaps-page.ts`); and every file of `tests/support` that only those files import.');
P();
P('**It may not remove, yet:**');
P();
P(`1. Any file whose plan is OPEN (${sum(files.filter((f) => rows[f].plan === 'OPEN')).files} files): two tests of tools the delete step itself changes (\`unit/tree-at.test.ts\`, the app's \`module-blocks.test.ts\`). The stored state's golden walks left this plan at the walkers' freeze: every launch of their histories is recorded, and the frozen walks replay it (\`integration/native-this-week.test.ts\` and its sweep). The files that held the engine's or the stored state's tests beside page tests were split (the OPEN split, tests/measure/open-split_placement.md): none is left.`);
P(`2. Any file whose plan is EXPO ON PAGE (${sum(files.filter((f) => rows[f].plan === 'EXPO ON PAGE')).files} files), and with them the old page's boot (\`tests/harness.js\`, \`tests/support/app.ts\`, the page's build). The walks ask the old page what it would show at every tap. They are frozen first: each walk's page side recorded once into a golden file, then the walk run on the Expo side alone (plan FROZEN, ${sum(files.filter((f) => rows[f].plan === 'FROZEN')).files} files so far; tests/measure/walkers-freeze_measure.md has the count of what is left). A unit file among them reads the old app's files in a way a split could not part: its note says what has to move first.`);
P('3. `tests/program-print.js`, `tests/support/core-engine.ts`, `tests/support/script-text.ts`, `tests/support/expo-swaps.ts`, `tests/lattice193.js`, `tests/semver.js`, `tests/snapshots/`: the tests that stay read them. So do the support modules whose page half was split off (`test-length.ts`, `race-date.ts`, `injury-overlays.ts`, `swaps.ts`, `supersets.ts`, `run-session-class.ts`): what is left in them boots nothing of the page.');
P('4. The type `App` in `tests/support/app.ts`: the helpers that stay import it as a type. It moves into `tests/support/core-engine.ts` in the delete step, before `app.ts` goes.');
P('5. `tests/snapshots/walks/` and `tests/support/walk-tape.ts`: the records the frozen walks run against, and the tape that reads them. A record is regenerated only on purpose (`UPDATE_WALKS=1`, from the Expo app, as `UPDATE_SNAPSHOTS=1` does for program output); `UPDATE_WALKS=page` records from the old page and ends with it.');
P('6. In each FROZEN file and each frozen helper, the lines that name a page half (`T.fromPage ? await import(\'...-page.ts\') : null`, and the page\'s thunks handed to the tape) are the delete step\'s to take out, with the `-page.ts` files of `tests/support` they name.');

P();
P('**Not a test, and the delete step has to decide it:** `frontends/app/scripts/module-blocks.mjs` writes the import and export blocks of every file under `core/src/engine`. It goes with the app unless it is moved first; then the blocks are kept by hand, or the tool moves to `tools/`.');
P();
P('## Every file');
P();
P('| File | Tests | Assertions | Plan | Stands in for it, or stood behind it | Note |');
P('|---|---|---|---|---|---|');
for (const f of files) {
  const r = rows[f], s = stat.get(f);
  P(`| \`${short(f)}\` | ${s.tests} | ${s.asserts} | ${r.plan} | ${(r.by || []).map((b) => '`' + short(b) + '`').join(', ')} | ${r.note || ''} |`);
}
writeFileSync(OUT, L.join('\n') + '\n');
console.log(`test-ledger: wrote ${relative(REPO, OUT)}: ${files.length} files`);
