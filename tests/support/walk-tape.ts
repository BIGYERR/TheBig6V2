// The walkers' freeze (MIGRATION.md section 6, decision 28): the record of what the old page showed at every step of
// a walk, and the walk run on the Expo app alone against it.
//
// A walk holds the Expo app equal to the old page at every tap. Two kinds of thing cross from the page to the walk:
//
//   what the walk STARTS from   the page's clock, the keys it had stored, a count that decides the next step. The Expo
//                               side needs the value itself, so the record holds it in full (input, inputStore; a
//                               long value goes to the walk's compressed file of values, by its sha256).
//   what the page SHOWED        a drawn screen, the store after a tap. The Expo side is compared to it, so the record
//                               holds its digest, and the value itself only where it is short (same, sameStore).
//
// Two ways to run, by UPDATE_WALKS:
//
//   (unset)   the walk runs on the Expo app alone, against tests/snapshots/walks/<walk>.json (a sweep's record is
//             rolled and held compressed, <walk>.json.br). What CI runs.
//   1         the record's expectations are pinned again from the Expo app, its inputs kept, as UPDATE_SNAPSHOTS=1
//             does for program output: for a ruling that moves what the app shows. The git diff is the review.
//
// UPDATE_WALKS=page recorded from the old page, booted beside the Expo app, every comparison made live. The page went
// at the delete step (MIGRATION.md phase 5), and with it every walk's page half: a walk now hands the tape the Expo
// side alone, and its inputs come from the record. The tape keeps one more mode, `record`, for its own tests only
// (tests/unit/walk-tape.test.ts): a record made from values the test hands in where the page's used to come.
//
// A record is regenerated only on purpose. Each test's entries carry a seal, and each long value is held under its own
// sha256, so a record changed by hand is red before its walk begins. The walk and the record are read side by side:
// a step the record does not hold next, or one it holds that the walk did not make, is red by name.
//
// To see a value behind a digest: IA_WALK_TRACE=<file> writes every comparison's test, label and digest, one a line,
// and IA_WALK_SHOW=<words in a label> adds the Expo app's value for those labels. Run on two commits, the two files
// are the difference.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { brotliCompressSync, brotliDecompressSync, constants } from 'node:zlib';
import { afterAll, afterEach, expect } from 'vitest';
import { SNAPSHOT_DIR } from './snapshot.ts';

export type WalkMode = 'replay' | 'record' | 'repin';
type Entry = [string, ...unknown[]];
interface Section { seal: string; entries: Entry[] }
interface TapeFile { walk: string; zone: string | null; rolled: boolean; tests: Record<string, Section> }
type KeyRef = string | ['#', string];

const sha256 = (s: string): string => createHash('sha256').update(s, 'utf8').digest('hex');
/** The name a long value is held under: 96 bits of its sha256. */
const nameOf = (s: string): string => sha256(s).slice(0, 24);
const BROTLI = { [constants.BROTLI_PARAM_QUALITY]: 9, [constants.BROTLI_PARAM_LGWIN]: 24 };
const packed = (text: string): Buffer => brotliCompressSync(Buffer.from(text, 'utf8'), { params: { ...BROTLI, [constants.BROTLI_PARAM_SIZE_HINT]: text.length } });
const unpacked = (file: string): string => brotliDecompressSync(readFileSync(file)).toString('utf8');
/** A digest as the record holds one: 80 bits of the value's sha256. */
export const digest = (s: string): string => sha256(s).slice(0, 20);

/**
 * A value as one line of text, the same for two values exactly when assert.deepStrictEqual holds them equal as data:
 * an object's keys sorted; and what JSON would blur kept apart by tokens no JSON value can be (undefined, -0, NaN, an
 * infinity, a date). A walk compares plain data; anything else (a function, a map) is refused by name.
 */
export function canon(v: unknown): string {
  const w = (x: unknown): string => {
    if (x === null) return 'null';
    switch (typeof x) {
      case 'undefined': return 'undefined';
      case 'boolean': return x ? 'true' : 'false';
      case 'number': return Object.is(x, -0) ? '-0' : String(x);
      case 'string': return JSON.stringify(x);
      case 'bigint': return String(x) + 'n';
      case 'object': break;
      default: throw new Error('a walk compared a ' + typeof x + ', which a record cannot hold');
    }
    if (Array.isArray(x)) return '[' + Array.from(x, w).join(',') + ']';
    const tag = Object.prototype.toString.call(x);
    if (tag === '[object Date]') return 'Date(' + (x as Date).getTime() + ')';
    if (tag !== '[object Object]') throw new Error('a walk compared a ' + tag + ', which a record cannot hold');
    const o = x as Record<string, unknown>;
    return '{' + Object.keys(o).sort().map((k) => JSON.stringify(k) + ':' + w(o[k])).join(',') + '}';
  };
  return w(v);
}

const INLINE_INPUT = 200, INLINE_KEY = 160, INLINE_SHOWN = 100;
const isExpectation = (e: Entry | undefined): boolean => !!e && (e[0] === 'is' || e[0] === 'eq' || e[0] === 'store' || e[0] === 'roll');
const sealOf = (entries: Entry[]): string => digest(entries.map((e) => JSON.stringify(e)).join('\n'));

function modeFromEnv(): WalkMode {
  const v = process.env['UPDATE_WALKS'];
  if (v === undefined || v === '' || v === '0') return 'replay';
  if (v === '1') return 'repin';
  if (v === 'page') throw new Error('UPDATE_WALKS=page recorded from the old page, which went at the delete step: UPDATE_WALKS=1 pins a record again from the Expo app');
  throw new Error('UPDATE_WALKS is "1" (pin the expectations again from the Expo app), not ' + JSON.stringify(v));
}

export interface TapeOptions {
  /** One digest for each run of comparisons between two inputs, in place of a line each: for a sweep. */
  rolled?: boolean;
  /** For the tape's own tests: where the records live, how it runs (`record` is theirs alone), and which test is in hand. */
  dir?: string;
  mode?: WalkMode;
  section?: () => string;
}

interface Open {
  name: string;
  /** The record's entries for this test and where the walk stands in them (replay, repin). */
  old: Entry[] | null;
  at: number;
  /** What this run writes (record, repin). */
  neu: Entry[];
  /** The last store the walk started from, whole, and the last store the page showed, as digests. */
  inKeys: Map<string, string>;
  oldShown: Map<string, string>;
  newShown: Map<string, string>;
  /** A rolled run of comparisons being written, and one being read. */
  rollOut: { n: number; hash: ReturnType<typeof createHash>; first: string } | null;
  rollIn: { left: number; n: number; want: string; hash: ReturnType<typeof createHash>; first: string } | null;
}

export class Tape {
  readonly name: string;
  readonly mode: WalkMode;
  readonly rolled: boolean;
  private readonly path: string;
  private readonly valuesPath: string;
  private readonly file: TapeFile | null;
  private values: Map<string, string> | null = null;
  private readonly used = new Set<string>();
  private readonly written = new Map<string, Entry[]>();
  private readonly visited = new Set<string>();
  private readonly sectionOf: () => string;
  private cur: Open | null = null;
  private ending = false;
  private readonly handlers = new Map<string, (v: any) => void>();
  /** A test of this file failed while recording: nothing is written. */
  broken: string | null = null;

  constructor(name: string, opts: TapeOptions = {}) {
    this.name = name;
    this.mode = opts.mode ?? modeFromEnv();
    const dir = opts.dir ?? join(SNAPSHOT_DIR, 'walks');
    this.rolled = opts.rolled ?? false;
    // A rolled record is a sweep's: thousands of lines no one reads one by one, so it is held compressed.
    this.path = join(dir, name.replace(/\//g, '-') + (this.rolled ? '.json.br' : '.json'));
    this.valuesPath = join(dir, name.replace(/\//g, '-') + '.values.br');
    this.sectionOf = opts.section ?? (() => expect.getState().currentTestName ?? '(load)');
    this.file = existsSync(this.path) ? (JSON.parse(this.rolled ? unpacked(this.path) : readFileSync(this.path, 'utf8')) as TapeFile) : null;
    if (this.mode !== 'record') {
      if (!this.file) throw new Error(`tests/snapshots/walks/${name.replace(/\//g, '-')}.json${this.rolled ? '.br' : ''} does not exist: this walk has no record. A walk's record was made from the old page, which is gone: a new walk is a new kind of test.`);
      if (this.file.zone !== (process.env['TZ'] ?? null)) throw new Error(`${name}: its record was made in the zone ${this.file.zone}, and this run is in ${process.env['TZ'] ?? 'the machine\'s own'}; the walk pins its zone before anything else`);
      if (this.file.rolled !== this.rolled) throw new Error(`${name}: its record is ${this.file.rolled ? '' : 'not '}rolled and the walk asks for the other`);
    }
  }

  // ── The record's files ─────────────────────────────────────────────────────────────────────────────────────────
  private value(sha: string): string {
    if (!this.values) {
      this.values = new Map();
      if (existsSync(this.valuesPath)) {
        const all = JSON.parse(unpacked(this.valuesPath)) as Record<string, string>;
        for (const [k, v] of Object.entries(all)) this.values.set(k, v);
      }
    }
    const v = this.values.get(sha);
    if (v === undefined) throw new Error(`${this.name}: the record names a value (${sha.slice(0, 12)}) its file of values does not hold`);
    if (!this.used.has(sha)) {
      if (nameOf(v) !== sha) throw new Error(`${this.name}: a value in the record's file is not the one its sha256 names (${sha.slice(0, 12)}): the record was changed by hand`);
      this.used.add(sha);
    }
    return v;
  }
  private keep(text: string): string {
    const sha = nameOf(text);
    if (!this.values) this.values = new Map();
    // A value already held under this name is the one on disk: a second writer of the same text changes nothing.
    if (!this.values.has(sha)) this.values.set(sha, text);
    this.used.add(sha);
    return sha;
  }

  /** The tests the record holds, in the order they were recorded: for a walk that makes a test of each. */
  names(): string[] { return this.file ? Object.keys(this.file.tests) : []; }

  // ── The test in hand ───────────────────────────────────────────────────────────────────────────────────────────
  private open(): Open {
    // A step replayed while a test's entries are being closed belongs to that test, whatever test has begun since.
    if (this.ending && this.cur) return this.cur;
    const name = this.sectionOf();
    if (this.cur && this.cur.name === name) return this.cur;
    if (this.cur) this.endSection(true);
    let old: Entry[] | null = null;
    if (this.mode !== 'record') {
      const sec = this.file!.tests[name];
      if (!sec) throw new Error(`${this.name}: the record holds nothing for the test "${name}"`);
      if (sealOf(sec.entries) !== sec.seal) throw new Error(`${this.name}, "${name}": the record's entries are not the ones its seal names: the record was changed by hand. A record is regenerated, never edited.`);
      old = sec.entries;
    }
    this.visited.add(name);
    this.cur = { name, old, at: 0, neu: [], inKeys: new Map(), oldShown: new Map(), newShown: new Map(), rollOut: null, rollIn: null };
    return this.cur;
  }
  private fail(c: Open, why: string): never {
    throw new Error(`${this.name}, "${c.name}", step ${c.at + 1} of ${c.old ? c.old.length : '?'}: ${why}`);
  }
  private write(c: Open, e: Entry): void {
    if (e[0] !== 'roll') this.flushRoll(c);
    c.neu.push(e);
  }
  private flushRoll(c: Open): void {
    if (!c.rollOut) return;
    const r = c.rollOut;
    c.rollOut = null;
    c.neu.push(['roll', r.n, r.hash.digest('hex').slice(0, 20), r.first]);
  }
  /** The next entry of the record that is not a comparison, for a walk asking what it starts from (replay, repin). */
  private nextGiven(c: Open, want: string): Entry {
    this.align(c);
    if (c.rollIn) this.fail(c, `the walk asks for ${want} where the record holds ${c.rollIn.left} more comparisons of a run`);
    const e = c.old![c.at];
    if (!e) this.fail(c, `the walk asks for ${want} and the record has ended`);
    if (isExpectation(e)) this.fail(c, `the walk asks for ${want} where the record holds a comparison (${String(e[0] === 'roll' ? e[3] : e[1])})`);
    return e;
  }

  // ── What the walk starts from ──────────────────────────────────────────────────────────────────────────────────
  /**
   * A value the walk starts from, as the page gave it: its clock, a count, whether a sheet opens. Plain data, handed
   * back as plain data, from the record. `given` is the tape's own tests' (mode `record`), where the page's came.
   */
  input<T>(label: string, given?: () => T): T {
    const c = this.open();
    if (this.mode === 'record') {
      const v = this.given(given, label)();
      const text = JSON.stringify(v);
      if (text === undefined || canon(JSON.parse(text)) !== canon(v)) throw new Error(`${this.name}: the input "${label}" is not plain data`);
      if (text.length <= INLINE_INPUT) this.write(c, ['in', label, JSON.parse(text)]);
      else this.write(c, ['in#', label, this.keep(text), text.length]);
      return JSON.parse(text) as T;
    }
    const e = this.nextGiven(c, `the input "${label}"`);
    if ((e[0] !== 'in' && e[0] !== 'in#') || e[1] !== label) this.fail(c, `the walk asks for the input "${label}" and the record holds ${JSON.stringify(e.slice(0, 2))}`);
    c.at++;
    if (this.mode === 'repin') this.write(c, e);
    return (e[0] === 'in' ? JSON.parse(JSON.stringify(e[2])) : JSON.parse(this.value(e[2] as string))) as T;
  }

  /** The keys the page had stored, which the Expo side starts from: whole, each value as stored, from the record. */
  inputStore(label: string, given?: () => Record<string, string>): Record<string, string> {
    const c = this.open();
    if (this.mode === 'record') {
      const s = this.given(given, label)();
      const set: Record<string, KeyRef> = {}, del: string[] = [];
      for (const k of Object.keys(s).sort()) {
        const v = s[k]!;
        if (typeof v !== 'string') throw new Error(`${this.name}: the store "${label}" holds a value that is not text under ${k}`);
        if (c.inKeys.get(k) !== v) set[k] = v.length <= INLINE_KEY ? v : ['#', this.keep(v)];
      }
      for (const k of c.inKeys.keys()) if (!(k in s)) del.push(k);
      this.write(c, ['keys', label, { set, del: del.sort() }]);
      c.inKeys = new Map(Object.keys(s).sort().map((k) => [k, s[k]!]));
      return Object.fromEntries(c.inKeys);
    }
    const e = this.nextGiven(c, `the keys "${label}"`);
    if (e[0] !== 'keys' || e[1] !== label) this.fail(c, `the walk asks for the keys "${label}" and the record holds ${JSON.stringify(e.slice(0, 2))}`);
    c.at++;
    if (this.mode === 'repin') this.write(c, e);
    const d = e[2] as { set: Record<string, KeyRef>; del: string[] };
    for (const k of d.del) c.inKeys.delete(k);
    for (const [k, r] of Object.entries(d.set)) c.inKeys.set(k, typeof r === 'string' ? r : this.value(r[1]));
    return Object.fromEntries([...c.inKeys.entries()].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)));
  }

  // ── What the page showed ───────────────────────────────────────────────────────────────────────────────────────
  private trace(c: Open, label: string, d: string, shown: () => string): void {
    const f = process.env['IA_WALK_TRACE'];
    if (!f) return;
    const show = process.env['IA_WALK_SHOW'];
    appendFileSync(f, JSON.stringify([this.name, c.name, label, d, ...(show && label.includes(show) ? [shown()] : [])]) + '\n');
  }
  /** One comparison written, as a line of its own or into the run in hand. */
  private put(c: Open, kind: 'eq' | 'store', label: string, d: string, line: () => Entry): void {
    if (!this.rolled) { this.write(c, line()); return; }
    if (!c.rollOut) c.rollOut = { n: 0, hash: createHash('sha256'), first: label };
    c.rollOut.n++;
    c.rollOut.hash.update(kind + '\n' + label + '\n' + d + '\n');
  }
  /** One comparison read from a rolled record: true when the run it belongs to ended with it, and held. */
  private rolledIn(c: Open, kind: 'eq' | 'store', label: string, d: string): void {
    if (!c.rollIn) {
      const e = c.old![c.at];
      if (!e || e[0] !== 'roll') this.fail(c, `the walk compares "${label}" and the record holds ${e ? JSON.stringify(e.slice(0, 2)) : 'nothing more'}`);
      c.rollIn = { left: e[1] as number, n: e[1] as number, want: e[2] as string, hash: createHash('sha256'), first: e[3] as string };
    }
    const r = c.rollIn;
    r.hash.update(kind + '\n' + label + '\n' + d + '\n');
    if (--r.left > 0) return;
    c.rollIn = null;
    c.at++;
    if (r.hash.digest('hex').slice(0, 20) !== r.want) {
      this.fail(c, `the Expo app shows other than the record in the ${r.n} comparisons from "${r.first}" to "${label}". IA_WALK_TRACE=<file> on this commit and on the one before names which.`);
    }
  }

  /** What the Expo app shows, against what the page showed: whole, as assert.deepStrictEqual compares. */
  same(label: string, actual: unknown, given?: () => unknown): void {
    const c = this.open();
    const a = canon(actual), d = digest(a);
    this.trace(c, label, d, () => a);
    if (this.mode === 'record') {
      const e = this.given(given, label)();
      assert.deepStrictEqual(actual, e, label);
      if (canon(e) !== a) throw new Error(`${this.name}: "${label}" is equal on both apps and its two lines of text differ: the record cannot hold it`);
    }
    if (this.mode !== 'replay') {
      if (this.mode === 'repin') this.passOld(c);
      this.put(c, 'eq', label, d, () => {
        let small: unknown;
        try { small = a.length <= INLINE_SHOWN ? JSON.parse(a) : undefined; } catch { small = undefined; }
        return small !== undefined && canon(small) === a ? ['is', label, small] : ['eq', label, d, a.length];
      });
      return;
    }
    this.pump();
    if (this.rolled) { this.rolledIn(c, 'eq', label, d); return; }
    const e = c.old![c.at];
    if (!e || (e[0] !== 'is' && e[0] !== 'eq') || e[1] !== label) this.fail(c, `the walk compares "${label}" and the record holds ${e ? JSON.stringify(e.slice(0, 2)) : 'nothing more'}`);
    c.at++;
    if (e[0] === 'is') {
      if (canon(e[2]) !== a) assert.deepStrictEqual(actual, e[2], `${this.name}, "${c.name}": ${label}: the Expo app shows other than the record`);
      return;
    }
    if (e[2] !== d) {
      assert.fail(`${this.name}, "${c.name}": ${label}: the Expo app shows other than the record (${a.length} characters, digest ${d}; the record holds ${String(e[3])} characters, digest ${String(e[2])}). It shows: ${a.length > 600 ? a.slice(0, 600) + '…' : a}`);
    }
  }

  /** The Expo app's store after a step, against the page's: every key, value for value. */
  sameStore(label: string, actual: Record<string, string>, given?: () => Record<string, string>): void {
    const c = this.open();
    if (this.mode === 'record') {
      const e = this.given(given, label)();
      for (const k of new Set([...Object.keys(actual), ...Object.keys(e)])) assert.equal(actual[k], e[k], label + ': ' + k + ' differs');
    }
    const now = new Map(Object.keys(actual).sort().map((k) => [k, digest(actual[k]!)]));
    const whole = (): string => digest([...now.entries()].map(([k, v]) => k + '\n' + v).join('\n'));
    if (process.env['IA_WALK_TRACE']) this.trace(c, label, whole(), () => canon(actual));
    if (this.mode !== 'replay') {
      if (this.mode === 'repin') this.passOld(c);
      this.put(c, 'store', label, this.rolled ? whole() : '', () => {
        const set: Record<string, string> = {}, del: string[] = [];
        for (const [k, v] of now) if (c.newShown.get(k) !== v) set[k] = v;
        for (const k of c.newShown.keys()) if (!now.has(k)) del.push(k);
        return ['store', label, { set, del: del.sort() }];
      });
      c.newShown = now;
      return;
    }
    this.pump();
    if (this.rolled) { this.rolledIn(c, 'store', label, whole()); return; }
    const e = c.old![c.at];
    if (!e || e[0] !== 'store' || e[1] !== label) this.fail(c, `the walk compares the store "${label}" and the record holds ${e ? JSON.stringify(e.slice(0, 2)) : 'nothing more'}`);
    c.at++;
    const d = e[2] as { set: Record<string, string>; del: string[] };
    for (const k of d.del) c.oldShown.delete(k);
    for (const [k, v] of Object.entries(d.set)) c.oldShown.set(k, v);
    for (const k of new Set([...now.keys(), ...c.oldShown.keys()])) {
      if (now.get(k) === c.oldShown.get(k)) continue;
      const v = actual[k];
      assert.fail(`${this.name}, "${c.name}": ${label}: ${k} differs: ${v === undefined ? 'the Expo app holds no such key, and the record does' : !c.oldShown.has(k) ? 'the Expo app holds it, and the record holds no such key' : 'the Expo app holds other than the record'}${v === undefined ? '' : ' (' + v.length + ' characters: ' + (v.length > 400 ? v.slice(0, 400) + '…' : v) + ')'}`);
    }
  }

  /** Recording (the tape's own tests): the value a test handed in, which only that mode asks for. */
  private given<V>(f: (() => V) | undefined, label: string): () => V {
    if (!f) throw new Error(`${this.name}: recording, "${label}" was handed no value`);
    return f;
  }

  // ── The steps the page drove ───────────────────────────────────────────────────────────────────────────────────
  /** Recording: a step the page drove (a launch, a stage of a history), named. */
  mark(kind: string, value: unknown = null): void {
    if (this.mode !== 'record') throw new Error(`${this.name}: only a recording marks a step`);
    this.write(this.open(), ['mark', kind, JSON.parse(JSON.stringify(value))]);
  }
  /** From the record: whether the page's next step was one of this kind. */
  more(kind: string): boolean {
    if (this.mode === 'record') throw new Error(`${this.name}: recording, the test drives the steps`);
    const c = this.open();
    this.align(c);
    if (c.rollIn) return false;
    const e = c.old![c.at];
    return !!e && e[0] === 'mark' && e[1] === kind;
  }
  /**
   * A kind of step the page drove wherever it fell (every launch of a phone): from the record, `replay` is run for
   * each one where the record holds it, before the walk's own next step.
   */
  on<V>(kind: string, replay: (v: V) => void): void { this.handlers.set(kind, replay); }
  /**
   * Before the walk reads what it starts from: the steps with a handler replayed, and, pinning again, any old
   * comparison the walk did not make this time passed over (the Expo app's own are written in their place).
   */
  private align(c: Open): void {
    for (;;) {
      this.pump();
      if (this.mode !== 'repin') return;
      if (c.rollIn) { c.rollIn = null; c.at++; continue; }
      if (isExpectation(c.old![c.at])) { c.at++; continue; }
      return;
    }
  }
  /** Pinning again: this comparison stands where the old record held one, so the walk keeps its place in it. */
  private passOld(c: Open): void {
    this.pump();
    const e = c.old![c.at];
    if (!e || !isExpectation(e)) return;
    if (e[0] !== 'roll') { c.at++; return; }
    if (!c.rollIn) c.rollIn = { left: e[1] as number, n: e[1] as number, want: '', hash: createHash('sha256'), first: '' };
    if (--c.rollIn.left <= 0) { c.rollIn = null; c.at++; }
  }
  private held = false;
  /**
   * A stretch that ends in a launch the walk makes itself (`pump(1)`). Pinning again, a day that draws more than the
   * old record held would else run on into that launch and set it off early.
   */
  hold(body: () => void): void {
    const was = this.held;
    this.held = true;
    try { body(); } finally { this.held = was; }
  }
  /**
   * From the record: every step with a handler that the record holds next, replayed now; or, given `limit`, the
   * first that many of them (the one launch a walk makes itself, where the page's next launches follow it).
   */
  pump(limit = Infinity): void {
    if (this.mode === 'record' || (this.held && this.mode === 'repin' && limit === Infinity)) return;
    const c = this.open();
    // Pinning again, a walk that asks for its own next launch may have made fewer comparisons than the old record holds
    // before it (a day with fewer cards): those are passed over, as they are before an input.
    if (this.mode === 'repin' && limit !== Infinity) {
      for (;;) {
        if (c.rollIn) { c.rollIn = null; c.at++; } else if (isExpectation(c.old![c.at])) c.at++;
        else break;
      }
    }
    for (let n = 0; n < limit; n++) {
      if (c.rollIn) return;
      const e = c.old![c.at];
      if (!e || e[0] !== 'mark') return;
      const h = this.handlers.get(e[1] as string);
      if (!h) return;
      c.at++;
      if (this.mode === 'repin') this.write(c, e);
      h(JSON.parse(JSON.stringify(e[2])));
    }
  }
  /** From the record: the page's next step, taken. */
  take<V>(kind: string): V {
    const c = this.open();
    const e = this.nextGiven(c, `a step "${kind}"`);
    if (e[0] !== 'mark' || e[1] !== kind) this.fail(c, `the walk asks for a step "${kind}" and the record holds ${JSON.stringify(e.slice(0, 2))}`);
    c.at++;
    if (this.mode === 'repin') this.write(c, e);
    return JSON.parse(JSON.stringify(e[2])) as V;
  }
  /**
   * A stretch the page drove step by step (the stages of a history): from the record each recorded step comes in turn,
   * and `body` is the walk's own work at a step. Recording (the tape's own tests), `drive` runs it, calling `step` at each.
   */
  each<V>(kind: string, body: (v: V) => void, drive?: (step: (v: V) => void) => void): void {
    if (this.mode === 'record') {
      if (!drive) throw new Error(`${this.name}: recording, "${kind}" was handed no value`);
      drive((v) => { this.mark(kind, v); body(v); });
      this.write(this.open(), ['end', kind]);
      return;
    }
    while (this.more(kind)) body(this.take<V>(kind));
    const c = this.open();
    const e = this.nextGiven(c, `the end of "${kind}"`);
    if (e[0] !== 'end' || e[1] !== kind) this.fail(c, `the walk is past its last "${kind}" and the record holds ${JSON.stringify(e.slice(0, 2))}`);
    c.at++;
    if (this.mode === 'repin') this.write(c, e);
  }

  // ── The end of a test, and of the file ─────────────────────────────────────────────────────────────────────────
  /** The test in hand is over. `passed` false leaves its record alone and, while recording, stops the file being written. */
  endSection(passed: boolean): void {
    const c = this.cur;
    if (!c) return;
    if (!passed) { this.cur = null; if (this.mode !== 'replay') this.broken = c.name; return; }
    this.ending = true;
    try { if (this.mode !== 'record') this.align(c); } finally { this.ending = false; this.cur = null; }
    if (this.mode !== 'record') {
      if (c.rollIn) this.fail(c, `the walk ended ${c.rollIn.left} comparisons short of a run the record holds (from "${c.rollIn.first}")`);
      if (c.at < c.old!.length) this.fail(c, `the walk ended and the record holds ${c.old!.length - c.at} more steps, the next ${JSON.stringify(c.old![c.at]!.slice(0, 2))}`);
    }
    if (this.mode !== 'replay') { this.flushRoll(c); this.written.set(c.name, c.neu); }
  }

  /**
   * The file is over. Recording, the record is written: the tests this run walked, in order (a record is of a whole
   * file's run). Replaying a whole file, a test the record holds and no test walked is red.
   */
  close(wholeFile = true): void {
    if (this.cur) this.endSection(true);
    if (this.mode === 'replay') {
      const missed = wholeFile ? this.names().filter((n) => !this.visited.has(n)) : [];
      if (missed.length) throw new Error(`${this.name}: the record holds ${missed.length} test(s) no test walked: ${missed.slice(0, 3).map((n) => '"' + n + '"').join(', ')}`);
      return;
    }
    if (this.broken !== null) { console.error(`walk-tape: ${this.name}: "${this.broken}" failed, so no record was written`); return; }
    if (!wholeFile) { console.error(`walk-tape: ${this.name}: not every test of the file ran, so no record was written (a record is of a whole file's run)`); return; }
    const L: string[] = ['{', ' "walk": ' + JSON.stringify(this.name) + ',', ' "zone": ' + JSON.stringify(process.env['TZ'] ?? null) + ',', ' "rolled": ' + JSON.stringify(this.rolled) + ',', ' "tests": {'];
    const names = [...this.written.keys()];
    names.forEach((n, i) => {
      const entries = this.written.get(n)!;
      L.push('  ' + JSON.stringify(n) + ': {"seal": ' + JSON.stringify(sealOf(entries)) + ', "entries": [');
      entries.forEach((e, j) => L.push('   ' + JSON.stringify(e) + (j < entries.length - 1 ? ',' : '')));
      L.push('  ]}' + (i < names.length - 1 ? ',' : ''));
    });
    L.push(' }', '}', '');
    mkdirSync(dirname(this.path), { recursive: true });
    const text = L.join('\n');
    const had = !existsSync(this.path) ? null : this.rolled ? unpacked(this.path) : readFileSync(this.path, 'utf8');
    if (had !== text) writeFileSync(this.path, this.rolled ? packed(text) : text);
    this.said(names);
    // The long values this run named, sorted by name. Written only when what the file holds changed: the same
    // values compress to other bytes under another Node.
    const held: Record<string, string> = {};
    for (const sha of [...this.used].sort()) held[sha] = this.values!.get(sha)!;
    const body = JSON.stringify(held);
    let was: string | null = null;
    if (existsSync(this.valuesPath)) { try { was = unpacked(this.valuesPath); } catch { was = null; } }
    if (this.used.size === 0) { if (was !== null && was !== '{}') writeFileSync(this.valuesPath, packed('{}')); return; }
    if (was !== body) writeFileSync(this.valuesPath, packed(body));
  }

  /** What this run changed in the record, test by test: the review of a record no diff shows line by line. */
  private said(names: string[]): void {
    const old = this.file ? this.file.tests : {};
    const lines: string[] = [];
    for (const n of names) {
      const neu = this.written.get(n)!, was = old[n] ? old[n]!.entries : null;
      if (!was) { lines.push(`  new: "${n}" (${neu.length} steps)`); continue; }
      let first = -1, changed = 0;
      for (let i = 0; i < Math.max(neu.length, was.length); i++) if (JSON.stringify(neu[i]) !== JSON.stringify(was[i])) { changed++; if (first < 0) first = i; }
      if (changed) lines.push(`  changed: "${n}": ${changed} of ${neu.length} steps (it had ${was.length}), the first at step ${first + 1}: ${JSON.stringify((neu[first] ?? was[first])!.slice(0, 2))}`);
    }
    for (const n of Object.keys(old)) if (!this.written.has(n)) lines.push(`  gone: "${n}"`);
    process.stderr.write(`walk-tape: ${this.name}: the record ${lines.length ? 'changed' : 'is as it was'} (${names.length} tests)` + (lines.length ? '\n' + lines.join('\n') : '') + '\n');
  }
}

/**
 * A walk file's tape, with its hooks: each test's entries end with the test, and the record is checked, or written,
 * when the file ends. Call it at the top of the test file, after the zone is pinned.
 */
export function walkTape(name: string, opts: TapeOptions = {}): Tape {
  const T = new Tape(name, opts);
  afterEach((ctx) => { T.endSection(ctx.task.result?.state !== 'fail'); });
  // Vitest hands a file's hook its fixtures first (an object pattern, by its rule) and the file's suite second.
  afterAll(({}, suite) => {
    // Every test of the file ran: none was left out by a name filter or a skip.
    const all = (t: { type?: string; mode?: string; tasks?: unknown[] }): boolean => (t.tasks ? (t.tasks as (typeof t)[]).every(all) : t.mode === 'run');
    T.close(all(suite as unknown as { tasks?: unknown[] }));
  });
  return T;
}
