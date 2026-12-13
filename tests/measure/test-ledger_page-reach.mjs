#!/usr/bin/env node
// The test ledger (MIGRATION.md section 6, decision 24): which test files still reach the old page, read from their
// imports alone. Read only; it boots nothing.
//
//   node tests/measure/test-ledger_page-reach.mjs            the table, one line per test file of tests/
//   node tests/measure/test-ledger_page-reach.mjs --json     the same as JSON
//
// A test file reaches the page when an import it runs (never a type import, which the runner erases) leads, through
// tests/support, to one of the page's own doors:
//   tests/support/app.ts, app-copy.ts        the VM boot of the page and its patched copies (tests/harness.js)
//   tests/support/engine-modules.ts          the engine read from the page's source folder
//   frontends/app/                           the Angular app, the legacy script, the page's build
// A frozen walk (the walkers' freeze, tests/support/walk-tape.ts) names its page half on lines that begin their
// condition with `T.fromPage`: `const PAGE = T.fromPage ? await import('...') : null;`. Those imports run only under
// UPDATE_WALKS=page, while the record is made, so they are not counted: with the record in hand the file reaches nothing.
// A file that reaches none of them runs with the page's folder gone. The delete step (MIGRATION.md phase 5) may
// remove a file that reaches one only when the ledger names what stands in for it.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const TESTS = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = resolve(TESTS, '..');
const rel = (p) => relative(REPO, p).split('\\').join('/');

/** The import lines of a file that run: `import type` lines, and lines that import only types, are left out. */
function runtimeImports(text) {
  const out = [];
  const re = /(?:^|\n)\s*(?:import|export)\s+(type\s+)?([^'";]*?)\s*from\s*['"]([^'"]+)['"]/g;
  let m;
  while ((m = re.exec(text))) {
    if (m[1]) continue;
    const names = m[2].trim();
    if (/^\{[^}]*\}$/.test(names)) {
      const parts = names.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean);
      if (parts.length && parts.every((s) => s.startsWith('type '))) continue;
    }
    out.push(m[3]);
  }
  // An import for its effects alone (`import './stored-state.test.ts';`): a test file that runs another's tests.
  for (const d of text.matchAll(/(?:^|\n)\s*import\s*['"]([^'"]+)['"]/g)) out.push(d[1]);
  for (const d of text.matchAll(/\bimport\(\s*['"]([^'"]+)['"]\s*\)/g)) {
    // The page half of a frozen walk: its line says T.fromPage before the import (see the head).
    const line = text.slice(text.lastIndexOf('\n', d.index) + 1, d.index);
    if (/\bT\.fromPage\b/.test(line)) continue;
    out.push(d[1]);
  }
  for (const d of text.matchAll(/\brequire\(\s*['"]([^'"]+)['"]\s*\)/g)) out.push(d[1]);
  return out;
}

function resolveImport(from, spec) {
  if (!spec.startsWith('.')) return null;
  const base = resolve(dirname(from), spec);
  for (const p of [base, base + '.ts', base + '.tsx', base + '.mjs', base + '.js', join(base, 'index.ts')]) if (existsSync(p) && !p.endsWith('/')) { try { readFileSync(p); return p; } catch { /* a folder */ } }
  return base;
}

const DOORS = [
  [/^tests\/support\/app\.ts$/, 'the page booted (support/app.ts)'],
  [/^tests\/support\/app-copy\.ts$/, 'a patched copy of the page (support/app-copy.ts)'],
  [/^tests\/harness\.js$/, 'the page booted (harness.js)'],
  [/^tests\/support\/engine-modules\.ts$/, "the page's source folder (support/engine-modules.ts)"],
  [/^frontends\/app\//, "the old app's files (frontends/app)"],
];
const doorOf = (p) => { const r = rel(p); const d = DOORS.find(([re]) => re.test(r)); return d ? d[1] + (r.startsWith('frontends/app/') ? ': ' + r.replace(/^frontends\/app\//, '').split('/').slice(0, 3).join('/') : '') : null; };

const cache = new Map();
/** Every door a file reaches through the imports it runs, and the tests/support files on the way. */
function reach(file, seen = new Set()) {
  if (cache.has(file)) return cache.get(file);
  const doors = new Map();
  if (seen.has(file)) return doors;
  seen.add(file);
  let text = '';
  try { text = readFileSync(file, 'utf8'); } catch { return doors; }
  for (const spec of runtimeImports(text)) {
    const to = resolveImport(file, spec);
    if (!to) continue;
    const d = doorOf(to);
    if (d) { if (!doors.has(d)) doors.set(d, rel(file)); continue; }
    if (rel(to).startsWith('tests/')) for (const [k, v] of reach(to, seen)) if (!doors.has(k)) doors.set(k, v);
  }
  // Reading the page's files by path, not by import.
  if (/dist-github-pages|legacy['"]?, ?['"]src|frontends['"], ['"]app['"]|frontends\/app\//.test(text.replace(/\/\/[^\n]*/g, '')) && rel(file).startsWith('tests/') && !/support\/(app|app-copy|engine-modules|global-setup)\.ts$/.test(rel(file))) {
    doors.set("names the old app's files by path", rel(file));
  }
  cache.set(file, doors);
  return doors;
}

const rows = [];
for (const dir of ['unit', 'integration', 'sweeps']) {
  for (const f of readdirSync(join(TESTS, dir)).filter((n) => n.endsWith('.test.ts')).sort()) {
    const file = join(TESTS, dir, f);
    const doors = reach(file, new Set());
    rows.push({ file: rel(file), native: f.startsWith('native-'), page: doors.size > 0, doors: [...doors].map(([door, via]) => ({ door, via })) });
  }
}

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(rows, null, 1));
} else {
  const free = rows.filter((r) => !r.page);
  const bound = rows.filter((r) => r.page);
  console.log(`# Which test files of tests/ still reach the old page\n`);
  console.log(`${rows.length} test files. ${free.length} reach nothing of the page (${free.filter((r) => r.native).length} of them the Expo app's own). ${bound.length} reach it (${bound.filter((r) => r.native).length} of them the Expo app's own).\n`);
  console.log('| File | Reaches the page | Through |');
  console.log('|---|---|---|');
  for (const r of rows) console.log(`| \`${r.file}\` | ${r.page ? 'yes' : 'no'} | ${r.doors.map((d) => d.door + (d.via !== r.file ? ' (via ' + d.via.replace('tests/', '') + ')' : '')).join('; ')} |`);
}
