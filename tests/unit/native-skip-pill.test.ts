// The Skip pill in the Expo app (D284 P-SKIPPILL, docs/decisions/this-week.md): until v1.1.1 This Week drew the pill
// and gave it no tap. Now the tap is the page's skipPart (frontends/app/src/legacy/src/js/day-status.ts): the day
// snapshotted on its first touch, then core's skipDayPart. Every expected value is typed by hand from the ruling's
// table (every part skipped is `skipped`, a record the parts wrote carries parts:1, putting a part back opens the day)
// and from what today's page writes on a tap and an untap (tests/measure/skip-pill_tap-writes.md): the keys and
// their bytes. HALF_MANNY (seed pinned by the fixture): week 11 Tuesday holds a run and a lift, Thursday lift work only,
// Wednesday is a rest day. The motion's numbers are D284's, held equal to today's app's own module. From v1.1.2 the
// motion is today's on the phone as well (Mario's phone on 1.1.1: "less polished"; the frames side by side on the
// simulator, tests/measure/skip-pill_motion.md): the card's fade and the dumbbell's snap on the native driver, and the
// buttons' change (the run's sinking, the orange passing to the lift) over the card's 1,050 ms, as today's
// .tw-days.skipping transitions play it.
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
    assert.ok(week.includes('const workOpacity = live ? faded.interpolate({ inputRange: [0, 1], outputRange: [1, DIM] }) : off ? DIM : 1;'), 'the work dims to D284\'s 50%');
    assert.ok(week.includes('const ground = !copy && live ? (off ? faded.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) : faded) : null;'), 'the ground it had goes as the work dims');
    assert.ok(week.includes('style={[StyleSheet.absoluteFill, s.card, { backgroundColor: off ? p.surface : p.cardOff, opacity: ground }]}'), 'the ground it had: lit under a skip, the card off colour under an undo');
  });

  test('the fade and the snap run on the native driver on linear time, eased through the curve\'s points; no frame redraws the card', () => {
    assert.ok(week.includes('duration: Math.abs(to - from) * ms, easing: Easing.linear, useNativeDriver: true })'), 'the card\'s fade and the dumbbell\'s snap, on the native driver');
    assert.ok(week.includes('const FADE_POINTS = sampled(EASE_OUT);') && week.includes('const faded = dim.interpolate(FADE_POINTS);'), 'eased through ease-out\'s points');
    assert.ok(week.includes("const broke = live && k.kind === 'lift' ? snap.interpolate(FADE_POINTS) : null;"), 'the snap eased the same way, on the lift card');
    assert.ok(!/addListener/.test(week), 'nothing on the screen redraws on a frame of the motion');
  });

  test('the buttons\' change: the look each had and has, over the card\'s time, its height on MOVE and its colours on EASE', () => {
    assert.ok(week.includes("const look: Look | null = bt ? (bt.sunk ? 'sunk' : bt.glow ? 'glow' : 'plain') : null;"), 'a button\'s look read from the card');
    assert.ok(week.includes('const played = !copy && !calm && moved.id === id && !!told.skipAt && performance.now() - told.skipAt.current < BUTTON_WINDOW_MS;'), 'only a change a skip just wrote on this card\'s own day plays, never under reduce motion');
    assert.ok(week.includes('Animated.timing(btnT, { toValue: go, duration: Math.abs(go - at) * CARD_MS,'), 'over the card\'s 1,050 ms, a turn round over what is left');
    assert.ok(week.includes('const tint = btnT.interpolate(EASE_POINTS);') && week.includes('height: btnT.interpolate(MOVE_POINTS).interpolate({ inputRange: [0, 1], outputRange: [lookHeight(lookFrom!), lookHeight(lookTo!)] })'), 'colours on EASE, the height on MOVE');
    assert.ok(week.includes('const MOVE_POINTS = sampled(MOVE);') && week.includes('const EASE_POINTS = sampled(EASE);'));
    assert.ok(week.includes("lookStyle(lookFrom!), { opacity: lookTo === 'plain' ? tint.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) : 1 }") && week.includes('lookStyle(lookTo!), { opacity: tint }'), 'the look it had under the look it has, coming in');
    assert.ok(week.includes('moving && s.btnMoving,'), 'the button itself draws no ground while it moves');
    assert.ok(week.includes("const wordsInk = moving ? tint.interpolate({ inputRange: [0, 1], outputRange: [inkOf(lookFrom!), inkOf(lookTo!)] }) : restInk;"), 'its words turn from the ink they had to the ink they have, never faded out');
    assert.ok(week.includes('<Animated.Text style={[bt.glow ? s.btnGlowText : s.btnText, { color: wordsInk }]}>'), 'drawn by the button itself, so no frame goes without them');
    assert.ok(week.includes('const btColor = moving ? inkOf(lookFrom!) : restInk;'), 'the mark keeps its old ink under the new');
    assert.ok(week.includes("<Animated.View style={{ opacity: tint }}>\n                {bt.act === 'record' ? <RecDot color={inkOf(lookTo!)} /> : <Play color={inkOf(lookTo!)} />}"), 'the mark\'s new ink laid over its old');
    assert.ok(week.includes('skipAt.current = performance.now();\n    skipPart(store, prog,') && week.includes('cardShell.skipAt = skipAt;'), 'This Week marks the write\'s moment and hands it to the cards');
  });
});

describe('the buttons\' change, decided (buttonTurn)', () => {
  const rest = (look: motion.Look | null): motion.ButtonMove => ({ look, from: null, to: null });
  test('a skip\'s write: the run\'s orange sinks, and the lift takes the orange, each from 0 toward the look it now has', () => {
    assert.deepStrictEqual(motion.buttonTurn(rest('glow'), 'sunk', true), { m: { look: 'sunk', from: 'glow', to: 'sunk' }, go: 1, fresh: true });
    assert.deepStrictEqual(motion.buttonTurn(rest('plain'), 'glow', true), { m: { look: 'glow', from: 'plain', to: 'glow' }, go: 1, fresh: true });
    assert.deepStrictEqual(motion.buttonTurn(rest('sunk'), 'glow', true), { m: { look: 'glow', from: 'sunk', to: 'glow' }, go: 1, fresh: true });
  });
  test('turned round part way: back toward the look it left, then forward again, from where it stands', () => {
    const going: motion.ButtonMove = { look: 'sunk', from: 'glow', to: 'sunk' };
    const back = motion.buttonTurn(going, 'glow', true);
    assert.deepStrictEqual(back, { m: { look: 'glow', from: 'glow', to: 'sunk' }, go: 0, fresh: false });
    assert.deepStrictEqual(motion.buttonTurn(back.m, 'sunk', true), { m: { look: 'sunk', from: 'glow', to: 'sunk' }, go: 1, fresh: false });
    assert.deepStrictEqual(motion.buttonTurn(going, 'plain', true), { m: { look: 'plain', from: 'sunk', to: 'plain' }, go: 1, fresh: true }, 'a third look starts its own change');
  });
  test('a look no skip changed stands at once; so does a card with no button; an unchanged look does nothing', () => {
    assert.deepStrictEqual(motion.buttonTurn(rest('glow'), 'sunk', false), { m: rest('sunk'), go: null, fresh: false });
    assert.deepStrictEqual(motion.buttonTurn({ look: 'sunk', from: 'glow', to: 'sunk' }, 'glow', false), { m: rest('glow'), go: null, fresh: false }, 'a move in hand is dropped');
    assert.deepStrictEqual(motion.buttonTurn(rest(null), 'glow', true), { m: rest('glow'), go: null, fresh: false });
    assert.deepStrictEqual(motion.buttonTurn(rest('glow'), null, true), { m: rest(null), go: null, fresh: false });
    const same = rest('plain');
    assert.equal(motion.buttonTurn(same, 'plain', true).m, same);
    assert.equal(motion.buttonTurn(same, 'plain', true).go, null);
  });
  test('the heights and the curves are today\'s: the lead 56, the others 48; MOVE and EASE number for number', () => {
    assert.deepStrictEqual([motion.lookHeight('glow'), motion.lookHeight('sunk'), motion.lookHeight('plain')], [56, 48, 48]);
    assert.deepStrictEqual([...motion.MOVE], [0.2, 0.8, 0.2, 1]);
    assert.deepStrictEqual([...motion.EASE], [0.25, 0.1, 0.25, 1]);
    assert.deepStrictEqual([[...motion.MOVE], [...motion.EASE]], [[...today.MOVE], [...today.EASE]]);
    assert.equal(motion.BUTTON_WINDOW_MS, 300);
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
    assert.ok(week.includes("(broke ? <DumbbellMoving color={p.signal} at={broke} /> : <Dumbbell color={p.signal} broken={off} />)"), 'This Week hands the moving dumbbell the snap\'s progress, and the still one its pose');
    // The moving dumbbell: each half turned about its inner plate, out and down by the break's steps in the 24 box.
    assert.ok(marks.includes("transformOrigin: side < 0 ? '25% 50%' : '75% 50%',"), 'the left half about (6, 12), the right about (18, 12)');
    assert.ok(marks.includes('outputRange: BREAK.map((b) => side * b.x * u)') && marks.includes('outputRange: BREAK.map((b) => b.y * u)'), 'out to its side and down, in the box\'s units');
    assert.ok(marks.includes("outputRange: BREAK.map((b) => -side * b.deg + 'deg')"), 'the left half clockwise, the right counter-clockwise');
    assert.ok(marks.includes('const steps = BREAK.map((b) => b.at);') && marks.includes('const u = size / 24;'));
  });

  test('a curve\'s points: time in even steps from 0 to 1, the progress 0 and 1 at its ends and rising between', () => {
    const pts = motion.sampled(motion.EASE_OUT, 4);
    assert.deepStrictEqual(pts.inputRange, [0, 0.25, 0.5, 0.75, 1]);
    assert.equal(pts.outputRange[0], 0);
    assert.equal(pts.outputRange[4], 1);
    assert.ok(pts.outputRange[2]! > 0.6 && pts.outputRange[2]! < 0.7, 'ease-out at half time is about 0.66');
    for (let i = 1; i < 5; i++) assert.ok(pts.outputRange[i]! > pts.outputRange[i - 1]!);
    assert.equal(motion.sampled(motion.MOVE).inputRange.length, 33, '32 steps by default');
  });

  test('the web\'s ease-out: 0 and 1 at its ends, ahead of the clock between', () => {
    assert.deepStrictEqual([motion.eased(motion.EASE_OUT, 0), motion.eased(motion.EASE_OUT, 1)], [0, 1]);
    const half = motion.eased(motion.EASE_OUT, 0.5);
    assert.ok(half > 0.6 && half < 0.7, 'cubic-bezier(0,0,.58,1) at half time is about 0.66: ' + half);
    assert.equal(+motion.eased([0, 0, 1, 1], 0.3).toFixed(6), 0.3, 'the straight line is the clock');
  });
});
