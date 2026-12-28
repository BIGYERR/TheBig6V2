// The swipe deck in the Expo app against today's deck, over the ten seeded programs (tests/integration/native-deck.test.ts
// holds HALF_MANNY alone, inside the 60-second check; this is the same comparison across every kind of program the
// suite seeds: the four race plans, the two test goals, the base, the bike, the swim and the two-sport program). Each
// one through the standard history, and at each of its five launches every training day of every week: the Expo app's
// cards equal to today's, whole, and Start opening the same deck or none. CI only.
//
// The grid each draw stands on is the Expo app's own, from its own launch (liveProgram, core's refreshStoredProgram).
// Measured before the build (tests/measure/native-deck_days.md): 50 launches, 2,755 training days, 2,628 decks, 95 days
// whose only card is the cool down, 9,582 cards.
//
// Frozen (the walkers' freeze, MIGRATION.md section 6, decision 28), as the integration file of this name is: the
// record is tests/snapshots/walks/sweeps-native-deck.json.br, rolled (one digest for each run of comparisons between
// two things the walk starts from), and the page's half is booted only under UPDATE_WALKS=page.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { test } from 'vitest';
import { DeckLaunch, everyDeck, seen } from '../support/native-deck.ts';
import { PROGRAMS } from '../support/programs.ts';
import { walkTape } from '../support/walk-tape.ts';

const T = walkTape('sweeps/native-deck', { rolled: true });

test('the ten seeded programs through the standard history: every training day of every week, the Expo app\'s deck is today\'s', () => {
  assert.equal(Object.keys(PROGRAMS).length, 10);
  const tally = seen();
  let launches = 0;
  for (const name of Object.keys(PROGRAMS)) {
    T.each<string>('stage', (stage) => {
      launches++;
      everyDeck(new DeckLaunch(T), name + ', ' + stage, tally);
    });
  }
  assert.equal(launches, 50);
  // The measure's counts, as floors: a comparison that stopped drawing is red, a ruling that moves a card is not.
  // P-HURTRUNS (v1.16.0): 2,599 decks and 116 cool downs, a hurt week's long run days being the cool down again.
  assert.ok(tally.days >= 2700 && tally.decks >= 2580 && tally.coolOnly >= 90, 'days, decks and cool down only days: ' + JSON.stringify(tally));
  // D358 (v1.7.0): hinge days end on a row alone, so 3,040 rounds.
  // D362 (v1.12.0): the marathon's Saturdays before a long run hold fewer cards, so 9,468.
  assert.ok(tally.cards >= 9300 && tally.lift >= 4500 && tally.round >= 3000 && tally.block >= 1690 && tally.cool >= 110, 'each kind of card: ' + JSON.stringify(tally));
  assert.ok(tally.logged >= 200 && tally.skipped >= 20 && tally.swapped >= 25 && tally.added >= 35, 'logged, skipped, swapped in and added: ' + JSON.stringify(tally));
  assert.ok(tally.reuse >= 1200 && tally.stale >= 240 && tally.warned >= 180, 'reuse pills, stale ones and the warning: ' + JSON.stringify(tally));
});
