// The Expo app's pop-ups against today's, swept (the integration file of this name walks HALF_MANNY; this walks the
// ten seeded programs of support/programs.ts). Each program goes from its first whole week to the day after its last
// (support/native-pop-ups.ts popLife): every scheduled day opened on both apps at its own date, the reminder compared
// and answered at each launch, each day whose deck opens marked done through it, with a seventh of the days and two
// whole weeks left unopened. Every pop-up raised is the same pop-up, whole, and after every step the beta's store
// holds every ia_ key equal to today's page's, value for value, with no family left out. The beta's store is its own
// from each program's first day: it is never copied from the page again, only compared with it.
//
// Frozen (the walkers' freeze, MIGRATION.md section 6, decision 28), as the integration file of this name is: the
// record is tests/snapshots/walks/sweeps-native-pop-ups.json.br, rolled (one digest for each run of comparisons
// between two things the walk starts from), and the page's half is booted only under UPDATE_WALKS=page.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import type { Cfg } from '@ia/core';
import { held, popLife, popTally } from '../support/native-pop-ups.ts';
import { PROGRAMS } from '../support/programs.ts';
import { walkTape } from '../support/walk-tape.ts';

const CREATED = '2026-08-29T09:00:00';

const T = walkTape('sweeps/native-pop-ups', { rolled: true });
const PAGE = T.fromPage ? await import('../support/native-pop-ups-page.ts') : null;

test('the ten seeded programs, each from its first week to the day after its last: every pop-up is today\'s on every day it fires, and every ia_ key is equal after every step', () => {
  assert.equal(Object.keys(PROGRAMS).length, 10);
  const C = popTally();
  const seasons: Record<string, number> = {};
  for (const [name, seeded] of Object.entries(PROGRAMS)) {
    // The seeded swim goal gets the timed 500 the wizard asks for, as tests/sweeps/stored-state.test.ts gives it.
    const cfg: Cfg = seeded.cardioGoals.swim ? { ...seeded, cardioGoals: { ...seeded.cardioGoals, swim: { ...seeded.cardioGoals.swim, baseMins: '10', baseSecs: '30' } } } : seeded;
    const before = C.tiers['season'] || 0;
    const { P, store, id } = popLife(T, PAGE, cfg, CREATED, C);
    seasons[name] = (C.tiers['season'] || 0) - before;
    T.sameStore(name + ': at the end the two stores are one', held(store), () => P!.dump());
    // The program the beta's last launch handed back, which that launch held equal to the page's, whole.
    assert.equal(store.get('ia_season_shown_' + id), '1', name + ': the season\'s mark is stored, in the beta as on the page');
  }
  if (process.env['IA_TALLY']) writeFileSync(process.env['IA_TALLY'], JSON.stringify({ pops: C, seasons }));
  // The season fires once on every program: through the deck's Mark the day done where the last day opens one, and
  // through the reminder's Done the day after where it does not (a race day, a day whose only card is its cool down).
  assert.deepStrictEqual(Object.values(seasons), Array.from({ length: 10 }, () => 1), 'the season pop-up, once a program: ' + JSON.stringify(seasons));
  // Each kind was raised and compared. The floors sit under what was measured when this was written.
  assert.ok(C.launches >= 350 && C.checks >= 700 && C.marks >= 250, 'launches, checks and days marked: ' + JSON.stringify({ ...C, lines: undefined }));
  assert.ok((C.tiers['workout'] || 0) >= 200 && (C.tiers['streak'] || 0) >= 25 && (C.tiers['reminder'] || 0) >= 60, 'the tiers: ' + JSON.stringify(C.tiers));
  assert.ok(C.done >= 30 && C.skipped >= 8 && C.left >= 8 && C.longGaps >= 5 && C.mornings >= 70, 'the reminder\'s answers, the long gap, the mornings: ' + JSON.stringify({ ...C, lines: undefined }));
  assert.ok(Object.keys(C.lines).length >= 40, 'the lines drawn: ' + Object.keys(C.lines).length);
});
