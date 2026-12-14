// native-skip-pill: when one rule of v1.1.1 is broken, which test files go red? The Skip pill wired in the Expo app
// (D284 P-SKIPPILL, docs/decisions/this-week.md): its write (frontends/native/src/this-week/week-screen.ts skipPart),
// its tap and motion on This Week (ThisWeek.tsx), the motion's numbers (skip-motion.ts) and the dumbbell's pose
// (marks.tsx); D307 P-NUDGESKIP (the mile nudge passes over skipped runs, mile-nudge-model.ts and nudge-screen.ts);
// D306 P-CALENDARDAYS (the week readers count calendar days: week-readers.ts and core's three). Read-only on this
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
const FAST = ['unit/native-skip-pill.test.ts', 'unit/calendar-days.test.ts', 'unit/mile-nudge-model.test.ts', 'unit/native-this-week.test.ts', 'unit/native-live-bar.test.ts', 'unit/native-deck.test.ts'];
const N = 'frontends/native/src/';
const WS = N + 'this-week/week-screen.ts', TW = N + 'this-week/ThisWeek.tsx', SM = N + 'this-week/skip-motion.ts', MK = N + 'this-week/marks.tsx';
const MN = N + 'mile-nudge/mile-nudge-model.ts', NS = N + 'mile-nudge/nudge-screen.ts', WR = N + 'this-week/week-readers.ts', C = 'core/src/engine/';

/** [file, the rule broken, the text, what it becomes]: each text is in its file once. */
const BREAKS = [
  // ── The write (week-screen.ts skipPart) ──
  [WS, 'the tap takes no snapshot of the day', '    recordDaySnapshot(store, prog.id, week, dayKey, day);\n', ''],
  [WS, 'a part the day lacks is not ignored', '  if (partsOfDay(day).indexOf(part) < 0) return;\n', ''],
  [WS, 'a failed snapshot stops the tap', "  } catch (e) { log('day snapshot failed', week, dayKey, e); }", "  } catch (e) { log('day snapshot failed', week, dayKey, e); return; }"],
  [WS, 'a failed snapshot is not said', "log('day snapshot failed', week, dayKey, e);", 'void e;'],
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
  [TW, 'the card\'s work dims to 30%', 'outputRange: [1, DIM], easing: fade', 'outputRange: [1, 0.3], easing: fade'],
  [TW, 'the card\'s ground runs to its own colour', 'outputRange: [p.surface, p.cardOff], easing: fade', 'outputRange: [p.surface, p.surface], easing: fade'],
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
