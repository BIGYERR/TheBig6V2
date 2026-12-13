#!/usr/bin/env node
// The walkers' freeze, the unit files (3d): which tests of a unit file read the old app's files, by reading the file.
// A name is the old app's when its declaration names an old app path or reads another such name it can see; a test is
// the page's when its body does (the words inside string literals aside: a title that says "today's" names nothing).
// On the 13 files that load with the old app gone it named exactly the tests that failed there (2026-12-12).
//   node tests/measure/walkers-freeze_unit-reads.mjs <tests/unit/x.test.ts> ...     prints each file's tests to move, by line
// Then: tests/measure/open-split_split.mjs moves those lines into <x>-page.test.ts, walkers-freeze_unit-clean.mjs takes
// out what the move left empty or unread, and open-split_prune.mjs the file-level names nothing reads.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const require = createRequire(join(REPO, 'tests', 'package.json'));
const ts = require('typescript');
const SEED = /frontends\/app\b|'frontends', 'app'|"frontends", "app"/;
for (const rel of process.argv.slice(2)) {
  const text = readFileSync(join(REPO, rel), 'utf8');
  const sf = ts.createSourceFile(rel, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const lineOf = (n) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
  const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
  const callee = (n) => { let c = n.expression; if (ts.isCallExpression(c)) c = c.expression; while (ts.isPropertyAccessExpression(c)) c = c.expression; return ts.isIdentifier(c) ? c.text : ''; };
  const isTest = (n) => ts.isCallExpression(n) && n.arguments.length >= 2 && ['test', 'it'].includes(callee(n));
  // every declaration, with the text that makes it (tests left out of a describe's or a loop's text)
  const decls = []; // { name, textNoTests }
  const tests = [];
  const without = (n) => { let t = n.getText(sf); const cuts = []; const find = (x) => { if (isTest(x) && x !== n) { cuts.push([x.getStart(sf) - n.getStart(sf), x.getEnd() - n.getStart(sf)]); return; } ts.forEachChild(x, find); }; ts.forEachChild(n, find); for (const [a, b] of cuts.sort((p, q) => q[0] - p[0])) t = t.slice(0, a) + t.slice(b); return strip(t); };
  // a node's text with the words inside its string literals blanked: a title that says "today's" names nothing
  const codeOnly = (n, skipTests) => { const base = n.getStart(sf); let t = n.getText(sf).split(''); const v = (x) => { if (skipTests && isTest(x) && x !== n) { for (let i = x.getStart(sf) - base; i < x.getEnd() - base; i++) t[i] = ' '; return; } if (ts.isStringLiteralLike(x) || x.kind === ts.SyntaxKind.TemplateHead || x.kind === ts.SyntaxKind.TemplateMiddle || x.kind === ts.SyntaxKind.TemplateTail || x.kind === ts.SyntaxKind.RegularExpressionLiteral) { for (let i = x.getStart(sf) - base + 1; i < x.getEnd() - base - 1; i++) t[i] = ' '; return; } ts.forEachChild(x, v); }; v(n); return strip(t.join('')); };
  // the block a declaration is seen from: the nearest enclosing block, function body or the file
  const scopeOf = (n) => { let p = n.parent; while (p && !ts.isBlock(p) && !ts.isSourceFile(p) && !ts.isModuleBlock(p)) p = p.parent; return p || sf; };
  const localNames = (n) => { const out = new Set(); const grab = (b) => { if (ts.isIdentifier(b)) out.add(b.text); else if (b.elements) b.elements.forEach((e) => e.name && grab(e.name)); }; const v = (x) => { if (ts.isVariableDeclaration(x)) grab(x.name); if (ts.isParameter(x)) grab(x.name); if (ts.isFunctionDeclaration(x) && x.name) out.add(x.name.text); ts.forEachChild(x, v); }; v(n); return out; };
  const visit = (n) => {
    if (isTest(n)) { tests.push({ line: lineOf(n), pos: n.getStart(sf), text: strip(n.getText(sf)), code: codeOnly(n, false), own: localNames(n), title: n.arguments[0].getText(sf).slice(0, 90) }); return; }
    if (ts.isVariableDeclaration(n) && n.initializer) {
      const names = []; const grab = (b) => { if (ts.isIdentifier(b)) names.push(b.text); else if (b.elements) b.elements.forEach((e) => e.name && grab(e.name)); }; grab(n.name);
      const sc = scopeOf(n);
      for (const name of names) decls.push({ name, pos: n.getStart(sf), a: sc.getStart(sf), b: sc.getEnd(), text: without(n.initializer), code: codeOnly(n.initializer, true), own: localNames(n.initializer) });
    }
    if (ts.isFunctionDeclaration(n) && n.name) { const sc = scopeOf(n); decls.push({ name: n.name.text, pos: n.getStart(sf), a: sc.getStart(sf), b: sc.getEnd(), text: without(n), code: codeOnly(n, true), own: localNames(n) }); }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  const taintedDecls = new Set();
  const tainted = new Set();
  const names = (t) => new Set(t.match(/[A-Za-z_$][\w$]*/g) || []);
  // what at `pos`, with its own names `own`, reads the old app: a seed in its text, or a tainted name it can see and does not declare itself
  const reads = (x) => SEED.test(x.text) || (() => { const ns = names(x.code); for (const d of taintedDecls) if (d !== x && x.pos >= d.a && x.pos < d.b && ns.has(d.name) && !x.own.has(d.name) && new RegExp('(^|[^.\\w$])' + d.name.replace(/\$/g, '\\$') + '\\b').test(x.code)) return true; return false; })();
  for (let changed = true; changed;) { changed = false; for (const d of decls) if (!taintedDecls.has(d) && reads(d)) { taintedDecls.add(d); tainted.add(d.name + '@' + lineOf({ getStart: () => d.pos })); changed = true; } }
  const page = tests.filter((t) => reads(t));
  const lines = page.map((t) => t.line);
  console.log(rel + ': ' + tests.length + ' test calls, ' + lines.length + ' read the old app, at lines ' + lines.join(',') + (tainted.size ? '   (through ' + [...tainted].join(' ') + ')' : ''));
}
