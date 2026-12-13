// Takes out of a test file what nothing in it reads any more: unused imports, and unused top-level functions and
// constants, again and again until none is left. Then lists the top-level statements that are neither a declaration
// nor a test, for a look by hand (a loop or a call at file scope may still reach the page).
//   node prune.mjs <repo> <test file> [--keep name,name]
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const [repo, file, , keepArg] = process.argv.slice(2);
const keep = new Set((keepArg || '').split(',').filter(Boolean));
const require = createRequire(join(repo, 'tests', 'package.json'));
const ts = require('typescript');
const abs = join(repo, file);
const cfgPath = join(repo, 'tests', 'tsconfig.json');
const parsed = ts.getParsedCommandLineOfConfigFile(cfgPath, { noUnusedLocals: true, noUnusedParameters: false }, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: (d) => { throw new Error(ts.flattenDiagnosticMessageText(d.messageText, '\n')); } });
let removed = 0;
for (let round = 0; round < 40; round++) {
  const program = ts.createProgram([abs], parsed.options);
  const sf = program.getSourceFile(abs);
  const diags = program.getSemanticDiagnostics(sf).filter((d) => [6133, 6192, 6196, 6198].includes(d.code));
  if (!diags.length) break;
  const text = sf.getFullText();
  const cuts = [];
  for (const d of diags) {
    let n = ts.getTokenAtPosition ? ts.getTokenAtPosition(sf, d.start) : null;
    if (!n) { const find = (x) => { let hit = null; ts.forEachChild(x, (c) => { if (!hit && c.getStart(sf) <= d.start && d.start < c.getEnd()) hit = find(c) || c; }); return hit; }; n = find(sf); }
    // climb to what can be removed
    let cur = n;
    while (cur && cur.parent && cur.parent !== sf && !ts.isImportSpecifier(cur) && !ts.isImportDeclaration(cur) && !(ts.isVariableStatement(cur) && cur.parent === sf) && !(ts.isFunctionDeclaration(cur) && cur.parent === sf) && !ts.isVariableDeclaration(cur) && !ts.isBindingElement(cur) && !ts.isNamespaceImport(cur) && !ts.isImportClause(cur)) cur = cur.parent;
    if (!cur) continue;
    const nameOf = (x) => (x.name && ts.isIdentifier(x.name) ? x.name.text : '');
    if (keep.has(nameOf(cur))) continue;
    if (ts.isImportDeclaration(cur) || d.code === 6192) { let imp = cur; while (imp && !ts.isImportDeclaration(imp)) imp = imp.parent; if (imp) cuts.push([imp.getFullStart(), imp.getEnd()]); continue; }
    if (ts.isNamespaceImport(cur) || ts.isImportClause(cur)) { let imp = cur; while (!ts.isImportDeclaration(imp)) imp = imp.parent; cuts.push([imp.getFullStart(), imp.getEnd()]); continue; }
    if (ts.isImportSpecifier(cur)) {
      const list = cur.parent.elements;
      if (list.length === 1) { let imp = cur; while (!ts.isImportDeclaration(imp)) imp = imp.parent; cuts.push([imp.getFullStart(), imp.getEnd()]); }
      else { const i = list.indexOf(cur); if (i < list.length - 1) cuts.push([cur.getStart(sf), list[i + 1].getStart(sf)]); else cuts.push([list[i - 1].getEnd(), cur.getEnd()]); }
      continue;
    }
    if (ts.isBindingElement(cur)) {
      const list = cur.parent.elements;
      if (list.length === 1) { let st = cur; while (st && !(ts.isVariableStatement(st))) st = st.parent; if (st && st.parent === sf && st.declarationList.declarations.length === 1) cuts.push([st.getFullStart(), st.getEnd()]); }
      else { const i = list.indexOf(cur); if (i < list.length - 1) cuts.push([cur.getStart(sf), list[i + 1].getStart(sf)]); else cuts.push([list[i - 1].getEnd(), cur.getEnd()]); }
      continue;
    }
    if (ts.isVariableDeclaration(cur)) {
      const st = cur.parent.parent;
      if (!ts.isVariableStatement(st) || st.parent !== sf) continue;
      const list = cur.parent.declarations;
      if (list.length === 1) cuts.push([st.getFullStart(), st.getEnd()]);
      else { const i = list.indexOf(cur); if (i < list.length - 1) cuts.push([cur.getStart(sf), list[i + 1].getStart(sf)]); else cuts.push([list[i - 1].getEnd(), cur.getEnd()]); }
      continue;
    }
    if (ts.isFunctionDeclaration(cur) || ts.isVariableStatement(cur)) cuts.push([cur.getFullStart(), cur.getEnd()]);
  }
  if (!cuts.length) break;
  // the first statement's leading comment is the file's head: it stays
  const firstFull = sf.statements[0].getFullStart(), firstStart = sf.statements[0].getStart(sf);
  for (const c of cuts) if (c[0] === firstFull) c[0] = firstStart;
  cuts.sort((a, b) => b[0] - a[0]);
  let out = text, last = Infinity;
  for (const [a, b] of cuts) { if (b > last) continue; out = out.slice(0, a) + out.slice(b); last = a; removed++; }
  writeFileSync(abs, out);
}
const sf = ts.createSourceFile(abs, readFileSync(abs, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
const loose = [];
for (const st of sf.statements) {
  if (ts.isImportDeclaration(st) || ts.isFunctionDeclaration(st) || ts.isVariableStatement(st) || ts.isTypeAliasDeclaration(st) || ts.isInterfaceDeclaration(st)) continue;
  const t = st.getText(sf);
  if (/^(test|it|describe)\b/.test(t)) continue;
  loose.push(`${sf.getLineAndCharacterOfPosition(st.getStart(sf)).line + 1}: ${t.split('\n')[0].slice(0, 140)}`);
}
console.log(`prune: ${file}: ${removed} unused taken out` + (loose.length ? '\n  at file scope, to read:\n  ' + loose.join('\n  ') : ''));
