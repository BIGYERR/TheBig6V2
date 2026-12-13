// Splits a test file in two: the tests at the named lines move, whole, into a second file; every other top-level
// statement (imports, helpers, data) is left in both, to be pruned by prune.mjs and by hand.
//   node split.mjs <repo> <test file> <page file> <head.txt for the page file> <line,line,...> [--dry]
// A statement that holds tests inside it (a describe, a loop) moves when every test in it is named, stays when none
// is, and is refused when some are.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const [repo, file, pageFile, headFile, linesArg, dry] = process.argv.slice(2);
const require = createRequire(join(repo, 'tests', 'package.json'));
const ts = require('typescript');
const text = readFileSync(join(repo, file), 'utf8');
const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
const move = new Set(linesArg.split(',').filter(Boolean).map(Number));
const lineOf = (n) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
const isTestCall = (n) => {
  if (!ts.isCallExpression(n)) return false;
  let c = n.expression;
  if (ts.isCallExpression(c)) c = c.expression;
  while (ts.isPropertyAccessExpression(c)) c = c.expression;
  return ts.isIdentifier(c) && (c.text === 'test' || c.text === 'it') && n.arguments.length >= 2;
};
const testsIn = (n, out = []) => { if (isTestCall(n)) { out.push(lineOf(n)); return out; } ts.forEachChild(n, (c) => { testsIn(c, out); }); return out; };

const seen = new Set();
const parts = []; // { from, to, where: 'both' | 'stay' | 'page' }
const stmts = sf.statements;
// the file's head comment: everything before the first statement's own line of code that is a comment block at the top
const firstStart = stmts[0].getStart(sf);
const headEnd = (() => { const lead = ts.getLeadingCommentRanges(text, 0) || []; return lead.length ? lead[lead.length - 1].end : 0; })();
for (let i = 0; i < stmts.length; i++) {
  const st = stmts[i];
  const from = i === 0 ? Math.min(headEnd, firstStart) : st.getFullStart();
  const to = st.getEnd();
  const lines = testsIn(st);
  let where = 'both';
  if (lines.length) {
    const inMove = lines.filter((l) => move.has(l));
    lines.forEach((l) => seen.add(l));
    if (inMove.length === lines.length) where = 'page';
    else if (inMove.length === 0) where = 'stay';
    else {
      // a group with tests on both sides goes to both, each without the other's tests
      const nested = [];
      const find = (n) => { if (ts.isExpressionStatement(n) && isTestCall(n.expression)) { nested.push({ a: n.getFullStart(), b: n.getEnd(), move: move.has(lineOf(n.expression)) }); return; } ts.forEachChild(n, (c) => { find(c); }); };
      find(st);
      const cut = (dropMoved) => { let t = text.slice(from, to); for (const x of nested.filter((y) => y.move === dropMoved).sort((p, q) => q.a - p.a)) t = t.slice(0, x.a - from) + t.slice(x.b - from); return t; };
      parts.push({ from, to, where: 'stay', text: cut(true) });
      parts.push({ from, to, where: 'page', text: cut(false) });
      console.log(`split: the group at line ${lineOf(st)} is in both files, each with its own tests`);
      continue;
    }
  }
  parts.push({ from, to, where });
}
for (const l of move) if (!seen.has(l)) throw new Error('split: no test starts at line ' + l);
const head = text.slice(0, Math.min(headEnd, firstStart));
const tail = text.slice(stmts[stmts.length - 1].getEnd());
const build = (side) => parts.filter((p) => p.where === 'both' || p.where === side).map((p) => p.text ?? text.slice(p.from, p.to)).join('');
const stay = head + build('stay') + tail;
const page = readFileSync(headFile, 'utf8').replace(/\n*$/, '\n') + build('page').replace(/^\n*/, '') + tail;
const n = (s) => (s.match(/(^|\n)\s*(?:test|it)(?:\.(?:each|skip|only|todo|skipIf|runIf)(?:\([^\n]*?\))?)?\(/g) || []).length;
console.log(`split: ${file}: ${n(text)} tests -> ${n(stay)} stay, ${n(page)} to ${pageFile}`);
if (!dry) { writeFileSync(join(repo, file), stay); writeFileSync(join(repo, pageFile), page); }
