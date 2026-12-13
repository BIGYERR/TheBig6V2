// The old page on the Expo app's SQLite store (the walkers' freeze, MIGRATION.md section 6, decision 28): the tests of
// tests/integration/native-store.test.ts that are the page's own, moved here whole. They go with the old page.
//
// 1. Every golden record of tests/integration/stored-state.test.ts, made again with each test phone's storage in the
//    SQLite store (support/sqlite-kv.ts, under the app's own sqliteStore), and held against the same golden file
//    (tests/snapshots/stored-state.json), to the byte: the import of support/sqlite-phone.ts below puts every phone
//    there, and the import after it runs that file's 25 tests here.
// 2. The page's storage is that store, and the table holds every ia_ key the page wrote.
//
// What stands in for them when the page is gone: tests/integration/native-this-week.test.ts puts the keys the page
// held before each launch of those 25 tests into the same SQLite store, launches the Expo app on them and holds every
// key it reads back to the record; tests/integration/native-store.test.ts holds core's readers and writers and the
// backup import on it. The page's own localStorage calls over the store go with the page: the Expo app never makes them.
process.env['TZ'] = 'America/New_York';
import '../support/sqlite-phone.ts';
import './stored-state.test.ts';
import assert from 'node:assert/strict';
import { test } from 'vitest';
import { fixtures } from '../support/app.ts';
import { Phone } from '../support/stored-state.ts';
import { StoreMap } from '../support/sqlite-kv.ts';
import { newest } from '../support/sqlite-phone.ts';

test('a test phone here keeps its storage in SQLite: the table holds every ia_ key the page wrote, value for value', () => {
  const before = newest.opened;
  const P = new Phone().launch('2026-08-29T09:00:00');
  P.generate(fixtures.HALF_MANNY);
  assert.ok(newest.opened > before, 'the launch opened a SQLite database');
  assert.ok(P.IA.localStorage._map instanceof StoreMap, 'the page\'s storage is the SQLite store');
  const rows = newest.db!.prepare('SELECT key, value FROM storage ORDER BY key;').all() as { key: string; value: string }[];
  const table = Object.fromEntries(rows.filter((r) => r.key.startsWith('ia_')).map((r) => [r.key, r.value]));
  assert.deepStrictEqual(table, P.dump(), 'the record reads what the table holds');
  assert.ok(Object.keys(table).includes('ia_programs') && Object.keys(table).includes('ia_active'));
});
