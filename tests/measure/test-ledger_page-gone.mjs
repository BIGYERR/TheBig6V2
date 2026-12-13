#!/usr/bin/env node
// The test ledger (MIGRATION.md section 6, decision 24): do the tests the ledger says stay really run with the old app
// gone? Read only on this checkout: it works in a copy of the tree.
//
//   node tools/tree-at.mjs --working <scratch>/gone      (a copy of this checkout, the tests' packages alone)
//   node tests/measure/test-ledger_page-gone.mjs <scratch>/gone [--fast]
//
// In the copy it removes what the delete step removes of the page: frontends/app (the Angular app, the legacy script,
// the page's build), dist-github-pages, the root index.html and tests/harness.js. Then it runs every test file whose
// plan in tests/measure/test-ledger_rows.json needs no page (KEEP, RE-POINTED, SPLIT, CARRIED, NEW, EXPO OWN, FROZEN), with a
// Vitest config that builds no page first, and writes tests/measure/test-ledger_page-gone.md here: each file, its
// tests, and whether it is green. --fast leaves the sweeps out (they take minutes). The website, the admin and what
// they share are copied in from this checkout when the copy lacks them: the delete step leaves them. A file that still reaches the
// page fails before its first test, by name. It refuses to run on a folder that is a git checkout.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const tree = process.argv[2] && !process.argv[2].startsWith('--') ? resolve(process.argv[2]) : null;
if (!tree) { console.error('usage: node tests/measure/test-ledger_page-gone.mjs <a tools/tree-at.mjs --working copy> [--fast]'); process.exit(2); }
if (existsSync(join(tree, '.git'))) { console.error(`page-gone: ${tree} is a git checkout; give it a copy made by tools/tree-at.mjs --working`); process.exit(2); }
const fast = process.argv.includes('--fast');

const GONE = ['frontends/app', 'dist-github-pages', 'index.html', 'tests/harness.js'];
for (const p of GONE) rmSync(join(tree, p), { recursive: true, force: true });
for (const p of GONE) if (existsSync(join(tree, p))) { console.error(`page-gone: could not remove ${p}`); process.exit(1); }

// What the delete step leaves and a tree-at copy does not carry: the website, the admin and what they share, which
// two of the e2e's own tests read.
const REPO = resolve(HERE, '..', '..');
for (const d of ['frontends/common', 'frontends/website', 'frontends/admin']) {
  if (!existsSync(join(tree, d))) cpSync(join(REPO, d), join(tree, d), { recursive: true, filter: (src) => !/node_modules|\/dist(\/|$)|\/\.angular(\/|$)/.test(src) });
}

const TESTS = join(tree, 'tests');
const config = readFileSync(join(TESTS, 'vitest.config.mts'), 'utf8');
if (!config.includes("globalSetup: ['./support/global-setup.ts'],")) { console.error('page-gone: the Vitest config names no global setup to take out'); process.exit(1); }
writeFileSync(join(TESTS, 'vitest.page-gone.config.mts'), config.replace("    globalSetup: ['./support/global-setup.ts'],\n", ''));

const rows = JSON.parse(readFileSync(join(HERE, 'test-ledger_rows.json'), 'utf8'));
const STAY = new Set(['KEEP', 'RE-POINTED', 'SPLIT', 'CARRIED', 'NEW', 'EXPO OWN', 'FROZEN']);
const files = Object.keys(rows).filter((f) => f.startsWith('tests/') && STAY.has(rows[f].plan) && (!fast || !f.startsWith('tests/sweeps/'))).sort();
const json = join(tree, 'page-gone.json');
rmSync(json, { force: true });
const r = spawnSync('npx', ['vitest', 'run', '--config', 'vitest.page-gone.config.mts', ...files.map((f) => f.replace(/^tests\//, '')), '--reporter=json', '--outputFile=' + json], { cwd: TESTS, encoding: 'utf8', maxBuffer: 256 << 20 });
if (!existsSync(json)) { console.error('page-gone: the run wrote no report\n' + (r.stdout || '').slice(-2000) + (r.stderr || '').slice(-2000)); process.exit(1); }
const j = JSON.parse(readFileSync(json, 'utf8'));
const by = new Map(j.testResults.map((t) => [t.name.split('/tests/').pop(), t]));
const L = [];
let green = 0, tests = 0, red = 0;
L.push('# The tests that stay, run with the old app gone');
L.push('');
L.push('Written by `node tests/measure/test-ledger_page-gone.mjs <a copy of the tree>`' + (fast ? ' `--fast` (the sweeps left out)' : '') + '. In the copy: `' + GONE.join('`, `') + '` removed, and no page built before the run.');
L.push('');
const body = [];
for (const f of files) {
  const t = by.get(f.replace(/^tests\//, ''));
  const n = t ? t.assertionResults.length : 0;
  const bad = t ? t.assertionResults.filter((a) => a.status === 'failed').length : 0;
  const ok = !!t && t.status === 'passed' && bad === 0 && n > 0;
  if (ok) green++; else red++;
  tests += n;
  body.push(`| \`${f.replace(/^tests\//, '')}\` | ${rows[f].plan} | ${n} | ${ok ? 'green' : 'RED' + (t ? (n === 0 ? ': it did not load: ' + String(t.message || '').split('\n')[0].slice(0, 160) : `: ${bad} failed`) : ': it did not run')} |`);
}
L.push(`${files.length} files. ${green} green, ${red} red. ${tests} tests ran (${j.numPassedTests} passed, ${j.numFailedTests} failed, ${j.numPendingTests} skipped).`);
L.push('');
L.push('| File | Plan | Tests that ran | With the old app gone |');
L.push('|---|---|---|---|');
L.push(...body);
writeFileSync(join(HERE, 'test-ledger_page-gone' + (fast ? '_fast' : '') + '.md'), L.join('\n') + '\n');
console.log(`page-gone: ${files.length} files, ${green} green, ${red} red, ${tests} tests`);
process.exit(red ? 1 : 0);
