// The Expo app's liquid tab bar and its presses: D266 P-LIQUIDTAB carried unchanged (docs/decisions/tab-bar.md, its
// last entries; MIGRATION.md section 6, decision 27). The pill's springs, its drag and its release are plain functions
// (frontends/native/src/tab-bar/glide.ts) run here on a test bar; the press timing and today's press styles are
// press-feel/press.ts's; the wiring (TabGlide.tsx, App.tsx's tab bar, the timed Pressable and each control's press) is
// read off the code by rule, as the other Expo screens' tests read theirs.
//
// Expected values are typed by hand from D266 and plain arithmetic, on D266's own test bar: four tabs 90 wide whose
// left edges sit 6, 96, 186 and 276 into the bar (centres 51, 141, 231, 321).
// - Held, the springs are 2.6 times stiffer with the damping times √2.6 = 1.61245: 260 → 676 and 23 → 37.086;
//   140 → 364 and 21 → 33.861.
// - The thinning: 1/√(w ÷ 90), held between 0.84 and 1.04. At 90 wide 1; at 135 1/√1.5 = 0.8165, held at 0.84; at 81
//   1/√0.9 = 1.0541, held at 1.04; held, times 1.08: 1.08 at 90.
// - A tab's share: the overlap over 0.75 × 90 = 67.5, capped at 1. A pill from 141 to 231 overlaps the second tab
//   (96 to 186) by 45 and the third (186 to 276) by 45: 45 ÷ 67.5 = 0.6667 each.
// - The rubber band: a finger 200 past the last centre (321) puts the pill's centre 26·(1 − e^(−200/90)) =
//   26 × (1 − 0.108368) = 23.18 past it, at 344.18; 1000 past, 26 × (1 − e^(−11.11)) = 26.00, never more than 26.
// - The release: from the third tab's centre (231) with no velocity, the third tab; at 1250 a second, 231 + 0.12 ×
//   1250 = 381, held at the last centre 321: the fourth; at −1250, 231 − 150 = 81, nearest the first centre (51, 30
//   away; the second is 60 away): the first.
// - The velocity over the last 80 ms: a finger at 2 per ms read every 10 ms from 0 to 200 keeps 120 to 200 (80 ms),
//   from 240 to 400: 160 over 0.08 s = 2000 a second.
// - The presses (today's `:active`, measured in tests/measure/native-tab-bar_presses.md): sink 100 ms on
//   cubic-bezier(.2,0,.2,1), back 340 ms on cubic-bezier(.34,1.56,.64,1), a tab's icon to 0.84; `--signal-press`
//   #AE3F12 by day and #C4501E at night; brightness 0.92 of #FFFFFF is 255 × 0.92 = 234.6, #EBEBEB, and of #CF4E1A
//   is 207, 78, 26 × 0.92 = 190.44, 71.76, 23.92: #BE4818.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'vitest';
import {
  GLIDE, type Pill, type TabBox, advance, aimAt, atRest, bandedCentre, boxOf, follow, grabs, keepRecent, pillOn, pillShape, releaseTab, settle, sharesOf, springStep, springsOf, velocityOf,
} from '../../frontends/native/src/tab-bar/glide.ts';
import { PRESS, SIGNAL_PRESS, SINK, dimmed, pressMove, scaleOf, signalPress, withoutScale } from '../../frontends/native/src/press-feel/press.ts';
import { REPO } from '../support/core-engine.ts';

const NATIVE = join(REPO, 'frontends', 'native', 'src');
const read = (...p: string[]): string => readFileSync(join(NATIVE, ...p), 'utf8');
/** A file with its comments taken out, so a rule is read off the code and never off a note about it. */
const code = (...p: string[]): string => read(...p).replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const near = (a: number, b: number, d = 0.01): void => assert.ok(Math.abs(a - b) <= d, a + ' is not within ' + d + ' of ' + b);

/** D266's test bar: four tabs 90 wide at 6, 96, 186 and 276. */
const BAR: TabBox[] = [6, 96, 186, 276].map((x) => boxOf(x, 90));

/** Runs the pill at 60 frames a second until it rests or `max` seconds pass; hands back each frame's pill and the time. */
function glide(p: Pill, held: boolean, max: number): { frames: Array<{ l: number; r: number }>; secs: number; rested: boolean } {
  const frames: Array<{ l: number; r: number }> = [];
  let secs = 0;
  while (secs < max) {
    const moving = advance(p, 1 / 60, held);
    secs += 1 / 60;
    frames.push({ l: p.L.x, r: p.R.x });
    if (!moving) return { frames, secs, rested: true };
  }
  return { frames, secs, rested: false };
}

describe('the pill glides (D266 item 1)', () => {
  test('a tab is laid out as its left, right, centre and width', () => {
    assert.deepStrictEqual(boxOf(96, 90), { l: 96, r: 186, c: 141, w: 90 });
  });

  test('it opens at rest on the tab that is on, 90 wide at 96', () => {
    const p = pillOn(BAR[1]!);
    assert.deepStrictEqual([p.L.x, p.R.x, p.L.v, p.R.v], [96, 186, 0, 0]);
    assert.ok(atRest(p));
    assert.deepStrictEqual(pillShape(p, 90, false), { x: 96, w: 90, sy: 1 });
  });

  test('the edge toward the travel leads at 260 and 23, the other trails at 140 and 21', () => {
    assert.deepStrictEqual(springsOf(1, false), { left: [140, 21], right: [260, 23] });
    assert.deepStrictEqual(springsOf(-1, false), { left: [260, 23], right: [140, 21] });
  });

  test('held, both springs are 2.6 times stiffer and keep their damping ratio', () => {
    const h = springsOf(1, true);
    assert.equal(h.right[0], 676); near(h.right[1], 37.086, 0.001);
    assert.equal(h.left[0], 364); near(h.left[1], 33.861, 0.001);
  });

  test('a spring of unit mass steps by its pull and its damping', () => {
    const e = { x: 0, v: 0, t: 10 };
    springStep(e, 260, 23, 0.01);   // a = 260 × 10 = 2600; v = 26; x = 0.26
    near(e.v, 26, 1e-9); near(e.x, 0.26, 1e-9);
  });

  test('sent one tab right it stretches past 1.2 tabs, never overshoots by 4, and rests on the third tab within 0.6 s', () => {
    const p = pillOn(BAR[1]!);
    aimAt(p, BAR[2]!.l, BAR[2]!.r);
    assert.equal(p.dir, 1);
    const run = glide(p, false, 2);
    assert.ok(run.rested, 'it comes to rest');
    assert.ok(run.secs <= 0.6, 'it rests at ' + run.secs.toFixed(3) + ' s');
    assert.ok(Math.max(...run.frames.map((f) => f.r - f.l)) > 108, 'it stretches wider than 108');
    assert.ok(Math.max(...run.frames.map((f) => f.r)) <= 276 + 4, 'its leading edge never more than 4 past 276');
    assert.deepStrictEqual([p.L.x, p.R.x], [186, 276]);
    assert.deepStrictEqual(sharesOf(p, BAR), [0, 0, 1, 0]);
  });

  test('its leading edge moves first: the right edge leads going right, the left edge going left', () => {
    const right = pillOn(BAR[1]!);
    aimAt(right, BAR[2]!.l, BAR[2]!.r);
    advance(right, 1 / 60, false);
    assert.ok(right.R.x - 186 > right.L.x - 96, 'right edge moved further');
    const left = pillOn(BAR[2]!);
    aimAt(left, BAR[1]!.l, BAR[1]!.r);
    assert.equal(left.dir, -1);
    advance(left, 1 / 60, false);
    assert.ok(186 - left.L.x > 276 - left.R.x, 'left edge moved further');
  });

  test('a move of half a point or less keeps the way it last travelled', () => {
    const p = pillOn(BAR[1]!);
    p.dir = -1;
    aimAt(p, 96.4, 186.4);
    assert.equal(p.dir, -1);
    aimAt(p, 97, 187);
    assert.equal(p.dir, 1);
  });

  test('a frame longer than 0.05 s moves it no further than 0.05 s', () => {
    const a = pillOn(BAR[1]!), b = pillOn(BAR[1]!);
    aimAt(a, 186, 276); aimAt(b, 186, 276);
    advance(a, 0.5, false); advance(b, 0.05, false);
    assert.deepStrictEqual([a.L.x, a.R.x], [b.L.x, b.R.x]);
  });

  test('settled, it is on its target at once and still (Reduce Motion)', () => {
    const p = pillOn(BAR[0]!);
    aimAt(p, 276, 366);
    advance(p, 1 / 60, false);
    assert.ok(p.L.v !== 0 && p.R.v !== 0, 'it is moving');
    settle(p);
    assert.deepStrictEqual([p.L.x, p.R.x, p.L.v, p.R.v], [276, 366, 0, 0]);
  });

  test('it thins as it stretches, between 0.84 and 1.04, and stands 8% taller while held', () => {
    const at = (l: number, r: number, held: boolean): number => pillShape({ L: { x: l, v: 0, t: l }, R: { x: r, v: 0, t: r }, dir: 1 }, 90, held).sy;
    assert.equal(at(96, 186, false), 1);
    assert.equal(at(96, 231, false), 0.84);
    assert.equal(at(96, 177, false), 1.04);
    near(at(96, 186, true), 1.08, 1e-9);
    near(at(96, 201, false), 1 / Math.sqrt(105 / 90), 1e-9);
  });

  test('its width is never under 8', () => {
    assert.equal(pillShape({ L: { x: 100, v: 0, t: 0 }, R: { x: 102, v: 0, t: 0 }, dir: 1 }, 90, false).w, 8);
  });

  test('each tab is signal by its share of the pill: the overlap over three quarters of its width, capped at 1', () => {
    const half = { L: { x: 141, v: 0, t: 0 }, R: { x: 231, v: 0, t: 0 }, dir: 1 as const };
    const s = sharesOf(half, BAR);
    assert.equal(s[0], 0); near(s[1]!, 0.6667, 1e-4); near(s[2]!, 0.6667, 1e-4); assert.equal(s[3], 0);
    const wide = { L: { x: 90, v: 0, t: 0 }, R: { x: 200, v: 0, t: 0 }, dir: 1 as const };
    assert.equal(sharesOf(wide, BAR)[1], 1);
  });
});

describe('the bar can be dragged (D266 item 2)', () => {
  test('a finger grabs the pill only once it has moved more than 8 along the bar', () => {
    assert.equal(grabs(5), false);
    assert.equal(grabs(8), false);
    assert.equal(grabs(8.5), true);
    assert.equal(grabs(-9), true);
  });

  test('between the end tabs the pill is centred on the finger', () => {
    assert.equal(bandedCentre(200, BAR), 200);
    const p = pillOn(BAR[1]!);
    follow(p, 200, BAR);
    assert.deepStrictEqual([p.L.t, p.R.t], [155, 245]);
  });

  test('past the last tab\'s centre it rubber bands, 23.2 past it for a finger 200 past, never more than 26', () => {
    near(bandedCentre(521, BAR) - 321, 23.18, 0.01);
    near(bandedCentre(1321, BAR) - 321, 26, 0.001);
    assert.ok(bandedCentre(1e6, BAR) - 321 <= 26);
    near(51 - bandedCentre(-149, BAR), 23.18, 0.01);
  });

  test('held 200 past the last centre, the pill\'s centre comes to rest 23.2 past it', () => {
    const p = pillOn(BAR[3]!);
    follow(p, 521, BAR);
    glide(p, true, 1.5);
    near((p.L.x + p.R.x) / 2 - 321, 23.18, 0.05);
  });

  test('a held pill never rests', () => {
    const p = pillOn(BAR[1]!);
    assert.equal(advance(p, 1 / 60, true), true);
  });

  test('the velocity is read over the last 80 ms', () => {
    const s: Array<[number, number]> = [];
    for (let t = 0; t <= 200; t += 10) keepRecent(s, t, t * 2);
    assert.deepStrictEqual(s[0], [120, 240]);
    assert.equal(velocityOf(s), 2000);
    assert.equal(velocityOf([[5, 10]]), 0);
    assert.equal(velocityOf([]), 0);
  });

  test('a release opens the tab nearest the finger plus 0.12 s of its velocity, held within the end tabs', () => {
    assert.equal(releaseTab(231, 0, BAR), 2);
    assert.equal(releaseTab(231, 1250, BAR), 3);
    assert.equal(releaseTab(231, -1250, BAR), 0);
    assert.equal(releaseTab(-400, 0, BAR), 0);
    assert.equal(releaseTab(190, 0, BAR), 2);   // 190 is 41 from 231 and 49 from 141
  });

  test('the numbers are D266\'s', () => {
    assert.deepStrictEqual([GLIDE.grab, GLIDE.band, GLIDE.bandD, GLIDE.flick, GLIDE.window, GLIDE.held, GLIDE.lift, GLIDE.share], [8, 26, 90, 0.12, 80, 2.6, 1.08, 0.75]);
    assert.deepStrictEqual([GLIDE.thin[0], GLIDE.thin[1], GLIDE.step, GLIDE.maxDt], [0.84, 1.04, 1 / 240, 0.05]);
    assert.deepStrictEqual(GLIDE.rest, { x: 0.2, v: 2 }, 'it rests within 0.2 of its target at under 2 a second, as today\'s');
  });
});

describe('every press shows (D266 item 3)', () => {
  test('a press sinks over 100 ms and springs back over 340 ms on today\'s curves; with Reduce Motion at once', () => {
    assert.deepStrictEqual(pressMove(true, 0.97, false), { to: 0.97, ms: 100, ease: [0.2, 0, 0.2, 1] });
    assert.deepStrictEqual(pressMove(false, 1, false), { to: 1, ms: 340, ease: [0.34, 1.56, 0.64, 1] });
    assert.equal(pressMove(true, 0.97, true).ms, 0);
    assert.equal(pressMove(false, 1, true).ms, 0);
    assert.equal(PRESS.tabIcon, 0.84);
  });

  test('a style\'s scale is read out of its transform, and the rest of the transform kept in order', () => {
    assert.equal(scaleOf(undefined), 1);
    assert.equal(scaleOf([{ translateY: 1 }, { scale: 0.985 }]), 0.985);
    assert.equal(scaleOf([{ scale: 0.5 }, { translateY: 1 }, { scale: 0.5 }]), 0.25, 'two scales multiply');
    assert.deepStrictEqual(withoutScale([{ translateY: 1 }, { scale: 0.985 }, { rotate: '0deg' }]), [{ translateY: 1 }, { rotate: '0deg' }]);
  });

  test('today\'s press styles: the sinks, --signal-press and brightness 0.92', () => {
    assert.deepStrictEqual(SINK, { markDone: 0.97, exercise: 0.94, superset: 0.94, log: 0.97, card: 0.97, action: 0.97 });
    assert.deepStrictEqual(SIGNAL_PRESS, { '#CF4E1A': '#AE3F12', '#E2622B': '#C4501E' });
    assert.equal(signalPress({ signal: '#CF4E1A' }), '#AE3F12');
    assert.equal(signalPress({ signal: '#E2622B' }), '#C4501E');
    assert.equal(dimmed('#FFFFFF').toUpperCase(), '#EBEBEB');
    assert.equal(dimmed('#CF4E1A').toUpperCase(), '#BE4818');
    assert.equal(dimmed('rgba(0,0,0,0.1)'), 'rgba(0,0,0,0.1)');
    assert.equal(signalPress({ signal: '#FFFFFF' }).toUpperCase(), '#EBEBEB', 'a signal of no known palette is darkened by 0.92');
  });
});

describe('the wiring', () => {
  const app = code('App.tsx'), glideTsx = code('tab-bar', 'TabGlide.tsx'), pressTsx = code('press-feel', 'Pressable.tsx');

  test('the tab bar stands inside TabGlide, and the pill is drawn in it after the four tabs', () => {
    const open = app.indexOf('<TabGlide>'), bar = app.indexOf('<View testID="tab-bar"'), pill = app.indexOf('<TabPill palette={p} />');
    const last = app.indexOf('<TabButton id="tab-bugs"'), end = app.indexOf('      </View>', bar), close = app.indexOf('</TabGlide>');
    assert.ok(open > 0 && open < bar, 'TabGlide opens before the bar');
    assert.ok(last < pill && pill < end, 'the pill is inside the bar, after the last tab');
    assert.ok(end < close && close < app.indexOf('{barOn && live && <LiveBar '), 'TabGlide closes after the bar, before the live bar');
  });

  test('a tab has no ground of its own: the pill is its ground, and its colour is a signal face at its share', () => {
    const btn = app.slice(app.indexOf('function TabButton('), app.indexOf('const styles = StyleSheet.create('));
    assert.ok(!btn.includes('navOn'));
    assert.ok(!/on \? p\.signal : p\.muted/.test(btn));
    assert.ok(btn.includes('const g = useTabGlide(id, on, onPress);'));
    assert.ok(btn.includes('{face(p.muted)}'));
    assert.ok(/<Animated\.View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none" style=\{\[styles\.tab, styles\.tabOn, \{ opacity: g\.share \}\]\}>\{face\(p\.signal\)\}<\/Animated\.View>/.test(btn));
    assert.ok(btn.includes('accessibilityLabel={label}'), 'the tab is read once, by its label');
    assert.ok(btn.includes('onPressIn={g.pressIn} onPressOut={g.pressOut} onLayout={g.onLayout} style={[styles.tab, styles.tabUp]}>'), 'a tab stands over the pill');
    assert.ok(/<Animated\.View style=\{\{ transform: \[\{ scale: g\.icon \}\] \}\}>\{icon\(color\)\}<\/Animated\.View>/.test(btn), 'the icon sinks');
    assert.match(app, /tabOn: \{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 \},/);
  });

  test('the pill is behind the tabs, takes no touch, and has the tab\'s corners and ground', () => {
    assert.match(glideTsx, /testID="tab-pill-track" pointerEvents="none" style=\{StyleSheet\.absoluteFill\}/);
    assert.ok(!/zIndex/.test(glideTsx), 'the pill keeps the bar\'s order: a negative zIndex drew it under the bar\'s own ground');
    assert.match(app, /tabUp: \{ zIndex: 1 \},/);
    assert.match(glideTsx, /pill: \{ position: 'absolute', left: 0, borderRadius: 28 \},/);
    assert.match(glideTsx, /backgroundColor: p\.navOn, opacity: g\.seen, top: g\.top, height: g\.h, width: g\.w, transform: \[\{ translateX: g\.x \}, \{ scaleY: g\.sy \}\]/);
  });

  test('the drag is taken along the bar past 8, kept to its end, and a tap is left to the tab', () => {
    assert.match(glideTsx, /onStartShouldSetPanResponderCapture: \(e\) => \{ g\.down\(e\.nativeEvent\.pageX\); return false; \},/);
    assert.match(glideTsx, /onMoveShouldSetPanResponderCapture: \(_e, s\) => g\.wants\(s\.dx\),/);
    assert.match(glideTsx, /return !!this\.drag && !!this\.pill && grabs\(dx\);/);
    assert.match(glideTsx, /onPanResponderTerminationRequest: \(\) => false,/);
    assert.match(glideTsx, /onPanResponderRelease: \(e\) => g\.release\(e\.nativeEvent\.pageX, false\),/);
    assert.match(glideTsx, /onPanResponderTerminate: \(e\) => g\.release\(e\.nativeEvent\.pageX, true\),/);
    assert.match(glideTsx, /pointerEvents="box-none" style=\{StyleSheet\.absoluteFill\} \{\.\.\.pan\.panHandlers\}/);
  });

  test('a release opens its tab by the tab\'s own press, the path a tap takes, and the pill then aims at the tab that is on', () => {
    assert.match(glideTsx, /const t = all\[releaseTab\(d\.s\[d\.s\.length - 1\]!\[1\], velocityOf\(d\.s\), all\.map\(\(b\) => b\.box!\)\)\]!;\s*if \(!t\.on\) t\.press\(\);/);
    assert.match(glideTsx, /if \(!cancel && all\.length\)/, 'a cancelled drag opens nothing');
    assert.match(glideTsx, /requestAnimationFrame\(\(\) => this\.aim\(\)\);/);
    assert.match(glideTsx, /const on = all\.find\(\(t\) => t\.on\);/);
    assert.match(glideTsx, /if \(on\) this\.aim\(\);/, 'a tab marked on is aimed at');
    assert.match(code('tab-bar', 'TabGlide.tsx'), /useEffect\(\(\) => \{ g\?\.mark\(id, on\); \}, \[g, id, on\]\);/);
  });

  test('the first placing and a new layout put the pill on its tab at once; Reduce Motion settles every aim', () => {
    assert.match(glideTsx, /if \(!this\.pill\) \{ this\.pill = pillOn\(on\.box\); this\.seen\.setValue\(1\); this\.paint\(\); return; \}/);
    assert.equal(glideTsx.match(/this\.pill = null;/g)?.length, 2, 'a tab and the track laid out afresh both place it anew');
    assert.match(glideTsx, /if \(calmNow\(\)\) \{ this\.stop\(\); settle\(this\.pill\); this\.paint\(\); return; \}/);
  });

  test('the glide keeps time on performance.now and the frame clock, never the date', () => {
    assert.ok(!/Date\.now|new Date/.test(glideTsx));
    assert.ok(/performance\.now\(\)/.test(glideTsx));
  });

  test('a tab\'s icon sinks to 0.84 and springs back on the press curves', () => {
    assert.match(glideTsx, /const m = pressMove\(down, down \? PRESS\.tabIcon : 1, calmNow\(\)\);/);
    assert.match(glideTsx, /Animated\.timing\(icon, \{ toValue: m\.to, duration: m\.ms, easing: Easing\.bezier\(\.\.\.m\.ease\), useNativeDriver: true \}\)\.start\(\);/);
  });

  test('the timed Pressable animates only a scale, and draws React Native\'s own where the style does not scale', () => {
    assert.match(pressTsx, /if \(sUp === sDown && !scale\.current\) return <RNPressable \{\.\.\.props\} \/>;/);
    assert.match(pressTsx, /const m = pressMove\(isDown, isDown \? sDown : sUp, calmNow\(\)\);/);
    assert.match(pressTsx, /Animated\.timing\(value, \{ toValue: m\.to, duration: m\.ms, easing: Easing\.bezier\(\.\.\.m\.ease\), useNativeDriver: true \}\)\.start\(\);/);
    assert.match(pressTsx, /\{ transform: \[\.\.\.withoutScale\(now\.transform as never\), \{ scale: value \}\] as never \}/);
    assert.match(pressTsx, /onPressIn=\{\(e\) => \{ setPressed\(true\); move\(true\); onPressIn\?\.\(e\); \}\}/);
    assert.match(pressTsx, /onPressOut=\{\(e\) => \{ setPressed\(false\); move\(false\); onPressOut\?\.\(e\); \}\}/);
  });

  test('every control whose style scales on a press is the timed Pressable', () => {
    const files: string[] = [];
    const walk = (d: string): void => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.tsx')) files.push(p); } };
    walk(NATIVE);
    let scaling = 0;
    for (const f of files) {
      const t = readFileSync(f, 'utf8');
      // a press that scales: inline, or through a named style of the file that holds a scale (sunk: { transform: [{ scale
      const named = [...t.matchAll(/^\s*(\w+): \{ transform: \[\{ scale/gm)].map((m) => m[1]!);
      if (!/pressed && [^\]]*scale/.test(t) && !named.some((n) => t.includes('pressed && s.' + n))) continue;
      scaling++;
      assert.ok(/^import \{ Pressable \} from '\.\.\/press-feel\/Pressable';$/m.test(t), f + ' scales a press and takes the timed Pressable');
      assert.ok(!/^import \{[^}]*\bPressable\b[^}]*\} from 'react-native';$/m.test(t), f + ' takes no Pressable from react-native');
    }
    // 19 until Send to watch, whose row and sheet are two more (P-SENDTOWATCH).
    assert.equal(scaling, 21);
  });
});

describe('today\'s press, given to the controls that showed none', () => {
  /** The Pressable tag of a control, from its testID to the end of its opening tag. */
  const tag = (file: string, id: string): string => {
    const t = code(file), i = t.indexOf(id);
    assert.ok(i > 0, id + ' is in ' + file);
    const from = t.lastIndexOf('<Pressable', i);
    const end = t.indexOf(']}>', i);
    return t.slice(from, end + 3);
  };
  const SS = 'day-detail/SessionSheet.tsx', DK = 'deck/Deck.tsx', CB = 'day-detail/CardioLogBlock.tsx';
  const rows: Array<[string, string, string]> = [
    [SS, 'testID="sheet-rpeinfo"', "pressed && { backgroundColor: on(0.1) }"],
    [SS, 'testID="sheet-markdone"', 'pressed && { transform: [{ scale: SINK.markDone }] }'],
    [SS, "testID={'sheet-roundminus-'", "(pressed ? ',0.20)' : ',0.10)')"],
    [SS, "testID={'sheet-roundminus-'", 'pressed && { transform: [{ scale: SINK.superset }] }'],
    [SS, 'testID="sheet-max-save"', 'backgroundColor: pressed ? signalPress(p) : p.signal'],
    [SS, "testID={'sheet-swap-'", 'backgroundColor: pressed ? p.surface3 : p.surface2 }, pressed && { transform: [{ scale: SINK.exercise }] }'],
    [SS, "testID={'sheet-minus-' + x.exKey}", 'backgroundColor: pressed ? p.surface3 : p.surface2 }, pressed && { transform: [{ scale: SINK.exercise }] }'],
    [SS, "testID={'sheet-minus-' + x.exKey + '-'", 'backgroundColor: pressed ? p.border : p.surface2'],
    [SS, "testID={'sheet-plus-'", 'backgroundColor: pressed ? p.border : p.surface2'],
    [SS, "testID={'sheet-reuse-'", 'pressed && { backgroundColor: p.border }'],
    [SS, "testID={'sheet-fill-'", 'pressed && { backgroundColor: p.border }'],
    [SS, "testID={'sheet-log-'", 'backgroundColor: pressed ? dimmed(p.signal) : p.signal }, pressed && { transform: [{ scale: SINK.log }] }'],
    [CB, 'testID="cardio-rep-less"', 'backgroundColor: pressed ? p.border : p.surface2'],
    [CB, 'testID="cardio-rep-more"', 'backgroundColor: pressed ? p.border : p.surface2'],
    [CB, 'testID="cardio-logbtn"', 'backgroundColor: pressed ? dimmed(p.signal) : p.signal, borderColor: p.signal }, pressed && { transform: [{ scale: SINK.log }] }'],
    [DK, "testID={'deck-log-'", 'backgroundColor: pressed ? dimmed(p.onBand) : p.onBand }, pressed && { transform: [{ scale: SINK.log }] }'],
    [DK, "testID={'deck-reuse-'", 'pressed && { backgroundColor: on(0.14) }'],
    [DK, "testID={'deck-fill-'", 'pressed && { backgroundColor: on(0.14) }'],
    [DK, "testID={'deck-swap-'", 'backgroundColor: on(0.14) }, pressed && { transform: [{ scale: SINK.exercise }] }'],
    [DK, "testID={'deck-minus-' + x.exKey}", 'backgroundColor: on(0.14) }, pressed && { transform: [{ scale: SINK.exercise }] }'],
    [DK, "testID={'deck-minus-' + x.exKey + '-'", 'backgroundColor: pressed ? on(0.14) : on(0.16)'],
    [DK, "testID={'deck-plus-'", 'backgroundColor: pressed ? on(0.14) : on(0.16)'],
  ];
  for (const [file, id, press] of rows) {
    test(file.split('/').pop() + ' ' + id.replace(/testID=\{?'?"?/, '').replace(/['"].*$/, '') + ': ' + press.slice(0, 60), () => {
      const t = tag(file, id);
      assert.ok(t.includes('style={({ pressed }) => ['), id + ' reads its press');
      assert.ok(t.includes(press), id + ' holds ' + press);
    });
  }

  test('the session sheet\'s foot: Skip tints to --accent-dim, and the signal Done to --signal-press', () => {
    const t = code(SS);
    assert.ok(t.includes("style={({ pressed }) => [s.daySkip, { borderColor: p.border2 }, pressed && { backgroundColor: 'rgba(' + p.inkRgb + ',0.06)' }]}>"));
    assert.ok(t.includes('pressed && !skipped && !is && { backgroundColor: signalPress(p) }]}>'));
  });

  test('a program card\'s actions sink, its copy button tints and lights its icon, and its whole card tints while its head is held', () => {
    const t = code('program-list/Programs.tsx');
    assert.ok(t.includes('extra, pressed && { transform: [{ scale: SINK.action }] }]}>'));
    assert.ok(t.includes("style={({ pressed }) => [s.copy, { backgroundColor: pressed ? p.surface2 : p.surface, borderColor: p.border2 }]}>{({ pressed }) => <Icon name=\"copy\" size={15} color={pressed ? p.signal : p.muted} />}</Pressable>"));
    assert.ok(t.includes('backgroundColor: held === c.id ? p.surface2 : p.surface'));
    assert.ok(t.includes('onPressIn={() => setHeld(c.id)} onPressOut={() => setHeld(null)}'));
  });

  test('This Week\'s card button sinks to 0.97 unless it is the sunk one', () => {
    const t = code('this-week/ThisWeek.tsx');
    assert.ok(t.includes('pressed && !bt.sunk && { transform: [{ scale: SINK.card }] },'));
  });
});
