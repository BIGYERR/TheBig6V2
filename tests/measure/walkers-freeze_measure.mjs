#!/usr/bin/env node
// The walkers' freeze (MIGRATION.md section 6, decision 28): the measure made before any test changed, as a script.
// Read only on this checkout: it works in scratch copies of the tree.
//
//   node tools/tree-at.mjs --working <scratch>/m1
//   node tests/measure/walkers-freeze_measure.mjs prep <scratch>/m1
//       puts the instrument (walkers-freeze_instrument.ts) and a Vitest config that names it into the copy's tests/
//   then, in <scratch>/m1/tests, the walk files twice (the second in UTC with the test process's clock 40 days on):
//       date +%s > <out>/run1.start
//       IA_MEASURE_OUT=<out>/run1.jsonl npx vitest run --config vitest.measure.config.mts <files> --reporter=json --outputFile=<out>/run1.report.json
//       date +%s > <out>/run1.end
//       IA_MEASURE_OUT=<out>/run2.jsonl TZ=UTC IA_SHIFT_DAYS=40 npx vitest run --config vitest.measure.config.mts <files>
//   and the unit files in a copy with the old app removed (frontends/app, dist-github-pages, index.html,
//   tests/harness.js; a Vitest config with no global setup), --reporter=json --outputFile=<out>/gone-unit.json
//   node tests/measure/walkers-freeze_measure.mjs report <out>
//       writes tests/measure/walkers-freeze_measure.md from those files
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const [what, where] = process.argv.slice(2);
if (!where || (what !== 'prep' && what !== 'report')) { console.error('usage: node tests/measure/walkers-freeze_measure.mjs prep <a tools/tree-at.mjs --working copy> | report <the folder the runs wrote to>'); process.exit(2); }

if (what === 'prep') {
  const T = join(resolve(where), 'tests');
  copyFileSync(join(HERE, 'walkers-freeze_instrument.ts'), join(T, 'measure-setup.ts'));
  const config = readFileSync(join(T, 'vitest.config.mts'), 'utf8');
  const mark = "    globalSetup: ['./support/global-setup.ts'],\n";
  if (!config.includes(mark)) throw new Error('the Vitest config names no global setup to stand beside');
  writeFileSync(join(T, 'vitest.measure.config.mts'), config.replace(mark, mark + "    setupFiles: ['./measure-setup.ts'],\n"));
  console.log('prepared ' + T);
  process.exit(0);
}

const S = resolve(where);
const OUT = join(HERE, 'walkers-freeze_measure.md');
const lines = (f) => readFileSync(join(S, f), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const r1 = lines('run1.jsonl'), r2 = lines('run2.jsonl');
const rep = JSON.parse(readFileSync(join(S, 'run1.report.json'), 'utf8'));
const dur = new Map(rep.testResults.map((t) => [t.name.split('/tests/').pop(), [Math.round((t.endTime - t.startTime) / 100) / 10, t.assertionResults.length]]));
const f2 = new Map(r2.filter((x) => x.kind === 'file').map((x) => [x.file, x.seq]));
const files = r1.filter((x) => x.kind === 'file').sort((a, b) => a.file.localeCompare(b.file));
const mb = (n) => (n / 1048576).toFixed(1), kb = (n) => Math.round(n / 1024);
const sum = (a, k) => a.reduce((n, x) => n + x[k], 0);
const wall = Number(readFileSync(join(S, 'run1.end'), 'utf8')) - Number(readFileSync(join(S, 'run1.start'), 'utf8'));
const gone = JSON.parse(readFileSync(join(S, 'gone-unit.json'), 'utf8')).testResults.sort((a, b) => a.name.localeCompare(b.name));
const L = [];
L.push('# The walkers\' freeze: the measure before any test changes');
L.push('');
L.push('MIGRATION.md section 6, decision 28 (Post-v1.1.0, `chat/walkers-freeze`, 2026-12-12). Read only: nothing was changed until Mario\'s go.');
L.push('');
L.push('## The question');
L.push('');
L.push('Of the 52 EXPO ON PAGE files, how many are walks that ask the page at every tap and how many only read the old app\'s files; how many comparisons each walk makes; how large a record of the page\'s side would be; how long a recording takes; and which walks would not repeat.');
L.push('');
L.push('## How it was read');
L.push('');
L.push('A scratch copy of the tree (`node tools/tree-at.mjs --working`) ran the 35 walk files and the two stored-state files (`integration/stored-state.test.ts` and its sweep, OPEN) under a Vitest setup file that wraps `assert.equal`, `strictEqual`, `deepEqual` and `deepStrictEqual` and the test phone\'s `launch`, `ev`, `dump` and `generate` (`support/stored-state.ts`). For every comparison it took the expected value as JSON: its size, whether that exact value had been seen in the file before, and a running digest of the whole sequence. The expected value of a walk\'s comparison is the page\'s; a file\'s hand typed comparisons are counted with them, so each figure is an upper bound. The instrument was shown to fire on one file before the whole run.');
L.push('');
L.push('The run was made twice: as the Mac stands, then with `TZ=UTC` and the test process\'s own clock moved 40 days and 5 hours on. A walk whose sequence digest is the same in both makes a record that repeats in CI\'s zone and on another day.');
L.push('');
L.push('The 17 unit files were run in a second copy with the old app removed as `test-ledger_page-gone.mjs` removes it: a test that fails there needs the old app.');
L.push('');
L.push('## The counts');
L.push('');
L.push('- **52 EXPO ON PAGE files: 35 walks** (20 integration, 15 sweeps), each of which boots the old page through a test phone, **and 17 unit files** that read the old app\'s files and boot nothing. No walk file imports the old app itself; their 15 helpers under `tests/support/native-*.ts` do (37 import lines of the Angular models), with the page\'s taps and the Expo app\'s in the same functions.');
L.push(`- **One recording of all 37 files takes ${wall} s** on this Mac (${rep.numPassedTests} tests passed, ${rep.numFailedTests} failed, ${rep.numPendingTests} skipped; ${Math.round(sum(files.map((x) => ({ s: (dur.get(x.file) || [0])[0] })), 's'))} file seconds, run in parallel).`);
L.push(`- **${sum(files, 'n').toLocaleString('en-US')} comparisons**, ${sum(files, 'dumps').toLocaleString('en-US')} reads of the page\'s whole store, ${sum(files, 'evs').toLocaleString('en-US')} calls into the page, ${sum(files, 'launches').toLocaleString('en-US')} launches of it.`);
L.push(`- **A record of every expected value as written would be ${mb(sum(files, 'naive'))} MB. Each distinct value held once: ${mb(sum(files, 'uniq'))} MB** (${sum(files, 'dN').toLocaleString('en-US')} distinct values, ${sum(files, 'dBig').toLocaleString('en-US')} of them over 64 bytes). **Each distinct value as a 24 byte digest, the small ones in full: ${kb(sum(files, 'dSmall') + 24 * sum(files, 'dBig'))} KB.**`);
L.push('- The page also hands the Expo side what it starts from: its clock, the keys it stored (a whole store is up to 318 KB; the backup corpus holds a whole phone in about 8 KB compressed), the draws of a seeded sequence, and which rows a sheet has.');
L.push('- **35 of the 37 files repeat** in another zone and 40 days on. **The two wizard files do not** (44 of their tests): run alone, the integration file repeats with the clock moved and differs under `TZ=UTC`, so its record is keyed by the zone, and the walk has to pin one as the stored-state walks do.');
L.push('- Every draw is seeded on both apps (`seedBoth`, the phone\'s pinned `Math.random`), and every clock a walk reads is the page\'s pinned one (`P.ev(\'Date.now()\')`).');
L.push('- Five EXPO ON PAGE files have no break in `test-ledger_breaks.json`: `integration/native-live-bar`, `native-profile`, `native-watch-import`, `native-watch-setup` and `unit/native-testflight`.');
L.push('');
L.push('## Every walk file');
L.push('');
L.push('| File | Tests as run | Seconds | Comparisons | Store reads | Calls into the page | Launches | Distinct values | As written MB | Distinct MB | Digests KB | Programs generated | Repeats |');
L.push('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const x of files) {
  const d = dur.get(x.file) || [0, 0];
  L.push(`| \`${x.file.replace('.test.ts', '')}\` | ${d[1]} | ${d[0]} | ${x.n} | ${x.dumps} | ${x.evs} | ${x.launches} | ${x.dN} | ${mb(x.naive)} | ${mb(x.uniq)} | ${kb(x.dSmall + 24 * x.dBig)} | ${x.seeds} | ${f2.get(x.file) === x.seq ? 'yes' : 'NO'} |`);
}
L.push('');
L.push('`integration/native-store` and `integration/native-this-week` import the stored-state test file and run its 25 tests under their own check, so they count 30 tests each; `sweeps/native-store` runs only what it imports.');
L.push('');
L.push('## The 17 unit files, with the old app gone');
L.push('');
L.push('| File | Tests as run | Need the old app |');
L.push('|---|---|---|');
let T = 0, F = 0, whole = 0;
for (const t of gone) {
  const n = t.assertionResults.length, f = t.assertionResults.filter((a) => a.status === 'failed').length;
  T += n; F += f; if (!n) whole++;
  L.push(`| \`${t.name.split('/tests/').pop().replace('.test.ts', '')}\` | ${n || 'did not load'} | ${n ? f : 'reads the old app while it loads'} |`);
}
L.push('');
L.push(`${gone.length - whole} files load: ${F} of their ${T} tests need the old app and ${T - F} stay. ${whole} files read the old app while they load, so their tests are placed at the split.`);
L.push('');
writeFileSync(OUT, L.join('\n'));
console.log('wrote ' + OUT + ' (' + L.length + ' lines)');
