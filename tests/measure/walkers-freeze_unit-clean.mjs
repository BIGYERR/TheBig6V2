#!/usr/bin/env node
// The walkers' freeze, the unit files (3d): after tests/measure/open-split_split.mjs has moved a file's page tests
// out, takes out of each half what the move left behind, again and again until nothing is left to take:
//   a loop left with an empty body, a describe left with no test, and a local declaration nothing reads any more
//   (a describe's constant that only the moved tests read, which would still read the old app when the file loads).
// The file-level names nothing reads are open-split_prune.mjs's.
//   node tests/measure/walkers-freeze_unit-clean.mjs <tests/unit/x.test.ts> ...
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const require = createRequire(join(REPO, 'tests', 'package.json'));
const ts = require('typescript');

/** Empty loops and describes with no test. */
function empties(file) {
  for (let round = 0; round < 10; round++) {
    const text = readFileSync(file, 'utf8');
    const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
    const callee = (c) => { let e = c.expression; if (ts.isCallExpression(e)) e = e.expression; while (ts.isPropertyAccessExpression(e)) e = e.expression; return ts.isIdentifier(e) ? e.text : ''; };
    const hasTest = (x) => { let found = false; const v = (y) => { if (ts.isCallExpression(y) && ['test', 'it'].includes(callee(y)) && y.arguments.length >= 2) found = true; else ts.forEachChild(y, v); }; v(x); return found; };
    const cuts = [];
    const visit = (x) => {
      if ((ts.isForStatement(x) || ts.isForOfStatement(x) || ts.isForInStatement(x)) && ts.isBlock(x.statement) && x.statement.statements.length === 0) { cuts.push([x.getFullStart(), x.getEnd(), 'an empty loop']); return; }
      if (ts.isExpressionStatement(x) && ts.isCallExpression(x.expression) && callee(x.expression) === 'describe' && !hasTest(x)) { cuts.push([x.getFullStart(), x.getEnd(), 'a describe with no test: ' + x.expression.arguments[0].getText(sf).slice(0, 60)]); return; }
      ts.forEachChild(x, visit);
    };
    visit(sf);
    if (!cuts.length) break;
    let t = text;
    for (const [a, b, what] of cuts.sort((p, q) => q[0] - p[0])) { t = t.slice(0, a) + t.slice(b); console.log('clean: ' + file.split('/tests/').pop() + ': took out ' + what); }
    writeFileSync(file, t);
  }
}

const cfgPath = join(REPO, 'tests', 'tsconfig.json');
const parsed = ts.getParsedCommandLineOfConfigFile(cfgPath, { noUnusedLocals: true, noUnusedParameters: false }, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: (d) => { throw new Error(ts.flattenDiagnosticMessageText(d.messageText, '\n')); } });
for (const rel of process.argv.slice(2)) {
  empties(join(REPO, rel));
  const abs = join(REPO, rel);
  let total = 0;
  for (let round = 0; round < 30; round++) {
    const program = ts.createProgram([abs], parsed.options);
    const sf = program.getSourceFile(abs);
    const diags = program.getSemanticDiagnostics(sf).filter((d) => [6133, 6198].includes(d.code));
    const text = sf.getFullText();
    const cuts = [];
    for (const d of diags) {
      let n = ts.getTokenAtPosition ? ts.getTokenAtPosition(sf, d.start) : null;
      if (!n) { const find = (x) => { if (d.start >= x.getStart(sf) && d.start < x.getEnd()) { return ts.forEachChild(x, find) || x; } }; n = find(sf); }
      let decl = n;
      while (decl && !ts.isVariableDeclaration(decl) && !ts.isFunctionDeclaration(decl) && !ts.isImportDeclaration(decl)) decl = decl.parent;
      if (!decl || ts.isImportDeclaration(decl)) continue;
      if (ts.isFunctionDeclaration(decl)) { if (!ts.isSourceFile(decl.parent)) cuts.push([decl.getFullStart(), decl.getEnd(), decl.name ? decl.name.text : 'function']); continue; }
      const list = decl.parent, stmt = list.parent;
      if (!ts.isVariableDeclarationList(list) || !ts.isVariableStatement(stmt) || ts.isSourceFile(stmt.parent)) continue;
      // one name of a pattern unused is not the whole declaration unused
      if (!ts.isIdentifier(decl.name)) continue;
      if (list.declarations.length === 1) cuts.push([stmt.getFullStart(), stmt.getEnd(), decl.name.text]);
      else {
        const i = list.declarations.indexOf(decl);
        const a = i === 0 ? decl.getStart(sf) : list.declarations[i - 1].getEnd();
        const b = i === 0 ? list.declarations[1].getStart(sf) : decl.getEnd();
        cuts.push([a, b, decl.name.text]);
      }
    }
    if (!cuts.length) break;
    // never two cuts that overlap in one round
    cuts.sort((p, q) => q[0] - p[0]);
    let t = text, last = Infinity;
    for (const [a, b, name] of cuts) { if (b > last) continue; t = t.slice(0, a) + t.slice(b); last = a; total++; console.log('unused: ' + rel.replace('tests/', '') + ': ' + name); }
    writeFileSync(abs, t);
  }
}
