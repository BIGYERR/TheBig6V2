// The walk tape (tests/support/walk-tape.ts; the walkers' freeze, MIGRATION.md section 6, decision 28): the record of
// what the old page showed at every step of a walk, and the walk run against it. Every tape here writes to a folder
// of its own; "the page" is a plain object, since the tape only ever calls the function it is handed. The old page went
// at the delete step: the walks replay their records, and only these tests still record (mode `record`), handing in
// the values the page used to give.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { brotliCompressSync, brotliDecompressSync } from 'node:zlib';
import { describe, test } from 'vitest';
import { Tape, type WalkMode, canon, digest } from '../support/walk-tape.ts';

const sha = (s: string): string => createHash('sha256').update(s, 'utf8').digest('hex');
const fresh = (): string => mkdtempSync(join(tmpdir(), 'walk-tape-'));
const LONG = 'x'.repeat(500);

/** A tape on `dir` whose test in hand is whatever `at.name` says. */
function tape(dir: string, mode: WalkMode, at: { name: string }, rolled = false): Tape {
  return new Tape('unit/a-walk', { dir, mode, rolled, section: () => at.name });
}
/** A small walk over a page that holds `page`, the Expo side showing `beta`: two tests, every kind of step. */
function walk(T: Tape, at: { name: string }, page: { n: number; keys: Record<string, string>; view: unknown; store: Record<string, string> }, beta = page): { n: number; keys: Record<string, string> } {
  at.name = 'first';
  const n = T.input('a count', () => page.n);
  const keys = T.inputStore('the keys', () => page.keys);
  T.same('a small view', { n: beta.n }, () => ({ n: page.n }));
  T.same('a long view', beta.view, () => page.view);
  T.sameStore('the store', beta.store, () => page.store);
  T.endSection(true);
  at.name = 'second';
  T.sameStore('the store again', { ...beta.store, added: 'one' }, () => ({ ...page.store, added: 'one' }));
  T.same('the keys back', keys, () => page.keys);
  T.endSection(true);
  return { n, keys };
}
const PAGE: { n: number; keys: Record<string, string>; view: unknown; store: Record<string, string> } = { n: 3, keys: { ia_a: 'short', ia_b: LONG }, view: { title: 'Week 1', days: [LONG, 'b'] }, store: { ia_a: 'short', ia_b: LONG } };
function recorded(rolled = false): string {
  const dir = fresh(), at = { name: '' };
  const T = tape(dir, 'record', at, rolled);
  walk(T, at, PAGE);
  T.close();
  return dir;
}
const file = (dir: string): string => join(dir, 'unit-a-walk.json');
const lines = (dir: string): string[] => readFileSync(file(dir), 'utf8').split('\n');

describe('one line of text for a value', () => {
  test('two values are one line exactly when they are equal as data: key order aside, and what JSON blurs kept apart', () => {
    assert.equal(canon({ b: 1, a: [1, 'x', null, true] }), '{"a":[1,"x",null,true],"b":1}');
    assert.equal(canon({ a: [1, 'x', null, true], b: 1 }), canon({ b: 1, a: [1, 'x', null, true] }));
    assert.equal(canon({ a: undefined }), '{"a":undefined}');
    assert.notEqual(canon({ a: undefined }), canon({}));
    assert.equal(canon([0, -0, NaN, Infinity]), '[0,-0,NaN,Infinity]');
    assert.equal(canon(new Date(86400000)), 'Date(86400000)');
    assert.notEqual(canon('undefined'), canon(undefined));
    assert.notEqual(canon('1'), canon(1));
    assert.equal(canon([1, , 3]), '[1,undefined,3]');
  });
  test('what is not plain data is refused by name', () => {
    assert.throws(() => canon({ f: () => 1 }), /compared a function/);
    assert.throws(() => canon(new Map()), /\[object Map\]/);
  });
  test('a digest is the first 80 bits of the line\'s sha256', () => {
    assert.equal(digest('{"a":1}'), sha('{"a":1}').slice(0, 20));
    assert.equal(digest('{"a":1}').length, 20);
  });
});

describe('a walk recorded from the page, then run from its record', () => {
  test('the record holds what the walk starts from whole, and what the page showed as a digest, short values in full', () => {
    const dir = recorded();
    const j = JSON.parse(readFileSync(file(dir), 'utf8')) as { walk: string; rolled: boolean; tests: Record<string, { seal: string; entries: unknown[][] }> };
    assert.equal(j.walk, 'unit/a-walk');
    assert.equal(j.rolled, false);
    assert.deepStrictEqual(Object.keys(j.tests), ['first', 'second']);
    const name = sha(LONG).slice(0, 24);
    assert.deepStrictEqual(j.tests['first']!.entries, [
      ['in', 'a count', 3],
      ['keys', 'the keys', { set: { ia_a: 'short', ia_b: ['#', name] }, del: [] }],
      ['is', 'a small view', { n: 3 }],
      ['eq', 'a long view', digest(canon(PAGE.view)), canon(PAGE.view).length],
      ['store', 'the store', { set: { ia_a: digest('short'), ia_b: digest(LONG) }, del: [] }],
    ]);
    // The second test's store is written whole again (each test's record stands alone), the keys by their digest.
    assert.deepStrictEqual(j.tests['second']!.entries, [
      ['store', 'the store again', { set: { added: digest('one'), ia_a: digest('short'), ia_b: digest(LONG) }, del: [] }],
      ['eq', 'the keys back', digest(canon(PAGE.keys)), canon(PAGE.keys).length],
    ]);
    // One entry a line, so a diff of the record names the step.
    assert.equal(lines(dir).filter((l) => l.startsWith('   [')).length, 7);
    const values = JSON.parse(brotliDecompressSync(readFileSync(join(dir, 'unit-a-walk.values.br'))).toString('utf8')) as Record<string, string>;
    assert.deepStrictEqual(values, { [name]: LONG });
  });

  test('from the record the walk is handed the same inputs, as plain data, and every comparison holds', () => {
    const dir = recorded(), at = { name: '' };
    const T = tape(dir, 'replay', at);
    const got = walk(T, at, { n: -1, keys: {}, view: null, store: {} }, PAGE);   // the page here is never asked
    T.close();
    assert.deepStrictEqual(got, { n: 3, keys: { ia_a: 'short', ia_b: LONG } });
  });

  test('a store that changes between two steps is recorded as what changed, and read back whole', () => {
    const dir = fresh(), at = { name: 't' };
    const T = tape(dir, 'record', at);
    T.inputStore('k', () => ({ a: '1', b: '2', c: '3' }));
    T.inputStore('k', () => ({ a: '1', b: 'two' }));
    T.sameStore('s', { a: '1', b: '2' }, () => ({ a: '1', b: '2' }));
    T.sameStore('s', { b: '2', z: '9' }, () => ({ b: '2', z: '9' }));
    T.close();
    const e = (JSON.parse(readFileSync(file(dir), 'utf8')) as { tests: Record<string, { entries: unknown[][] }> }).tests['t']!.entries;
    assert.deepStrictEqual(e[1], ['keys', 'k', { set: { b: 'two' }, del: ['c'] }]);
    assert.deepStrictEqual(e[3], ['store', 's', { set: { z: digest('9') }, del: ['a'] }]);
    const R = tape(dir, 'replay', at);
    assert.deepStrictEqual(R.inputStore('k', () => ({})), { a: '1', b: '2', c: '3' });
    assert.deepStrictEqual(R.inputStore('k', () => ({})), { a: '1', b: 'two' });
    R.sameStore('s', { b: '2', a: '1' }, () => ({}));
    R.sameStore('s', { z: '9', b: '2' }, () => ({}));
    R.close();
  });
});

describe('what turns a walk red against its record', () => {
  const replay = (change: (p: typeof PAGE) => typeof PAGE, re: RegExp): void => {
    const dir = recorded(), at = { name: '' };
    const T = tape(dir, 'replay', at);
    assert.throws(() => walk(T, at, PAGE, change(JSON.parse(JSON.stringify(PAGE)) as typeof PAGE)), re);
  };
  test('a short value that differs is shown beside the record\'s', () => replay((p) => ({ ...p, n: 4 }), /a small view: the Expo app shows other than the record/));
  test('a long value that differs is named with what the Expo app shows', () => replay((p) => ({ ...p, view: { title: 'Week 2', days: [] } }), /a long view: the Expo app shows other than the record \(.*It shows: \{"days":\[\],"title":"Week 2"\}/));
  test('a key whose value differs is named', () => replay((p) => ({ ...p, store: { ...p.store, ia_a: 'other' } }), /the store: ia_a differs: the Expo app holds other than the record \(5 characters: other\)/));
  test('a key the Expo app does not hold is named', () => replay((p) => ({ ...p, store: { ia_b: LONG } }), /the store: ia_a differs: the Expo app holds no such key, and the record does/));
  test('a key only the Expo app holds is named', () => replay((p) => ({ ...p, store: { ...p.store, ia_new: '1' } }), /the store: ia_new differs: the Expo app holds it, and the record holds no such key/));

  test('a step the record does not hold next is red by name, and so is a walk that ends early', () => {
    const dir = recorded(), at = { name: 'first' };
    const T = tape(dir, 'replay', at);
    T.input('a count', () => 0);
    assert.throws(() => T.same('another view', 1, () => 1), /step 2 of 5: the walk asks for the keys|the walk compares "another view" and the record holds \["keys","the keys"\]/);
    const U = tape(dir, 'replay', at);
    U.input('a count', () => 0);
    assert.throws(() => U.input('another count', () => 0), /the walk asks for the input "another count" and the record holds \["keys","the keys"\]/);
    const V = tape(dir, 'replay', at);
    V.input('a count', () => 0);
    assert.throws(() => V.endSection(true), /the walk ended and the record holds 4 more steps, the next \["keys","the keys"\]/);
  });

  test('a test the record holds that no test walked is red when the whole file ran, and a test with no record is red', () => {
    const dir = recorded(), at = { name: 'first' };
    const T = tape(dir, 'replay', at);
    walk(T, at, PAGE);
    const U = tape(dir, 'replay', at);
    at.name = 'first';
    U.input('a count', () => 0); U.inputStore('the keys', () => ({})); U.same('a small view', { n: 3 }, () => 0); U.same('a long view', PAGE.view, () => 0); U.sameStore('the store', PAGE.store, () => ({}));
    assert.throws(() => U.close(), /the record holds 1 test\(s\) no test walked: "second"/);
    const W = tape(dir, 'replay', at);
    at.name = 'first';
    W.input('a count', () => 0); W.inputStore('the keys', () => ({})); W.same('a small view', { n: 3 }, () => 0); W.same('a long view', PAGE.view, () => 0); W.sameStore('the store', PAGE.store, () => ({}));
    W.close(false);   // a name filter left the other test out: nothing to say
    at.name = 'third';
    assert.throws(() => tape(dir, 'replay', at).input('x', () => 0), /the record holds nothing for the test "third"/);
  });
});

describe('a record changed by hand', () => {
  test('an entry edited in place breaks its test\'s seal, before the walk begins', () => {
    const dir = recorded(), at = { name: 'first' };
    writeFileSync(file(dir), readFileSync(file(dir), 'utf8').replace('["in","a count",3]', '["in","a count",4]'));
    assert.throws(() => tape(dir, 'replay', at).input('a count', () => 0), /the record's entries are not the ones its seal names: the record was changed by hand/);
    // The other test's entries were not touched, and still run.
    at.name = 'second';
    const T = tape(dir, 'replay', at);
    T.sameStore('the store again', { ...PAGE.store, added: 'one' }, () => ({}));
  });
  test('a long value edited in its file is not the one its name says', () => {
    const dir = recorded(), at = { name: 'first' };
    const p = join(dir, 'unit-a-walk.values.br');
    const values = JSON.parse(brotliDecompressSync(readFileSync(p)).toString('utf8')) as Record<string, string>;
    for (const k of Object.keys(values)) values[k] = values[k]!.slice(0, -1) + 'y';
    writeFileSync(p, brotliCompressSync(Buffer.from(JSON.stringify(values))));
    const T = tape(dir, 'replay', at);
    T.input('a count', () => 0);
    assert.throws(() => T.inputStore('the keys', () => ({})), /a value in the record's file is not the one its sha256 names .*the record was changed by hand/);
  });
  test('a record made in another zone, a rolled record asked for plain, and a walk with no record are refused', () => {
    const dir = recorded(), at = { name: 'first' };
    writeFileSync(file(dir), readFileSync(file(dir), 'utf8').replace(/"zone": [^,]+,/, '"zone": "Pacific/Auckland-not-here",'));
    assert.throws(() => tape(dir, 'replay', at), /its record was made in the zone Pacific\/Auckland-not-here/);
    assert.throws(() => tape(recorded(true), 'replay', at), /does not exist: this walk has no record/);
    assert.throws(() => tape(fresh(), 'replay', at), /does not exist: this walk has no record\. A walk's record was made from the old page, which is gone/);
  });
});

describe('recording from the page', () => {
  test('every comparison is made live: where the Expo side is not the page\'s, the walk is red and no record is written', () => {
    const dir = fresh(), at = { name: 't' };
    const T = tape(dir, 'record', at);
    assert.throws(() => T.same('a view', { n: 1 }, () => ({ n: 2 })), /a view/);
    T.endSection(false);
    T.close();
    assert.equal(existsSync(file(dir)), false);
    const U = tape(dir, 'record', at);
    assert.throws(() => U.sameStore('the store', { a: '1' }, () => ({ a: '2' })), /the store: a differs/);
    assert.throws(() => U.sameStore('the store', { a: '1' }, () => ({ a: '1', b: '2' })), /the store: b differs/);
  });
  test('an input that is not plain data is refused, and a file that did not run whole writes nothing', () => {
    const dir = fresh(), at = { name: 't' };
    const T = tape(dir, 'record', at);
    assert.throws(() => T.input('a date', () => new Date(0)), /is not plain data/);
    assert.throws(() => T.input('nothing', () => undefined), /is not plain data/);
    const U = tape(dir, 'record', at);
    U.input('n', () => 1);
    U.close(false);
    assert.equal(existsSync(file(dir)), false);
  });
  test('recorded twice, the record is the same bytes', () => {
    const a = recorded(), at = { name: '' };
    const before = readFileSync(file(a), 'utf8');
    const T = tape(a, 'record', at);
    walk(T, at, PAGE);
    T.close();
    assert.equal(readFileSync(file(a), 'utf8'), before);
  });
});

describe('the steps the page drove', () => {
  /** A history of three stages, with a launch before the first and the third that the walk does not drive itself. */
  function history(T: Tape, at: { name: string }, launched: string[], staged: string[]): void {
    at.name = 'a history';
    T.on<string>('launch', (what) => { launched.push(what + ' at ' + T.input('the instant', () => 0)); T.same('the launch', what, () => what); });
    const launch = (what: string, now: number): void => { T.mark('launch', what); launched.push(what + ' at ' + T.input('the instant', () => now)); T.same('the launch', what, () => what); };
    T.each<string>('stage', (stage) => {
      staged.push(stage);
      T.same('the stage', stage.length, () => stage.length);
    }, (step) => { launch('boot', 10); step('one'); step('two'); launch('again', 30); step('three'); });
    if (T.mode === 'record') launch('last', 40);
    T.endSection(true);
  }
  test('each step comes back in turn, and a step with a handler is replayed where it fell, the last one at the test\'s end', () => {
    const dir = fresh(), at = { name: '' };
    const a: string[] = [], b: string[] = [];
    const T = tape(dir, 'record', at);
    history(T, at, a, b);
    T.close();
    assert.deepStrictEqual(a, ['boot at 10', 'again at 30', 'last at 40']);
    assert.deepStrictEqual(b, ['one', 'two', 'three']);
    const c: string[] = [], d: string[] = [];
    const R = tape(dir, 'replay', at);
    history(R, at, c, d);
    R.close();
    assert.deepStrictEqual(c, a);
    assert.deepStrictEqual(d, b);
  });
  test('a walk that makes one launch itself replays that one alone, and the launches that follow it where they fell', () => {
    const dir = fresh(), at = { name: 'two launches running' };
    // The walk's own launch, then one the page's history makes before the next thing the walk starts from.
    const walk = (T: Tape, seen: string[]): void => {
      T.on<string>('launch', (what) => { seen.push(what); T.same('the launch', what, () => what); });
      const launch = (what: string): void => { T.mark('launch', what); seen.push(what); T.same('the launch', what, () => what); };
      T.same('a step', 1, () => 1);
      if (T.mode === 'record') launch('the walk\'s own');
      T.pump(1);
      seen.push('counted');
      if (T.mode === 'record') launch('the history\'s');
      seen.push('asked ' + T.input('what the walk starts from next', () => 7));
      T.endSection(true);
    };
    const a: string[] = [], b: string[] = [];
    const T = tape(dir, 'record', at);
    walk(T, a);
    T.close();
    const R = tape(dir, 'replay', at);
    walk(R, b);
    R.close();
    assert.deepStrictEqual(a, ['the walk\'s own', 'counted', 'the history\'s', 'asked 7']);
    assert.deepStrictEqual(b, a);
  });
  test('only a recording marks a step, and recording the record is not asked for one', () => {
    const dir = fresh(), at = { name: 't' };
    const T = tape(dir, 'record', at);
    assert.throws(() => T.more('stage'), /recording, the test drives the steps/);
    T.mark('stage', 1);
    T.close();
    assert.throws(() => tape(dir, 'replay', at).mark('stage', 1), /only a recording marks a step/);
  });

  test('recording, a value or a stretch handed nothing is refused by its label', () => {
    const at = { name: 't' };
    const T = tape(fresh(), 'record', at);
    assert.throws(() => T.input('the instant'), /recording, "the instant" was handed no value/);
    assert.throws(() => T.same('a view', 1), /recording, "a view" was handed no value/);
    assert.throws(() => T.each('stage', () => {}), /recording, "stage" was handed no value/);
  });
});

describe('pinned again from the Expo app', () => {
  test('nothing moved: the same bytes; a view moved: its line alone changes, and the inputs are the record\'s', () => {
    const dir = recorded(), at = { name: '' };
    const before = readFileSync(file(dir), 'utf8');
    const T = tape(dir, 'repin', at);
    walk(T, at, { n: -1, keys: {}, view: null, store: {} }, PAGE);
    T.close();
    assert.equal(readFileSync(file(dir), 'utf8'), before);

    const moved = { ...PAGE, view: { title: 'Week 2', days: [LONG] } };
    const U = tape(dir, 'repin', at);
    const got = walk(U, at, { n: -1, keys: {}, view: null, store: {} }, moved);
    U.close();
    assert.deepStrictEqual(got, { n: 3, keys: PAGE.keys });
    const after = readFileSync(file(dir), 'utf8').split('\n'), was = before.split('\n');
    const changed = after.map((l, i) => (l === was[i] ? -1 : i)).filter((i) => i >= 0);
    // The view's own line, and its test's seal.
    assert.equal(changed.length, 2);
    assert.ok(after[changed[0]!]!.includes('"first": {"seal"'));
    assert.equal(after[changed[1]!], '   ' + JSON.stringify(['eq', 'a long view', digest(canon(moved.view)), canon(moved.view).length]) + ',');
    // And the walk then holds against it.
    const R = tape(dir, 'replay', at);
    walk(R, at, PAGE, moved);
    R.close();
  });
  test('the steps a handler replays keep their place in the record', () => {
    const dir = fresh(), at = { name: 't' };
    const run = (T: Tape): void => {
      T.on<number>('launch', (n) => { T.same('the launch', n, () => n); });
      if (T.mode === 'record') { T.mark('launch', 1); T.same('the launch', 1, () => 1); }
      T.same('a', 1, () => 1);
      if (T.mode === 'record') { T.mark('launch', 2); T.same('the launch', 2, () => 2); }
      T.same('b', 2, () => 2);
      T.endSection(true);
    };
    const P = tape(dir, 'record', at); run(P); P.close();
    const before = readFileSync(file(dir), 'utf8');
    const N = tape(dir, 'repin', at); run(N); N.close();
    assert.equal(readFileSync(file(dir), 'utf8'), before);
  });
  test('a day that draws fewer cards than the record holds still reaches the launch the walk makes itself, plain or rolled', () => {
    for (const rolled of [false, true]) {
      const dir = fresh(), at = { name: 't' };
      const run = (T: Tape, cards: number): string[] => {
        const seen: string[] = [];
        T.on<string>('launch', (what) => { seen.push(what); T.same('the launch', what, () => what); });
        for (let n = 1; n <= cards; n++) T.same('card ' + n, n, () => n);
        if (T.mode === 'record') { T.mark('launch', 'morning'); seen.push('morning'); T.same('the launch', 'morning', () => 'morning'); }
        T.pump(1);
        seen.push('counted');
        T.endSection(true);
        return seen;
      };
      const P = tape(dir, 'record', at, rolled); run(P, 3); P.close();
      const N = tape(dir, 'repin', at, rolled);
      assert.deepStrictEqual(run(N, 1), ['morning', 'counted'], 'rolled ' + rolled);
      N.close();
      const R = tape(dir, 'replay', at, rolled);
      assert.deepStrictEqual(run(R, 1), ['morning', 'counted'], 'rolled ' + rolled);
      R.close();
    }
  });
  test('a day that draws more cards than the record holds waits for the launch the walk makes itself, plain or rolled', () => {
    for (const rolled of [false, true]) {
      const dir = fresh(), at = { name: 't' };
      const run = (T: Tape, cards: number): string[] => {
        const seen: string[] = [];
        T.on<string>('launch', (what) => { seen.push(what); T.same('the launch', what, () => what); });
        T.hold(() => { for (let n = 1; n <= cards; n++) T.same('card ' + n, n, () => n); });
        seen.push('worked');
        if (T.mode === 'record') { T.mark('launch', 'morning'); seen.push('morning'); T.same('the launch', 'morning', () => 'morning'); }
        T.pump(1);
        T.endSection(true);
        return seen;
      };
      const P = tape(dir, 'record', at, rolled); run(P, 1); P.close();
      for (const mode of ['repin', 'replay'] as const) {
        const N = tape(dir, mode, at, rolled);
        assert.deepStrictEqual(run(N, 3), ['worked', 'morning'], mode + ', rolled ' + rolled);
        N.close();
      }
    }
  });
});

describe('a rolled record, for a sweep', () => {
  test('each run of comparisons between two inputs is one line, and the record is held compressed', () => {
    const dir = recorded(true);
    assert.equal(existsSync(file(dir)), false);
    const j = JSON.parse(brotliDecompressSync(readFileSync(file(dir) + '.br')).toString('utf8')) as { rolled: boolean; tests: Record<string, { entries: unknown[][] }> };
    assert.equal(j.rolled, true);
    assert.deepStrictEqual(j.tests['first']!.entries.map((e) => e.slice(0, 2)), [['in', 'a count'], ['keys', 'the keys'], ['roll', 3]]);
    assert.equal(j.tests['first']!.entries[2]![3], 'a small view');
    assert.deepStrictEqual(j.tests['second']!.entries.map((e) => e.slice(0, 2)), [['roll', 2]]);
  });
  test('it replays, a run that differs is red from its first comparison to its last, and it pins again to the same bytes', () => {
    const dir = recorded(true), at = { name: '' };
    const T = tape(dir, 'replay', at, true);
    walk(T, at, PAGE);
    T.close();
    const U = tape(dir, 'replay', at, true);
    assert.throws(() => walk(U, at, PAGE, { ...PAGE, view: { title: 'Week 2' } }), /the Expo app shows other than the record in the 3 comparisons from "a small view" to "the store"/);
    const V = tape(dir, 'replay', at, true);
    assert.throws(() => walk(V, at, PAGE, { ...PAGE, store: { ...PAGE.store, ia_a: 'other' } }), /in the 3 comparisons from "a small view" to "the store"/);
    const before = readFileSync(file(dir) + '.br');
    const N = tape(dir, 'repin', at, true);
    walk(N, at, PAGE);
    N.close();
    assert.ok(readFileSync(file(dir) + '.br').equals(before));
  });
});

describe('how a walk is run', () => {
  test('UPDATE_WALKS=page, which recorded from the old page, is refused now the page is gone; 1 pins again; anything else is refused', () => {
    const was = process.env['UPDATE_WALKS'];
    try {
      process.env['UPDATE_WALKS'] = 'page';
      assert.throws(() => new Tape('unit/a-walk', { dir: fresh() }), /UPDATE_WALKS=page recorded from the old page, which went at the delete step/);
      process.env['UPDATE_WALKS'] = 'yes';
      assert.throws(() => new Tape('unit/a-walk', { dir: fresh() }), /UPDATE_WALKS is "1"/);
    } finally {
      if (was === undefined) delete process.env['UPDATE_WALKS']; else process.env['UPDATE_WALKS'] = was;
    }
  });
});
