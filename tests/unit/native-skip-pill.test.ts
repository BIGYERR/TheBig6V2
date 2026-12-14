// The Skip pill in the Expo app (D284 P-SKIPPILL, docs/decisions/this-week.md): until v1.1.1 This Week drew the pill
// and gave it no tap. Now the tap is the page's skipPart (frontends/app/src/legacy/src/js/day-status.ts): the day
// snapshotted on its first touch, then core's skipDayPart. Every expected value is typed by hand from the ruling's
// table (every part skipped is `skipped`, a record the parts wrote carries parts:1, putting a part back opens the day)
// and from what today's page writes on a tap and an untap (tests/measure/skip-pill_tap-writes.md): the keys and
// their bytes. HALF_MANNY (seed pinned by the fixture): week 11 Tuesday holds a run and a lift, Thursday lift work only,
// Wednesday is a rest day. The motion's numbers are D284's, held equal to today's app's own module.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'vitest';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import type { StateStore } from '@ia/core/engine/state-store.ts';
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';
import { REPO, fixtures } from '../support/core-engine.ts';
import { type ScreenProgram, drawWeek, skipPart } from '../../frontends/native/src/this-week/week-screen.ts';
import * as motion from '../../frontends/native/src/this-week/skip-motion.ts';
import * as today from '../../frontends/app/src/app/screens/week-view/skip-motion.ts';

const NOW = 1797219114569;
const prog = (): ScreenProgram => Object.assign(JSON.parse(JSON.stringify(buildProgram(fixtures.HALF_MANNY))), { id: 'P' }) as ScreenProgram;
const read = (s: StateStore, k: string): unknown => { const v = s.get(k + 'P'); return v === null ? null : JSON.parse(v); };
const keys = (s: StateStore): string[] => s.keys().slice().sort();

describe('the Skip pill writes what today\'s page writes', () => {
  test('a two part day: the lift, then the run (the day skipped), the run back (the day open), the lift back', () => {
    const p = prog(), s = memoryStore();
    assert.equal(p.weeks[11]!['tue']!.title, 'Strength Support', 'week 11 Tuesday is the run and lift day the measure read');
    skipPart(s, p, 11, 'tue', 'lift', NOW);
    assert.deepStrictEqual(keys(s), ['ia_hist_P', 'ia_parts_P'], 'the first touch snapshots the day and skips the lift');
    assert.deepStrictEqual(read(s, 'ia_parts_'), { w11_tue: { lift: 1 } });
    assert.deepStrictEqual(Object.keys(read(s, 'ia_hist_') as object), ['w11_tue']);
    assert.equal((read(s, 'ia_hist_') as Record<string, { title: string }>)['w11_tue']!.title, 'Strength Support');
    const snap = s.get('ia_hist_P');
    skipPart(s, p, 11, 'tue', 'run', NOW + 1);
    assert.deepStrictEqual(read(s, 'ia_parts_'), { w11_tue: { lift: 1, run: 1 } });
    assert.equal(s.get('ia_comp_P'), '{"w11_tue":{"title":"Strength Support","ts":' + (NOW + 1) + ',"status":"skipped","parts":1}}');
    skipPart(s, p, 11, 'tue', 'run', NOW + 2);
    assert.deepStrictEqual([read(s, 'ia_parts_'), read(s, 'ia_comp_')], [{ w11_tue: { lift: 1 } }, {}]);
    skipPart(s, p, 11, 'tue', 'lift', NOW + 3);
    assert.deepStrictEqual([read(s, 'ia_parts_'), read(s, 'ia_comp_')], [{}, {}]);
    assert.equal(s.get('ia_hist_P'), snap, 'the snapshot is the first touch\'s, kept');
  });

  test('a one part day: the pill skips the day, a second tap leaves nothing; a rest day and a part the day lacks write nothing', () => {
    const p = prog(), s = memoryStore();
    skipPart(s, p, 11, 'thu', 'lift', NOW);
    assert.deepStrictEqual(read(s, 'ia_parts_'), { w11_thu: { lift: 1 } });
    assert.equal(s.get('ia_comp_P'), '{"w11_thu":{"title":"Leg Strength + Mobility","ts":' + NOW + ',"status":"skipped","parts":1}}');
    skipPart(s, p, 11, 'thu', 'lift', NOW + 1);
    assert.deepStrictEqual([read(s, 'ia_parts_'), read(s, 'ia_comp_')], [{}, {}]);
    const t = memoryStore();
    skipPart(t, p, 11, 'wed', 'run', NOW);
    skipPart(t, p, 11, 'thu', 'run', NOW);
    assert.deepStrictEqual(keys(t), [], 'no part, no write: not even the snapshot');
  });

  test('a day skipped the old way turns into part skips when one part is put back', () => {
    const p = prog(), s = memoryStore({ ia_comp_P: JSON.stringify({ w11_tue: { title: 'Strength Support', ts: 1, status: 'skipped' } }) });
    skipPart(s, p, 11, 'tue', 'run', NOW);
    assert.deepStrictEqual([read(s, 'ia_parts_'), read(s, 'ia_comp_')], [{ w11_tue: { lift: 1 } }, {}]);
  });

  test('a snapshot that fails never stops the tap: it is said, and the part is still skipped', () => {
    // Core's store readers and writers swallow a store's faults; what reaches the tap's catch is a day that cannot be
    // copied into the snapshot.
    const p = prog(), s = memoryStore();
    Object.assign(p.weeks[11]!['tue']!, { toJSON: () => { throw new Error('cannot copy'); } });
    const said: unknown[][] = [];
    skipPart(s, p, 11, 'tue', 'lift', NOW, (...a) => { said.push(a); });
    assert.equal(said.length, 1);
    assert.deepStrictEqual(said[0]!.slice(0, 3), ['day snapshot failed', 11, 'tue']);
    assert.deepStrictEqual([read(s, 'ia_parts_'), read(s, 'ia_hist_')], [{ w11_tue: { lift: 1 } }, null]);
  });

  test('This Week drawn after the tap: the lift card dark under its dark pill, its button sunk; the run card still open', () => {
    const p = prog(), s = memoryStore();
    const cards = () => drawWeek(s, p, new Date(2026, 8, 1, 12), { shown: 11, picked: 2 }, false).view.days!.cards;
    const before = cards();
    assert.deepStrictEqual(before.map((k) => [k.kind, k.skip && k.skip.on, k.button && k.button.sunk]), [['run', false, false], ['lift', false, false]]);
    skipPart(s, p, 11, 'tue', 'lift', NOW);
    assert.deepStrictEqual(cards().map((k) => [k.kind, k.skip && k.skip.on, k.button && k.button.sunk]), [['run', false, false], ['lift', true, true]]);
    skipPart(s, p, 11, 'tue', 'lift', NOW);
    assert.deepStrictEqual(cards().map((k) => [k.kind, k.skip && k.skip.on, k.button && k.button.sunk]), [['run', false, false], ['lift', false, false]]);
  });
});

describe('the Skip pill on the screen', () => {
  const strip = (t: string): string => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
  const week = strip(readFileSync(join(REPO, 'frontends/native/src/this-week/ThisWeek.tsx'), 'utf8'));

  test('the pill is a button that taps: no longer drawn disabled, its press the card\'s skipTap', () => {
    const at = week.indexOf("testID={'week-skip-' + k.kind}");
    assert.ok(at > 0);
    const pill = week.slice(at, week.indexOf('>', week.indexOf('onPress=', at)));
    assert.ok(pill.includes('onPress={skipTap}'), 'the pill presses');
    assert.ok(!/disabled/.test(pill), 'no longer drawn disabled');
    assert.ok(pill.includes("accessibilityLabel={k.skip.on ? 'Skipped. Tap to bring it back' : k.skip.label}"), 'its words are D284\'s');
  });

  test('the tap writes through skipPart and draws again; a copy of the card has none; reduce motion writes at once', () => {
    assert.ok(week.includes('skipPart(store, prog, k.week, k.key, k.kind, Date.now());\n    redraw((n) => n + 1);'), 'This Week\'s tap: the write, then the draw');
    assert.ok(week.includes('cardShell.skip = skipTap; cardShell.calm = calm.current;'), 'the cards are handed the tap and the phone\'s motion setting');
    assert.ok(week.includes('const onSkip = copy ? null : told.skip, calm = !!told.calm;'), 'a copy of the card skips nothing');
    assert.ok(week.includes('if (calm) { onSkip(k); return; }'), 'reduce motion: the write, no motion');
    assert.ok(week.includes('if (!onSkip || busy.current) return;'), 'a tap during the press is ignored');
  });

  test('the write runs on the press\'s timer, then the pop, the card\'s fade and the dumbbell\'s snap, each turned round where it is', () => {
    const t = week.slice(week.indexOf('const skipTap = (): void => {'), week.indexOf('const live = playing.current === id;'));
    assert.ok(/setTimeout\(\(\) => \{\n\s+onSkip\(k\);/.test(t) && t.includes('}, POP.inMs);'), 'the write 150 ms on, whether or not a frame is drawn');
    assert.ok(t.includes("if (k.kind === 'lift') play(snap, to, BREAK_MS);") && t.includes('play(dim, to, CARD_MS,'), 'the snap on the lift card, the fade on both');
    assert.ok(week.includes('duration: Math.abs(to - from) * ms'), 'a motion turned round takes the time left to the other end');
    assert.ok(week.includes('outputRange: [1, DIM], easing: fade'), 'the work dims to D284\'s 50%');
    assert.ok(week.includes('outputRange: [p.surface, p.cardOff], easing: fade'), 'the ground darkens to the card off colour');
  });
});

describe('the Skip pill\'s motion: D284\'s numbers', () => {
  const week = readFileSync(join(REPO, 'frontends/native/src/this-week/ThisWeek.tsx'), 'utf8');
  test('the press, the fade and the snap are today\'s, number for number', () => {
    assert.deepStrictEqual(motion.POP, today.POP);
    assert.deepStrictEqual([motion.FADE_MS, motion.SLOW, motion.CARD_MS, motion.DIM, motion.BREAK_MS], [today.FADE_MS, today.SLOW, today.CARD_MS, today.DIM, today.BREAK_MS]);
    assert.deepStrictEqual([motion.CARD_MS, motion.BREAK_MS, motion.BUSY_MS], [1050, 520, 620]);
    assert.deepStrictEqual(motion.SHRINK, today.SHRINK);
    assert.deepStrictEqual(motion.BREAK.map(({ x, y, deg }) => ({ x, y, deg })), today.BREAK.map(({ x, y, deg }) => ({ x, y, deg })));
    assert.deepStrictEqual(motion.BREAK.map((s) => s.at), [0, 0.16, 0.28, 0.68, 1]);
  });

  test('the dumbbell: whole at 0, D284\'s droop at 1, the crack and the fall between', () => {
    assert.deepStrictEqual(motion.dumbbellPose(1), { left: 'translate(-2 1.2) rotate(22 6 12)', right: 'translate(2 1.2) rotate(-22 18 12)' });
    assert.deepStrictEqual(motion.dumbbellPose(0.16), { left: 'translate(0 0) rotate(7 6 12)', right: 'translate(0 0) rotate(-7 18 12)' });
    assert.deepStrictEqual(motion.dumbbellPose(0.68), { left: 'translate(-2.8 1.8) rotate(30 6 12)', right: 'translate(2.8 1.8) rotate(-30 18 12)' });
    assert.deepStrictEqual(motion.halfAt(0.22), { x: 0, y: 0, deg: 4.5 });
    // The card's dumbbell takes that pose while the snap plays, strictly between whole and broken (marks.tsx).
    const marks = readFileSync(join(REPO, 'frontends/native/src/this-week/marks.tsx'), 'utf8');
    assert.ok(marks.includes('const p = at === undefined ? (broken ? 1 : 0) : at;'), 'the pose read from `at`, else from `broken`');
    assert.ok(marks.includes('const pose = p > 0 && p < 1 ? dumbbellPose(p) : null;'), 'part way, the motion\'s pose');
    assert.ok(week.includes('<Dumbbell color={p.signal} at={broke} />'), 'This Week hands the card\'s dumbbell the snap\'s progress');
  });

  test('the web\'s ease-out: 0 and 1 at its ends, ahead of the clock between', () => {
    assert.deepStrictEqual([motion.eased(motion.EASE_OUT, 0), motion.eased(motion.EASE_OUT, 1)], [0, 1]);
    const half = motion.eased(motion.EASE_OUT, 0.5);
    assert.ok(half > 0.6 && half < 0.7, 'cubic-bezier(0,0,.58,1) at half time is about 0.66: ' + half);
    assert.equal(+motion.eased([0, 0, 1, 1], 0.3).toFixed(6), 0.3, 'the straight line is the clock');
  });
});
