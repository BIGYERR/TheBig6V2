// Static counts of test files, as tests/measure/test-ledger_write.mjs reads them.  node counts.mjs <repo> <out.json|-> <file ...>
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const [repo, out, ...files] = process.argv.slice(2);
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const count = (s, re) => (s.match(re) || []).length;
const TEST_RE = /(^|\n)\s*(?:test|it)(?:\.(?:each|skip|only|todo|skipIf|runIf)(?:\([^\n]*?\))?)?\(/g;
const ASSERT_RE = /\bassert(?:\.[a-zA-Z]+)?\(|\bexpect\(/g;
const res = {};
for (const f of files) { if (!existsSync(join(repo, f))) { res[f] = null; continue; } const s = stripComments(readFileSync(join(repo, f), 'utf8')); res[f] = { tests: count(s, TEST_RE), asserts: count(s, ASSERT_RE) }; }
if (out !== '-') writeFileSync(out, JSON.stringify(res, null, 1));
for (const [f, v] of Object.entries(res)) console.log(f, v ? v.tests + ' tests ' + v.asserts + ' assertions' : 'absent');
