// The mile anchor: the mile time a run plan's paces are read from, and what the athlete is told about it.
//   The anchor sentence on the program card and its clipboard line (V202 E5/E6, D119 provenance, D189 defaults):
//     a pace goal scopes its claim to week 1, a chart goal keeps the program-wide claim, run_base names its easy runs.
//   A goal change carries the anchor (D118): mileBestMins, mileBestSecs and mileBestSrc survive a run-goal switch.
//   A beginner's mile (D188): optional, judged by the same validator, and read by every engine read.
//   The default disclosure (D189 S1): a program built on a guessed mile says so once, on week 1's first paced run.
// The lattice claims run here on a sample; tests/sweeps/mile-anchor.test.js runs the whole lattices.
//
// Oracles: every sentence typed from its ruling; the chart rows typed from doctrine/nikerunclub5k.txt; the
// experience defaults 690/570/450 s formatted by hand; the comment-stripped source for the token-gone checks.
//
// What stays here is the engine's, run from core alone: built programs and the three lattices. The anchor's sentences,
// the goal sheet, the wizard's validator and the scan of the page's script moved, whole, to
// integration/mile-anchor-page.test.ts (the OPEN split, Post-v1.1.0).
import { test } from 'vitest';
import assert from 'node:assert/strict';
import { progDigest } from '../support/core-engine.ts';
import { clone, loadCoreAt } from '../support/pace-clock.ts';
import * as L from '../support/pace-clock-lattices.ts';

// ── D188: the beginner's mile, on a boot pinned to 2026-09-30 09:00 ──
const B = loadCoreAt(new Date(2026, 8, 30, 9, 0, 0));
L.beginnerMileLatticeTests(B, progDigest, 'sample (seeds 1000 and 1037)', [1000, 1037]);

test('a beginner\'s 1.5 mi pace goal in 13:30 runs 9 weeks from a 9:00 mile and 11 weeks with none', () => {
  // 9:00 is 540 s/mi = the goal pace, gap 0: the beginner base floor, 9. No mile: (690 - 540) / 3 = 50 weeks, capped at 11.
  const len = (mile: number) => B.buildProgram(L.mileCfg('run_pace_goal', 'beginner', 1000, mile, ['13', '30'])).totalWeeks;
  assert.equal(len(540), 9);
  assert.equal(len(0), 11);
});

// Long-run tiers for a beginner with a mile, sample (the sweep runs 384 cfgs).
L.longRunTierLatticeTests(B, 'sample (beginner, run_base 3 mi and the half, event, miles 9:00 and 13:00, seed 1000)', {
  exps: ['beginner'],
  goals: [['base3mi', { id: 'run_base', baselineDist: '3', baseline: '3mi' }], ['half', { id: 'run_half' }]],
  paths: [['event', 'support_prevention']],
  miles: [540, 780],
  rests: [['mon', 'thu', 'sun']],
  seeds: [1000],
});

// ── D189: the default disclosed, on a boot pinned to 2026-09-22 21:16 ──
const D = loadCoreAt(new Date(2026, 8, 22, 21, 16, 0));
L.disclosureLatticeTests(D, 'sample (seed 1000, rest Sunday and Wednesday)', [1000], [['sun', 'wed']]);

test('the hand defaults format to 11:30, 9:30 and 7:30, and a no-mile build equals itself', () => {
  assert.deepEqual(L.DEF_MILE, { beginner: '11:30', intermediate: '9:30', advanced: '7:30' });
  for (const [e, s] of Object.entries({ beginner: 690, intermediate: 570, advanced: 450 })) assert.equal(Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), (L.DEF_MILE as Record<string, string>)[e]);
  const c0 = L.discloseCfg('run_5k', 'intermediate', 0, 1000, ['sun', 'wed']);
  assert.equal(progDigest(D.buildProgram(clone(c0))), progDigest(D.buildProgram(clone(c0))));
});
// The 5K chart rows (doctrine/nikerunclub5k.txt): mile -> 5K, 10K, tempo, half, recovery per-mile paces.
/** A 5K chart row: the 5K, 10K, tempo, half and recovery paces per mile. */
interface ChartRow { k5: string; k10: string; tempo: string; half: string; rec: string }
