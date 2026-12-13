// A copy of the built page whose own functions say when they run: every top-level function the page's files or
// core's state files declare (and buildProgram, as the engine's marker) notes its name the first time it runs.
// Scratch only.   node instrument.mjs <repo copy> <decls.json> <out.html>
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const [copy, declsFile, out] = process.argv.slice(2);
const require = createRequire(join(copy, 'tests', 'package.json'));
const ts = require('typescript');
const H = require(join(copy, 'tests', 'harness.js'));
const decls = JSON.parse(readFileSync(declsFile, 'utf8'));
const html = readFileSync(join(copy, 'dist-github-pages', 'index.html'), 'utf8');
const js = H.extractInlineJS(html);
if (html.split(js).length !== 2) throw new Error('the script is not in the page exactly once');
const sf = ts.createSourceFile('page.js', js, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
const inserts = [];
const by = {};
for (const st of sf.statements) {
  if (!ts.isFunctionDeclaration(st) || !st.name || !st.body) continue;
  const d = decls[st.name.text];
  if (!d) continue;
  if (d.cat === 'engine' && st.name.text !== 'buildProgram') continue;
  inserts.push([st.body.getStart(sf) + 1, `__hit(${JSON.stringify(st.name.text)});`]);
  by[d.cat] = (by[d.cat] || 0) + 1;
}
let outJs = js;
for (const [at, text] of inserts.sort((a, b) => b[0] - a[0])) outJs = outJs.slice(0, at) + text + outJs.slice(at);
outJs = 'var __seen={},__new=[];function __hit(n){if(!__seen[n]){__seen[n]=1;__new.push(n);}}\n' + outJs;
new (require('node:vm').Script)(outJs);
writeFileSync(out, html.replace(js, () => outJs));
console.log('instrument:', inserts.length, 'functions', JSON.stringify(by), '->', out);
