// Carried from frontends/app/test/unit/week-view.test.ts (the test ledger, Post-v1.1.0, MIGRATION.md section 6, decision 24):
// the same assertions, run on the Expo app's copy of the model (frontends/native/src/this-week/week-view-model.ts),
// which tests/unit/native-*.test.ts hold equal to the Angular file to the byte while that file is in the repo.
// This Week (src/app/screens/week-view/week-view-model.ts): D276 P-WEEKSCREEN, Mario's redesign
// (docs/decisions/this-week.md), with D272's run and lift cards (docs/decisions/gps-recording.md). The phase label and
// the pill's order are the legacy renderWeekView's; the week titles, the Sunday first day strip, the picked day and its
// cards are the redesign's. The legacy helpers are stood in by stubs that name what they were given; every expected
// value is typed here from the ruling and the calendar: the program starts Monday Oct 5, 2026, so title 1 runs Sunday
// Oct 4 (before the program, empty) to Saturday Oct 10, and title 2 opens on week 1's Sunday, Oct 11.
import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { type Column, type WeekDeps, type WeekInput, type WeekProgram, weekView } from '../../frontends/native/src/this-week/week-view-model.ts';
import { splitWord } from '../../frontends/native/src/this-week/phase-words.ts';

const DAY_FULL = { sun: 'Sunday', mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday' };
const lift = (title: string, tags: string[] = ['lift']) => ({ title, tags, sections: [] });
const PROG: WeekProgram = {
  name: 'Strength Block With A Long Name Over 26', totalWeeks: 6, startDate: '2026-10-05',
  weeks: {
    1: { mon: lift('Upper', ['lift', 'run', 'mystery']), tue: { rest: true }, wed: { rest: true }, thu: lift('Lower'), fri: lift('Push'), sat: lift('Pull'), sun: { rest: true } },
    2: { mon: lift('Upper'), tue: lift('Lower'), wed: { rest: true }, thu: lift('Push'), fri: lift('Pull'), sat: { rest: true }, sun: { rest: true } },
  },
};
const deps = (over: Partial<WeekDeps> = {}): WeekDeps => ({
  weekRange: () => null, parseDate: (iso) => new Date(iso + 'T00:00:00'), isTravel: () => false, beforeStart: () => false,
  regionLabel: (r) => ({ knee: 'Knee' })[r], icon: (n, s) => `[${n}/${s}]`,
  liftFocus: (t) => String(t).toUpperCase().slice(0, 5), runChip: (s) => `chip(${s})`,
  wildcardOn: () => false, statusOf: () => undefined,
  heroSummary: (day) => `${day.title}<br>summary`, sessionTime: () => 45, restTip: () => ({ label: 'Fuel', text: 'Eat.', src: 'NSW' }),
  restLines: (rl) => Object.keys(rl || {}).map((t) => `20 min ${t} logged`), streak: () => 3, wildcardSub: (w, k) => `sub ${w} ${k}`,
  liveInjury: () => null, alignment: () => null, shortDay: (iso) => `day(${iso})`, completedKey: (w, d) => `w${w}_${d}`, logKey: (w, d) => `w${w}_${d}`,
  ...over,
});
const input = (over: Partial<WeekInput> = {}): WeekInput => ({
  prog: PROG, shown: 1, picked: null, actualWeek: 1, today: new Date(2026, 9, 7), weekMon: new Date(2026, 9, 5), completed: {}, logs: {}, parts: {}, liftMarks: {}, beforeWild: [], dayFull: DAY_FULL, gps: false, ...over,
});
const live = (c: Column) => (c.empty ? null : c);

describe('This Week', () => {
  it('splits the phase by thirds up to eight weeks, and at 0.30 and 0.60 past that (D374)', () => {
    const w = (total: number) => Array.from({ length: total }, (_, i) => splitWord(i + 1, total));
    assert.deepEqual(w(6), ['Base', 'Base', 'Build', 'Build', 'Peak', 'Peak']);
    // Eight weeks in thirds of 8/3: week 6 is (6 − 1) ÷ 2.67 → 1, still Build; week 7 → 2, Peak.
    assert.deepEqual(w(8), ['Base', 'Base', 'Base', 'Build', 'Build', 'Build', 'Peak', 'Peak']);
    // Ten weeks: (w − 1)/10, so weeks 4 and 7 open Build and Peak.
    assert.deepEqual(w(10), ['Base', 'Base', 'Base', 'Build', 'Build', 'Build', 'Peak', 'Peak', 'Peak', 'Peak']);
  });

  it('gives the taper and the last week the flag, a deload the arrow, and the other words neither (D374)', () => {
    const run = (subtype: string) => ({ title: 'Run', cardio: { type: 'run', subtype } });
    const prog = (over: Partial<WeekProgram> = {}): WeekProgram => ({
      name: 'Ride', totalWeeks: 10, startDate: '2026-10-05', taperWeeks: [9, 10], liftRecoveryWeeks: [4, 8], cfg: { cardioGoals: { run: { id: 'run_base' } } },
      weeks: { 2: { tue: run('Easy Run — Cutback') }, 8: { tue: run('Easy Run — Cutback') } }, ...over,
    });
    const pill = (p: WeekProgram, w: number) => weekView(input({ prog: p, shown: w }), deps()).pill;
    assert.deepEqual(pill(prog(), 2), { html: '↓ Deload', cls: ' phase-pill--recovery' });
    assert.deepEqual(pill(prog(), 4), { html: 'Build', cls: '' }, 'the lifting alone deloads on a cardio goal');
    assert.deepEqual(pill(prog(), 7), { html: 'Peak', cls: '' });
    assert.deepEqual(pill(prog(), 8), { html: '[🏁/13] Taper', cls: ' phase-pill--recovery' }, 'a lighter week right before the taper has no building after it');
    assert.deepEqual(pill(prog(), 9), { html: '[🏁/13] Taper', cls: ' phase-pill--recovery' });
    assert.deepEqual(pill(prog(), 10), { html: '[🏁/13] Race Week', cls: ' phase-pill--recovery' });
    assert.deepEqual(pill(prog({ cfg: { cardioGoals: { run: { id: 'run_pace_goal' } } }, taperWeeks: [] }), 10), { html: '[🏁/13] Test Week', cls: ' phase-pill--recovery' });
    assert.deepEqual(pill(prog({ cfg: {}, taperWeeks: [] }), 4), { html: '↓ Deload', cls: ' phase-pill--recovery' }, 'no cardio goal: the lifting\'s own deload');
  });

  it('heads the screen with the program name cut at 26, the week titles ending on Last day, the phase pill and the Program start box', () => {
    const v = weekView(input(), deps());
    assert.deepEqual([v.overline, v.pill], ['Strength Block With A Long…', { html: 'Base', cls: '' }]);
    assert.deepEqual(v.titles.map((t) => (t.active ? '[' + t.title + ']' : t.title)), ['[Week 1]', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Last day']);
    assert.deepEqual(v.hurt, { injured: false, label: 'Hurt?' });
    assert.deepEqual(v.row, { kind: 'start', shown: 'Oct 5, 2026', iso: '2026-10-05' });
  });

  it('puts an injury before travel, the taper and a recovery week in the pill, and washes the screen only for an injury', () => {
    const knee = { ...PROG, overlays: [{ type: 'injury', from: '2026-10-01', patch: { injury: { region: 'knee' } } }] };
    const hurt = weekView(input({ prog: knee }), deps({ weekRange: () => ({ fromWeek: 1, toWeek: 2 }) }));
    assert.deepEqual([hurt.pill, hurt.injuryWeek, hurt.hurt.label, hurt.hurt.injured], [{ html: 'Injury Week', cls: ' phase-pill--injury' }, true, 'Knee', true]);
    assert.deepEqual(weekView(input({ prog: { ...PROG, overlays: [] } }), deps({ isTravel: (day) => !!day && !day.rest })).pill, { html: 'Maintenance Week', cls: ' phase-pill--recovery' });
    assert.deepEqual(weekView(input({ shown: 6, prog: { ...PROG, taperWeeks: [5, 6] } }), deps()).pill, { html: '[🏁/13] Race Week', cls: ' phase-pill--recovery' });
    assert.deepEqual(weekView(input({ shown: 5, prog: { ...PROG, taperWeeks: [5, 6] } }), deps()).pill.html, '[🏁/13] Taper');
    assert.deepEqual(weekView(input({ prog: { ...PROG, liftRecoveryWeeks: [1] } }), deps()).pill, { html: '↓ Deload', cls: ' phase-pill--recovery' });
    const ended = { ...PROG, overlays: [{ type: 'injury', from: '2026-09-01', to: '2026-10-06', patch: { injury: { region: 'knee' } } }] };
    assert.equal(weekView(input({ prog: ended }), deps({ weekRange: () => ({ fromWeek: 1, toWeek: 1 }) })).injuryWeek, false, 'an overlay that ended yesterday is over');
  });

  it('on a race plan ends the titles on Race Day, counts down to it, and reads Race Day in the pill under that title', () => {
    const race = deps({ alignment: () => ({ raceIso: '2026-11-15' }) });
    const v = weekView(input({ prog: { ...PROG, cfg: { raceDate: '2026-11-15' } } }), race);
    assert.equal(v.titles[6]!.title, 'Race Day');
    // Wednesday Oct 7 to Sunday Nov 15 is 39 days.
    assert.deepEqual(v.row, { kind: 'race', big: '39 days out', small: 'Race day day(2026-11-15)', iso: '2026-11-15' });
    assert.deepEqual(weekView(input({ shown: 7, prog: { ...PROG, cfg: { raceDate: '2026-11-15' } } }), race).pill, { html: 'Race Day', cls: ' phase-pill--recovery' });
  });

  it('ends the titles on Last day when the race is not on that Sunday, and the pill there reads Race Week (D372)', () => {
    // Monday 9 to Saturday 14 November 2026: six race days, none of them the program's last Sunday.
    for (const iso of ['2026-11-09', '2026-11-10', '2026-11-11', '2026-11-12', '2026-11-13', '2026-11-14']) {
      const race = deps({ alignment: () => ({ raceIso: iso }) }), prog = { ...PROG, taperWeeks: [5, 6], cfg: { raceDate: iso } };
      const v = weekView(input({ shown: 7, prog }), race);
      assert.deepEqual([v.titles[6]!.title, v.pill.html, v.row.kind], ['Last day', '[🏁/13] Race Week', 'race'], iso);
    }
  });

  it('draws the day strip Sunday first: week 1\'s Sunday empty, a done day ticked, a Wildcard marked, a skipped day crossed, sessions to come filled', () => {
    const v = weekView(input({ completed: { w1_mon: { status: 'complete' }, w1_thu: { status: 'skipped' } } }), deps({ wildcardOn: (w, d) => d === 'tue' }));
    const cells = v.days!.strip;
    assert.deepEqual(cells[0], { empty: true, letter: 'S', num: '4' });
    assert.deepEqual(cells.slice(1).map((c) => { const l = live(c)!; return [l.key, l.mark, l.filled, l.word, l.wordColor, l.today]; }), [
      ['mon', 'check', false, 'UPPER', 'var(--dim)', false], ['tue', 'wild', false, 'REST', 'var(--dim)', false], ['wed', 'num', false, 'REST', 'var(--dim)', true],
      ['thu', 'skip', false, 'LOWER', 'var(--dim)', false], ['fri', 'num', true, 'PUSH', 'var(--lift)', false], ['sat', 'num', true, 'PULL', 'var(--lift)', false],
    ]);
    assert.equal(live(cells[1]!)!.label, 'Monday 5, Upper, done');
    assert.deepEqual(weekView(input({ shown: 2 }), deps()).days!.strip.map((c) => (c.empty ? 'empty' : c.week + c.key + c.num)), ['1sun11', '2mon12', '2tue13', '2wed14', '2thu15', '2fri16', '2sat17']);
    assert.deepEqual(weekView(input(), deps({ beforeStart: (w, d) => d === 'mon' })).days!.strip[1], { empty: true, letter: 'M', num: '5' });
  });

  it('picks today\'s rest day into a rest card with its jog lines, Edit cardio, both links and the tip', () => {
    const v = weekView(input({ logs: { w1_wed: { restLog: { walk: { mins: 20 } } } } }), deps());
    assert.equal(v.days!.picked, 3);
    // v0.240.0 (D228 item 8): Edit cardio once a jog line prints (V238: Log more).
    assert.deepEqual(v.days!.rest, { week: 1, key: 'wed', when: 'Today · Wednesday', lines: ['20 min walk logged'], logLabel: 'Edit cardio', anyway: true });
    assert.deepEqual(v.days!.tip, { label: 'Fuel', text: 'Eat.', src: 'NSW' });
    assert.deepEqual(v.days!.cards, []);
    assert.equal(v.days!.wildcard, 'sub 1 wed');
  });

  it('offers no "Training anyway?" on a rest day whose session moved away, and Log cardio with no jog (v0.240.0, D231)', () => {
    const moved: WeekProgram = { ...PROG, weeks: { ...PROG.weeks, 1: { ...PROG.weeks[1]!, wed: { rest: true, moved: true } } } };
    assert.deepEqual(weekView(input({ prog: moved }), deps()).days!.rest, { week: 1, key: 'wed', when: 'Today · Wednesday', lines: [], logLabel: 'Log cardio', anyway: false });
  });

  it('picks today\'s session into its card with Start session, a closed day into a done row, and the next session when today is done', () => {
    const fri = new Date(2026, 9, 9);
    const v = weekView(input({ today: fri }), deps());
    assert.equal(v.days!.picked, 5);
    assert.deepEqual(v.days!.cards, [{ kind: 'lift', week: 1, key: 'fri', first: true, label: 'Today · Friday', title: 'Push', meta: '~45 min', blurb: 'Push', button: { text: 'Start session', act: 'deck', glow: true, sunk: false }, done: null, skip: { label: 'Skip lift', on: false } }]);
    const closed = weekView(input({ today: fri }), deps({ statusOf: () => 'complete' })).days!.cards[0]!;
    assert.deepEqual([closed.button, closed.done], [null, { title: 'Push', line: 'Closed out' }]);
    assert.equal(weekView(input({ today: fri }), deps({ isTravel: (day) => !!day && day.title === 'Push' })).days!.cards[0]!.meta, '~45 min · Travel');
    // Monday done, so a Monday at the screen picks the next session still to do: Thursday (Tuesday and Wednesday rest).
    assert.equal(weekView(input({ today: new Date(2026, 9, 5), completed: { w1_mon: { status: 'complete' } } }), deps()).days!.picked, 4);
  });

  it('opens a title to come on its Monday, with where a session moved from; a title with no program week draws no days', () => {
    const moved = { ...PROG, weeks: { ...PROG.weeks, 2: { ...PROG.weeks[2], mon: { ...lift('Upper'), movedFrom: 'sun' } } } };
    const v = weekView(input({ shown: 2, prog: moved }), deps());
    assert.equal(v.days!.picked, 1);
    assert.equal(v.days!.cards[0]!.label, 'Monday, Oct 12 · moved from Sunday');
    assert.equal(weekView(input({ shown: 2, picked: 0 }), deps()).days!.rest!.key, 'sun', 'a picked Sunday is the week before\'s');
    assert.equal(weekView(input({ shown: 3 }), deps()).days, null);
  });

  it('puts the lift first only when lifting is the program\'s priority, Record run on the run card with the plugin, and a ride\'s own hand log', () => {
    const both = { title: 'Upper', sections: [{ items: [1] }], cardio: { type: 'run', subtype: 'Easy Run', dose: { k: 'time', mins: 30, tgt: 600 } } };
    const strength: WeekProgram = { ...PROG, liftingFocus: 'strength', weeks: { 1: { ...PROG.weeks[1]!, fri: both } } };
    const today = new Date(2026, 9, 9);
    const s = weekView(input({ prog: strength, today, gps: true }), deps()).days!.cards;
    assert.deepEqual(s.map((k) => [k.kind, k.label, k.button && k.button.text, k.button && k.button.glow]), [['lift', 'Today · Friday', 'Start lift', true], ['run', 'Then run', 'Record run', false]]);
    assert.equal(s[1]!.meta, '30 min · 10:00/mi');
    // A race program's recovery run names no pace to aim for (D360).
    const race: WeekProgram = { ...PROG, weeks: { 1: { ...PROG.weeks[1]!, fri: { title: 'Easy', cardio: { type: 'run', isNRC: true, subtype: 'Recovery Run', dose: { k: 'time', mins: 25, tgt: 800, cap: 760 } } } } } };
    assert.equal(weekView(input({ prog: race, today }), deps()).days!.cards[0]!.meta, '25 min');
    const event = weekView(input({ prog: { ...strength, primaryPath: 'event' }, today, gps: true }), deps()).days!.cards;
    assert.deepEqual(event.map((k) => [k.kind, k.label]), [['run', 'Today · Friday'], ['lift', 'Then lift']]);
    const ride: WeekProgram = { ...PROG, weeks: { 1: { ...PROG.weeks[1]!, fri: { title: 'Ride', cardio: { type: 'bike', subtype: 'Sweet Spot (CHI)' } } } } };
    assert.deepEqual(weekView(input({ prog: ride, today, gps: true }), deps()).days!.cards[0]!.button, { text: 'Log the ride', act: 'log', glow: true, sunk: false });
  });

  it('counts the training days done and the miles over the seven days the strip shows, the week before\'s Sunday jog included, and the streak', () => {
    const v = weekView(input({
      shown: 2,
      completed: { w2_mon: { status: 'complete' }, w2_tue: {}, w2_thu: { status: 'skipped' } },
      logs: { w1_sun: { restLog: { run: { dist: 1 }, walk: { dist: 2 } } }, w2_mon: { run_dist: '3.5' }, w2_fri: { run_dist: 'x' } },
    }), deps());
    assert.deepEqual(v.days!.stats, { done: 2, of: 4, miles: 4.5, streak: 3 });
  });
});
