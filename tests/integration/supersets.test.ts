// Supersets as the engine writes them: the round count is a field, never a substring (D39), every generated superset
// carries an authored count its members agree with, and the prevention dose sweep (preventionDoseSweep) keeps them in
// step. The engine runs from core alone (the OPEN split, Post-v1.1.0): the page's resolver (_secRounds), its session
// time estimate, its drawing of a round block (buildSectionsHTML, D176) and parseRx are held, on the old page, by
// integration/supersets-page.test.ts.
//
// Oracles: the reference parsers in tests/support/supersets.ts. Nothing asks the engine what a count should be.
// The lattice claims run on the 420-cell round-count lattice (tests/support/supersets.ts), every cell built once.
import { test } from 'vitest';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core-engine.ts';
import * as S from '../support/supersets.ts';

const IA = loadCore();

// ── generated programs, on the 420-cell lattice ───────────────────────────────────────────────────────────────────
const LATTICE = S.roundsLattice(3);
const R = S.surveyRounds(IA, LATTICE, false);   // the drawn rows are the page's: supersets-page.test.ts

test('the lattice builds whole and leaves every config unchanged', () => {
  assert.equal(LATTICE.length, 420);
  assert.deepEqual(R.errors, []);
  assert.equal(R.built, LATTICE.length);
  assert.equal(R.cfgMutated, 0);
});

test('every generated superset carries an authored, positive round count', () => {
  assert.ok(R.supersets > 0);
  assert.deepEqual(R.noCount.slice(0, 3), []);
  assert.deepEqual(R.nonPositive.slice(0, 3), []);
});

test('no generated superset count contradicts its own members, and members agree with each other', () => {
  assert.deepEqual(R.contradictions.slice(0, 3), []);
  assert.deepEqual(R.desynced.slice(0, 3), []);
});

test('prevention halves 3-round supersets to 2 and keeps members in step (D39-iv)', () => {
  const h = R.prevention.rounds;
  assert.equal((h['3'] || 0) + (h['undefined'] || 0) + (h['null'] || 0), 0, 'histogram ' + JSON.stringify(h));
  assert.deepEqual(R.prevention.desynced.slice(0, 3), []);
  assert.ok((h['4'] || 0) > 0, 'the sweep is 3 to 2 only: 4-round sections survive ' + JSON.stringify(h));
});

test('prevention rewrites non-superset accessories per item; other foci keep 3 sets', () => {
  assert.ok(R.prevention.accessories > 0);
  assert.equal(R.prevention.accessories3, 0, R.prevention.accessories3 + ' of ' + R.prevention.accessories + ' still at 3 sets');
  assert.ok(R.balancedAccessories3 > 0, 'the control sees 3-set accessories off prevention');
});
