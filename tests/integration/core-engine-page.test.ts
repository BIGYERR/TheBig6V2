// The engine run from core alone (support/core-engine.ts) is the engine the old page ran: the same text, file for
// file, and the same programs. This file is the proof of that while the page's build is still in the repo, and it
// goes with the page at the delete step (MIGRATION.md phase 5): it imports the page's builder and boots the page.
// What stays is integration/core-engine.test.ts, which needs neither.
import assert from 'node:assert/strict';
import { describe, test } from 'vitest';
import { pieceBytes, SOURCES } from '../../frontends/app/scripts/build-index.mjs';
import { appScript, loadApp, pinClock as pinPage } from '../support/app.ts';
import { coreScript, ENGINE_FILES, enginePiece, EXPORT_NAMES, loadCore, pinClock, progDigest } from '../support/core-engine.ts';
import { ENGINE_FILES as MODULE_FILES } from '../support/engine-modules.ts';
import { PROGRAMS } from '../support/programs.ts';

describe('the engine from core is the page\'s engine', () => {
  test('the files are the ones the engine\'s modules name, in the same order', () => {
    assert.deepEqual([...ENGINE_FILES], [...MODULE_FILES]);
  });

  test.each(ENGINE_FILES.map((f) => [f]))('%s reads here as the page\'s build wrote it, byte for byte', (name) => {
    const page = (pieceBytes as (dir: string, piece: string) => Buffer)(SOURCES, `engine/${name}.ts`).toString('utf8');
    assert.ok(page.length > 100, `${name}: the page's piece is ${page.length} characters`);
    assert.equal(enginePiece(name), page);
  });

  test('every file\'s text stands in the page\'s script, once, in order', () => {
    const page = appScript();
    let from = 0;
    for (const name of ENGINE_FILES) {
      const piece = enginePiece(name);
      const at = page.indexOf(piece, from);
      assert.ok(at >= from, `${name} is not in the page's script after the file before it`);
      assert.equal(page.indexOf(piece, at + 1), -1, `${name} stands in the page's script twice`);
      from = at + piece.length;
    }
    assert.equal(coreScript().length, ENGINE_FILES.reduce((n, f) => n + enginePiece(f).length, 0));
  });

  test('every seeded program is the page\'s, digest for digest', () => {
    const page = loadApp();
    const core = loadCore();
    pinPage(page, '2026-09-28T12:00:00');
    pinClock(core, '2026-09-28T12:00:00');
    const names = Object.keys(PROGRAMS);
    assert.equal(names.length, 10);
    for (const name of names) {
      const cfg = PROGRAMS[name]!;
      const a = progDigest(page.buildProgram(JSON.parse(JSON.stringify(cfg))));
      const b = progDigest(core.buildProgram(JSON.parse(JSON.stringify(cfg))));
      assert.match(a, /^[0-9a-f]{16}$/);
      assert.equal(b, a, name);
    }
  });

  test('every name the engine hands a test by property is the page\'s value of it', () => {
    const page = loadApp();
    const core = loadCore();
    let functions = 0;
    let tables = 0;
    for (const name of EXPORT_NAMES) {
      const a = page[name];
      const b = core[name];
      assert.notEqual(b, undefined, `${name} is not in the engine's script`);
      assert.equal(typeof b, typeof a, name);
      if (typeof b === 'function') {
        assert.equal(String(b), String(a), name);
        functions++;
      } else {
        assert.equal(JSON.stringify(b), JSON.stringify(a), name);
        tables++;
      }
    }
    assert.equal(functions + tables, EXPORT_NAMES.length);
    assert.ok(functions >= 20 && tables >= 10, `${functions} functions and ${tables} tables`);
  });
});
