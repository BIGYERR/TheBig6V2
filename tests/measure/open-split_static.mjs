// A static reading of a test file: for each test, every name of the page's script or of core's engine folder it can
// reach, through the file's own helpers and data and through tests/support, however early that data was built.
// Over-reads (every branch counts); the recorder under-reads (data built before the test). Read only.
//   node static.mjs <repo> <decls.json> <out.json> <test file ...>
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';

const [repo, declsFile, outFile, ...testFiles] = process.argv.slice(2);
const require = createRequire(join(repo, 'tests', 'package.json'));
const ts = require('typescript');
const decls = JSON.parse(readFileSync(declsFile, 'utf8'));
const EXPORTS = new Set(require(join(repo, 'tests', 'harness.js')).EXPORT_NAMES);
const HANDLES = new Set(['localStorage', 'els', 'docListeners', 'html', 'flushTimers']);
const APP_TS = { loadApp: 'boot', appScript: 'text', appFunction: 'lift', APP: 'app-file' };
const has = (n) => Object.prototype.hasOwnProperty.call(decls, n);

function namesIn(code) {
  const bare = String(code).replace(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"/g, "''");
  const out = [];
  for (const m of bare.matchAll(/(?<![.\w$])[A-Za-z_$][\w$]*/g)) if (has(m[0])) out.push(m[0]);
  return out;
}

const files = new Map();
function load(file) {
  if (files.has(file)) return files.get(file);
  const text = readFileSync(file, 'utf8');
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const F = { file, sf, imports: new Map(), ns: new Map(), bindings: new Map(), tests: [] };
  files.set(file, F);
  const resolveSpec = (spec) => {
    if (!spec.startsWith('.')) return null;
    const base = resolve(dirname(file), spec);
    for (const p of [base, base + '.ts', base + '.tsx', base + '.mjs', base + '.js']) if (existsSync(p) && /\.[a-z]+$/.test(p)) return p;
    return base;
  };
  for (const st of sf.statements) {
    if (!ts.isImportDeclaration(st) || !st.importClause || st.importClause.isTypeOnly) continue;
    const spec = st.moduleSpecifier.text;
    const target = resolveSpec(spec);
    const kind = /^@ia\/core\/engine\//.test(spec) ? 'core:' + spec.replace(/^@ia\/core\/engine\//, '').replace(/\.ts$/, '')
      : spec === '@ia/core' ? 'core-root'
      : target && /frontends\/native\//.test(target) ? 'expo:' + target.split('frontends/native/src/').pop()
      : target && /frontends\/app\//.test(target) ? 'oldapp:' + target.split('frontends/app/').pop()
      : target && /\/tests\/support\//.test(target) ? 'support' : target && /\/tests\//.test(target) ? 'support' : 'lib';
    const nb = st.importClause.namedBindings;
    if (st.importClause.name) F.imports.set(st.importClause.name.text, { kind, target, name: 'default' });
    if (nb && ts.isNamespaceImport(nb)) F.ns.set(nb.name.text, { kind, target });
    if (nb && ts.isNamedImports(nb)) for (const e of nb.elements) if (!e.isTypeOnly) F.imports.set(e.name.text, { kind, target, name: (e.propertyName || e.name).text });
  }
  // Every declaration outside a test's own callback is a binding of the file, wherever it is nested.
  const isTestCall = (n) => {
    if (!ts.isCallExpression(n)) return false;
    let c = n.expression;
    if (ts.isCallExpression(c)) c = c.expression; // test.each(...)(...)
    while (ts.isPropertyAccessExpression(c)) c = c.expression;
    return ts.isIdentifier(c) && (c.text === 'test' || c.text === 'it') && n.arguments.length >= 2;
  };
  const addBinding = (name, node) => { if (!F.bindings.has(name)) F.bindings.set(name, []); F.bindings.get(name).push(node); };
  const walk = (n, inTest) => {
    if (isTestCall(n)) {
      const fn = n.arguments[n.arguments.length - 1];
      const title = n.arguments[0];
      F.tests.push({ line: sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1, title: title.getText(sf), titleNode: title, body: fn, call: n });
      n.arguments.forEach((a) => { if (a !== fn) walk(a, inTest); });
      walk(fn, true);
      return;
    }
    if (!inTest) {
      if (ts.isFunctionDeclaration(n) && n.name) addBinding(n.name.text, n);
      if (ts.isVariableDeclaration(n)) {
        const names = [];
        const w = (x) => { if (ts.isIdentifier(x)) names.push(x.text); else if (ts.isObjectBindingPattern(x) || ts.isArrayBindingPattern(x)) x.elements.forEach((e) => e.name && w(e.name)); };
        w(n.name);
        for (const nm of names) addBinding(nm, n);
      }
      if (ts.isParameter(n) && ts.isIdentifier(n.name) && n.parent && (ts.isArrowFunction(n.parent) || ts.isFunctionExpression(n.parent))) {
        // a loop's callback parameter at file scope (for a table of cases): bound to the call it sits in
        const call = n.parent.parent;
        if (call && ts.isCallExpression(call)) addBinding(n.name.text, call.expression);
      }
    }
    ts.forEachChild(n, (c) => walk(c, inTest));
  };
  walk(sf, false);
  return F;
}

// What one node names itself: atoms, and references to bindings.
function direct(F, node) {
  const atoms = new Set();
  const refs = [];
  const sf = F.sf;
  const skip = new Set();
  const visit = (n) => {
    if (skip.has(n)) return;
    if (ts.isCallExpression(n)) {
      // an assertion's message is not code
      const c = n.expression;
      if (ts.isPropertyAccessExpression(c) && ts.isIdentifier(c.expression) && c.expression.text === 'assert') {
        const min = /^(ok|fail)$/.test(c.name.text) ? 1 : 2;
        const last = n.arguments[n.arguments.length - 1];
        if (n.arguments.length > min && last) skip.add(last);
      }
      if (ts.isIdentifier(c) && c.text === 'assert' && n.arguments.length > 1) skip.add(n.arguments[n.arguments.length - 1]);
    }
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)) {
      const s = n.text;
      if (/[(=;[]/.test(s)) for (const nm of namesIn(s)) atoms.add('name:' + nm);
      else if (has(s) && n.parent && ts.isCallExpression(n.parent)) atoms.add('name:' + s);
    } else if (ts.isPropertyAccessExpression(n)) {
      const obj = n.expression;
      if (ts.isIdentifier(obj) && F.ns.has(obj.text)) {
        const ns = F.ns.get(obj.text);
        if (ns.kind === 'support') refs.push({ file: ns.target, name: n.name.text });
        else if (ns.kind !== 'lib' && ns.kind !== 'core-root') atoms.add('import:' + ns.kind);
        return;
      }
      if (EXPORTS.has(n.name.text) && has(n.name.text)) atoms.add('name:' + n.name.text);
      if (HANDLES.has(n.name.text)) atoms.add('handle:' + n.name.text);
      visit(obj);
      return;
    } else if (ts.isIdentifier(n)) {
      const par = n.parent;
      const declName = (ts.isVariableDeclaration(par) || ts.isFunctionDeclaration(par) || ts.isParameter(par) || ts.isBindingElement(par)) && par.name === n;
      const propName = (ts.isPropertyAssignment(par) && par.name === n) || (ts.isBindingElement(par) && par.propertyName === n);
      if (!declName && !propName) {
        const imp = F.imports.get(n.text);
        if (imp) {
          if (imp.kind === 'support') {
            if (/\/support\/app\.ts$/.test(imp.target) && APP_TS[imp.name]) atoms.add('app:' + APP_TS[imp.name]);
            else if (/\/support\/app-copy\.ts$/.test(imp.target) && imp.name === 'appCopy') atoms.add('app:copy');
            else if (/\/support\/core-engine\.ts$/.test(imp.target)) { if (/^(loadCore|coreCopy|coreFunction|coreScript)$/.test(imp.name)) atoms.add('core-loader:' + imp.name); }
            else refs.push({ file: imp.target, name: imp.name });
          } else if (imp.kind !== 'lib' && imp.kind !== 'core-root') atoms.add('import:' + imp.kind);
        } else if (F.bindings.has(n.text)) refs.push({ file: F.file, name: n.text });
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(node);
  return { atoms, refs };
}

const memo = new Map();
function closure(file, name, stack = new Set()) {
  const k = file + '\u0000' + name;
  if (memo.has(k)) return memo.get(k);
  if (stack.has(k)) return new Set();
  stack.add(k);
  const out = new Set();
  if (existsSync(file) && /\.(ts|mjs|js)$/.test(file)) {
    const F = load(file);
    for (const node of F.bindings.get(name) || []) {
      const d = direct(F, node);
      for (const a of d.atoms) out.add(a);
      for (const r of d.refs) for (const a of closure(r.file, r.name, stack)) out.add(a);
    }
  }
  stack.delete(k);
  memo.set(k, out);
  return out;
}

const result = {};
for (const tf of testFiles) {
  const file = resolve(repo, tf);
  const F = load(file);
  result[tf] = F.tests.map((t) => {
    const d = direct(F, t.body);
    const atoms = new Set(d.atoms);
    for (const r of d.refs) for (const a of closure(r.file, r.name)) atoms.add(a);
    // the arguments beside the callback (a timeout, a table) are read too
    return { line: t.line, title: t.title, atoms: [...atoms].sort() };
  });
}
writeFileSync(outFile, JSON.stringify(result, null, 1));
console.log(Object.entries(result).map(([f, t]) => f + ' ' + t.length).join('\n'));
