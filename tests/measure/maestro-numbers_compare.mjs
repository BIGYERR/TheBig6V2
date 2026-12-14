#!/usr/bin/env node
// The numbers check's comparison (MIGRATION.md section 3.3, decision 23). Each screen of both apps was read from
// Maestro's hierarchy at the top and after each swipe down (old-<screen>-<n>.json, the old app in Safari;
// expo-<screen>-<n>.json, the Expo app; tests/measure/maestro-numbers/screens.sh). Every string that holds a number is
// gathered from both fields of every node (maestro-numbers_texts.mjs), and the two sets compared: what only one app
// carries is listed, and each such string is read against the two screenshots before it is called a difference.
// Writes <dir>/numbers.md and prints a summary.
//
//   node measure/maestro-numbers_compare.mjs <dir> [screen ...]
//
// What is read: the old app's web view only (Safari's own bars are not the app), and on both sides everything below
// the status bar.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { numbers, screenStrings, setDifference } from './maestro-numbers_texts.mjs';

const [dir, ...only] = process.argv.slice(2);
if (!dir) { console.error('usage: maestro-numbers_compare.mjs <dir> [screen ...]'); process.exit(2); }
const SCREENS = only.length ? only : ['week', 'day2', 'day4', 'progress', 'programs'];
const AREA = { t: 55, b: 874, l: 0, r: 402 };

/** The node whose resource id is `id`, first found depth first. */
function find(n, id) {
  if ((n.attributes || {})['resource-id'] === id) return n;
  for (const k of n.children || []) { const f = find(k, id); if (f) return f; }
  return null;
}

/** The strings with a number in them that one app's reads of one screen carry. */
function read(app, screen) {
  const files = readdirSync(dir).filter((f) => new RegExp('^' + app + '-' + screen + '-\\d+\\.json$').test(f)).sort();
  if (!files.length) throw new Error('no reads of ' + app + ' ' + screen + ' in ' + dir);
  const trees = files.map((f) => {
    const t = JSON.parse(readFileSync(join(dir, f), 'utf8'));
    const root = app === 'old' ? find(t, 'WebView') : t;
    if (!root) throw new Error(f + ': no web view');
    return root;
  });
  return { files: files.length, strings: [...screenStrings(trees, AREA)].filter((x) => /\d/.test(x)) };
}

const md = ['# The numbers check: the old app against the Expo app, one seeded state', ''];
let total = 0;
for (const s of SCREENS) {
  const old = read('old', s), now = read('expo', s);
  const d = setDifference(old.strings, now.strings);
  const n = setDifference(numbers(old.strings), numbers(now.strings));
  total += d.onlyOld.length + d.onlyNew.length;
  console.log(s + ': ' + d.same + ' strings with a number the same; ' + d.onlyOld.length + ' only in the old app, ' + d.onlyNew.length + ' only in the Expo app; numbers alone ' + n.onlyOld.length + ' and ' + n.onlyNew.length + ' (' + old.files + ' and ' + now.files + ' reads)');
  md.push('## ' + s, '', d.same + ' strings with a number the same (' + old.files + ' reads of the old app, ' + now.files + ' of the Expo app).', '',
    '- Only in the old app: ' + (d.onlyOld.map((x) => '`' + x + '`').join(', ') || 'none'),
    '- Only in the Expo app: ' + (d.onlyNew.map((x) => '`' + x + '`').join(', ') || 'none'),
    '- Numbers only in the old app: ' + (n.onlyOld.map((x) => '`' + x + '`').join(', ') || 'none'),
    '- Numbers only in the Expo app: ' + (n.onlyNew.map((x) => '`' + x + '`').join(', ') || 'none'), '');
}
writeFileSync(join(dir, 'numbers.md'), md.join('\n') + '\n');
console.log('numbers: ' + total + ' strings differ across ' + SCREENS.length + ' screens; ' + join(dir, 'numbers.md'));
