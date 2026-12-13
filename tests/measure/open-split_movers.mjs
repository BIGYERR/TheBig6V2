// Moves named top-level declarations of a tests/support module into its page half (<name>-page.ts), with every
// declaration that reads one of them. The page half imports what it still needs from the first and hands on the whole
// of it (export *), so a test file that used the module as one namespace keeps every name by importing the page half.
//   node movers.mjs <repo> <support file> <page support file> <head.txt> <name,name,...> [--dry]
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, join } from 'node:path';

const [repo, file, pageFile, headFile, namesArg, dry] = process.argv.slice(2);
const require = createRequire(join(repo, 'tests', 'package.json'));
const ts = require('typescript');
const text = readFileSync(join(repo, file), 'utf8');
const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);

// top-level declarations by name
const decl = new Map(); // name -> statement
const stmtNames = new Map(); // statement -> names
const imports = [];
let exportList = null;
for (const st of sf.statements) {
  const names = [];
  if (ts.isImportDeclaration(st)) { imports.push(st); continue; }
  if (ts.isExportDeclaration(st) && st.exportClause && ts.isNamedExports(st.exportClause) && !st.moduleSpecifier) { exportList = st; continue; }
  if ((ts.isFunctionDeclaration(st) || ts.isInterfaceDeclaration(st) || ts.isTypeAliasDeclaration(st) || ts.isClassDeclaration(st)) && st.name) names.push(st.name.text);
  if (ts.isVariableStatement(st)) for (const d of st.declarationList.declarations) { const w = (x) => { if (ts.isIdentifier(x)) names.push(x.text); else x.elements.forEach((e) => e.name && w(e.name)); }; w(d.name); }
  for (const n of names) decl.set(n, st);
  stmtNames.set(st, names);
}
const refsOf = (st) => {
  const out = new Set();
  const v = (n) => {
    if (ts.isIdentifier(n) && decl.has(n.text)) {
      const p = n.parent;
      const prop = (ts.isPropertyAccessExpression(p) && p.name === n) || (ts.isPropertyAssignment(p) && p.name === n) || (ts.isPropertySignature(p) && p.name === n) || (ts.isQualifiedName(p) && p.right === n);
      if (!prop && decl.get(n.text) !== st) out.add(n.text);
    }
    ts.forEachChild(n, v);
  };
  v(st);
  return out;
};
const refs = new Map([...stmtNames.keys()].map((st) => [st, refsOf(st)]));
const moving = new Set();
for (const n of namesArg.split(',').filter(Boolean)) { if (!decl.has(n)) throw new Error('movers: no top-level ' + n + ' in ' + file); moving.add(decl.get(n)); }
for (let grew = true; grew;) {
  grew = false;
  for (const [st, r] of refs) if (!moving.has(st) && [...r].some((n) => moving.has(decl.get(n)))) { moving.add(st); grew = true; }
}
const movedNames = new Set([...moving].flatMap((st) => stmtNames.get(st)));
const needed = new Set();
for (const st of moving) for (const n of refs.get(st)) if (!movedNames.has(n)) needed.add(n);
// what the first half must export for the page half
const exported = new Set();
for (const [st, names] of stmtNames) if (st.modifiers && st.modifiers.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) names.forEach((n) => exported.add(n));
if (exportList) for (const e of exportList.exportClause.elements) exported.add(e.name.text);
const toExport = [...needed].filter((n) => !exported.has(n));
const wasExported = [...movedNames].filter((n) => exported.has(n));

// the first half: the moved statements cut, their names out of the export list, the newly needed names exported
const cuts = [...moving].map((st) => [st.getFullStart(), st.getEnd()]);
let first = text;
const edits = cuts.map(([a, b]) => [a, b, '']);
if (exportList) {
  const keepNames = exportList.exportClause.elements.map((e) => e.getText(sf)).filter((t) => !movedNames.has(t.split(/\s+as\s+/)[0].trim().replace(/^type\s+/, '')));
  const isType = (n) => { const st = decl.get(n); return ts.isInterfaceDeclaration(st) || ts.isTypeAliasDeclaration(st); };
  const all = [...keepNames, ...toExport.map((n) => (isType(n) ? 'type ' + n : n))];
  edits.push([exportList.getStart(sf), exportList.getEnd(), 'export {\n  ' + all.join(', ') + ',\n};']);
} else if (toExport.length) {
  for (const n of toExport) { const st = decl.get(n); edits.push([st.getStart(sf), st.getStart(sf), 'export ']); }
}
edits.sort((a, b) => b[0] - a[0]);
for (const [a, b, t] of edits) first = first.slice(0, a) + t + first.slice(b);

// the page half
const base = './' + basename(file);
const body = [...moving].sort((a, b) => a.getFullStart() - b.getFullStart()).map((st) => {
  let s = text.slice(st.getFullStart(), st.getEnd());
  const names = stmtNames.get(st);
  const isExp = st.modifiers && st.modifiers.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
  if (!isExp && names.some((n) => exported.has(n))) { const at = st.getStart(sf) - st.getFullStart(); s = s.slice(0, at) + 'export ' + s.slice(at); }
  return s;
}).join('');
const valueNeeded = [...needed].filter((n) => { const st = decl.get(n); return !(ts.isInterfaceDeclaration(st) || ts.isTypeAliasDeclaration(st)); });
const typeNeeded = [...needed].filter((n) => !valueNeeded.includes(n));
let page = readFileSync(headFile, 'utf8').replace(/\n*$/, '\n');
page += imports.map((i) => i.getText(sf)).join('\n') + '\n';
if (valueNeeded.length) page += `import { ${valueNeeded.sort().join(', ')} } from '${base}';\n`;
if (typeNeeded.length) page += `import type { ${typeNeeded.sort().join(', ')} } from '${base}';\n`;
page += `export * from '${base}';\n`;
page += body.replace(/^\n*/, '\n') + '\n';
console.log(`movers: ${file} -> ${pageFile}: moved ${[...movedNames].join(', ')}; the first half now exports ${toExport.join(', ') || 'nothing new'}; exported before: ${wasExported.length} of the moved`);
if (!dry) {
  if (existsSync(join(repo, pageFile))) throw new Error('movers: ' + pageFile + ' is there already');
  writeFileSync(join(repo, file), first);
  writeFileSync(join(repo, pageFile), page);
}
