// native-skip-pill: when one rule of v1.1.1 is broken, which test files go red? The Skip pill wired in the Expo app
// (D284 P-SKIPPILL, docs/decisions/this-week.md): its write (frontends/native/src/this-week/week-screen.ts skipPart),
// its tap and motion on This Week (ThisWeek.tsx), the motion's numbers (skip-motion.ts) and the dumbbell's pose
// (marks.tsx); D307 P-NUDGESKIP (the mile nudge passes over skipped runs, mile-nudge-model.ts and nudge-screen.ts);
// D306 P-CALENDARDAYS (the week readers count calendar days: week-readers.ts and core's three). From v1.1.2 the
// motion as today plays it (breaks 37 on): the fade and the snap on the native driver, the buttons' change over the
// card's time (buttonTurn in skip-motion.ts, its wiring on This Week), the moving dumbbell (marks.tsx). Read-only on this
// checkout (measure). Each break changes one rule in a copy of the tree; the fast files are run on each, and the files
// and tests that turn red are counted. A break no file turns red on is a rule no test holds. The page's own two week
// readers are not broken here: the tests boot the built page, which a source edit in the copy does not rebuild; their
// test (unit/calendar-days-page.test.ts) is proved red on 1.1.0's page instead.
//
// Usage: node tools/tree-at.mjs --working <scratch>/tree     (a copy of this checkout, the tests' packages alone)
//        node tests/measure/native-skip-pill_breaks.mjs <scratch>/tree [--only <text in a break's name>] [--file <the end of a source file's path>]
//        (writes tests/measure/native-skip-pill_breaks.md here; each file of the copy is put back after its break)
// Before the list runs again in a later session, it is read against the code as it stands, with no copy:
//        node tests/measure/native-skip-pill_breaks.mjs --check
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const arg = (name) => (process.argv.indexOf(name) > 0 ? process.argv[process.argv.indexOf(name) + 1] : null);
const merging = process.argv[2] === '--merge';
const checking = process.argv[2] === '--check';
const tree = !merging && !checking && process.argv[2] ? resolve(process.argv[2]) : null;
if (!tree && !merging && !checking) { console.error('usage: node tests/measure/native-skip-pill_breaks.mjs <a tools/tree-at.mjs --working copy> [--only <text>] [--part k/n --json <file>] | --merge <files> | --check'); process.exit(2); }
const only = arg('--only');
const onlyFile = arg('--file');
const part = arg('--part') ? arg('--part').split('/').map(Number) : null;
const TESTS = tree ? join(tree, 'tests') : '';
const FAST = ['unit/native-skip-pill.test.ts', 'unit/calendar-days.test.ts', 'unit/mile-nudge-model.test.ts', 'unit/native-this-week.test.ts', 'unit/native-live-bar.test.ts', 'unit/native-deck.test.ts', 'unit/week-view-model.test.ts', 'integration/lift-done.test.ts', 'integration/wildcard-before-start.test.ts', 'integration/phase-pill.test.ts', 'integration/day-edits.test.ts'];
const N = 'frontends/native/src/';
const WS = N + 'this-week/week-screen.ts', TW = N + 'this-week/ThisWeek.tsx', SM = N + 'this-week/skip-motion.ts', MK = N + 'this-week/marks.tsx';
const MN = N + 'mile-nudge/mile-nudge-model.ts', NS = N + 'mile-nudge/nudge-screen.ts', WR = N + 'this-week/week-readers.ts', C = 'core/src/engine/';

/** [file, the rule broken, the text, what it becomes]: each text is in its file once. */
const BREAKS = [
  // ── The write (week-screen.ts skipPart) ──
  [WS, 'the tap takes no snapshot of the day', "  if (partsOfDay(day).indexOf(part) < 0) return;\n  try {\n    recordDaySnapshot(store, prog.id, week, dayKey, day);\n", "  if (partsOfDay(day).indexOf(part) < 0) return;\n  try {\n"],
  [WS, 'a part the day lacks is not ignored', '  if (partsOfDay(day).indexOf(part) < 0) return;\n', ''],
  [WS, 'a failed snapshot stops the tap', "  } catch (e) { log('day snapshot failed', week, dayKey, e); }\n  skipDayPart(", "  } catch (e) { log('day snapshot failed', week, dayKey, e); return; }\n  skipDayPart("],
  [WS, 'a failed snapshot is not said', "log('day snapshot failed', week, dayKey, e); }\n  skipDayPart(", "void e; }\n  skipDayPart("],
  [WS, 'every tap skips the run', 'skipDayPart(store, prog.id, week, dayKey, day, part, now);', "skipDayPart(store, prog.id, week, dayKey, day, 'run', now);"],
  // ── The tap on This Week (ThisWeek.tsx) ──
  [TW, 'the screen is not drawn again after the tap', 'skipPart(store, prog, k.week, k.key, k.kind, Date.now());\n    redraw((n) => n + 1);', 'skipPart(store, prog, k.week, k.key, k.kind, Date.now());'],
  [TW, 'the pill presses and does nothing', '          onPress={skipTap}\n', '          onPress={() => {}}\n'],
  [TW, 'the pill is still drawn disabled', 'accessibilityState={{ selected: k.skip.on }}', 'accessibilityState={{ selected: k.skip.on, disabled: true }}'],
  [TW, 'a copy of the card skips', 'const onSkip = copy ? null : told.skip', 'const onSkip = told.skip'],
  [TW, 'reduce motion still plays the motion', 'if (calm) { onSkip(k); return; }', 'if (calm && !calm) { onSkip(k); return; }'],
  [TW, 'a tap during the press is not ignored', 'if (!onSkip || busy.current) return;', 'if (!onSkip) return;'],
  [TW, 'the write waits for no timer', '    }, POP.inMs);\n', '    }, 0);\n'],
  [TW, 'the run card\'s dumbbell snaps too', "if (k.kind === 'lift') play(snap, to, BREAK_MS);", 'play(snap, to, BREAK_MS);'],
  [TW, 'a motion turned round takes its whole time again', 'duration: Math.abs(to - from) * ms', 'duration: ms'],
  [TW, 'the card\'s work dims to 30%', 'outputRange: [1, DIM] }) : off ? DIM : 1;', 'outputRange: [1, 0.3] }) : off ? DIM : 1;'],
  [TW, 'the card\'s ground runs to its own colour', 'backgroundColor: off ? p.surface : p.cardOff, opacity: ground', 'backgroundColor: off ? p.cardOff : p.surface, opacity: ground'],
  [TW, 'the cards are handed no tap', 'cardShell.skip = skipTap; ', ''],
  // ── The numbers (skip-motion.ts) ──
  [SM, 'the card fades at normal speed, not three times as slow', 'export const CARD_MS = FADE_MS * SLOW;', 'export const CARD_MS = FADE_MS;'],
  [SM, 'the snap takes 500 ms, not 520', 'export const BREAK_MS = 520;', 'export const BREAK_MS = 500;'],
  [SM, 'the busy time drops its last 150 ms', 'export const BUSY_MS = POP.inMs + POP.outMs + 150;', 'export const BUSY_MS = POP.inMs + POP.outMs;'],
  [SM, 'the press shrinks to 75%, not 70%', 'inMs: 150, to: 0.7,', 'inMs: 150, to: 0.75,'],
  [SM, 'the fall turns to 28 degrees, not 30', '{ x: 2.8, y: 1.8, deg: 30, at: 0.68 },', '{ x: 2.8, y: 1.8, deg: 28, at: 0.68 },'],
  [SM, 'the ease is the clock', '  return at(y1, y2, s);\n', '  return t;\n'],
  [SM, 'the left half turns the wrong way', "rotate(' + num(h.deg) + ' 6 12)'", "rotate(' + num(-h.deg) + ' 6 12)'"],
  [SM, 'a half jumps to the next step', 'const f = b.at === a.at ? 1 : (q - a.at) / (b.at - a.at);', 'const f = 1;'],
  // ── The dumbbell (marks.tsx) ──
  [MK, 'the dumbbell takes no pose part way', 'const pose = p > 0 && p < 1 ? dumbbellPose(p) : null;', 'const pose = null as ReturnType<typeof dumbbellPose> | null;'],
  [MK, 'the whole dumbbell droops', "p >= 1 ? 'translate(-2 1.2) rotate(22 6 12)' : WHOLE", "p >= 0 ? 'translate(-2 1.2) rotate(22 6 12)' : WHOLE"],
  // ── D307: the mile nudge passes over skipped runs ──
  [MN, 'a day skipped by hand counts', "  if (mark && mark.status === 'skipped') return null;\n", ''],
  [MN, 'a run skipped on its own counts', '  if (parts && parts.run) return null;\n', ''],
  [MN, 'a lift skipped alone passes the run over', 'if (parts && parts.run) return null;', 'if (parts && (parts.run || parts.lift)) return null;'],
  [NS, 'the screen hands the judge no part skips', '    parts: readPartSkips(store, p.id) as unknown as Record<string, PartSkips | undefined>,\n', ''],
  // ── D306: calendar days ──
  [WR, 'This Week floors the days again', 'Math.round((today.getTime() - weekMon.getTime()) / DAY_MS)', 'Math.floor((today.getTime() - weekMon.getTime()) / DAY_MS)'],
  [C + 'state-progress.ts', 'Progress floors the days again', 'Math.round((today-mon)/86400000)', 'Math.floor((today-mon)/86400000)'],
  [C + 'state-overlays.ts', 'weekOfDate floors the days again', 'Math.round((d-mon)/86400000)', 'Math.floor((d-mon)/86400000)'],
  [C + 'state-refresh.ts', 'the launch floors the days again', 'Math.round((_today - _mon)/86400000)', 'Math.floor((_today - _mon)/86400000)'],
  // ── v1.1.2: the fade and the snap on the native driver (ThisWeek.tsx) ──
  [TW, 'the fade runs on the JavaScript thread', 'duration: Math.abs(to - from) * ms, easing: Easing.linear, useNativeDriver: true })', 'duration: Math.abs(to - from) * ms, easing: Easing.linear, useNativeDriver: false })'],
  [TW, 'the fade runs on the clock, not ease-out', 'const faded = dim.interpolate(FADE_POINTS);', 'const faded = dim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });'],
  [TW, 'the ground under an undo is the lit one', '(off ? faded.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) : faded)', 'faded'],
  [TW, 'the dumbbell does not move', '(broke ? <DumbbellMoving color={p.signal} at={broke} /> : <Dumbbell color={p.signal} broken={off} />)', '<Dumbbell color={p.signal} broken={off} />'],
  [TW, 'the still dumbbell is always whole', ': <Dumbbell color={p.signal} broken={off} />)', ': <Dumbbell color={p.signal} />)'],
  [TW, 'the run card\'s dumbbell moves', "const broke = live && k.kind === 'lift' ? snap", 'const broke = live ? snap'],
  // ── v1.1.2: the buttons' change (ThisWeek.tsx) ──
  [TW, 'a button\'s change plays under reduce motion', 'const played = !copy && !calm && moved.id === id', 'const played = !copy && moved.id === id'],
  [TW, 'a button\'s change plays on another day', 'moved.id === id && !!told.skipAt', '!!told.skipAt'],
  [TW, 'every look change plays, a skip or not', 'performance.now() - told.skipAt.current < BUTTON_WINDOW_MS', 'performance.now() - told.skipAt.current < Infinity'],
  [TW, 'the buttons change at the pop\'s speed', 'duration: Math.abs(go - at) * CARD_MS', 'duration: Math.abs(go - at) * POP.outMs'],
  [TW, 'the button\'s height runs on the clock', 'height: btnT.interpolate(MOVE_POINTS).interpolate(', 'height: btnT.interpolate('],
  [TW, 'the colours run on MOVE', 'const tint = btnT.interpolate(EASE_POINTS);', 'const tint = btnT.interpolate(MOVE_POINTS);'],
  [TW, 'the height runs from the new look', 'outputRange: [lookHeight(lookFrom!), lookHeight(lookTo!)]', 'outputRange: [lookHeight(lookTo!), lookHeight(lookTo!)]'],
  [TW, 'the look it had does not stay under the one coming in', "{ opacity: lookTo === 'plain' ? tint.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) : 1 }", "{ opacity: tint.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }"],
  [TW, 'the button keeps its own ground while it moves', '              moving && s.btnMoving,\n', ''],
  [TW, 'the mark takes its new ink at once', 'const btColor = moving ? inkOf(lookFrom!) : restInk;', 'const btColor = restInk;'],
  [TW, 'the words keep the colour they had', "outputRange: [inkOf(lookFrom!), inkOf(lookTo!)] }) : restInk;", "outputRange: [inkOf(lookFrom!), inkOf(lookFrom!)] }) : restInk;"],
  [TW, 'the words take their new colour at once', '{ color: wordsInk }]}>', '{ color: btColor }]}>'],
  [TW, 'the mark keeps its old ink', '<Animated.View style={{ opacity: tint }}>', '<Animated.View style={{ opacity: 0 }}>'],
  [TW, 'the screen marks no moment', '    skipAt.current = performance.now();\n', ''],
  [TW, 'the cards are handed no moment', '  cardShell.skipAt = skipAt;\n', ''],
  // ── v1.1.2: the change decided, and its numbers (skip-motion.ts) ──
  [SM, 'a turn round starts over', '  if (m.from && m.to && look === m.from) return { m: { look, from: m.from, to: m.to }, go: 0, fresh: false };\n', ''],
  [SM, 'forward again starts over', '  if (m.from && m.to && look === m.to) return { m: { look, from: m.from, to: m.to }, go: 1, fresh: false };\n', ''],
  [SM, 'a look no skip changed still moves', 'if (!played || !m.look || !look)', 'if (!m.look || !look)'],
  [SM, 'the lead is 48 tall', "(l === 'glow' ? 56 : 48)", "(l === 'glow' ? 48 : 48)"],
  [SM, 'MOVE eases out late', 'export const MOVE: Curve = [0.2, 0.8, 0.2, 1];', 'export const MOVE: Curve = [0.2, 0.8, 0.3, 1];'],
  [SM, 'EASE starts at 0.3', 'export const EASE: Curve = [0.25, 0.1, 0.25, 1];', 'export const EASE: Curve = [0.3, 0.1, 0.25, 1];'],
  [SM, 'a curve\'s points are the clock', '    outputRange.push(eased(b, i / steps));\n', '    outputRange.push(i / steps);\n'],
  [SM, 'the window is three seconds', 'export const BUTTON_WINDOW_MS = 300;', 'export const BUTTON_WINDOW_MS = 3000;'],
  // ── v1.1.2: the moving dumbbell (marks.tsx) ──
  [MK, 'the halves turn about their middles', "transformOrigin: side < 0 ? '25% 50%' : '75% 50%',", "transformOrigin: '50% 50%',"],
  [MK, 'both halves turn the same way', "outputRange: BREAK.map((b) => -side * b.deg + 'deg')", "outputRange: BREAK.map((b) => b.deg + 'deg')"],
  [MK, 'the halves move in the 24 box\'s units at full size', 'outputRange: BREAK.map((b) => side * b.x * u)', 'outputRange: BREAK.map((b) => side * b.x)'],
  // ── 1.6.0: the lift's own mark and its Reopen (D302 P-LIFTDONE, Amendment 1) ──
  [WS, "Reopen on the lift's own mark leaves the mark", "  reopenLift(store, prog.id, week, dayKey, day, now);\n}", "  void reopenLift;\n}"],
  [WS, "Reopen on the lift's own mark takes no snapshot", "  try {\n    recordDaySnapshot(store, prog.id, week, dayKey, day);\n  } catch (e) { log('day snapshot failed', week, dayKey, e); }\n  reopenLift(", "  reopenLift("],
  // ── 1.6.0: a Wildcard done before the program starts (D299 P-WILDBEFORE) ──
  [N + 'this-week/week-view-model.ts', "a Wildcard before the start draws no W", "return { empty: true, letter: LETTER[col]!, num, wild: true };", "return { empty: true, letter: LETTER[col]!, num };"],
  [N + 'this-week/week-view-model.ts', "a Wildcard before the start says nothing on today's card", "  if (wildcard === null && shown === liveT && i.beforeWild.includes(isoDay(i.today))) wildcard = WILD_BEFORE;\n", ""],
  // ── 1.19.0: the pill's words (D374 P-PHASEWORDS) ──
  [N + 'this-week/phase-words.ts', "a moved race's plan is read by the program's weeks", "(p.cfg && p.cfg._slide && p.cfg._slide.by) || 0", "0"],
  [N + 'this-week/phase-words.ts', "a late starter's climb past the plan's peak is a taper", "if (w > first && !taper.includes(w)) peak = w;", ""],
  [N + 'this-week/phase-words.ts', "another sport's lighter week names a race plan's", ".filter((c) => !race || c.type === 'run')", ""],
  [N + 'this-week/phase-words.ts', "a swim plan's lighter week is not seen", "says(c, /INT|CHI/)", "says(c, /— Cutback$/)"],
  [N + 'this-week/phase-words.ts', "a cardio goal shows its lifting deloads", "((test || !ids.length) && (p.liftRecoveryWeeks || []).includes(w))", "(p.liftRecoveryWeeks || []).includes(w)"],
  [N + 'this-week/phase-words.ts', "the plan's peak week reads the split", "else if (tapers && w >= first) out.push('Peak');", ""],
  [N + 'this-week/phase-words.ts', "a lighter week right before the taper is a Deload", "  if (tapers) for (let i = out.indexOf('Taper') - 1; i >= 0 && out[i] === 'Deload'; i--) out[i] = 'Taper';\n", ""],
  [N + 'this-week/week-view-model.ts', "a deload loses its arrow", "html: '↓ Deload'", "html: 'Deload'"],
  // ── 1.6.0: an added move holds whatever else the day had (D304 P-EDITSKEEP, D305 P-ADDEDLIKEANY) ──
  [C + 'state-refresh.ts', "an added move goes at the next launch", "        applyDayAdds(rebuilt,_ed);\n", ""],
  [C + 'state-refresh.ts', "a swap on an added move goes at the next launch", "        if(Object.keys(_swLive).length) applyAddedSwaps(rebuilt,_swLive);\n", ""],
  [C + 'state-day-edits.ts', "an added move's skip is not kept", "if(skips.indexOf(it.name)>=0) it._skipped=true; else delete it._skipped;", "delete it._skipped;"],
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
  say.push('# v1.1.1: the Skip pill in the Expo app, D307 and D306: a break per rule, and the test files each turns red');
  say.push('');
  say.push('Written by `node tests/measure/native-skip-pill_breaks.mjs` (read-only here; each break is made in a copy of the tree and put back).');
  say.push('');
  say.push('- The fast files, run on each break: ' + line(FAST) + '. Unbroken, they hold ' + clean.fast + ' tests and all pass.');
  say.push('- What the pill writes is held key for key in the fast files; no sweep reads it.');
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
  writeFileSync(join(HERE, 'native-skip-pill_breaks.md'), say.join('\n') + '\n');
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
if (!only && !part && !onlyFile) writeFileSync(join(HERE, 'native-skip-pill_breaks.md'), say.join('\n') + '\n');
console.log(say.slice(-1)[0]);
