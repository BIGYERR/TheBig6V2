// Every top-level name of the page's script and of core's engine folder: where it is declared, what kind of file that
// is (engine, state, check, page), and for a function: its length, whether it names the document itself, whether
// anything it reaches does, and which other top-level names it names. Read only.
//   node decls.mjs <repo> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const [repo, out] = process.argv.slice(2);
const require = createRequire(join(repo, 'tests', 'package.json'));
const ts = require('typescript');
const SRC = join(repo, 'frontends', 'app', 'src', 'legacy', 'src');
const order = JSON.parse(readFileSync(join(SRC, 'order.json'), 'utf8')).filter((p) => /^(js|engine)\//.test(p));
const ENGINE = new Set(['icons', 'exercise-library', 'exercise-kinds', 'calendar', 'clock-format', 'nsw-cardio', 'nrc-race-bike-swim', 'cardio-progression', 'prehab', 'power-accessory', 'core-legs', 'engine-a-b-calendar', 'injury', 'engine-c', 'region-caps', 'swap-prefs', 'budget-engine-d']);
const catOf = (p) => {
  if (p.startsWith('js/')) return 'page';
  const n = p.replace(/^engine\//, '').replace(/\.ts$/, '');
  if (ENGINE.has(n)) return 'engine';
  if (n.startsWith('state-')) return 'state';
  if (n.startsWith('engine-check')) return 'check';
  return 'other';
};
const pathOf = (p) => (p.startsWith('js/') ? join(SRC, p) : join(repo, 'core', 'src', p));
const DOM_PROPS = new Set(['innerHTML', 'textContent', 'classList', 'querySelector', 'querySelectorAll', 'getElementById', 'appendChild', 'insertAdjacentHTML', 'scrollIntoView', 'focus', 'style']);

const decls = {};
const bodies = [];
for (const p of order) {
  const text = readFileSync(pathOf(p), 'utf8');
  const sf = ts.createSourceFile(p, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  for (const st of sf.statements) {
    const add = (name, node, fn) => {
      if (decls[name]) return;
      decls[name] = { file: p, cat: catOf(p), fn: !!fn, len: fn ? node.getText(sf).length : 0, dom: false, refs: [] };
      if (fn) bodies.push([name, node, sf]);
    };
    if (ts.isFunctionDeclaration(st) && st.name) add(st.name.text, st, true);
    else if (ts.isClassDeclaration(st) && st.name) add(st.name.text, st, true);
    else if (ts.isVariableStatement(st)) {
      for (const d of st.declarationList.declarations) {
        const names = [];
        const walk = (n) => { if (ts.isIdentifier(n)) names.push(n.text); else if (ts.isObjectBindingPattern(n) || ts.isArrayBindingPattern(n)) n.elements.forEach((e) => e.name && walk(e.name)); };
        walk(d.name);
        const isFn = d.initializer && (ts.isArrowFunction(d.initializer) || ts.isFunctionExpression(d.initializer));
        for (const n of names) add(n, d, isFn);
      }
    }
  }
}
for (const [name, node, sf] of bodies) {
  const d = decls[name];
  const refs = new Set();
  const visit = (n) => {
    if (ts.isIdentifier(n)) {
      const par = n.parent;
      const isProp = (ts.isPropertyAccessExpression(par) && par.name === n) || (ts.isPropertyAssignment(par) && par.name === n);
      if (isProp) { if (DOM_PROPS.has(n.text) && n.text !== 'style' && n.text !== 'focus') d.dom = true; }
      else if (n.text === 'document') d.dom = true;
      else if (decls[n.text] && n.text !== name) refs.add(n.text);
    }
    ts.forEachChild(n, visit);
  };
  visit(node);
  d.refs = [...refs];
}
// What each function reaches: the document through anything it names; and whether it names any page function at all.
const reach = (name, seen = new Set()) => {
  if (seen.has(name)) return seen;
  seen.add(name);
  for (const r of decls[name]?.refs ?? []) reach(r, seen);
  return seen;
};
for (const [name, d] of Object.entries(decls)) {
  if (!d.fn) continue;
  const all = [...reach(name)];
  d.domReach = all.some((n) => decls[n]?.dom);
  d.pageFns = all.filter((n) => n !== name && decls[n]?.cat === 'page' && decls[n]?.fn).length;
}
writeFileSync(out, JSON.stringify(decls));
const by = {};
for (const d of Object.values(decls)) by[d.cat] = (by[d.cat] || 0) + 1;
console.log('decls:', Object.keys(decls).length, JSON.stringify(by));
