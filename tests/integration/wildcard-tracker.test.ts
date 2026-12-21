// A Wildcard card's Log goes to the Wildcard tracker alone (D301 P-WILDLOG, docs/decisions/wildcard.md; 1.6.0). On any
// of the ten seeded programs, a day opened first or none: Log on a Wildcard card leaves the program's lift history,
// its day logs and its snapshots byte for byte, and `ia_wildlog_<id>` holds that workout's title with one log of the
// move, the reps and loads typed, in the program's unit. The same workout drawn again reads "Last time: …" on the card.
//
// Every expected value is typed by hand from the ruling: each set typed as 5 at 100. The programs are the ten seeded
// ones on a test phone (support/test-phone.ts), and HALF_MANNY again in kilograms.
import assert from 'node:assert/strict';
import { describe, test } from 'vitest';
import { newDayInHand } from '../../frontends/native/src/deck/deck-screen.ts';
import { typeRep } from '../../frontends/native/src/deck/set-fields.ts';
import { RAND_POOLS } from '../../frontends/native/src/random-workout/random-pools.ts';
import { type WildDraw, goalOf, wildFields, wildLastLines, wildMoves, wildSections } from '../../frontends/native/src/random-workout/random-screen.ts';
import { randPool } from '../../frontends/native/src/random-workout/random-workout-model.ts';
import { logWildMove } from '../../frontends/native/src/random-workout/random-writes.ts';
import { PROGRAMS } from '../support/programs.ts';
import { TestPhone } from '../support/test-phone.ts';

const J = JSON.stringify;
const KEYS = ['ia_exw_', 'ia_logs_', 'ia_hist_'];

/** The first workout of the program's own pool with a card that logs sets and a load. */
function firstLogged(P: TestPhone, hand: ReturnType<typeof newDayInHand>, ms: number) {
  for (const w of randPool(RAND_POOLS, goalOf(P.prog), 'mine')) {
    const wild: WildDraw = { w, sections: JSON.parse(J(w.sections || [])), swaps: [] };
    const v = wildSections(P.store, P.prog, hand, 1, wild, ms);
    const x = wildMoves(v).find((m) => m.log && m.log.load && m.log.sets && m.log.sets.rows.length >= 1);
    if (x) return { w, wild, v, x };
  }
  throw new Error('no workout in the pool logs sets and a load');
}

describe('a Wildcard card\'s Log goes to the tracker alone (D301)', () => {
  const cases: [string, unknown, string][] = Object.entries(PROGRAMS).map(([n, c]) => [n, c, 'lbs']);
  cases.push(['half-manny in kilograms', { ...(Object.values(PROGRAMS)[0] as object), unit: 'kg' }, 'kg']);
  for (const [name, cfg, unit] of cases) {
    for (const opened of [false, true]) {
      test(name + (opened ? ', a day opened first' : ', no day opened') + ': the program\'s keys untouched, the tracker holds the log, and the card reads it back', () => {
        const P = new TestPhone(cfg);
        const ms = P.at(1, 'mon', 18);
        P.launch(ms);
        assert.equal(P.prog.cfg.unit || 'lbs', unit, 'the program\'s unit');
        const hand = newDayInHand();
        if (opened) { const ft = P.firstTraining(); hand.dayKey = ft.key; hand.unit = unit === 'kg' ? 'lbs' : 'kg'; }
        const { w, v, x } = firstLogged(P, hand, ms);
        const before = KEYS.map((k) => P.store.get(k + P.id));
        const F = wildFields(v), f0 = F[x.exKey]!;
        let f = f0;
        f0.reps.forEach((_, i) => { f = typeRep(f, i, '5'); });
        f = { ...f, loads: f.loads.map((c) => ({ ...c, value: '100' })) };
        const n = f0.reps.length;
        const r = logWildMove(P.store, P.prog, w.title, { ...F, [x.exKey]: f }, x, new Date(ms));
        assert.equal(r.toast, '100 ' + unit + ' logged ✓');
        assert.deepStrictEqual(KEYS.map((k) => P.store.get(k + P.id)), before, 'ia_exw_, ia_logs_ and ia_hist_ byte for byte');
        const log = JSON.parse(P.store.get('ia_wildlog_' + P.id)!) as Record<string, { date: string; moves: Record<string, unknown> }[]>;
        assert.deepStrictEqual(Object.keys(log), [w.title]);
        assert.equal(log[w.title]!.length, 1);
        assert.deepStrictEqual(log[w.title]![0]!.moves, { [x.name]: { reps: Array(n).fill(5), loads: Array(n).fill(100), unit } });
        const again = wildSections(P.store, P.prog, newDayInHand(), 1, { w, sections: JSON.parse(J(w.sections || [])), swaps: [] }, ms);
        assert.equal(wildLastLines(P.store, P.prog, w.title, again)[x.exKey], 'Last time: ' + Array(n).fill('5').join(', ') + ' at 100 ' + unit);
      });
    }
  }
});
