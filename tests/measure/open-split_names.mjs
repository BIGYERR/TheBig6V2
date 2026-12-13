// The same tests before and after: every test name each original file ran (the first run, on the tree as it stood)
// against the names its staying half and its page half run now, as multisets.
//   node names.mjs <before.json ...> -- <after.json ...>
import { readFileSync } from 'node:fs';
const args = process.argv.slice(2), cut = args.indexOf('--');
const load = (files) => { const m = new Map(); for (const f of files) for (const tr of JSON.parse(readFileSync(f, 'utf8')).testResults) { const k = tr.name.split('/tests/').pop(); m.set(k, tr.assertionResults.map((a) => a.fullName + ' [' + (a.status === 'pending' ? 'skipped' : a.status) + ']')); } return m; };
const before = load(args.slice(0, cut)), after = load(args.slice(cut + 1));
let bad = 0, total = 0;
for (const [file, names] of before) {
  const page = file.replace(/\.test\.ts$/, '-page.test.ts');
  const now = [...(after.get(file) || []), ...(after.get(page) || [])];
  if (!after.has(file) && !after.has(page)) { console.log(file + ': not run after'); continue; }
  const a = names.slice().sort(), b = now.slice().sort();
  total += a.length;
  const same = a.length === b.length && a.every((x, i) => x === b[i]);
  if (!same) { bad++; const sb = new Set(b), sa = new Set(a); console.log(`${file}: DIFFERS: ${a.length} before, ${b.length} after\n  gone: ${a.filter((x) => !sb.has(x)).slice(0, 3).join(' | ').slice(0, 300)}\n  new: ${b.filter((x) => !sa.has(x)).slice(0, 3).join(' | ').slice(0, 300)}`); }
  else console.log(`${file}: ${a.length} names, the same (${(after.get(file) || []).length} stay${after.has(page) ? ', ' + after.get(page).length + ' in the page file' : ''})`);
}
console.log(`names: ${total} test names before; ${bad} file(s) differ`);
process.exit(bad ? 1 : 0);
