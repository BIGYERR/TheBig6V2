// Takes out the top-level statements that start at the named lines (with the comment above each).
//   node drop.mjs <repo> <file> <line,line,...>
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
const [repo, file, linesArg] = process.argv.slice(2);
const require = createRequire(join(repo, 'tests', 'package.json'));
const ts = require('typescript');
const abs = join(repo, file);
let text = readFileSync(abs, 'utf8');
const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
const want = new Set(linesArg.split(',').map(Number));
const cuts = [];
sf.statements.forEach((st, i) => { const l = sf.getLineAndCharacterOfPosition(st.getStart(sf)).line + 1; if (want.has(l)) { want.delete(l); cuts.push([i === 0 ? st.getStart(sf) : st.getFullStart(), st.getEnd(), st.getText(sf).split('\n')[0].slice(0, 90)]); } });
if (want.size) throw new Error('drop: no top-level statement starts at line ' + [...want].join(','));
for (const [a, b, t] of cuts.sort((x, y) => y[0] - x[0])) { text = text.slice(0, a) + text.slice(b); console.log('drop: ' + t); }
writeFileSync(abs, text);
