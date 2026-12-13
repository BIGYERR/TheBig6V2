// The walkers' freeze, measure (tests/measure/walkers-freeze_measure.md). A Vitest setup file: walkers-freeze_measure.mjs
// copies it into the tests/ folder of a scratch copy of the tree, which is why it imports ./support. Read only. For each test: how many comparisons
// it made, how large their expected values are (as written, and with each distinct value counted once), a digest of
// the whole sequence (does a second run repeat it), and what the page was asked to do (launches, evals, dumps).
// IA_SHIFT_DAYS moves the test process's own clock, to find a walk that reads the real date.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
import { afterAll, afterEach, beforeEach, expect } from 'vitest';
import { Phone } from './support/stored-state.ts';

const OUT = process.env['IA_MEASURE_OUT']!;
const g = globalThis as any;
const sha = (s: string): string => createHash('sha1').update(s, 'utf8').digest('hex');
const fresh = () => ({ n: 0, naive: 0, uniq: 0, seq: createHash('sha256'), launches: 0, evs: 0, dumps: 0, dumpMax: 0, seeds: new Set<string>(), big: 0, dN: 0, dSmall: 0, dBig: 0, deltaKeys: 0, deltaBytes: 0, deltaHashBytes: 0 });

if (!g.__M) {
  const M = (g.__M = { file: fresh(), test: fresh(), seen: new Set<string>(), fired: 0 });
  const ser = (v: unknown): string => {
    if (typeof v === 'string') return v;
    try { const s = JSON.stringify(v); return s === undefined ? String(v) : s; } catch { return '[unserializable]'; }
  };
  const A = assert as any;
  for (const name of ['deepStrictEqual', 'deepEqual', 'equal', 'strictEqual']) {
    const o = A[name];
    A[name] = function (this: unknown, _a: unknown, e: unknown): unknown {
      const s = ser(e), len = Buffer.byteLength(s, 'utf8'), h = sha(s);
      const once = !M.seen.has(h);
      if (once) M.seen.add(h);
      for (const t of [M.file, M.test]) { t.n++; t.naive += len; if (once) { t.uniq += len; t.dN++; if (len <= 64) t.dSmall += len; else t.dBig++; } t.seq.update(h); if (len > 20000) t.big++; }
      M.fired++;
      // eslint-disable-next-line prefer-rest-params
      return o.apply(this, arguments as any);
    };
  }
  const P = Phone.prototype as any;
  const wrap = (name: string, f: (t: ReturnType<typeof fresh>, args: unknown[], out: unknown) => void): void => {
    const o = P[name];
    P[name] = function (this: unknown, ...args: unknown[]): unknown { const out = o.apply(this, args); for (const t of [M.file, M.test]) f(t, args, out); return out; };
  };
  wrap('launch', (t) => { t.launches++; });
  wrap('ev', (t) => { t.evs++; });
  const last = new WeakMap<object, Record<string, string>>();
  {
    const o = P['dump'];
    P['dump'] = function (this: object): unknown {
      const out = o.apply(this, []) as Record<string, string>;
      const was = last.get(this) || {};
      let keys = 0, bytes = 0, hb = 0;
      for (const k of new Set([...Object.keys(out), ...Object.keys(was)])) if (out[k] !== was[k]) { keys++; const n = k.length + (out[k] === undefined ? 0 : Buffer.byteLength(out[k]!, 'utf8')); bytes += n; hb += k.length + (n <= 400 ? n : 40); }
      last.set(this, out);
      const n = Buffer.byteLength(JSON.stringify(out), 'utf8');
      for (const t of [M.file, M.test]) { t.dumps++; if (n > t.dumpMax) t.dumpMax = n; t.deltaKeys += keys; t.deltaBytes += bytes; t.deltaHashBytes += hb; }
      return out;
    };
  }
  wrap('generate', (t, args) => { t.seeds.add(sha(JSON.stringify(args[0]))); });

  const days = +(process.env['IA_SHIFT_DAYS'] || 0);
  if (days) {
    const Real = Date, by = days * 86400000 + 5 * 3600000;
    class Shifted extends Real {
      constructor(...a: any[]) { if (a.length === 0) super(Real.now() + by); else super(...(a as [any])); }
      static override now(): number { return Real.now() + by; }
    }
    g.Date = Shifted;
  }
}
const M = g.__M;
const line = (t: ReturnType<typeof fresh>) => ({ n: t.n, naive: t.naive, uniq: t.uniq, seq: t.seq.copy().digest('hex').slice(0, 16), launches: t.launches, evs: t.evs, dumps: t.dumps, dumpMax: t.dumpMax, seeds: t.seeds.size, big: t.big, dN: t.dN, dSmall: t.dSmall, dBig: t.dBig, deltaKeys: t.deltaKeys, deltaBytes: t.deltaBytes, deltaHashBytes: t.deltaHashBytes });
let t0 = 0;
beforeEach(() => { M.test = fresh(); t0 = performance.now(); });
afterEach(() => {
  const s = expect.getState();
  appendFileSync(OUT, JSON.stringify({ kind: 'test', file: String(s.testPath).split('/tests/').pop(), name: s.currentTestName, ms: Math.round(performance.now() - t0), ...line(M.test) }) + '\n');
});
afterAll(() => {
  const s = expect.getState();
  appendFileSync(OUT, JSON.stringify({ kind: 'file', file: String(s.testPath).split('/tests/').pop(), ...line(M.file) }) + '\n');
});
