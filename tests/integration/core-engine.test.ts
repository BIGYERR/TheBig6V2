// The engine run from core alone (support/core-engine.ts): what the loader promises a test, held with nothing of the
// old page in reach. It stands after the delete step (MIGRATION.md phase 5), when integration/core-engine-page.test.ts
// and the engine-modules tests, which compare with the page, are gone.
//
// Oracles: the committed golden digests (tests/snapshots/program-output.json), the engine imported as ES modules (a
// second road to the same code: no script, no context), and values typed here.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { describe, test } from 'vitest';
import type { Cfg, Program } from '@ia/core';
import { CORE_ENGINE, coreCopy, coreFunction, coreScript, ENGINE_FILES, enginePiece, EXPORT_NAMES, loadCore, pinClock, progDigest, REPO } from '../support/core-engine.ts';
import { PROGRAMS } from '../support/programs.ts';

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v));
const NOON = '2026-10-11T12:00:00';
const GOLDEN: { programs: Record<string, { digest: string }> } = JSON.parse(readFileSync(join(REPO, 'tests', 'snapshots', 'program-output.json'), 'utf8'));

describe('the engine\'s script, joined from core\'s files', () => {
  test('holds every engine file once, in order, and nothing else', () => {
    assert.equal(ENGINE_FILES.length, 17);
    assert.equal(new Set(ENGINE_FILES).size, 17);
    const script = coreScript();
    let from = 0;
    for (const name of ENGINE_FILES) {
      const piece = enginePiece(name);
      assert.equal(script.indexOf(piece, from), from, `${name} follows the file before it with nothing between`);
      from += piece.length;
    }
    assert.equal(from, script.length);
  });

  test('carries no import, no export, no type and no comment, and compiles as a classic script', () => {
    const script = coreScript();
    assert.doesNotMatch(script, /^\s*import\s[^\n]*from\s/m);
    assert.doesNotMatch(script, /^\s*export\s/m);
    assert.doesNotMatch(script, /^\s*(?:interface|type)\s+[A-Z]\w*\s*[={<]/m);
    assert.doesNotMatch(script, /@ts-expect-error/);
    assert.doesNotMatch(script, /^\s*\/\/ /m);
    assert.doesNotMatch(script, /\/\*\*/);
    new vm.Script(script);
  });

  test('is cut from the file between its module markers: a file\'s own text is longer than its piece, and the piece is in it but for the types and comments', () => {
    for (const name of ['clock-format', 'budget-engine-d'] as const) {
      const text = readFileSync(join(CORE_ENGINE, `${name}.ts`), 'utf8');
      const piece = enginePiece(name);
      assert.ok(piece.length > 100 && piece.length < text.length, `${name}: ${piece.length} of ${text.length}`);
    }
    assert.match(enginePiece('budget-engine-d'), /\nfunction buildProgram\(cfg\)\{/);
    assert.match(readFileSync(join(CORE_ENGINE, 'budget-engine-d.ts'), 'utf8'), /\nfunction buildProgram\(cfg: [^)]+\)[^{]*\{/);
  });
});

describe('loadCore', () => {
  test('builds every seeded program to the committed golden digest, and each equals itself built twice', () => {
    const IA = loadCore();
    pinClock(IA, NOON);
    const names = Object.keys(PROGRAMS);
    assert.equal(names.length, 10);
    for (const name of names) {
      const a = progDigest(IA.buildProgram(clone(PROGRAMS[name]!)));
      assert.equal(progDigest(IA.buildProgram(clone(PROGRAMS[name]!))), a, `${name} equals itself`);
      assert.equal(a, GOLDEN.programs[name]?.digest, name);
    }
  });

  test('builds what the engine builds when it is imported as ES modules, program for program', async () => {
    const engine = (await import(join(CORE_ENGINE, 'budget-engine-d.ts'))) as { buildProgram(cfg: Cfg): Program };
    const IA = loadCore();
    // The modules read the process's own clock, so the script's context is left on it too: a seeded build reads the
    // date only where a config names none, and every config here pins its seed.
    for (const name of Object.keys(PROGRAMS)) {
      const cfg = PROGRAMS[name]!;
      assert.equal(progDigest(IA.buildProgram(clone(cfg))), progDigest(engine.buildProgram(clone(cfg))), name);
    }
  });

  test('hands out every name of its list as the engine declares it, and reaches a name core does not export through eval', () => {
    const IA = loadCore();
    for (const name of EXPORT_NAMES) assert.notEqual(IA[name], undefined, name);
    assert.equal(typeof IA.buildProgram, 'function');
    assert.equal(typeof IA['_pattern'], 'function');
    assert.equal(IA['_pattern']('Back squat'), 'squat');
    assert.ok(Array.isArray(IA['EXLIB'].leg_accessory));
    assert.equal(IA['notAName'], undefined);
    // capSessionBudget and SESSION_SET_BUDGET are private to budget-engine-d.ts: no module exports them.
    const exported = /\nexport \{([^}]*)\};\n$/.exec(readFileSync(join(CORE_ENGINE, 'budget-engine-d.ts'), 'utf8'))?.[1] ?? '';
    assert.ok(exported.includes('buildProgram'));
    assert.ok(!/\bcapSessionBudget\b/.test(exported) && !/\bSESSION_SET_BUDGET\b/.test(exported));
    assert.equal(typeof IA.eval('capSessionBudget'), 'function');
    assert.equal(IA.eval('SESSION_SET_BUDGET'), 20);
  });

  test('gives each load a context of its own: a global written in one is not in the next', () => {
    const a = loadCore();
    const b = loadCore();
    a.eval('var __mark = 7;');
    assert.equal(a.eval('typeof __mark'), 'number');
    assert.equal(b.eval('typeof __mark'), 'undefined');
    assert.notEqual(a.ctx, b.ctx);
  });

  test('has no page: the document, the store, the timers and the page\'s text each refuse by name', () => {
    const IA = loadCore();
    for (const [k, what] of [['html', 'page'], ['localStorage', 'store'], ['flushTimers', 'timers'], ['els', 'document'], ['docListeners', 'document']] as const) {
      assert.throws(() => IA[k], new RegExp(`has no ${what}`), k);
    }
    assert.equal(IA.eval('typeof document'), 'undefined');
    assert.equal(IA.eval('typeof localStorage'), 'undefined');
    assert.throws(() => IA.eval('swapCandidates'), /swapCandidates is not defined/);
    assert.equal(IA.js, coreScript());
  });
});

describe('pinClock', () => {
  test('pins new Date() and Date.now() inside the engine and leaves a Date built from arguments alone', () => {
    const IA = loadCore();
    const t = pinClock(IA, new Date(2026, 8, 24, 9, 30, 0));
    assert.equal(t, new Date(2026, 8, 24, 9, 30, 0).getTime());
    assert.equal(IA.eval('Date.now()'), t);
    assert.equal(IA.eval('new Date().getTime()'), t);
    assert.equal(IA.eval('new Date(2020, 0, 2).getFullYear()'), 2020);
    assert.throws(() => pinClock(IA, 'not a date'), /is not a date/);
  });
});

describe('coreCopy', () => {
  const ANCHOR = "  if(_auxFamily(name)==='core') return 0;\n";

  test('applies an edit whose anchor stands once, and the copy runs as its own engine', () => {
    const IA = loadCore();
    const off = loadCore({ copy: coreCopy('no-core-clause', [[ANCHOR, '']]) });
    assert.equal(IA.eval('_compoundTier')('Pallof press'), 0);
    assert.equal(off.eval('_compoundTier')('Pallof press'), 3);
    assert.equal(IA.eval('_compoundTier')('Back squat'), 3);
    assert.equal(off.eval('_compoundTier')('Back squat'), 3);
    assert.equal(off.js.length, coreScript().length - ANCHOR.length);
  });

  test('refuses an anchor that stands nowhere, and one that stands twice', () => {
    assert.throws(() => coreCopy('gone', [['this text is in no engine file', '']]), /anchor occurs 0 times/);
    assert.throws(() => coreCopy('twice', [['function ', 'function  ']]), /anchor occurs \d+ times/);
  });

  test('takes a second round of edits on a copy', () => {
    const one = coreCopy('one', [[ANCHOR, "  if(_auxFamily(name)==='core') return 1;\n"]]);
    const two = coreCopy('two', [["  if(_auxFamily(name)==='core') return 1;\n", "  if(_auxFamily(name)==='core') return 2;\n"]], one);
    assert.equal(loadCore({ copy: one }).eval('_compoundTier')('Pallof press'), 1);
    assert.equal(loadCore({ copy: two }).eval('_compoundTier')('Pallof press'), 2);
  });
});

describe('coreFunction', () => {
  test('lifts one top level function and runs it alone, with only the globals it is given', () => {
    const clk = coreFunction<(s: number) => string>('_clkMS');
    assert.equal(clk(75), '1:15');
    assert.equal(clk(600), '10:00');
  });

  test('refuses a name that starts no line, by name', () => {
    assert.throws(() => coreFunction('noSuchFunctionHere'), /starts a line 0 times/);
  });
});
