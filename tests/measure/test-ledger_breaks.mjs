#!/usr/bin/env node
// The test ledger (MIGRATION.md section 6, decision 24; what cannot break 5): each test file the ledger names as a
// stand-in for a test that goes with the old app is shown red on one named break of the code it tests. Read only on
// this checkout: each break changes one line in a copy of the tree, the stand-in is run there, and the line is put back.
//
// The breaks are in tests/measure/test-ledger_breaks.json, one a stand-in: the source file, the line as it stands
// (`from`), the line broken (`to`), what the break is, and the test file that has to turn red. They are small on
// purpose (an equality turned round, a both turned either, a value a shade off): a stand-in that stays green on its
// break is a rule no test holds, and the row that names it is not proved.
//
// Usage: node tools/tree-at.mjs --working <scratch>/tree     (a copy of this checkout, the tests' packages alone)
//        node tests/measure/test-ledger_breaks.mjs <scratch>/tree [--only <text in a break's name>]
//        (writes tests/measure/test-ledger_breaks.md here)
// It runs in parts from its first run, each in a copy of its own, at once:
//        node tests/measure/test-ledger_breaks.mjs <scratch>/tree0 --part 0/4 --json <scratch>/part0.json
//        (and 1/4, 2/4, 3/4 on three more copies), then
//        node tests/measure/test-ledger_breaks.mjs --merge <scratch>/part0.json <scratch>/part1.json ...
// A break run again alone (--only <text> --json <file>) is merged after the parts and replaces its earlier row.
// Before the list runs, it is read against the code as it stands, with no copy:
//        node tests/measure/test-ledger_breaks.mjs --check
//        (names every break whose line is not in its file once, or whose stand-in is not a test file; exit 1 when there is one)
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '..', '..');
const arg = (name) => (process.argv.indexOf(name) > 0 ? process.argv[process.argv.indexOf(name) + 1] : null);
const merging = process.argv[2] === '--merge';
const checking = process.argv[2] === '--check';
const tree = !merging && !checking && process.argv[2] ? resolve(process.argv[2]) : null;
if (!tree && !merging && !checking) { console.error('usage: node tests/measure/test-ledger_breaks.mjs <a tools/tree-at.mjs --working copy> [--only <text>] [--part k/n --json <file>] | --merge <files> | --check'); process.exit(2); }
const BREAKS = JSON.parse(readFileSync(join(HERE, 'test-ledger_breaks.json'), 'utf8')).map((b, i) => ({ ...b, n: i + 1, name: `${b.test.replace(/^tests\//, '')}: ${b.what} (${b.file.replace(/^frontends\/native\/src\//, '')})` }));
const countIn = (text, s) => text.split(s).length - 1;

if (checking) {
  const bad = [];
  for (const b of BREAKS) {
    const p = join(REPO, b.file);
    if (!existsSync(p)) { bad.push(`#${b.n} ${b.name}: ${b.file} is not there`); continue; }
    const c = countIn(readFileSync(p, 'utf8'), b.from);
    if (c !== 1) bad.push(`#${b.n} ${b.name}: its line stands ${c} times in ${b.file} (want 1)`);
    if (b.from === b.to) bad.push(`#${b.n} ${b.name}: the break changes nothing`);
    if (!existsSync(join(REPO, b.test))) bad.push(`#${b.n} ${b.name}: ${b.test} is not there`);
  }
  if (new Set(BREAKS.map((b) => b.test)).size !== BREAKS.length) bad.push('a stand-in is named by two breaks');
  if (bad.length) { console.error(bad.join('\n')); console.error(`test-ledger breaks: ${bad.length} of ${BREAKS.length} do not stand`); process.exit(1); }
  console.log(`test-ledger breaks: ${BREAKS.length} breaks, each line in its file once, each stand-in there`);
  process.exit(0);
}

function report(rows) {
  rows.sort((a, b) => a.n - b.n);
  const red = rows.filter((r) => r.red).length;
  const L = ['# The test ledger: every stand-in shown red on a break', ''];
  L.push('Written by `node tests/measure/test-ledger_breaks.mjs`. Each row is one break of the code a stand-in tests, made in a copy of the tree, the stand-in run there, the line put back. Red means the stand-in failed on it.');
  L.push('');
  L.push(`${rows.length} of ${BREAKS.length} breaks run. ${red} turned their stand-in red. ${rows.length - red} were let through.`);
  L.push('');
  L.push('| # | Stand-in | The break | In | Result |');
  L.push('|---|---|---|---|---|');
  for (const r of rows) L.push(`| ${r.n} | \`${r.test.replace(/^tests\//, '')}\` | ${r.what} | \`${r.file.replace(/^frontends\/native\//, '')}\` line ${r.line} | ${r.red ? `red: ${r.crashed ? 'the file did not load' : r.failed + ' of ' + r.total + ' tests failed'}` : 'LET THROUGH: green'} |`);
  writeFileSync(join(HERE, 'test-ledger_breaks.md'), L.join('\n') + '\n');
  console.log(`test-ledger breaks: ${rows.length} run, ${red} red, ${rows.length - red} let through`);
  return rows.length - red;
}

if (merging) {
  const byN = new Map();
  for (const f of process.argv.slice(3)) for (const r of JSON.parse(readFileSync(f, 'utf8'))) byN.set(r.n, r);
  process.exit(report([...byN.values()]) ? 1 : 0);
}

if (existsSync(join(tree, '.git'))) { console.error(`test-ledger breaks: ${tree} is a git checkout; give it a copy made by tools/tree-at.mjs --working`); process.exit(2); }
const only = arg('--only');
const part = arg('--part') ? arg('--part').split('/').map(Number) : null;
const TESTS = join(tree, 'tests');
function run(test) {
  const json = join(tree, 'ledger-break-run.json');
  const r = spawnSync('npx', ['vitest', 'run', test.replace(/^tests\//, ''), '--reporter=json', '--outputFile=' + json], { cwd: TESTS, encoding: 'utf8', timeout: 900000, maxBuffer: 256 << 20 });
  try {
    const j = JSON.parse(readFileSync(json, 'utf8'));
    const crashed = j.testResults.some((f) => f.status === 'failed' && f.assertionResults.length === 0);
    return { red: j.numFailedTests > 0 || crashed, failed: j.numFailedTests, total: j.numTotalTests, crashed };
  } catch {
    return { red: r.status !== 0, failed: 0, total: 0, crashed: true };
  }
}
const rows = [];
for (const b of BREAKS) {
  if (only && !b.name.includes(only)) continue;
  if (part && (b.n - 1) % part[1] !== part[0]) continue;
  const p = join(tree, b.file);
  const orig = readFileSync(p, 'utf8');
  if (countIn(orig, b.from) !== 1) { console.error(`#${b.n} ${b.name}: its line is not in the copy's ${b.file} once; run --check`); process.exit(1); }
  const line = orig.slice(0, orig.indexOf(b.from)).split('\n').length;
  writeFileSync(p, orig.replace(b.from, () => b.to));
  let r;
  try { r = run(b.test); } finally { writeFileSync(p, orig); }
  rows.push({ n: b.n, test: b.test, file: b.file, what: b.what, line, ...r });
  console.log(`${r.red ? 'red ' : 'GREEN'}  #${b.n} ${b.name}`);
}
if (arg('--json')) writeFileSync(resolve(arg('--json')), JSON.stringify(rows, null, 1));
else process.exit(report(rows) ? 1 : 0);
