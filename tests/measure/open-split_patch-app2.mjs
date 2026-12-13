// The recorder, second form: the copy's tests/support/app.ts boots the instrumented page (IA_APP) and writes, for
// each test, which of the page's own functions ran inside it, with the document and store calls. Scratch copy only.
//   node patch-app2.mjs <copy> <original app.ts> <original page>
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [copy, origApp, origPage] = process.argv.slice(2);
if (existsSync(join(copy, '.git'))) { console.error('patch-app2: that is a git checkout'); process.exit(2); }
const file = join(copy, 'tests', 'support', 'app.ts');
let text = readFileSync(origApp, 'utf8');
const once = (a, b) => { if (text.split(a).length !== 2) throw new Error('anchor not once: ' + a); text = text.replace(a, () => b); };
once('export function appScript(): string {', 'function appScript0(): string {');
once('export function loadApp(opts', 'function loadApp0(opts');
text += `
// ── the recorder (a scratch copy only) ──
import { expect as __expect, afterAll as __afterAll, afterEach as __afterEach, beforeEach as __beforeEach } from 'vitest';
import { appendFileSync as __append } from 'node:fs';
const __OUT = process.env['IA_PROBE_OUT'];
const __seen = new Set<string>();
function __cur(): string {
  let st: { testPath?: string; currentTestName?: string } = {};
  try { st = __expect.getState() as typeof st; } catch { /* outside a run */ }
  return (st.testPath || '') + '\\u0000' + (st.currentTestName || '(setup)');
}
function __rec(key: string, kind: string, name: string): void {
  if (!__OUT) return;
  const [f, t] = key.split('\\u0000');
  const line = JSON.stringify({ f, t, k: kind, n: name });
  if (__seen.has(line)) return;
  __seen.add(line);
  __append(__OUT, line + '\\n');
}
interface __Held { IA: App; last: string }
const __kept: __Held[] = [];            // made outside any test: held for the whole file
let __fresh: __Held[] = [];             // made inside the test now running
let __weak: WeakRef<__Held>[] = [];     // made inside an earlier test: read only while something still holds them
function __all(): __Held[] { const out = [...__kept, ...__fresh]; for (const w of __weak) { const h = w.deref(); if (h) out.push(h); } return out; }
function __drain(a: __Held): void {
  let news: string[] = [];
  try { news = JSON.parse(a.IA.eval('(function(){var n=JSON.stringify(__new);__new=[];return n;})()')); } catch { /* a page with no recorder */ }
  for (const n of news) __rec(a.last, 'hit', n);
}
function __touch(a: __Held): void {
  const now = __cur();
  __drain(a);
  if (now !== a.last) { a.last = now; try { a.IA.eval('__seen={}'); } catch { /* none */ } }
}
process.on('exit', () => { for (const a of __all()) __drain(a); });
__beforeEach(() => { for (const a of __all()) __touch(a); });
__afterEach(() => { const k = __cur(); for (const a of __all()) { a.last = k; __drain(a); } __weak = __weak.filter((w) => w.deref()).concat(__fresh.map((h) => new WeakRef(h))); __fresh = []; });
__afterAll(() => { for (const a of __all()) __drain(a); });
function __wrap(IA: App): App {
  try { IA.eval('__seen={};__new=[];'); } catch { /* none */ }
  const held: __Held = { IA, last: __cur() };
  if (held.last.endsWith('(setup)')) __kept.push(held); else __fresh.push(held);
  const doc = IA.window['document'];
  if (doc) for (const m of ['getElementById', 'querySelector', 'querySelectorAll', 'createElement', 'getElementsByClassName', 'addEventListener']) {
    const f = doc[m];
    if (typeof f === 'function') doc[m] = function (this: unknown, ...a: unknown[]) { __rec(__cur(), 'dom', m); return f.apply(this, a); };
  }
  const ls: any = IA.localStorage;
  for (const m of ['getItem', 'setItem', 'removeItem', 'clear', 'key']) {
    const f = ls[m];
    if (typeof f === 'function') ls[m] = function (this: unknown, ...a: unknown[]) { __rec(__cur(), 'store', m); return f.apply(this, a); };
  }
  return new Proxy(IA, {
    get(t, p) {
      if (typeof p !== 'string') return (t as any)[p];
      __touch(held);
      if (p === 'eval') return (code: string) => { try { return t.eval(code); } finally { __drain(held); } };
      if (p === 'els' || p === 'docListeners' || p === 'html' || p === 'js') __rec(held.last, 'handle', p);
      const v = t[p];
      if (typeof v === 'function' && p !== 'flushTimers') return (...a: unknown[]) => { try { return v.apply(t, a); } finally { __drain(held); } };
      if (p === 'flushTimers') return (...a: unknown[]) => { try { return (v as (...x: unknown[]) => unknown).apply(t, a); } finally { __drain(held); } };
      return v;
    },
  });
}
let __orig: string | undefined;
export function appScript(): string {
  __rec(__cur(), 'text', 'appScript');
  if (__orig === undefined) __orig = H.extractInlineJS(readFileSync(${JSON.stringify(origPage)}, 'utf8'));
  return __orig;
}
export function loadApp(opts: { dom?: boolean; file?: string } = {}): App {
  __rec(__cur(), 'boot', opts.file ? 'copy' : opts.dom ? 'dom' : 'plain');
  return __wrap(loadApp0(opts));
}
`;
// appFunction lifts from the page as built, not from the instrumented copy
once('  const js = appScript();\n  const starts', '  __rec(__cur(), \'lift\', name);\n  const js = appScript();\n  const starts');
writeFileSync(file, text);
console.log('patch-app2: recorder on', file);
