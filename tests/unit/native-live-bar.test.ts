// The Expo app's live bar and "Back to your run" (MIGRATION.md phase 4; frontends/native/src/run-recorder:
// live-run.ts, LiveBar.tsx, BarOpening.tsx, and their wiring in App.tsx, RecordingScreen.tsx, this-week/ThisWeek.tsx
// and the three other tabs), by rule, as
// D272 P-RECORDRUN item 3 with Amendments 2 and 4 rule them (docs/decisions/gps-recording.md). The day's own card,
// its name and the recorder the bar opens are held on real programs in tests/integration/native-live-bar.test.ts.
//
// Expected values are typed by hand from the amendment and plain arithmetic:
// - a run named Recovery Run at 754 s reads "Recording", "Recovery Run", "12:34" (754 = 12 × 60 + 34), and paused
//   reads "Paused" with the same time; 3,725 s reads "1:02:05" (3,600 + 2 × 60 + 5);
// - the bar is 52 high, 12 above a tab bar 72 high (an edge of 1, 6 inside, a tab of 9 + 22 + 3 + 16 + 8 = 58, 6
//   inside, an edge of 1), which stands 12 above the screen's foot or on the home indicator's room: on Mario's phone
//   (402 by 874, the indicator's room 34) its foot is 34 + 72 + 12 = 118 up and its top at 874 − 118 − 52 = 704;
// - the room under a tab grows by 52 + 12 = 64: This Week's 96 becomes 160;
// - This Week stands at 96% under an open recorder, about the screen's middle: on a screen 400 by 800 a card truly
//   at left 20, top 200, 360 by 100 is measured at left 200 − 180 × 0.96 = 27.2, top 400 − 200 × 0.96 = 208, 345.6
//   by 96.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'vitest';
import { type StateStore, memoryStore } from '@ia/core/engine/state-store.ts';
import {
  BAR_ROOM, LIVE_BAR, LIVE_COPY, type LiveRun, PLACE_WAIT_MS, type RecordPlace, TAB_BAR_H,
  backToRun, barBottom, barBox, barRoom, barShows, cardPlaceNow, goingOn, liveBarView, liveClock, liveMarks, liveOf, onScreen, placeFrames, readLiveRun, runGoes, unshrunk, weekUnder,
} from '../../frontends/native/src/run-recorder/live-run.ts';
import { keepRunDay } from '../../frontends/native/src/run-recorder/record-writes.ts';
import { newRecorderState } from '../../frontends/native/src/run-recorder/recorder-screen.ts';
import { recordingView } from '../../frontends/native/src/run-recorder/recording-model.ts';
import { goingLines } from '../../frontends/native/src/run-recorder/recording-rules.ts';
import type { GpsLine } from '../../frontends/native/src/run-recorder/run-recorder-model.ts';
import type { DayCard } from '../../frontends/native/src/this-week/week-view-model.ts';
import { REPO } from '../support/core-engine.ts';

process.env['TZ'] = 'America/New_York';
const NATIVE = join(REPO, 'frontends', 'native', 'src');
const read = (...p: string[]): string => readFileSync(join(NATIVE, ...p), 'utf8');
/** A file with its comments taken out, so a rule is read off the code and never off a note about it. */
const code = (...p: string[]): string => read(...p).replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

/** 2026-10-26 11:30 UTC. */
const T0 = Date.UTC(2026, 9, 26, 11, 30, 0);
const RUN = 'run-' + T0;
const at = (s: number): number => T0 + s * 1000;
const START: GpsLine = { t: T0, mark: 'start' };
const mark = (s: number, m: 'pause' | 'resume' | 'finish'): GpsLine => ({ t: at(s), mark: m });
const named = (marks: GpsLine[], name = 'Recovery Run'): Pick<LiveRun, 'name' | 'marks'> => ({ name, marks });
const KEPT = { id: RUN, prog: 'p1', week: 3, key: 'sat' };

describe('native live bar: what it says (Amendment 4, Words)', () => {
  test('a run named Recovery Run at 754 s reads Recording, Recovery Run, 12:34', () => {
    const v = liveBarView(named([START]), at(754))!;
    assert.deepStrictEqual([v.word, v.name, v.time, v.paused], ['Recording', 'Recovery Run', '12:34', false]);
  });

  test('paused at 754 s it reads Paused with the same time, and the time stands still', () => {
    const marks = [START, mark(754, 'pause')];
    const v = liveBarView(named(marks), at(754))!;
    assert.deepStrictEqual([v.word, v.name, v.time, v.paused], ['Paused', 'Recovery Run', '12:34', true]);
    // Five minutes on, still paused: the moving time has not moved.
    assert.equal(liveBarView(named(marks), at(1054))!.time, '12:34');
  });

  test('3,725 s reads 1:02:05', () => {
    assert.equal(liveBarView(named([START]), at(3725))!.time, '1:02:05');
  });

  test('the clock\'s edges: 0:00 at Start, 59:59 a second short of the hour, 1:00:00 on it', () => {
    assert.equal(liveBarView(named([START]), at(0))!.time, '0:00');
    assert.equal(liveBarView(named([START]), at(3599))!.time, '59:59');
    assert.equal(liveBarView(named([START]), at(3600))!.time, '1:00:00');
    // A clock read before the Start mark's own instant (the phone's clock set back) reads 0:00, never less.
    assert.equal(liveBarView(named([START]), at(-30))!.time, '0:00');
  });

  test('a run with no name draws the state and the time, and its label is the same', () => {
    const v = liveBarView(named([START], ''), at(754))!;
    assert.deepStrictEqual([v.word, v.name, v.time, v.label], ['Recording', '', '12:34', 'Back to your run. Recording, 12:34.']);
  });

  test('a pause is taken out of the time: 600 s run, 100 s paused, 154 s more is 12:34', () => {
    const v = liveBarView(named([START, mark(600, 'pause'), mark(700, 'resume')]), at(854))!;
    assert.deepStrictEqual([v.word, v.time], ['Recording', '12:34']);
  });

  test('its accessibility label: "Back to your run. Recording, 12:34."', () => {
    assert.equal(liveBarView(named([START]), at(754))!.label, 'Back to your run. Recording, 12:34.');
    assert.equal(liveBarView(named([START, mark(754, 'pause')]), at(800))!.label, 'Back to your run. Paused, 12:34.');
  });

  test('no other words: the two states and the label\'s opening are all the bar holds of its own', () => {
    assert.deepStrictEqual(LIVE_COPY, { recording: 'Recording', paused: 'Paused', back: 'Back to your run' });
    const bar = code('run-recorder', 'LiveBar.tsx');
    // Every word the bar draws comes from its view: the file writes none of its own inside a Text.
    assert.deepStrictEqual(bar.match(/<Text[^>]*>([^<{]+)<\/Text>/g), null);
    assert.deepStrictEqual((bar.match(/<Text[^>]*>\{view\.(\w+)\}<\/Text>/g) || []).length, 3, 'the word, the name and the time');
    // Each in its own place: the state word, then the name, on the left; the time on the right.
    assert.match(bar, /<Text testID="live-bar-word"[^>]*>\{view\.word\}<\/Text>\s*<Text testID="live-bar-name"[^>]*>\{view\.name\}<\/Text>\s*<\/View>\s*<View style=\{s\.right\}>\s*<Text testID="live-bar-time"[^>]*>\{view\.time\}<\/Text>/);
    assert.doesNotMatch(bar, /'Open'|>Open<|view\.day|dayName/, 'no "Open", no day');
  });

  test('the time is the recorder\'s own clock, from the marks alone', () => {
    // The same run as the recording screen holds it, fixes and all: 754 s at 13:20 a mile.
    const lines: GpsLine[] = [START];
    for (let s = 0; s <= 750; s += 5) lines.push({ t: at(s), lat: (1609.344 / 800) * s / 111195.0797, lon: 0, ha: 5 });
    const screen = recordingView(lines, { auth: 'granted', lastFix: null, live: true, now: at(754) }, { dayName: 'Saturday', kind: 'Recovery Run', race: false, dose: { k: 'time', mins: 45, tgt: 800, cap: 760 } });
    assert.equal(screen.time, '12:34');
    assert.deepStrictEqual(liveMarks(lines), [START], 'one mark of the 152 lines');
    assert.equal(liveBarView(named(liveMarks(lines)), at(754))!.time, '12:34');
  });
});

describe('native live bar: when it shows (Amendment 4, Place)', () => {
  test('for recording and paused, and for no other state of a run', () => {
    assert.equal(liveBarView(named([]), at(10)), null, 'before Start');
    assert.notEqual(liveBarView(named([START]), at(10)), null, 'recording');
    assert.notEqual(liveBarView(named([START, mark(5, 'pause')]), at(10)), null, 'paused');
    assert.equal(liveBarView(named([START, mark(5, 'finish')]), at(10)), null, 'finished');
    assert.equal(liveBarView(named([START, mark(5, 'pause'), mark(8, 'finish')]), at(10)), null, 'finished from a pause');
    assert.deepStrictEqual([runGoes([]), runGoes([START]), runGoes([START, mark(5, 'pause')]), runGoes([START, mark(5, 'finish')])], [false, true, true, false]);
    assert.deepStrictEqual(liveClock([START, mark(5, 'pause')], at(10)), { paused: true, movingS: 5 });
  });

  test('with the recorder minimized, and nowhere else: not while the recorder is open, not under the test bench, not with no run', () => {
    const live: LiveRun = { run: KEPT, name: 'Recovery Run', marks: [START] };
    assert.equal(barShows(live, false, false), true);
    assert.equal(barShows(live, true, false), false, 'the bar is gone while the recorder is open');
    assert.equal(barShows(live, false, true), false, 'the test bench holds the same run');
    assert.equal(barShows(null, false, false), false);
  });

  test('the app draws it by that rule, right after the tab bar, so what covers the tab bar covers it', () => {
    const app = code('App.tsx');
    assert.match(app, /const barOn = barShows\(live, !!record \|\| !!fromBar, bench\);/, 'a recorder a card opened, or one the bar opened');
    const tabs = app.indexOf('<View testID="tab-bar"'), bar = app.indexOf('{barOn && live && <LiveBar '), deck = app.indexOf('{deck && (');
    assert.ok(tabs > 0 && bar > tabs && deck > bar, 'after the tab bar and before the deck, the first thing drawn over the tabs');
    assert.equal((app.match(/<LiveBar /g) || []).length, 1, 'drawn once, there');
    for (const over of ['{record && GPS && (', '{fromBar && GPS && (', '{sheet && (', '{bench && GPS && ', '{cover}', '{wizard !== null && (', '{random && (', '{rest && (', '{mile && (', '{change && (', '{dateAsk && ', '{toast && ', '{nudge && ', '{pop && ']) {
      assert.ok(app.indexOf(over) > bar, 'drawn over the bar: ' + over);
    }
    assert.match(app, /<LiveBar palette=\{p\} live=\{live\} calm=\{calm\} bottom=\{barBottom\(insets\.bottom\)\} onOpen=\{openFromBar\} \/>/);
    // A run that is over draws no bar, whatever the app still holds.
    assert.match(code('run-recorder', 'LiveBar.tsx'), /const view = liveBarView\(live, now\);\s*if \(!view\) return null;/);
  });

  test('its place: sides 12 from the screen\'s edges, its foot 12 above the tab bar\'s top', () => {
    assert.equal(TAB_BAR_H, 72);
    assert.equal(barBottom(34), 118);
    assert.equal(barBottom(0), 96, 'with no home indicator the tab bar stands 12 up');
    assert.equal(barBottom(5), 96, 'and with an indicator\'s room under 12');
    assert.equal(barBottom(20), 104);
    assert.deepStrictEqual(barBox(402, 874, 34), { t: 704, l: 12, w: 378, h: 52 });
    assert.deepStrictEqual(barBox(375, 667, 0), { t: 519, l: 12, w: 351, h: 52 });
    // The tab bar the 72 is read off: an edge of 1, 6 inside, and a tab of 9, the mark's 22, 3, the label's 16, and 8.
    const app = read('App.tsx');
    assert.match(app, /tabbar: \{ position: 'absolute', left: 12, right: 12, flexDirection: 'row', padding: 6, borderRadius: 34, borderWidth: 1,/);
    assert.match(app, /tab: \{ flex: 1, alignItems: 'center', gap: 3, paddingTop: 9, paddingHorizontal: 4, paddingBottom: 8, borderRadius: 28 \}/);
    assert.match(app, /bottom: Math\.max\(12, insets\.bottom\)/);
    const bar = code('run-recorder', 'LiveBar.tsx');
    assert.match(bar, /wrap: \{ position: 'absolute', left: LIVE_BAR\.side, right: LIVE_BAR\.side \}/);
    assert.match(bar, /style=\{\[s\.wrap, \{ bottom, opacity: shown,/, 'at the height the app hands it');
  });
});

describe('native live bar: the room under each tab (Amendment 4: it grows by 64)', () => {
  test('the bar takes its 52 and the 12 over the tab bar', () => {
    assert.equal(BAR_ROOM, 64);
    assert.deepStrictEqual([barRoom(false), barRoom(true)], [0, 64]);
  });

  test('the room under This Week\'s cards is 96 with no bar and 160 with it', () => {
    const week = code('this-week', 'ThisWeek.tsx');
    assert.match(week, /const TAB_ROOM = 96;/);
    assert.match(week, /const shell = useContext\(LiveContext\);/);
    assert.match(week, /paddingBottom: TAB_ROOM \+ shell\.room \+ insets\.bottom \}\}/);
    assert.match(code('App.tsx'), /room: barRoom\(barOn\), live, places,/, 'the room This Week is told is the bar\'s, by the rule that draws it');
    assert.deepStrictEqual([96 + barRoom(false), 96 + barRoom(true)], [96, 160]);
  });

  test('the other tabs take the same room: Programs 96, Progress 140, Bugs 137, each and 64 at the foot of its scroll', () => {
    const rooms = [['program-list', 'Programs.tsx', 'paddingBottom: 96 + insets.bottom }]}'], ['progress', 'Progress.tsx', 'paddingBottom: 140 + insets.bottom }]}'], ['bugs', 'Bugs.tsx', 'paddingBottom: 40 + 97 + insets.bottom }}']] as const;
    for (const [dir, file, own] of rooms) {
      const tab = code(dir, file);
      assert.ok(tab.includes(own), file + ' keeps its own room for the tab bar');
      assert.equal((tab.match(/<BarSpace \/>/g) || []).length, 1, file);
      assert.match(tab, /<BarSpace \/>\s*<\/ScrollView>\s*<\/View>\s*\);/, file + ': the last thing in the tab\'s own scroll');
    }
    const bar = code('run-recorder', 'LiveBar.tsx');
    assert.match(bar, /export function useBarRoom\(\): number \{\s*return useContext\(LiveContext\)\.room;\s*\}/);
    assert.match(bar, /const room = useBarRoom\(\);\s*return room > 0 \? <View testID="bar-space" style=\{\{ height: room \}\} \/> : null;/, 'the room\'s own height, and nothing with no bar');
  });

  test('every tab is told by the one rule, and the toast rises with it', () => {
    const app = code('App.tsx');
    // One teller round everything the shell draws: the four tabs, the recorders and the toast are all inside it.
    assert.match(app, /return \(\s*<SetupContext\.Provider value=\{setupShell\}>\s*<LiveContext\.Provider value=\{shell\}>\s*<View style=\{\[styles\.root, \{ backgroundColor: p\.bg \}\]\}>/);
    assert.match(app, /onClose=\{\(\) => setPop\(null\)\} \/>\}\s*<\/View>\s*<\/LiveContext\.Provider>\s*<\/SetupContext\.Provider>\s*\);/);
    assert.match(app, /const shell = useMemo<LiveShell>\(\(\) => \(\{\s*room: barRoom\(barOn\), live, places,\s*going: \(lines\) => setLive\(lines \? liveOf\(phoneStore, hand\.prog, lines\) : null\),\s*\}\), \[barOn, live, places, hand\]\);/);
    assert.match(app, /const room = useBarRoom\(\);/);
    assert.match(app, /style=\{\[styles\.toastWrap, \{ bottom: bottom \+ room \}\]\}/, 'the toast stands over the bar, not across it');
  });
});

describe('native live bar: its size, colours and motion (Amendment 4)', () => {
  test('the numbers are the amendment\'s', () => {
    assert.deepStrictEqual(LIVE_BAR, {
      height: 52, radius: 26, above: 12, side: 12, padLeft: 18, padRight: 14, between: 12,
      dot: 9, gap: 10, timeGap: 6,
      inMs: 240, inFrom: 8, inEase: [0.05, 0.7, 0.1, 1],
      pulseMs: 1200, pulseTo: 0.35, press: 0.98,
    });
  });

  test('52 high with corners of 26, 18 inside on the left and 14 on the right with its edge inside them, 12 between its halves', () => {
    const bar = code('run-recorder', 'LiveBar.tsx');
    assert.match(bar, /height: LIVE_BAR\.height, borderRadius: LIVE_BAR\.radius, borderWidth: 1,/);
    assert.match(bar, /justifyContent: 'space-between', gap: LIVE_BAR\.between,/);
    assert.match(bar, /paddingLeft: LIVE_BAR\.padLeft - 1, paddingRight: LIVE_BAR\.padRight - 1,/);
    assert.match(bar, /left: \{ flexDirection: 'row', alignItems: 'center', gap: LIVE_BAR\.gap, flexShrink: 1, minWidth: 0 \}/);
    assert.match(bar, /right: \{ flexDirection: 'row', alignItems: 'center', gap: LIVE_BAR\.timeGap, flexShrink: 0 \}/);
  });

  test('the state word at 15, the name at 15 cut with an ellipsis, the time at 17 in tabular figures', () => {
    const bar = code('run-recorder', 'LiveBar.tsx');
    assert.match(bar, /word: \{ fontFamily: DISPLAY, fontSize: 15, fontWeight: '700' \}/);
    assert.match(bar, /name: \{ fontFamily: DISPLAY, fontSize: 15, fontWeight: '700', flexShrink: 1 \}/);
    assert.match(bar, /time: \{ fontFamily: DISPLAY, fontSize: 17, fontWeight: '700', fontVariant: \['tabular-nums'\] \}/);
    assert.match(bar, /testID="live-bar-name" numberOfLines=\{1\} ellipsizeMode="tail"/);
    assert.match(bar, /testID="live-bar-word" numberOfLines=\{1\}/);
  });

  test('the dot is 9 across; paused, a pause mark of two bars 3 by 11, 3 apart; the chevron 8 by 13 at a stroke of 2', () => {
    const bar = code('run-recorder', 'LiveBar.tsx');
    assert.match(bar, /dot: \{ width: LIVE_BAR\.dot, height: LIVE_BAR\.dot, borderRadius: LIVE_BAR\.dot \/ 2 \}/);
    assert.match(bar, /<Svg testID="live-bar-pause" width=\{9\} height=\{11\} viewBox="0 0 9 11">\s*<Rect x=\{0\} y=\{0\} width=\{3\} height=\{11\} rx=\{1\} fill=\{color\} \/><Rect x=\{6\} y=\{0\} width=\{3\} height=\{11\} rx=\{1\} fill=\{color\} \/>/);
    assert.match(bar, /<Svg width=\{8\} height=\{13\} viewBox="0 0 8 13" fill="none" stroke=\{p\.muted\} strokeWidth=\{2\} strokeLinecap="round" strokeLinejoin="round"><Path d="M1\.5 1\.5l5 5-5 5" \/><\/Svg>/);
    assert.match(bar, /\{view\.paused \? <PauseMark color=\{p\.muted\} \/> : <Dot color=\{p\.signal\} calm=\{calm\} \/>\}/, 'paused changes only the dot to the pause mark');
  });

  test('Quiet: the tab bar\'s own ground, edge and shadow; the dot the only signal; the word and the time in text, the rest muted', () => {
    const bar = code('run-recorder', 'LiveBar.tsx'), app = read('App.tsx');
    assert.match(bar, /\{ backgroundColor: p\.nav, borderColor: p\.navEdge \}/);
    assert.match(app, /backgroundColor: p\.nav, borderColor: p\.navEdge \}\]\}>\s*<TabButton id="tab-home"/, 'the tab bar\'s ground and edge');
    const shadow = "boxShadow: '0 10px 30px rgba(0,0,0,0.18)'";
    assert.ok(bar.includes(shadow) && app.includes(shadow), 'one shadow on both');
    assert.equal((bar.match(/p\.signal/g) || []).length, 1, 'the dot is the only orange on the bar');
    assert.match(bar, /style=\{\[s\.word, \{ color: p\.text \}\]\}/);
    assert.match(bar, /style=\{\[s\.time, \{ color: p\.text \}\]\}/);
    assert.match(bar, /style=\{\[s\.name, \{ color: p\.muted \}\]\}/);
  });

  test('it comes in over 240 ms from 8 below and clear; the dot goes to 35% and back every 1.2 s; a press scales it to 0.98', () => {
    const bar = code('run-recorder', 'LiveBar.tsx');
    assert.match(bar, /Animated\.timing\(shown, \{ toValue: 1, duration: LIVE_BAR\.inMs, easing: Easing\.bezier\(\.\.\.LIVE_BAR\.inEase\), useNativeDriver: true \}\)\.start\(\);/);
    assert.match(bar, /opacity: shown, transform: \[\{ translateY: shown\.interpolate\(\{ inputRange: \[0, 1\], outputRange: \[LIVE_BAR\.inFrom, 0\] \}\) \}\]/);
    assert.match(bar, /const half = LIVE_BAR\.pulseMs \/ 2, ease = Easing\.inOut\(Easing\.ease\);/);
    assert.match(bar, /Animated\.timing\(lit, \{ toValue: LIVE_BAR\.pulseTo, duration: half, easing: ease, useNativeDriver: true \}\),\s*Animated\.timing\(lit, \{ toValue: 1, duration: half, easing: ease, useNativeDriver: true \}\),/);
    assert.match(bar, /pressed: \{ transform: \[\{ scale: LIVE_BAR\.press \}\] \}/);
    assert.match(bar, /pressed && s\.pressed/);
  });

  test('Reduce Motion: no entry motion and no pulse', () => {
    const bar = code('run-recorder', 'LiveBar.tsx');
    assert.match(bar, /const shown = useRef\(new Animated\.Value\(calm \? 1 : 0\)\)\.current;/);
    assert.match(bar, /if \(calm\) \{ shown\.setValue\(1\); return; \}/);
    assert.match(bar, /if \(calm\) \{ lit\.setValue\(1\); return; \}/);
  });

  test('the whole bar is the button, under its label', () => {
    const bar = code('run-recorder', 'LiveBar.tsx');
    assert.match(bar, /<Pressable testID="live-bar" accessibilityRole="button" accessibilityLabel=\{view\.label\} onPress=\{onOpen\}/);
    assert.equal((bar.match(/<Pressable/g) || []).length, 1);
  });
});

describe('native live bar: the run card\'s button (D272 item 3)', () => {
  test('on the day whose run is going it reads "Back to your run · 12:34", recording or paused', () => {
    assert.equal(backToRun([START], at(754)), 'Back to your run · 12:34');
    assert.equal(backToRun([START, mark(754, 'pause')], at(900)), 'Back to your run · 12:34');
    assert.equal(backToRun([START], at(3725)), 'Back to your run · 1:02:05');
  });

  test('a run that is over hands the button its own words back', () => {
    assert.equal(backToRun([START, mark(60, 'finish')], at(754)), null);
    assert.equal(backToRun([], at(754)), null);
    assert.match(code('run-recorder', 'LiveBar.tsx'), /return <>\{backToRun\(marks, now\) \?\? or\}<\/>;/);
  });

  test('only the card of that day of that program reads it', () => {
    const live: LiveRun = { run: KEPT, name: 'Recovery Run', marks: [START] };
    assert.deepStrictEqual(goingOn(live, 'p1', 3, 'sat'), [START]);
    assert.equal(goingOn(live, 'p1', 3, 'sun'), null, 'another day');
    assert.equal(goingOn(live, 'p1', 4, 'sat'), null, 'another week');
    assert.equal(goingOn(live, 'p2', 3, 'sat'), null, 'another program');
    assert.equal(goingOn(live, null, 3, 'sat'), null, 'no program in hand');
    assert.equal(goingOn(null, 'p1', 3, 'sat'), null, 'no run going');
  });

  test('This Week hands it to the run card\'s Record button alone, and the time is the bar\'s own second', () => {
    const week = code('this-week', 'ThisWeek.tsx'), bar = code('run-recorder', 'LiveBar.tsx');
    assert.match(week, /const cardShell: CardShell = \{ hold: runCard, going: \(k\) => \(k\.kind === 'run' \? goingOn\(shell\.live, progId, k\.week, k\.key\) : null\) \};/);
    assert.match(week, /<CardContext\.Provider value=\{cardShell\}>\s*<View style=\{s\.days\}>/, 'the day\'s cards are told, and nothing else');
    assert.match(week, /const told = useContext\(CardContext\);\s*const going = copy \? null : told\.going\(k\);/, 'a copy of the card is told nothing');
    assert.match(week, /const CardContext = createContext<CardShell>\(\{ hold: null, going: \(\) => null \}\);/);
    assert.match(week, /\{going && bt\.act === 'record' && starts \? <BackToRun marks=\{going\} or=\{bt\.text\} \/> : bt\.text\}/);
    // One interval for every clock on the screen: the bar and the button are told the same instant.
    assert.equal((bar.match(/setInterval\(/g) || []).length, 1);
    assert.match(bar, /if \(!beat\) beat = setInterval\(\(\) => \{ const t = Date\.now\(\); heard\.forEach\(\(hear\) => hear\(t\)\); \}, 1000\);/);
    assert.equal((bar.match(/const now = useSecond\(\);/g) || []).length, 2, 'the bar and the button');
    assert.match(bar, /heard = heard\.filter\(\(hear\) => hear !== setNow\);\s*if \(!heard\.length && beat\) \{ clearInterval\(beat\); beat = null; \}/, 'the clock stops with its last reader');
  });

  test('the card keeps its record mark and its tap: Back to your run opens the recorder out of the card', () => {
    const week = code('this-week', 'ThisWeek.tsx');
    assert.match(week, /\{bt\.act === 'record' \? <RecDot color=\{btColor\} \/> : bt\.act === 'deck' \? <Play color=\{btColor\} \/> : null\}/);
    assert.match(week, /else if \(r\.to === 'record'\) record\(\);/);
    // Can't run? (D249) is built in neither app, so there is nothing to take off the card while it records.
    assert.doesNotMatch(week, /Can.t run/);
  });
});

describe('native live bar: how the app learns a run is going', () => {
  const store = (): StateStore => { const s = memoryStore(); keepRunDay(s, KEPT); return s; };
  const file = (lines: GpsLine[]): string => lines.map((l) => JSON.stringify(l)).join('\n') + '\n';
  /** A module that answers at once: what it records, and the files it holds. */
  const gps = (now: { recording: boolean; paused?: boolean; id: string | null }, files: Record<string, string>, asked: string[] = []) => ({
    status: (done: (s: { recording: boolean; paused: boolean; id: string | null }) => void) => { asked.push('status'); done({ recording: now.recording, paused: !!now.paused, id: now.id }); },
    read: (id: string, done: (text: string) => void, fail?: (m: string) => void) => { asked.push('read ' + id); if (id in files) done(files[id]!); else if (fail) fail('no such run'); },
  });

  test('Minimize hands over the lines of the run the module is recording, and Back from any other screen hands over none', () => {
    const st = newRecorderState();
    assert.equal(goingLines(st), null, 'before Start');
    st.live = true;
    assert.equal(goingLines(st), null, 'started, and not yet named by the module');
    st.runId = RUN; st.lines = [START, mark(5, 'pause')];
    assert.deepStrictEqual(goingLines(st), [START, mark(5, 'pause')]);
    st.live = false;
    assert.equal(goingLines(st), null, 'a summary');
    const screen = code('run-recorder', 'RecordingScreen.tsx');
    assert.match(screen, /closed: \(\) => \{ way\.current\.going\(goingLines\(st\)\); way\.current\.onClose\(\); \},/, 'Back and Minimize: told first, then it closes');
    assert.match(screen, /left: \(after\) => \{ way\.current\.going\(null\); way\.current\.onLeave\(after\); \},/, 'Save and Delete leave no run going');
    assert.match(screen, /const \{ going \} = useContext\(LiveContext\);\s*const way = useRef\(\{ onClose, onLeave, going \}\);\s*way\.current = \{ onClose, onLeave, going \};/);
  });

  test('the lines it hands over become the run going: its day as kept, its marks, and no run when none is kept', () => {
    const lines: GpsLine[] = [START, { t: at(5), lat: 0, lon: 0, ha: 5 }, mark(10, 'pause')];
    assert.deepStrictEqual(liveOf(store(), null, lines), { run: KEPT, name: '', marks: [START, mark(10, 'pause')] });
    assert.equal(liveOf(memoryStore(), null, lines), null, 'no run kept: one the test bench started');
    assert.equal(liveOf(store(), null, [START, mark(10, 'finish')]), null, 'a finished run');
  });

  test('the recorder tells the app as it starts to close, whichever opening drew it, and what it hands over is all the app keeps', () => {
    const app = code('App.tsx'), bar = code('run-recorder', 'LiveBar.tsx');
    assert.match(app, /going: \(lines\) => setLive\(lines \? liveOf\(phoneStore, hand\.prog, lines\) : null\),/);
    assert.match(bar, /export const LiveContext = createContext<LiveShell>\(\{ room: 0, live: null, places: \{ ask: null \}, going: \(\) => \{\} \}\);/, 'outside the app: no room, no run, nobody told');
    // Both openings draw the one recording screen, so both tell the app the same way.
    for (const file of ['RecordOpening.tsx', 'BarOpening.tsx']) assert.match(code('run-recorder', file), /<RecordingScreen palette=\{p\} gps=\{gps\} store=\{store\} rec=\{rec\} calm=\{calm\}/, file);
  });

  test('at launch with a run still going the bar shows: the module is asked, and the kept run read back from its file', () => {
    const asked: string[] = [];
    let got: LiveRun | null | undefined;
    readLiveRun(store(), gps({ recording: true, id: RUN }, { [RUN]: file([START, { t: at(5), lat: 0, lon: 0, ha: 5 }]) }, asked), () => null, (l) => { got = l; });
    assert.deepStrictEqual(got, { run: KEPT, name: '', marks: [START] });
    assert.deepStrictEqual(asked, ['status', 'read ' + RUN]);
    assert.equal(liveBarView(got!, at(754))!.time, '12:34');
  });

  test('a run kept and paused comes back paused', () => {
    let got: LiveRun | null | undefined;
    readLiveRun(store(), gps({ recording: true, paused: true, id: RUN }, { [RUN]: file([START, mark(754, 'pause')]) }), () => null, (l) => { got = l; });
    assert.deepStrictEqual([liveBarView(got!, at(999))!.word, liveBarView(got!, at(999))!.time], ['Paused', '12:34']);
  });

  test('no bar when no run is kept (the module is not even asked), when the module records none, or another', () => {
    const asked: string[] = [];
    const answers: (LiveRun | null)[] = [];
    readLiveRun(memoryStore(), gps({ recording: true, id: RUN }, {}, asked), () => null, (l) => answers.push(l));
    assert.deepStrictEqual(asked, [], 'a run the test bench started has no day, and shows no bar');
    readLiveRun(store(), gps({ recording: false, id: null }, {}), () => null, (l) => answers.push(l));
    // Another run, one the test bench started, while the kept run's own file is still on the phone.
    readLiveRun(store(), gps({ recording: true, id: 'run-1' }, { 'run-1': file([START]), [RUN]: file([START]) }), () => null, (l) => answers.push(l));
    // A module that names the kept run and says it records nothing: the run is over.
    readLiveRun(store(), gps({ recording: false, id: RUN }, { [RUN]: file([START]) }), () => null, (l) => answers.push(l));
    readLiveRun(store(), gps({ recording: true, id: RUN }, {}), () => null, (l) => answers.push(l));
    assert.deepStrictEqual(answers, [null, null, null, null, null], 'the last: the file could not be read');
  });

  test('the app asks as the shell is built, on each return to the front, and as the test bench closes', () => {
    const app = code('App.tsx');
    assert.match(app, /const readLive = useCallback\(\(\): void => \{ if \(GPS\) readLiveRun\(phoneStore, GPS, \(\) => hand\.prog, setLive\); \}, \[hand\]\);/);
    assert.match(app, /useEffect\(\(\) => \{ if \(bench\) setLive\(null\); else readLive\(\); \}, \[bench, readLive\]\);/, 'as the shell is built and as the bench closes; while the bench is open, which can end any run, none is held');
    assert.match(app, /useEffect\(\(\) => \{\s*const front = AppState\.addEventListener\('change', \(s\) => \{ if \(s === 'active'\) readLive\(\); \}\);\s*return \(\) => front\.remove\(\);\s*\}, \[readLive\]\);/);
    // The kept run is settled first: a run whose program or file is gone is let go before the bar asks.
    assert.ok(app.indexOf('settleRunDay(phoneStore, GPS)') < app.indexOf('const readLive = '));
  });
});

describe('native live bar: the recorder opens out of the bar and closes into the run card (Amendments 2 and 4)', () => {
  const CARD = { kind: 'run', week: 3, key: 'sat', title: 'Recovery Run' } as unknown as DayCard;
  const SCREEN = { vw: 400, vh: 800, scale: 0.96 };
  const AT = { prog: 'p1', week: 3, key: 'sat' };

  test('a tap opens it out of the bar\'s own box, with no card copy', () => {
    const app = code('App.tsx'), opening = code('run-recorder', 'BarOpening.tsx');
    assert.match(app, /if \(live\) setFromBar\(recordFromBar\(phoneStore, hand\.prog, live\.run, new Date\(\), \(\) => \{\}\)\);/);
    assert.match(app, /<BarOpening palette=\{p\} gps=\{GPS\} store=\{phoneStore\} rec=\{fromBar\} box=\{barBox\(vw, vh, insets\.bottom\)\} calm=\{calm\} under=\{under\} onClose=\{\(\) => setFromBar\(null\)\}/);
    assert.match(opening, /const \[place, setPlace\] = useState<RecordPlace>\(\{ box, card: null \}\);/, 'it stands at the bar\'s box, with no card');
    assert.match(opening, /\{stage === 'out' && place\.card && \(/, 'a copy is drawn only as it closes, and only a card\'s');
    assert.match(opening, /<Card k=\{place\.card\} p=\{p\} copy \/>/);
    assert.match(opening, /const ground = place\.card \? p\.surface : p\.nav;/, 'it opens out of the bar\'s own ground');
    // The card's own recorder is left as it was built: it opens out of its card and closes into it.
    assert.doesNotMatch(code('run-recorder', 'RecordOpening.tsx'), /place|LiveContext|into/);
  });

  test('with Amendment 2\'s numbers: the lift, then the open, by the deck\'s own plan', () => {
    const opening = code('run-recorder', 'BarOpening.tsx');
    assert.match(opening, /run\(plan\.lift, \(\) => run\(plan\.open, \(\) => setStage\('open'\)\)\);/);
    assert.match(opening, /const \[moves\] = useState\(!calm\);/, 'Reduce Motion: it opens and closes at once');
    assert.match(opening, /if \(!moves\) \{\s*return <View testID="bar-opening" style=\{\[StyleSheet\.absoluteFill, \{ backgroundColor: p\.bg \}\]\}>\{body\}<\/View>;\s*\}/);
    assert.match(opening, /const f = placeFrames\(place, vw, vh\);/);
    // The motion is the deck's own, line for line, as the card's recorder holds it (tests/unit/native-run-recorder.test.ts).
    const deck = read('deck', 'DeckOpening.tsx'), mine = read('run-recorder', 'BarOpening.tsx');
    const shared = [
      "const PARTS: readonly GrowPart[] = ['frame', 'shut', 'scrim', 'week', 'copyFade', 'copyScale', 'copyFill', 'deckFade', 'deckScale'];",
      "  const [stage, setStage] = useState<Stage>(moves ? 'opening' : 'open');",
      "  const v = useRef(Object.fromEntries(PARTS.filter((k) => k !== 'week').map((k) => [k, new Animated.Value((moves ? GROW_START : GROW_STILL)[k])])) as Record<GrowPart, Animated.Value>).current;",
      '  v.week = under;',
      "      toValue: s.to, duration: s.ms, delay: s.delay, easing: Easing.bezier(...growCurve(s.ease)), useNativeDriver: !GROW_LAYOUT.includes(s.part),",
      '    if (!moves || waits.current) return;',
      '    const plan = growPlan();',
      "      run(plan.lift, () => run(plan.open, () => setStage('open')));",
      '    waits.current = { frame: requestAnimationFrame(() => requestAnimationFrame(lift)), held: setTimeout(lift, 64) };',
      "  const shut = stage === 'out';",
      '    ? v.shut.interpolate({ inputRange: [0, 1], outputRange: [full, card] })',
      '    : v.frame.interpolate({ inputRange: [0, 1, 2], outputRange: [card, lifted, full] }));',
      "onLayout={drawn} style={{ position: 'absolute', overflow: 'hidden', top: at(f.card.t, f.lifted.t, 0), left: at(f.card.l, f.lifted.l, 0), width: at(f.card.w, f.lifted.w, vw), height: at(f.card.h, f.lifted.h, vh), borderRadius: at(f.card.r, f.lifted.r, 0), backgroundColor: fill }}>",
      "        <Animated.View style={{ position: 'absolute', top: at(-f.card.t, -f.lifted.t, 0), left: at(-f.card.l, -f.lifted.l, 0), width: vw, height: vh }}>",
      "style={[StyleSheet.absoluteFill, { opacity: v.deckFade, transform: [{ scale: v.deckScale }] }]}>",
      "pointerEvents=\"none\" style={[StyleSheet.absoluteFill, { backgroundColor: '#000000', opacity: v.scrim }]} />",
      "borderRadius: 24, overflow: 'hidden', opacity: v.copyFade, transform: [{ scale: v.copyScale }] }}>",
      "          <Animated.View style={{ flex: 1, backgroundColor: v.copyFill.interpolate({ inputRange: [0, 1, 2], outputRange: [clear(p.surface2), p.surface2, p.surface] }) }}>",
    ];
    for (const line of shared) {
      assert.ok(deck.includes(line), 'the deck\'s opening holds: ' + line);
      assert.ok(mine.includes(line), 'the bar\'s opening holds: ' + line);
    }
    assert.match(opening, /<Animated\.View pointerEvents=\{stage === 'open' \? 'auto' : 'none'\}/, 'no tap lands while it moves');
  });

  test('the frame\'s rests: a card\'s corners 24 and 28 lifted, the bar\'s own 26 and 30, on the same boxes', () => {
    const box = { t: 704, l: 12, w: 378, h: 52 };
    const lifted = { t: 694, l: 4, w: 394, h: 72 };
    assert.deepStrictEqual(placeFrames({ box, card: null }, 402, 874), { card: { ...box, r: 26 }, lifted: { ...lifted, r: 30 }, full: { t: 0, l: 0, w: 402, h: 874, r: 0 } });
    assert.deepStrictEqual(placeFrames({ box, card: CARD }, 402, 874), { card: { ...box, r: 24 }, lifted: { ...lifted, r: 28 }, full: { t: 0, l: 0, w: 402, h: 874, r: 0 } });
  });

  test('This Week stands at 96% under the recorder, and a box measured there is put back to its own size', () => {
    assert.equal(weekUnder(), 0.96);
    const real = unshrunk({ t: 208, l: 27.2, w: 345.6, h: 96 }, 400, 800, 0.96);
    for (const [got, want] of [[real.t, 200], [real.l, 20], [real.w, 360], [real.h, 100]] as const) assert.ok(Math.abs(got - want) < 1e-9, got + ' is ' + want);
  });

  test('a card is on the screen when any part of it is', () => {
    assert.equal(onScreen({ t: 200, l: 20, w: 360, h: 100 }, 400, 800), true);
    assert.equal(onScreen({ t: -50, l: 20, w: 360, h: 100 }, 400, 800), true, 'half under the top');
    assert.equal(onScreen({ t: -100, l: 20, w: 360, h: 100 }, 400, 800), false, 'scrolled off the top');
    assert.equal(onScreen({ t: 800, l: 20, w: 360, h: 100 }, 400, 800), false, 'under the foot');
    assert.equal(onScreen({ t: 200, l: 20, w: 0, h: 100 }, 400, 800), false, 'not laid out');
    assert.equal(onScreen({ t: 200, l: 20, w: 360, h: 0 }, 400, 800), false, 'no height');
    assert.equal(onScreen({ t: 799, l: 20, w: 360, h: 100 }, 400, 800), true, 'a point of it over the foot');
    assert.equal(onScreen({ t: -99, l: 20, w: 360, h: 100 }, 400, 800), true, 'a point of it under the top');
    assert.equal(onScreen({ t: 200, l: 400, w: 360, h: 100 }, 400, 800), false, 'off to the right');
    assert.equal(onScreen({ t: 200, l: 399, w: 360, h: 100 }, 400, 800), true);
    assert.equal(onScreen({ t: 200, l: -360, w: 360, h: 100 }, 400, 800), false, 'off to the left');
    assert.equal(onScreen({ t: 200, l: -359, w: 360, h: 100 }, 400, 800), true);
  });

  test('Minimize closes into the run card when This Week shows it, at the card\'s own size', () => {
    const got: (RecordPlace | null)[] = [];
    cardPlaceNow((_run, done) => done({ box: { t: 208, l: 27.2, w: 345.6, h: 96 }, card: CARD }), AT, SCREEN, (to) => got.push(to), () => 0);
    assert.equal(got.length, 1);
    assert.equal(got[0]!.card, CARD);
    assert.deepStrictEqual([Math.round(got[0]!.box.t), Math.round(got[0]!.box.l), Math.round(got[0]!.box.w), Math.round(got[0]!.box.h)], [200, 20, 360, 100]);
    // The wait that then runs out changes nothing: it has answered.
    let late: (() => void) | null = null;
    cardPlaceNow((_run, done) => done({ box: { t: 208, l: 27.2, w: 345.6, h: 96 }, card: CARD }), AT, SCREEN, (to) => got.push(to), (fn) => { late = fn; return 0; });
    late!();
    assert.equal(got.length, 2, 'one answer a close');
    // A card measured where it truly stands half off the screen is on it once put back to size, and one that
    // only looks on it while shrunk is not: 96% of a card at top 810 stands at 793.6, over the foot of 800.
    const edge: (RecordPlace | null)[] = [];
    cardPlaceNow((_run, done) => done({ box: { t: 793.6, l: 27.2, w: 345.6, h: 96 }, card: CARD }), AT, SCREEN, (to) => edge.push(to), () => 0);
    assert.deepStrictEqual(edge, [null], 'judged at its own size, where it stands under the foot');
  });

  test('it closes where it opened, into the bar\'s place, on another tab, on another day, or with the card off the screen', () => {
    const got: (RecordPlace | null)[] = [];
    const done = (to: RecordPlace | null): void => { got.push(to); };
    let asked = 0;
    cardPlaceNow(null, AT, SCREEN, done, () => { asked++; return 0; });
    assert.deepStrictEqual([got, asked], [[null], 0], 'another tab: This Week is not there to ask, and nothing waits');
    cardPlaceNow((_run, d) => d(null), AT, SCREEN, done, () => 0);
    cardPlaceNow((_run, d) => d({ box: { t: -400, l: 27.2, w: 345.6, h: 96 }, card: CARD }), AT, SCREEN, done, () => 0);
    assert.deepStrictEqual(got, [null, null, null]);
  });

  test('it asks for the run\'s own day, and answers once: a card that never answers is not waited on past 150 ms', () => {
    const got: (RecordPlace | null)[] = [];
    let late: (() => void) | null = null, waited = 0, askedFor: unknown = null;
    let answer: ((from: { box: { t: number; l: number; w: number; h: number }; card: DayCard } | null) => void) | null = null;
    cardPlaceNow((run, d) => { askedFor = run; answer = d; }, AT, SCREEN, (to) => got.push(to), (fn, ms) => { late = fn; waited = ms; return 0; });
    assert.deepStrictEqual(askedFor, AT);
    assert.deepStrictEqual([got.length, waited, PLACE_WAIT_MS], [0, 150, 150]);
    late!();
    assert.deepStrictEqual(got, [null]);
    answer!({ box: { t: 208, l: 27.2, w: 345.6, h: 96 }, card: CARD });
    assert.deepStrictEqual(got, [null], 'a late answer changes nothing');
  });

  test('the app asks This Week only while it is the tab shown, and only for a recorder the bar opened', () => {
    const app = code('App.tsx');
    assert.match(app, /into=\{\(done\) => cardPlaceNow\(tab === 'week' \? places\.ask : null, \{ prog: fromBar\.prog\.id, week: fromBar\.week, key: fromBar\.key \}, \{ vw, vh, scale: weekUnder\(\) \}, done\)\}/);
    assert.equal((app.match(/cardPlaceNow\(/g) || []).length, 1);
    assert.match(app, /onRecord=\{GPS \? \(rec, from\) => recordDoor\(phoneStore, GPS!, \{ prog: rec\.prog\.id, week: rec\.week, key: rec\.key \}, \(\) => setRecord\(\{ rec, from \}\), say\) : null\}/, 'a recorder a card opened closes into that card, as before');
  });

  test('This Week answers with the run card it is showing, for that day of that program alone', () => {
    const week = code('this-week', 'ThisWeek.tsx');
    assert.match(week, /runCard\.current = null;\s*shell\.places\.ask = \(run, done\) => \{\s*const at = runCard\.current;\s*if \(!at \|\| progId !== run\.prog \|\| at\.k\.week !== run\.week \|\| at\.k\.key !== run\.key\) \{ done\(null\); return; \}\s*at\.measure\(done\);\s*\};/);
    assert.match(week, /const places = shell\.places;\s*useEffect\(\(\) => \(\) => \{ places\.ask = null; \}, \[places\]\);/, 'gone with the tab');
    assert.match(week, /if \(told\.hold && !copy && k\.kind === 'run'\) \{/, 'the run card, never its copy and never the lift card');
    assert.match(week, /el\.measureInWindow\(\(x, y, w, h\) => done\(w > 0 && h > 0 \? \{ box: \{ t: y, l: x, w, h \}, card: k \} : null\)\);/);
  });

  test('the recorder closes to the place it is told, and the bar comes in once the close has ended', () => {
    const opening = code('run-recorder', 'BarOpening.tsx'), app = code('App.tsx');
    assert.match(opening, /if \(stageNow\.current !== 'open' \|\| leaving\.current\) return;\s*leaving\.current = true;/, 'only once it is open, and only once');
    assert.match(opening, /const done = \(\): void => \{ onClose\(\); if \(then\) then\(\); \};\s*if \(!moves\) \{ done\(\); return; \}\s*into\(\(to\) => \{\s*if \(to\) setPlace\(to\);\s*setStage\('out'\);\s*run\(growPlan\(\)\.close, done\);\s*\}\);/);
    assert.match(opening, /const ground = place\.card \? p\.surface : p\.nav;/);
    assert.match(opening, /outputRange: \[p\.bg, ground\] \}\)\s*: v\.frame\.interpolate\(\{ inputRange: \[0, 1, 2\], outputRange: \[ground, p\.surface2, p\.bg\] \}\);/);
    // Every way out closes the same way, and what follows Save or Delete lands after the close.
    assert.match(opening, /onClose=\{\(\) => way\.current\.close\(\)\}\s*onLeave=\{\(after\) => way\.current\.close\(\(\) => way\.current\.onAfter\(after\)\)\}\s*onHandLog=\{\(\) => way\.current\.close\(\)\} \/>/);
    assert.match(app, /const afterBar = \(\{ toast: words, logged: day \}: RecordAfter\): void => \{\s*say\(words\);\s*if \(day\) logged\(day\.prog, day\.week, day\.key\);\s*\};/, 'the toast, and a saved run judged for the mile nudge');
    assert.match(app, /onAfter=\{afterBar\} \/>/);
    // The bar is drawn only once the app has taken the recorder away, which the close's end does.
    assert.match(app, /under=\{under\} onClose=\{\(\) => setFromBar\(null\)\}/);
    assert.match(app, /under=\{under\} onClose=\{\(\) => setRecord\(null\)\}/);
  });
});
