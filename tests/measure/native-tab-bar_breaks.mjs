// native-tab-bar: when one rule of the Expo app's liquid tab bar or of its presses is broken, which test files go red?
// D266 P-LIQUIDTAB carried unchanged (docs/decisions/tab-bar.md). Read-only on this checkout (measure). Each break
// changes one rule in a copy of the tree: a rule of the pill's springs, drag and release (frontends/native/src/
// tab-bar/glide.ts), of the press timing and today's press styles (press-feel/press.ts), of the glide's wiring
// (tab-bar/TabGlide.tsx), of the timed Pressable (press-feel/Pressable.tsx), of the tab bar and its tab (App.tsx), or
// of a control's press (the session sheet, its cardio block, the deck, the program list, This Week). The fast files are
// run on each; the files and tests that turn red are counted. A break no file turns red on is a rule no test holds.
// The bar writes no key, so there is no sweep.
// One rule is kept twice and has no break: a release's place is held within the end tabs' centres before the nearest
// tab is found, and the nearest tab of a place past an end is that end's tab either way.
//
// Usage: node tools/tree-at.mjs --working <scratch>/tree     (a copy of this checkout, the tests' packages alone)
//        node tests/measure/native-tab-bar_breaks.mjs <scratch>/tree [--only <text in a break's name>] [--file <the end of a source file's path>]
//        (writes tests/measure/native-tab-bar_breaks.md here; each file of the copy is put back after its break)
// It runs in parts, each in a copy of its own, at once:
//        node tests/measure/native-tab-bar_breaks.mjs <scratch>/tree1 --part 0/4 --json <scratch>/part0.json
//        (and 1/4, 2/4, 3/4 on three more copies), then
//        node tests/measure/native-tab-bar_breaks.mjs --merge <scratch>/part0.json <scratch>/part1.json ...
// A break run again alone (--only <text> --json <file>) is merged after the parts and replaces its earlier row.
// Before the list runs again in a later session, it is read against the code as it stands, with no copy:
//        node tests/measure/native-tab-bar_breaks.mjs --check
//        (names every break whose text is not in its file once; exit 1 when there is one)
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const arg = (name) => (process.argv.indexOf(name) > 0 ? process.argv[process.argv.indexOf(name) + 1] : null);
const merging = process.argv[2] === '--merge';
const checking = process.argv[2] === '--check';
const tree = !merging && !checking && process.argv[2] ? resolve(process.argv[2]) : null;
if (!tree && !merging && !checking) { console.error('usage: node tests/measure/native-tab-bar_breaks.mjs <a tools/tree-at.mjs --working copy> [--only <text>] [--part k/n --json <file>] | --merge <files> | --check'); process.exit(2); }
const only = arg('--only');
const onlyFile = arg('--file');
const part = arg('--part') ? arg('--part').split('/').map(Number) : null;
const TESTS = tree ? join(tree, 'tests') : '';
const FAST = ['unit/native-tab-bar.test.ts', 'unit/native-profile.test.ts', 'unit/native-live-bar.test.ts', 'unit/native-look.test.ts', 'unit/native-shell.test.ts'];
const N = 'frontends/native/src/';
const GL = N + 'tab-bar/glide.ts', TG = N + 'tab-bar/TabGlide.tsx', PR = N + 'press-feel/press.ts', PT = N + 'press-feel/Pressable.tsx', APP = N + 'App.tsx';
const SS = N + 'day-detail/SessionSheet.tsx', CB = N + 'day-detail/CardioLogBlock.tsx', DK = N + 'deck/Deck.tsx', PG = N + 'program-list/Programs.tsx', TW = N + 'this-week/ThisWeek.tsx';

/** [file, the rule broken, the text, what it becomes]: each text is in its file once. */
const BREAKS = [
  // ── The pill's numbers (glide.ts GLIDE) ──
  [GL, 'the leading edge\'s stiffness is 250, not 260', '  lead: [260, 23] as const,', '  lead: [250, 23] as const,'],
  [GL, 'the leading edge\'s damping is 22, not 23', '  lead: [260, 23] as const,', '  lead: [260, 22] as const,'],
  [GL, 'the trailing edge\'s stiffness is 150, not 140', '  trail: [140, 21] as const,', '  trail: [150, 21] as const,'],
  [GL, 'the trailing edge\'s damping is 20, not 21', '  trail: [140, 21] as const,', '  trail: [140, 20] as const,'],
  [GL, 'held, the springs are 2.5 times stiffer, not 2.6', '  held: 2.6,', '  held: 2.5,'],
  [GL, 'held, the pill stands 4% taller, not 8%', '  lift: 1.08,', '  lift: 1.04,'],
  [GL, 'the pill thins to 0.8, not 0.84', '  thin: [0.84, 1.04] as const,', '  thin: [0.8, 1.04] as const,'],
  [GL, 'the pill swells to 1.08, not 1.04', '  thin: [0.84, 1.04] as const,', '  thin: [0.84, 1.08] as const,'],
  [GL, 'a tab\'s share is over 0.7 of its width, not three quarters', '  share: 0.75,', '  share: 0.7,'],
  [GL, 'a finger grabs past 6, not 8', '  grab: 8,', '  grab: 6,'],
  [GL, 'the rubber band reaches 30, not 26', '  band: 26,', '  band: 30,'],
  [GL, 'the rubber band\'s length is 80, not 90', '  bandD: 90,', '  bandD: 80,'],
  [GL, 'the release reads 0.2 s of velocity, not 0.12', '  flick: 0.12,', '  flick: 0.2,'],
  [GL, 'the velocity is read over 100 ms, not 80', '  window: 80,', '  window: 100,'],
  [GL, 'the springs step at 1/120 s, not 1/240', '  step: 1 / 240,', '  step: 1 / 120,'],
  [GL, 'a frame moves the pill up to 0.1 s, not 0.05', '  maxDt: 0.05,', '  maxDt: 0.1,'],
  [GL, 'the pill rests 2 from its target, not 0.2', '  rest: { x: 0.2, v: 2 },', '  rest: { x: 2, v: 2 },'],
  [GL, 'the pill rests at a speed of 20, not 2', '  rest: { x: 0.2, v: 2 },', '  rest: { x: 0.2, v: 20 },'],
  // ── The pill's rules (glide.ts) ──
  [GL, 'a box\'s centre is its right edge', '  return { l: x, r: x + width, c: x + width / 2, w: width };', '  return { l: x, r: x + width, c: x + width, w: width };'],
  [GL, 'a spring steps its place before its speed', '  e.v += a * dt;\n  e.x += e.v * dt;', '  e.x += e.v * dt;\n  e.v += a * dt;'],
  [GL, 'held, the damping is scaled by 2.6, not √2.6', '  const m = held ? GLIDE.held : 1, q = Math.sqrt(m);', '  const m = held ? GLIDE.held : 1, q = m;'],
  [GL, 'the edge away from the travel leads', "  return dir > 0 ? { left: trail, right: lead } : { left: lead, right: trail };", "  return dir > 0 ? { left: lead, right: trail } : { left: trail, right: lead };"],
  [GL, 'a move of 5 or less keeps the way the pill travelled', '  if (Math.abs(to - now) > 0.5) p.dir = to > now ? 1 : -1;', '  if (Math.abs(to - now) > 5) p.dir = to > now ? 1 : -1;'],
  [GL, 'the pill travels away from its target', '  if (Math.abs(to - now) > 0.5) p.dir = to > now ? 1 : -1;', '  if (Math.abs(to - now) > 0.5) p.dir = to > now ? -1 : 1;'],
  [GL, 'a settled pill keeps its speed', '  p.L.x = p.L.t; p.R.x = p.R.t; p.L.v = 0; p.R.v = 0;', '  p.L.x = p.L.t; p.R.x = p.R.t;'],
  [GL, 'a frame is not held to 0.05 s', '  let left = Math.min(GLIDE.maxDt, Math.max(0, dt));', '  let left = Math.max(0, dt);'],
  [GL, 'a held pill rests', '  if (!held && atRest(p)) { settle(p); return false; }', '  if (atRest(p)) { settle(p); return false; }'],
  [GL, 'a pill at rest is not put on its target', '  if (!held && atRest(p)) { settle(p); return false; }', '  if (!held && atRest(p)) { return false; }'],
  [GL, 'the pill\'s width may fall to nothing', '  const w = Math.max(8, p.R.x - p.L.x);', '  const w = Math.max(0, p.R.x - p.L.x);'],
  [GL, 'the pill thins by width over tab width, not its square root', '  let sy = Math.min(GLIDE.thin[1], Math.max(GLIDE.thin[0], 1 / Math.sqrt(w / tabW)));', '  let sy = Math.min(GLIDE.thin[1], Math.max(GLIDE.thin[0], tabW / w));'],
  [GL, 'a held pill is not lifted', '  if (held) sy *= GLIDE.lift;\n', ''],
  [GL, 'a tab\'s share is not capped at 1', '  return boxes.map((b) => Math.min(1, Math.max(0, Math.min(p.R.x, b.r) - Math.max(p.L.x, b.l)) / (b.w * GLIDE.share)));', '  return boxes.map((b) => Math.max(0, Math.min(p.R.x, b.r) - Math.max(p.L.x, b.l)) / (b.w * GLIDE.share));'],
  [GL, 'a tab the pill does not touch takes a share below 0', '  return boxes.map((b) => Math.min(1, Math.max(0, Math.min(p.R.x, b.r) - Math.max(p.L.x, b.l)) / (b.w * GLIDE.share)));', '  return boxes.map((b) => Math.min(1, (Math.min(p.R.x, b.r) - Math.max(p.L.x, b.l)) / (b.w * GLIDE.share)));'],
  [GL, 'past the first tab the band pulls the wrong way', '  if (x < lo) return lo - GLIDE.band * (1 - Math.exp(-(lo - x) / GLIDE.bandD));', '  if (x < lo) return lo + GLIDE.band * (1 - Math.exp(-(lo - x) / GLIDE.bandD));'],
  [GL, 'past the last tab the band does not curve', '  if (x > hi) return hi + GLIDE.band * (1 - Math.exp(-(x - hi) / GLIDE.bandD));', '  if (x > hi) return hi + Math.min(GLIDE.band, x - hi);'],
  [GL, 'a held pill is centred on its left edge, not the finger', '  const c = bandedCentre(x, boxes), hw = boxes[0]!.w / 2;\n  aimAt(p, c - hw, c + hw);', '  const c = bandedCentre(x, boxes), hw = boxes[0]!.w / 2;\n  aimAt(p, c, c + 2 * hw);'],
  [GL, 'a finger grabs at 8 exactly', '  return Math.abs(dx) > GLIDE.grab;', '  return Math.abs(dx) >= GLIDE.grab;'],
  [GL, 'a finger grabs only moving right', '  return Math.abs(dx) > GLIDE.grab;', '  return dx > GLIDE.grab;'],
  [GL, 'samples older than 80 ms are kept', '  while (samples.length > 1 && t - samples[0]![0] > GLIDE.window) samples.shift();', ''],
  [GL, 'the velocity is read per 100 ms, not a second', '  return (b[1] - a[1]) / ((b[0] - a[0]) / 1000);', '  return (b[1] - a[1]) / ((b[0] - a[0]) / 100);'],
  [GL, 'a sample of no time span reads as a speed', '  if (!a || !b || b[0] <= a[0]) return 0;', '  if (!a || !b) return 0;'],
  [GL, 'a release reads the velocity backward', '  const at = Math.max(lo, Math.min(hi, x + v * GLIDE.flick));', '  const at = Math.max(lo, Math.min(hi, x - v * GLIDE.flick));'],
  [GL, 'a release opens the farthest tab', '  boxes.forEach((b, i) => { const d = Math.abs(b.c - at); if (d < bd) { bd = d; best = i; } });', '  boxes.forEach((b, i) => { const d = -Math.abs(b.c - at); if (d < bd) { bd = d; best = i; } });'],
  // ── The press timing and today's press styles (press.ts) ──
  [PR, 'a press sinks over 120 ms, not 100', '  sinkMs: 100,', '  sinkMs: 120,'],
  [PR, 'a press sinks on another curve', '  sinkEase: [0.2, 0, 0.2, 1] as const,', '  sinkEase: [0.25, 0.1, 0.25, 1] as const,'],
  [PR, 'a press springs back over 300 ms, not 340', '  backMs: 340,', '  backMs: 300,'],
  [PR, 'a press springs back on a curve with no overshoot', '  backEase: [0.34, 1.56, 0.64, 1] as const,', '  backEase: [0.34, 1, 0.64, 1] as const,'],
  [PR, 'a tab\'s icon sinks to 0.9, not 0.84', '  tabIcon: 0.84,', '  tabIcon: 0.9,'],
  [PR, 'Mark done sinks to 0.98, not 0.97', '  markDone: 0.97,', '  markDone: 0.98,'],
  [PR, 'an exercise\'s swap and skip sink to 0.97, not 0.94', '  exercise: 0.94,', '  exercise: 0.97,'],
  [PR, 'a superset\'s skip sinks to 0.97, not 0.94', '  superset: 0.94,', '  superset: 0.97,'],
  [PR, 'Log sinks to 0.98, not 0.97', '  log: 0.97,', '  log: 0.98,'],
  [PR, 'a This Week card\'s button sinks to 0.98, not 0.97', '  card: 0.97,', '  card: 0.98,'],
  [PR, 'a program card\'s actions sink to 0.98, not 0.97', '  action: 0.97,', '  action: 0.98,'],
  [PR, 'a pressed button darkens to 0.9, not 0.92', 'export const DIM = 0.92;', 'export const DIM = 0.9;'],
  [PR, 'a pressed signal ground by day is another colour', "'#CF4E1A': '#AE3F12'", "'#CF4E1A': '#B04010'"],
  [PR, 'a pressed signal ground at night is another colour', "'#E2622B': '#C4501E'", "'#E2622B': '#C05020'"],
  [PR, 'a signal of no known palette is not darkened', '  return SIGNAL_PRESS[p.signal] ?? dimmed(p.signal);', '  return SIGNAL_PRESS[p.signal] ?? p.signal;'],
  [PR, 'a transform\'s scales are not multiplied: the last wins', "  for (const e of t) if (typeof e['scale'] === 'number') s *= e['scale'] as number;", "  for (const e of t) if (typeof e['scale'] === 'number') s = e['scale'] as number;"],
  [PR, 'a scale read out of a transform keeps the scale', "  return (t || []).filter((e) => !('scale' in e));", '  return [...(t || [])];'],
  [PR, 'with Reduce Motion a press still takes time', '  if (calm) return { to, ms: 0, ease: down ? PRESS.sinkEase : PRESS.backEase };', '  if (calm) return { to, ms: down ? PRESS.sinkMs : PRESS.backMs, ease: down ? PRESS.sinkEase : PRESS.backEase };'],
  [PR, 'a press springs back over the sink\'s time', '  return down ? { to, ms: PRESS.sinkMs, ease: PRESS.sinkEase } : { to, ms: PRESS.backMs, ease: PRESS.backEase };', '  return down ? { to, ms: PRESS.sinkMs, ease: PRESS.sinkEase } : { to, ms: PRESS.sinkMs, ease: PRESS.backEase };'],
  [PR, 'a darkened colour is rounded down', '.map((h) => Math.round(parseInt(h!, 16) * k)', '.map((h) => Math.floor(parseInt(h!, 16) * k)'],
  [PR, 'a colour that is not #rrggbb is lost', '  if (!m) return hex;', "  if (!m) return '#000000';"],
  // ── The glide's wiring (TabGlide.tsx) ──
  [APP, 'the pill is drawn over the tabs', '  tabUp: { zIndex: 1 },', '  tabUp: { zIndex: 0 },'],
  [TG, 'the pill is drawn under the bar\'s ground', 'pointerEvents="none" style={StyleSheet.absoluteFill}', 'pointerEvents="none" style={[StyleSheet.absoluteFill, { zIndex: -1 }]}'],
  [TG, 'the pill takes touches', 'testID="tab-pill-track" pointerEvents="none"', 'testID="tab-pill-track"'],
  [TG, 'the pill\'s corners are 24, not the tab\'s 28', "  pill: { position: 'absolute', left: 0, borderRadius: 28 },", "  pill: { position: 'absolute', left: 0, borderRadius: 24 },"],
  [TG, 'the pill\'s ground is the surface, not the bar\'s on ground', 'backgroundColor: p.navOn, opacity: g.seen', 'backgroundColor: p.surface2, opacity: g.seen'],
  [TG, 'the pill does not thin', '{ translateX: g.x }, { scaleY: g.sy }', '{ translateX: g.x }'],
  [TG, 'the bar takes every touch from the tabs', 'onStartShouldSetPanResponderCapture: (e) => { g.down(e.nativeEvent.pageX); return false; },', 'onStartShouldSetPanResponderCapture: (e) => { g.down(e.nativeEvent.pageX); return true; },'],
  [TG, 'the bar grabs the pill at any move', '    return !!this.drag && !!this.pill && grabs(dx);', '    return !!this.drag && !!this.pill;'],
  [TG, 'the drag can be taken from the bar mid way', '    onPanResponderTerminationRequest: () => false,', '    onPanResponderTerminationRequest: () => true,'],
  [TG, 'a release presses the tab that is already on', '      if (!t.on) t.press();', '      t.press();'],
  [TG, 'a cancelled drag opens a tab', '    if (!cancel && all.length) {', '    if (all.length) {'],
  [TG, 'the pill does not go back after a release', '    requestAnimationFrame(() => this.aim());\n', ''],
  [TG, 'a tab marked on is not aimed at', '    if (on) this.aim();', '    if (on) this.paint();'],
  [TG, 'with Reduce Motion the pill still glides', '    if (calmNow()) { this.stop(); settle(this.pill); this.paint(); return; }\n', ''],
  [TG, 'the first placing does not show the pill', '    if (!this.pill) { this.pill = pillOn(on.box); this.seen.setValue(1); this.paint(); return; }', '    if (!this.pill) { this.pill = pillOn(on.box); this.paint(); return; }'],
  [TG, 'a tab laid out afresh keeps the pill where it was', '    this.pill = null;   // laid out afresh', '    // laid out afresh'],
  [TG, 'the glide keeps time on the date', '    if (!this.frame) { this.last = performance.now(); this.frame = requestAnimationFrame(this.tick); }', '    if (!this.frame) { this.last = Date.now(); this.frame = requestAnimationFrame(this.tick); }'],
  [TG, 'a tab\'s icon sinks to the press\'s 1', '    const m = pressMove(down, down ? PRESS.tabIcon : 1, calmNow());', '    const m = pressMove(down, 1, calmNow());'],
  [TG, 'a tab\'s icon snaps', '    Animated.timing(icon, { toValue: m.to, duration: m.ms, easing: Easing.bezier(...m.ease), useNativeDriver: true }).start();', '    icon.setValue(m.to);'],
  [TG, 'a tab\'s on is never told to the glide', '  useEffect(() => { g?.mark(id, on); }, [g, id, on]);', '  useEffect(() => {}, [g, id, on]);'],
  // ── The timed Pressable (Pressable.tsx) ──
  [PT, 'a control that does not scale is redrawn by the timed one', '  if (sUp === sDown && !scale.current) return <RNPressable {...props} />;\n', ''],
  [PT, 'a press springs back to the pressed scale', '    const m = pressMove(isDown, isDown ? sDown : sUp, calmNow());', '    const m = pressMove(isDown, sDown, calmNow());'],
  [PT, 'a press snaps', '    Animated.timing(value, { toValue: m.to, duration: m.ms, easing: Easing.bezier(...m.ease), useNativeDriver: true }).start();', '    value.setValue(m.to);'],
  [PT, 'a press loses the rest of its transform', '{ transform: [...withoutScale(now.transform as never), { scale: value }] as never }', '{ transform: [{ scale: value }] as never }'],
  [PT, 'a control\'s own press in is not called', '      onPressIn={(e) => { setPressed(true); move(true); onPressIn?.(e); }}', '      onPressIn={(e) => { setPressed(true); move(true); }}'],
  [PT, 'a press does not tint', '      onPressIn={(e) => { setPressed(true); move(true); onPressIn?.(e); }}', '      onPressIn={(e) => { move(true); onPressIn?.(e); }}'],
  [PT, 'a press never ends', '      onPressOut={(e) => { setPressed(false); move(false); onPressOut?.(e); }}', '      onPressOut={(e) => { setPressed(false); onPressOut?.(e); }}'],
  // ── The tab bar and its tab (App.tsx) ──
  [APP, 'the tab bar stands outside the glide', '      <TabGlide>\n', ''],
  [APP, 'the pill is not drawn', '        <TabPill palette={p} />\n', ''],
  [APP, 'the tab keeps the on ground of its own', 'onLayout={g.onLayout} style={[styles.tab, styles.tabUp]}>', 'onLayout={g.onLayout} style={[styles.tab, styles.tabUp, on && { backgroundColor: p.navOn }]}>'],
  [APP, 'a tab\'s signal face shows whole', "style={[styles.tab, styles.tabOn, { opacity: g.share }]}>{face(p.signal)}</Animated.View>", "style={[styles.tab, styles.tabOn, { opacity: 1 }]}>{face(p.signal)}</Animated.View>"],
  [APP, 'a tab\'s signal face is read out', '<Animated.View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none"', '<Animated.View pointerEvents="none"'],
  [APP, 'a tab is read without its label', 'accessibilityRole="tab" accessibilityLabel={label} accessibilityState', 'accessibilityRole="tab" accessibilityState'],
  [APP, 'a tab\'s icon does not sink', ' onPressIn={g.pressIn} onPressOut={g.pressOut}', ''],
  [APP, 'a tab\'s signal face stands under its muted one', "  tabOn: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },", "  tabOn: { position: 'relative', left: 0, right: 0, top: 0, bottom: 0 },"],
  [APP, 'a tab\'s icon is not scaled', '      <Animated.View style={{ transform: [{ scale: g.icon }] }}>{icon(color)}</Animated.View>', '      <Animated.View>{icon(color)}</Animated.View>'],
  // ── A control's press ──
  [N + 'mile-nudge/MileNudge.tsx', 'the mile nudge takes the press that snaps', "import { Pressable } from '../press-feel/Pressable';\n", ''],
  [SS, 'What is RPE? does not tint', 'pressed && { backgroundColor: on(0.1) }', 'pressed && {}'],
  [SS, 'Mark done does not sink', 'pressed && { transform: [{ scale: SINK.markDone }] }', 'pressed && {}'],
  [SS, 'a round\'s skip does not tint', "(pressed ? ',0.20)' : ',0.10)')", "',0.10)'"],
  [SS, 'a round\'s skip does not sink', 'pressed && { transform: [{ scale: SINK.superset }] }', 'pressed && {}'],
  [SS, 'Save as new max does not darken', 'backgroundColor: pressed ? signalPress(p) : p.signal', 'backgroundColor: p.signal'],
  [SS, 'the foot\'s Skip does not tint', "pressed && { backgroundColor: 'rgba(' + p.inkRgb + ',0.06)' }", 'pressed && {}'],
  [SS, 'the foot\'s Done does not darken', 'pressed && !skipped && !is && { backgroundColor: signalPress(p) }', 'pressed && !skipped && !is && {}'],
  [SS, 'the sheet\'s swap does not sink', 'pressed && { transform: [{ scale: SINK.exercise }] }]}><Icon name="swap"', 'pressed && {}]}><Icon name="swap"'],
  [SS, 'the sheet\'s skip does not tint', 'backgroundColor: pressed ? p.surface3 : p.surface2 }, pressed && { transform: [{ scale: SINK.exercise }] }]}><Icon name="minus"', 'backgroundColor: p.surface2 }, pressed && { transform: [{ scale: SINK.exercise }] }]}><Icon name="minus"'],
  [SS, 'a set\'s minus does not tint', "onPress={() => h.step(x.exKey, r.s, -r.step)} style={({ pressed }) => [s.step, { backgroundColor: pressed ? p.border : p.surface2 }]}>", "onPress={() => h.step(x.exKey, r.s, -r.step)} style={({ pressed }) => [s.step, { backgroundColor: p.surface2 }]}>"],
  [SS, 'a set\'s plus does not tint', "onPress={() => h.step(x.exKey, r.s, r.step)} style={({ pressed }) => [s.step, { backgroundColor: pressed ? p.border : p.surface2 }]}>", "onPress={() => h.step(x.exKey, r.s, r.step)} style={({ pressed }) => [s.step, { backgroundColor: p.surface2 }]}>"],
  [SS, 'the sheet\'s reuse does not tint', "reuse.stale && { borderStyle: 'dashed' }, pressed && { backgroundColor: p.border }]}>", "reuse.stale && { borderStyle: 'dashed' }]}>"],
  [SS, 'the sheet\'s fill does not tint', "load.fill!.stale && { borderStyle: 'dashed' }, pressed && { backgroundColor: p.border }]}>", "load.fill!.stale && { borderStyle: 'dashed' }]}>"],
  [SS, 'the sheet\'s Log does not darken', 'backgroundColor: pressed ? dimmed(p.signal) : p.signal }, pressed && { transform: [{ scale: SINK.log }] }]}><Text style={[s.logBtnText', 'backgroundColor: p.signal }, pressed && { transform: [{ scale: SINK.log }] }]}><Text style={[s.logBtnText'],
  [SS, 'the sheet\'s Log does not sink', 'backgroundColor: pressed ? dimmed(p.signal) : p.signal }, pressed && { transform: [{ scale: SINK.log }] }]}><Text style={[s.logBtnText', 'backgroundColor: pressed ? dimmed(p.signal) : p.signal }]}><Text style={[s.logBtnText'],
  [CB, 'a rep\'s minus does not tint', "onPress={() => on.step(-1)} style={({ pressed }) => [s.stepBtn, { backgroundColor: pressed ? p.border : p.surface2 }]}>", "onPress={() => on.step(-1)} style={({ pressed }) => [s.stepBtn, { backgroundColor: p.surface2 }]}>"],
  [CB, 'a rep\'s plus does not tint', "onPress={() => on.step(1)} style={({ pressed }) => [s.stepBtn, { backgroundColor: pressed ? p.border : p.surface2 }]}>", "onPress={() => on.step(1)} style={({ pressed }) => [s.stepBtn, { backgroundColor: p.surface2 }]}>"],
  [CB, 'the cardio Log does not sink', 'borderColor: p.signal }, pressed && { transform: [{ scale: SINK.log }] }]}>', 'borderColor: p.signal }]}>'],
  [CB, 'the cardio Log does not darken', 'backgroundColor: pressed ? dimmed(p.signal) : p.signal, borderColor: p.signal }', 'backgroundColor: p.signal, borderColor: p.signal }'],
  [DK, 'the deck\'s Log does not darken', 'backgroundColor: pressed ? dimmed(p.onBand) : p.onBand }', 'backgroundColor: p.onBand }'],
  [DK, 'the deck\'s Log does not sink', 'p.onBand }, pressed && { transform: [{ scale: SINK.log }] }]}>', 'p.onBand }]}>'],
  [DK, 'the deck\'s reuse does not tint', "reuse.stale && { borderWidth: 1, borderStyle: 'dashed', borderColor: on(0.26) }, pressed && { backgroundColor: on(0.14) }]}>", "reuse.stale && { borderWidth: 1, borderStyle: 'dashed', borderColor: on(0.26) }]}>"],
  [DK, 'the deck\'s fill does not tint', "load.fill!.stale && { borderWidth: 1, borderStyle: 'dashed', borderColor: on(0.26) }, pressed && { backgroundColor: on(0.14) }]}>", "load.fill!.stale && { borderWidth: 1, borderStyle: 'dashed', borderColor: on(0.26) }]}>"],
  [DK, 'the deck\'s swap does not sink', 'pressed && { transform: [{ scale: SINK.exercise }] }]}><Icon name="swap"', 'pressed && {}]}><Icon name="swap"'],
  [DK, 'the deck\'s skip does not sink', 'pressed && { transform: [{ scale: SINK.exercise }] }]}><Icon name="minus"', 'pressed && {}]}><Icon name="minus"'],
  [DK, 'a deck set\'s minus does not tint', 'onPress={() => h.step(x.exKey, r.s, -r.step)} style={({ pressed }) => [s.step, { backgroundColor: pressed ? on(0.14) : on(0.16) }]}>', 'onPress={() => h.step(x.exKey, r.s, -r.step)} style={({ pressed }) => [s.step, { backgroundColor: on(0.16) }]}>'],
  [DK, 'a deck set\'s plus tints to the surface', 'onPress={() => h.step(x.exKey, r.s, r.step)} style={({ pressed }) => [s.step, { backgroundColor: pressed ? on(0.14) : on(0.16) }]}>', 'onPress={() => h.step(x.exKey, r.s, r.step)} style={({ pressed }) => [s.step, { backgroundColor: pressed ? on(0.22) : on(0.16) }]}>'],
  [PG, 'a program card\'s actions do not sink', 'extra, pressed && { transform: [{ scale: SINK.action }] }]}>', 'extra]}>'],
  [PG, 'the copy button does not tint', 'backgroundColor: pressed ? p.surface2 : p.surface, borderColor: p.border2 }]}>{({ pressed })', 'backgroundColor: p.surface, borderColor: p.border2 }]}>{({ pressed })'],
  [PG, 'the copy button\'s icon does not light', '<Icon name="copy" size={15} color={pressed ? p.signal : p.muted} />', '<Icon name="copy" size={15} color={p.muted} />'],
  [PG, 'a program card does not tint', 'backgroundColor: held === c.id ? p.surface2 : p.surface', 'backgroundColor: p.surface'],
  [PG, 'a program card stays tinted', ' onPressOut={() => setHeld(null)}', ''],
  [TW, 'a This Week card\'s button does not sink', '              pressed && !bt.sunk && { transform: [{ scale: SINK.card }] },\n', ''],
  [TW, 'the sunk button sinks on a press', 'pressed && !bt.sunk && { transform', 'pressed && { transform'],
];

/** The files run in the copy: per file, how many tests failed (a file that could not load counts as failed whole). */
function run(files) {
  const out = join(tree, 'break-run.json');
  try { execFileSync('npx', ['vitest', 'run', ...files, '--reporter=json', '--outputFile=' + out], { cwd: TESTS, stdio: 'ignore' }); } catch { /* red is the point */ }
  const r = JSON.parse(readFileSync(out, 'utf8'));
  if (r.testResults.length !== files.length) throw new Error('the copy ran ' + r.testResults.length + ' files of ' + files.length);
  const red = {};
  let tests = 0;
  for (const f of r.testResults) {
    const name = files.find((x) => f.name.endsWith(x));
    const failed = f.assertionResults.filter((t) => t.status !== 'passed' && t.status !== 'pending' && t.status !== 'skipped').length;
    const n = f.status !== 'passed' ? Math.max(failed, 1) : 0;
    tests += f.assertionResults.length;
    if (n) red[name] = n;
  }
  return { files: red, tests };
}

const line = (list) => list.map((f) => '`' + f + '`').join(', ');
/** The report from every break's row: [n, file, rule, {file: tests red}]. */
function report(rows, clean) {
  const say = [];
  say.push('# The Expo app\'s liquid tab bar and its presses: a break per rule, and the test files each turns red');
  say.push('');
  say.push('Written by `node tests/measure/native-tab-bar_breaks.mjs` (read-only here; each break is made in a copy of the tree and put back).');
  say.push('');
  say.push('- The fast files, run on each break: ' + line(FAST) + '. Unbroken, they hold ' + clean.fast + ' tests and all pass.');
  say.push('- The bar writes no key, so there is no sweep.');
  say.push('');
  say.push('| # | File | The rule broken | Files red | Tests red | Which |');
  say.push('|---|---|---|---|---|---|');
  let missed = 0;
  for (const [n, file, rule, files] of rows.sort((x, y) => x[0] - y[0])) {
    const names = Object.keys(files), tests = names.reduce((t, k) => t + files[k], 0);
    if (!names.length) missed++;
    say.push('| ' + n + ' | `' + file.split('/').pop() + '` | ' + rule + ' | **' + names.length + '** | ' + tests + ' | ' + (names.map((k) => k.replace('.test.ts', '') + ' ' + files[k]).join(', ') || '**none: let through**') + ' |');
  }
  say.push('');
  say.push('- Breaks made: **' + rows.length + '** of ' + BREAKS.length + '. Let through by every file: **' + missed + '**.');
  return say;
}

if (merging) {
  const parts = process.argv.slice(3).map((f) => JSON.parse(readFileSync(f, 'utf8')));
  const byN = new Map();
  for (const x of parts) for (const r of x.rows) byN.set(r[0], r);
  const rows = [...byN.values()];
  if (rows.length !== BREAKS.length) throw new Error('the parts hold ' + rows.length + ' breaks of ' + BREAKS.length);
  const say = report(rows, parts[0].clean);
  writeFileSync(join(HERE, 'native-tab-bar_breaks.md'), say.join('\n') + '\n');
  console.log(say.slice(-1)[0]);
  process.exit(0);
}

// --check: the whole list read against this checkout, every text that is not in its file once named, nothing run.
if (checking) {
  const root = resolve(HERE, '..', '..');
  let bad = 0;
  BREAKS.forEach(([file, rule, from, to], i) => {
    const text = readFileSync(join(root, file), 'utf8');
    const times = text.split(from).length - 1;
    if (times !== 1) { bad++; console.log('break ' + (i + 1) + ' (' + rule + '): its text is in ' + file + ' ' + times + ' times, not once'); }
    else if (from === to) { bad++; console.log('break ' + (i + 1) + ' (' + rule + '): its replacement is its own text'); }
  });
  const names = new Set(BREAKS.map((b) => b[1]));
  if (names.size !== BREAKS.length) { bad++; console.log('two breaks share a name'); }
  console.log(BREAKS.length + ' breaks read against this checkout, ' + bad + ' with a text not found once');
  process.exit(bad ? 1 : 0);
}

// Every break's text is in its file once, before anything is run.
BREAKS.forEach(([file, rule, from], i) => {
  const text = readFileSync(join(tree, file), 'utf8');
  if (text.split(from).length !== 2) throw new Error('break ' + (i + 1) + ' (' + rule + '): its text is in ' + file + ' ' + (text.split(from).length - 1) + ' times, not once');
});
const cleanFast = run(FAST);
if (Object.keys(cleanFast.files).length) throw new Error('the copy is red before any break: ' + JSON.stringify(cleanFast.files));
const clean = { fast: cleanFast.tests };
const rows = [];
let n = 0;
for (const [file, rule, from, to] of BREAKS) {
  n++;
  if (only && !rule.includes(only)) continue;
  if (onlyFile && !file.endsWith(onlyFile)) continue;
  if (part && (n - 1) % part[1] !== part[0]) continue;
  const path = join(tree, file), src = readFileSync(path, 'utf8');
  let r;
  try {
    writeFileSync(path, src.replace(from, () => to));
    r = run(FAST);
  } finally { writeFileSync(path, src); }
  rows.push([n, file, rule, r.files]);
  console.log(n + '/' + BREAKS.length + ' ' + rule + ': ' + Object.keys(r.files).length + ' files');
}
if (arg('--json')) writeFileSync(arg('--json'), JSON.stringify({ clean, rows }));
const say = report(rows, clean);
if (!only && !part && !onlyFile) writeFileSync(join(HERE, 'native-tab-bar_breaks.md'), say.join('\n') + '\n');
console.log(say.slice(-1)[0]);
