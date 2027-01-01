// native-recording-screen: when one rule of the Expo app's recording screen is broken, which test files go red?
// Read-only on this checkout (measure). Each break changes one rule in a copy of the tree: a rule of core's pace
// guard and log fields (core/src/gps/run-log.ts), of the entry's shape (core/src/domain/shape.ts), of the screen's
// words (frontends/native/src/run-recorder/recording-model.ts), of what a run card's screen adds to the recorder's
// rules (recording-rules.ts, recorder-screen.ts), of what it stores (record-writes.ts, day-detail/sheet-writes.ts),
// or of the drawing and the wiring (RecordingScreen.tsx, RecordOpening.tsx, this-week/ThisWeek.tsx, App.tsx,
// day-detail/SessionSheet.tsx). The fast files are run on each; the files and tests that turn red are counted. A
// break no file turns red on is a rule no test holds. The screen has no sweep: Save is one write, held against the
// hand log's in tests/integration/native-recording-screen.test.ts.
//
// Usage: node tools/tree-at.mjs --working <scratch>/tree     (a copy of this checkout, the tests' packages alone)
//        node tests/measure/native-recording-screen_breaks.mjs <scratch>/tree [--only <text in a break's name>] [--file <the end of a source file's path>]
//        (writes tests/measure/native-recording-screen_breaks.md here; each file of the copy is put back after its break)
// It runs in parts from its first run, each in a copy of its own, at once:
//        node tests/measure/native-recording-screen_breaks.mjs <scratch>/tree1 --part 0/4 --json <scratch>/part0.json
//        (and 1/4, 2/4, 3/4 on three more copies), then
//        node tests/measure/native-recording-screen_breaks.mjs --merge <scratch>/part0.json <scratch>/part1.json ...
// A break run again alone (--only <text> --json <file>) is merged after the parts and replaces its earlier row.
// Before a list written in an earlier session runs again, it is read against the code as it stands, with no copy:
//        node tests/measure/native-recording-screen_breaks.mjs --check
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
if (!tree && !merging && !checking) { console.error('usage: node tests/measure/native-recording-screen_breaks.mjs <a tools/tree-at.mjs --working copy> [--only <text>] [--part k/n --json <file>] | --merge <files> | --check'); process.exit(2); }
const only = arg('--only');
const onlyFile = arg('--file');
const part = arg('--part') ? arg('--part').split('/').map(Number) : null;
const TESTS = tree ? join(tree, 'tests') : '';
const FAST = ['unit/native-recording-screen.test.ts', 'integration/native-recording-screen.test.ts', 'unit/gps-recording.test.ts', 'unit/native-run-recorder.test.ts', 'unit/native-shell.test.ts',
  'unit/native-session-sheet.test.ts', 'unit/native-pop-ups.test.ts', 'integration/program-shape.test.ts'];
const N = 'frontends/native/src/';
const RL = 'core/src/gps/run-log.ts', SH = 'core/src/domain/shape.ts';
const MD = N + 'run-recorder/recording-model.ts', RR = N + 'run-recorder/recording-rules.ts', RW = N + 'run-recorder/record-writes.ts', SC = N + 'run-recorder/recorder-screen.ts';
const RS = N + 'run-recorder/RecordingScreen.tsx', OP = N + 'run-recorder/RecordOpening.tsx', WEEK = N + 'this-week/ThisWeek.tsx', APP = N + 'App.tsx';
const SW = N + 'day-detail/sheet-writes.ts', SS = N + 'day-detail/SessionSheet.tsx';

// ── Texts broken more than one way ──
const G_NONE = "  if (!dose || byReps(dose) || dose.feel) return null;";
const G_KIND = "  return { kind: LONG_RUN.test(sessionKind || '') ? 'avg' : 'mile', tgt, cap };";
const G_REPS = "const byReps = (dose: RunDose): boolean => dose.k === 'reps_dist' || dose.k === 'reps_time';";
const F_NOTHING = "  if (!(seconds > 0) || !(Number(dist) > 0)) return null;";
const F_BARE = "  if (!dose) return { run_dist: dist, run_pace: paceClock(seconds / (metres / METRES_PER_MILE)) };";
const F_DOSED = "  return { run_dist: dist, run_mins: mins, run_pace: paceClock((Number(mins) * 60) / Number(dist)) + '/mi' };";
const M_STATE = "    ? (ctx.live ? 'recording' : !denied && fix && fix.ha >= 0 ? 'ready' : 'waiting')\n    : !ctx.live ? 'finished' : run.state === 'paused' ? 'paused' : 'recording';";
const M_SEC = "  const sec = done ? avg : !active ? null : g.kind === 'mile' ? part : miles >= AVG_GUARD_MI ? avg : null;";
const M_EVERY = "      const every = run.splits.every((sp) => !tooFast(sp.seconds)) && (part === null || !tooFast(part));";
const M_BACK = "    back: active ? RECORDING_COPY.minimize : done && saves ? null : RECORDING_COPY.back,";
const M_COACH = "    ? (saves ? 'Save it to ' + day.dayName + '. The miles and the ' + (day.dose ? 'time' : 'pace') + ' fill in for you.' : RECORDING_COPY.noSave)\n    : active ? (ring && filled >= 1 ? RECORDING_COPY.doseDone : '')\n    : RECORDING_COPY.ready;";
const M_LIVE_VS = "      vs: state === 'paused' ? RECORDING_COPY.paused : pace !== null ? formatClock(pace) + ' pace' : '',";
const M_VS = "  return (d > 0 ? '+' : '−') + Math.floor(a / 60) + ':' + String(a % 60).padStart(2, '0');";
const M_BAND = "  return Math.round(Math.max(3, Math.min(97, ((seconds - (tgt - BAND_HALF_S)) / (2 * BAND_HALF_S)) * 100)) * 10) / 10;";
const W_VALID = "    if (v && typeof v.id === 'string' && v.id !== '' && typeof v.prog === 'string' && typeof v.week === 'number' && typeof v.key === 'string') {";
const W_SAME = "  if (was && was.id === run.id && was.prog === run.prog && was.week === run.week && was.key === run.key) return;";
const W_OF = "  return kept && kept.prog === prog && kept.week === week && kept.key === key ? kept.id : null;";
const W_SETTLE = "    if (now && now.id === kept.id && !runs.some((r) => r.id === kept.id)) clearRunDay(store);";
const W_FORM = "    rpe: effort === null ? String(e['rpe'] || 5) : String(effort),\n    touched: effort !== null,\n    notes: String(e['notes'] || ''),";
const R_READ = "      (text) => { st.runId = id; st.lines = parseRecording(text); st.message = ''; d.draw(); },\n      () => { clearRunDay(d.store); d.draw(); },";
const R_SAVE = "  clearRunDay(d.store);\n  d.left({ toast: 'Saved to ' + d.day.dayName + '.', logged: here(d) });";
const R_DEL = "{ ...d, deleted: () => { clearRunDay(d.store); d.left({ toast: RECORDING_COPY.deleted, logged: null }); } }";
const R_DOOR = "  if (!kept || (kept.prog === at.prog && kept.week === at.week && kept.key === at.key)) { open(); return; }";
const R_GOING = "    if (s.recording && s.id === kept.id) say(stillGoing(kept.key));\n    else open();";
const S_KEEP = "  const _keepGps = runGps || (logs[key] && logs[key]!['run_gps']) || null;";
const S_OUT = "    if (leaving === 'run' && e['run_gps']) { out['run_gps'] = String(e['run_gps']); delete e['run_gps']; }";
const S_BACK = "    if (sport === 'run' && back && back['run_gps']) e['run_gps'] = back['run_gps'];";
const V_PRESS = "    if (b === 'save') recordingSave(st, d, effort, Date.now());\n    else if (b === 'delete') recordingDelete(st, d);\n    else recorderPress(st, d, b);";
const V_DAY = "  return { dayName: DAY_NAME[rec.key] || '', kind, race: /RACE DAY/.test(kind), dose: doseFromCardio(rec.cardio) };";
const V_PILL = "  if (state === 'recording') return { bg: 'rgba(' + p.signalRgb + ',0.18)', fg: p.signal };\n  if (state === 'ready' || state === 'finished') return { bg: tint(p.green, 0.15), fg: p.green };\n  return { bg: p.border, fg: state === 'paused' ? p.text : p.muted };";
const O_BODY = "      onClose={() => way.current.close()}\n      onLeave={(after) => way.current.close(() => way.current.onAfter(after))}\n      onHandLog={() => way.current.close(way.current.rec.handLog)} />";
const A_AFTER = "onAfter={(after) => { say(after.toast); if (after.logged) logged(after.logged.prog, after.logged.week, after.logged.key); }} />";
const A_DOOR = "onRecord={GPS ? (rec, from) => recordDoor(phoneStore, GPS!, { prog: rec.prog.id, week: rec.week, key: rec.key }, () => setRecord({ rec, from }), say) : null}";
const K_REC = "handLog: () => openSheet(week, key, head), prog: prog as unknown as DeckProgram, cardio: (day && day.cardio) || null }, from);";

// [file, the rule broken (its name), the text in the file, what it becomes]
const BREAKS = [
  // ── Core: the pace guard's kind (run-log.ts) ──
  [RL, 'a dose by reps gets a guard', G_NONE, "  if (!dose || dose.feel) return null;"],
  [RL, 'a dose that names no target gets a guard', "  if (!(tgt > 0)) return null;\n", ""],
  [RL, 'a target with no ceiling gets no guard', "  if (!(cap > 0)) return { kind: 'tgt', tgt, cap: null };", "  if (!(cap > 0)) return null;"],
  [RL, 'a target with no ceiling is called a mile guard', "  if (!(cap > 0)) return { kind: 'tgt', tgt, cap: null };", "  if (!(cap > 0)) return { kind: 'mile', tgt, cap: null };"],
  [RL, 'a Long Run gets the mile guard', G_KIND, "  return { kind: 'mile', tgt, cap };"],
  [RL, 'every run with a ceiling gets the average guard', G_KIND, "  return { kind: 'avg', tgt, cap };"],
  [RL, 'the guard\'s two kinds are swapped', G_KIND, "  return { kind: LONG_RUN.test(sessionKind || '') ? 'mile' : 'avg', tgt, cap };"],
  [RL, 'a Long Run with a phase tag is not a Long Run', "const LONG_RUN = /^Long Run/;", "const LONG_RUN = /^Long Run$/;"],
  [RL, 'any run with Long in its name is a Long Run', "const LONG_RUN = /^Long Run/;", "const LONG_RUN = /Long/;"],
  [RL, 'the guard\'s target is the ceiling', "  return { kind: LONG_RUN.test(sessionKind || '') ? 'avg' : 'mile', tgt, cap };", "  return { kind: LONG_RUN.test(sessionKind || '') ? 'avg' : 'mile', tgt: cap, cap };"],
  [RL, 'a dose by reps of time is not by reps', G_REPS, "const byReps = (dose: RunDose): boolean => dose.k === 'reps_dist';"],
  [RL, 'a dose by reps of distance is not by reps', G_REPS, "const byReps = (dose: RunDose): boolean => dose.k === 'reps_time';"],
  // ── Core: what a recorded run saves ──
  [RL, 'a run with no dose is not saved', "  return !dose || !byReps(dose);", "  return !!dose && !byReps(dose);"],
  [RL, 'a run by reps is saved', "  return !dose || !byReps(dose);", "  return true;"],
  [RL, 'the fields are made for a run by reps', "  if (!runSaves(dose)) return null;\n", ""],
  [RL, 'the moving time is not counted in whole seconds', "  const seconds = Math.round(movingS);", "  const seconds = movingS;"],
  [RL, 'the moving time is cut to whole seconds', "  const seconds = Math.round(movingS);", "  const seconds = Math.floor(movingS);"],
  [RL, 'the miles are saved to one place', "  const dist = (metres / METRES_PER_MILE).toFixed(2);", "  const dist = (metres / METRES_PER_MILE).toFixed(1);"],
  [RL, 'the miles are saved as metres', "  const dist = (metres / METRES_PER_MILE).toFixed(2);", "  const dist = metres.toFixed(2);"],
  [RL, 'a run with no second is logged', F_NOTHING, "  if (!(Number(dist) > 0)) return null;"],
  [RL, 'a run with no hundredth of a mile is logged', F_NOTHING, "  if (!(seconds > 0)) return null;"],
  [RL, 'a run with no dose saves its time', F_BARE, "  if (!dose) return { run_dist: dist, run_mins: (seconds / 60).toFixed(2), run_pace: paceClock(seconds / (metres / METRES_PER_MILE)) };"],
  [RL, 'a run with no dose saves a derived pace', F_BARE, "  if (!dose) return { run_dist: dist, run_pace: paceClock(seconds / (metres / METRES_PER_MILE)) + '/mi' };"],
  [RL, 'a run with no dose saves no pace', F_BARE, "  if (!dose) return { run_dist: dist, run_pace: '' };"],
  [RL, 'a dosed run\'s minutes are saved to one place', "  const mins = (seconds / 60).toFixed(2);", "  const mins = (seconds / 60).toFixed(1);"],
  [RL, 'a dosed run\'s time is saved in seconds', "  const mins = (seconds / 60).toFixed(2);", "  const mins = seconds.toFixed(2);"],
  [RL, 'a dosed run\'s pace is typed, not derived', F_DOSED, "  return { run_dist: dist, run_mins: mins, run_pace: paceClock((Number(mins) * 60) / Number(dist)) };"],
  [RL, 'a dosed run\'s pace is taken from the run, not from the fields as stored', F_DOSED, "  return { run_dist: dist, run_mins: mins, run_pace: paceClock(seconds / (metres / METRES_PER_MILE)) + '/mi' };"],
  [RL, 'a dosed run saves no time', F_DOSED, "  return { run_dist: dist, run_pace: paceClock((Number(mins) * 60) / Number(dist)) + '/mi' };"],
  [RL, 'a pace is cut to whole seconds', "  const t = Math.round(secondsPerMile);", "  const t = Math.floor(secondsPerMile);"],
  [RL, 'a pace\'s seconds are not padded', "String(t % 60).padStart(2, '0');\n}\n\n/**\n * The log fields", "String(t % 60);\n}\n\n/**\n * The log fields"],
  // ── Core: the entry's shape ──
  [SH, 'the run\'s file id is not a field of the entry', "run_gps: opt(str), ", ""],
  [SH, 'the run\'s file id is a number', "run_gps: opt(str), ", "run_gps: opt(num), "],

  // ── The screen's words: the state (recording-model.ts) ──
  [MD, 'a live run with no line yet reads as waiting', M_STATE, "    ? (!denied && fix && fix.ha >= 0 ? 'ready' : 'waiting')\n    : !ctx.live ? 'finished' : run.state === 'paused' ? 'paused' : 'recording';"],
  [MD, 'it is ready with no fix', M_STATE, "    ? (ctx.live ? 'recording' : !denied ? 'ready' : 'waiting')\n    : !ctx.live ? 'finished' : run.state === 'paused' ? 'paused' : 'recording';"],
  [MD, 'it is ready on a fix iOS marks invalid', M_STATE, "    ? (ctx.live ? 'recording' : !denied && fix ? 'ready' : 'waiting')\n    : !ctx.live ? 'finished' : run.state === 'paused' ? 'paused' : 'recording';"],
  [MD, 'it is ready with location off', M_STATE, "    ? (ctx.live ? 'recording' : fix && fix.ha >= 0 ? 'ready' : 'waiting')\n    : !ctx.live ? 'finished' : run.state === 'paused' ? 'paused' : 'recording';"],
  [MD, 'a run that is not the live one is not over', M_STATE, "    ? (ctx.live ? 'recording' : !denied && fix && fix.ha >= 0 ? 'ready' : 'waiting')\n    : run.state === 'finished' ? 'finished' : run.state === 'paused' ? 'paused' : 'recording';"],
  [MD, 'a paused run reads as recording', M_STATE, "    ? (ctx.live ? 'recording' : !denied && fix && fix.ha >= 0 ? 'ready' : 'waiting')\n    : !ctx.live ? 'finished' : 'recording';"],
  [MD, 'the pill\'s words: Waiting', "waiting: 'Waiting', ready: 'Ready'", "waiting: 'Wait', ready: 'Ready'"],
  [MD, 'the pill\'s words: Ready', "waiting: 'Waiting', ready: 'Ready'", "waiting: 'Waiting', ready: 'Go'"],
  [MD, 'the pill\'s words: Recording has no dot', "recording: '● Recording'", "recording: 'Recording'"],
  [MD, 'the pill\'s words: Paused', "paused: 'Paused', finished: 'Finished' };", "paused: 'Stopped', finished: 'Finished' };"],
  [MD, 'the pill\'s words: Finished', "paused: 'Paused', finished: 'Finished' };", "paused: 'Paused', finished: 'Done' };"],
  // ── Back ──
  [MD, 'Back reads Back while the run goes', M_BACK, "    back: done && saves ? null : RECORDING_COPY.back,"],
  [MD, 'a summary that saves offers Back', M_BACK, "    back: active ? RECORDING_COPY.minimize : RECORDING_COPY.back,"],
  [MD, 'a summary with no Save offers no Back', M_BACK, "    back: active ? RECORDING_COPY.minimize : done ? null : RECORDING_COPY.back,"],
  [MD, 'before Start there is no Back', M_BACK, "    back: active ? RECORDING_COPY.minimize : done && saves ? null : done ? RECORDING_COPY.back : null,"],
  // ── The GPS chip ──
  [MD, 'the chip stays with location off', "    gps: denied ? '' : gpsLine(ctx.auth, fix),", "    gps: gpsLine(ctx.auth, fix),"],
  [MD, 'location off is not said in full', "    denied: denied ? RECORDER_COPY.denied : '',", "    denied: '',"],
  [MD, 'the chip reads the run\'s last fix before the newest', "  const fix = ctx.lastFix ?? run.lastFix;", "  const fix = run.lastFix ?? ctx.lastFix;"],
  // ── The clock and the ring ──
  [MD, 'the clock is the elapsed time', "    time: formatClock(run.movingS),", "    time: formatClock(run.elapsedS),"],
  [MD, 'the clock does not dim when paused', "    dim: state === 'paused',", "    dim: false,"],
  [MD, 'the clock dims while recording', "    dim: state === 'paused',", "    dim: state !== 'finished',"],
  [MD, 'a time dose fills by the elapsed time', "    return { of: 'of ' + formatClock(s), done: (run) => run.movingS / s };", "    return { of: 'of ' + formatClock(s), done: (run) => run.elapsedS / s };"],
  [MD, 'a time dose is counted in minutes', "    const s = Number(dose.mins) * 60;", "    const s = Number(dose.mins);"],
  [MD, 'a time dose\'s line reads its minutes', "    return { of: 'of ' + formatClock(s), done: (run) => run.movingS / s };", "    return { of: 'of ' + dose.mins + ' min', done: (run) => run.movingS / s };"],
  [MD, 'a distance dose fills by metres', "done: (run) => run.distanceM / METRES_PER_MILE / mi };", "done: (run) => run.distanceM / mi };"],
  [MD, 'a distance dose\'s line has no unit', "    return { of: 'of ' + dose.mi + ' mi', done:", "    return { of: 'of ' + dose.mi, done:"],
  [MD, 'a dose by reps of time fills the ring', "  if (dose && dose.k === 'time' && Number(dose.mins) > 0) {", "  if (dose && (dose.k === 'time' || dose.k === 'reps_time') && Number(dose.mins) > 0) {"],
  [MD, 'a time dose has no ring', "  if (dose && dose.k === 'time' && Number(dose.mins) > 0) {", "  if (dose && dose.k === 'timed' && Number(dose.mins) > 0) {"],
  [MD, 'a distance dose has no ring', "  if (dose && dose.k === 'dist' && Number(dose.mi) > 0) {", "  if (dose && dose.k === 'distance' && Number(dose.mi) > 0) {"],
  [MD, 'the ring runs past full', "    ring: Math.max(0, Math.min(1, filled)),", "    ring: Math.max(0, filled),"],
  [MD, 'with nothing to fill toward the line is blank', "    of: ring ? ring.of : RECORDING_COPY.totals,", "    of: ring ? ring.of : '',"],
  // ── Miles and Avg pace ──
  [MD, 'the miles read to one place', "    miles: miles.toFixed(2),", "    miles: miles.toFixed(1),"],
  [MD, 'the average shows before a twentieth of a mile', "  const avg = miles >= PART_KNOWN_MI ? pacePerMile(run.distanceM, run.movingS) : null;\n  const coach", "  const avg = pacePerMile(run.distanceM, run.movingS);\n  const coach"],
  [MD, 'the average is taken over the elapsed time', "  const avg = miles >= PART_KNOWN_MI ? pacePerMile(run.distanceM, run.movingS) : null;\n  const coach", "  const avg = miles >= PART_KNOWN_MI ? pacePerMile(run.distanceM, run.elapsedS) : null;\n  const coach"],
  [MD, 'the average with no pace reads nothing', "    avgPace: avg === null ? BLANK : formatClock(avg),", "    avgPace: avg === null ? '' : formatClock(avg),"],
  // ── The guard ──
  [MD, 'the guard reads a dose parsed from the text', "  return runGuard(day.kind, day.dose && !day.dose.parsed ? (day.dose as RunDose) : null);", "  return runGuard(day.kind, day.dose ? (day.dose as RunDose) : null);"],
  [MD, 'the guard ignores the session\'s kind', "  return runGuard(day.kind, day.dose && !day.dose.parsed ? (day.dose as RunDose) : null);", "  return runGuard('', day.dose && !day.dose.parsed ? (day.dose as RunDose) : null);"],
  [MD, 'a mile guard holds the average while the run goes', M_SEC, "  const sec = done ? avg : !active ? null : miles >= AVG_GUARD_MI ? avg : null;"],
  [MD, 'an average guard holds the mile in progress', M_SEC, "  const sec = done ? avg : !active ? null : part;"],
  [MD, 'a finished run\'s guard holds its last part of a mile', M_SEC, "  const sec = done ? part : !active ? null : g.kind === 'mile' ? part : miles >= AVG_GUARD_MI ? avg : null;"],
  [MD, 'the average guard shows from a twentieth of a mile', "const AVG_GUARD_MI = 0.1;", "const AVG_GUARD_MI = 0.05;"],
  [MD, 'a pace shows from a hundredth of a mile', "const PART_KNOWN_MI = 0.05;", "const PART_KNOWN_MI = 0.01;"],
  [MD, 'a pace waits for a tenth of a mile', "const PART_KNOWN_MI = 0.05;", "const PART_KNOWN_MI = 0.1;"],
  [MD, 'the guard\'s part pace is taken over the whole run\'s time', "  const part = partMi >= PART_KNOWN_MI ? pacePerMile(run.partM, run.partS) : null;\n  const sec", "  const part = partMi >= PART_KNOWN_MI ? pacePerMile(run.partM, run.movingS) : null;\n  const sec"],
  [MD, 'a pace at the ceiling is too fast', "  const tooFast = (x: number): boolean => cap !== null && Math.round(x) < cap;", "  const tooFast = (x: number): boolean => cap !== null && Math.round(x) <= cap;"],
  [MD, 'too fast is judged against the target', "  const tooFast = (x: number): boolean => cap !== null && Math.round(x) < cap;", "  const tooFast = (x: number): boolean => cap !== null && Math.round(x) < g.tgt;"],
  [MD, 'too fast is judged on the part of a second', "  const tooFast = (x: number): boolean => cap !== null && Math.round(x) < cap;", "  const tooFast = (x: number): boolean => cap !== null && x < cap - 0.0001;"],
  [MD, 'a finished run with no pace still gets a line', "    if (sec === null) line = '';\n    else if", "    if (false) line = '';\n    else if"],
  [MD, 'a finished mile guard judges the full miles alone', M_EVERY, "      const every = run.splits.every((sp) => !tooFast(sp.seconds));"],
  [MD, 'a finished mile guard judges the last part alone', M_EVERY, "      const every = part === null || !tooFast(part);"],
  [MD, 'a finished mile guard passes on any easy mile', M_EVERY, "      const every = run.splits.some((sp) => !tooFast(sp.seconds)) && (part === null || !tooFast(part));"],
  [MD, 'the finished mile guard\'s two lines are swapped', "      line = every ? 'Every mile slower than '", "      line = !every ? 'Every mile slower than '"],
  [MD, 'the finished mile guard\'s easy line', "'. Easy, done right.'", "'. Easy.'"],
  [MD, 'the finished mile guard\'s fast line', "'. Ease off next time.'", "'. Ease off.'"],
  [MD, 'the finished average guard\'s two lines are swapped', "      line = !tooFast(sec) ? 'Averaged slower than '", "      line = tooFast(sec) ? 'Averaged slower than '"],
  [MD, 'the finished average guard\'s easy line', "'. Comfortable, as planned.'", "'. As planned.'"],
  [MD, 'the finished average guard\'s fast line', "'. Hold back next time.'", "'. Hold back.'"],
  [MD, 'the finished target guard\'s line', "    } else line = 'Your average against the ' + t + ' target.';", "    } else line = 'Your average against ' + t + '.';"],
  [MD, 'the finished lines name the target, not the ceiling', "'Averaged slower than ' + formatClock(cap!)", "'Averaged slower than ' + t"],
  [MD, 'a paused guard keeps its pace line', "  } else if (state === 'paused') line = RECORDING_COPY.guardPaused;\n", "  }\n"],
  [MD, 'a guard with no pace says it is easy', "  else if (sec === null) line = RECORDING_COPY.guardWaiting;\n", "  else if (sec === null) line = RECORDING_COPY.guardEasy;\n"],
  [MD, 'too fast is not said', "  else if (tooFast(sec)) line = ", "  else if (false) line = "],
  [MD, 'the too fast line names no target', "'Too fast. Ease back toward ' + t + '.'", "'Too fast. Ease back.'"],
  [MD, 'the average guard\'s line', "'Start slower, finish faster. Average ' + t + '.'", "'Average ' + t + '.'"],
  [MD, 'an average guard reads the mile guard\'s line', "  else if (g.kind === 'avg') line = 'Start slower, finish faster. Average ' + t + '.';\n", ""],
  [MD, 'every target guard is told to run its own race', "(day.race ? ' Run your own race.' : '')", "' Run your own race.'"],
  [MD, 'Race Day gets no second sentence', "(day.race ? ' Run your own race.' : '')", "''"],
  [MD, 'a target guard reads the mile guard\'s line', "  else if (g.kind === 'tgt') line = 'Hold ' + t + '.' + (day.race ? ' Run your own race.' : '');\n", ""],
  [MD, 'the guard\'s label is always the average', "    label: done || g.kind !== 'mile' ? 'Your average' : 'This mile · Mile ' + (run.splits.length + 1),", "    label: 'Your average',"],
  [MD, 'a finished mile guard keeps the mile\'s label', "    label: done || g.kind !== 'mile' ? 'Your average'", "    label: g.kind !== 'mile' ? 'Your average'"],
  [MD, 'the mile guard\'s label names the last full mile', "'This mile · Mile ' + (run.splits.length + 1),", "'This mile · Mile ' + run.splits.length,"],
  [MD, 'a guard with no pace reads nothing', "    pace: sec === null ? BLANK : formatClock(sec),", "    pace: sec === null ? '' : formatClock(sec),"],
  [MD, 'a guard with no pace still places its mark', "    mark: sec === null ? null : bandAt(sec, g.tgt),", "    mark: bandAt(sec === null ? g.tgt : sec, g.tgt),"],
  [MD, 'the target\'s place is the ceiling\'s', "tgtAt: effort ? null : bandAt(g.tgt, g.tgt),", "tgtAt: effort ? null : bandAt(cap === null ? g.tgt : cap, g.tgt),"],
  [MD, 'a guard with no ceiling still places one', "    capAt: cap === null ? null : bandAt(cap, g.tgt),", "    capAt: bandAt(cap === null ? g.tgt : cap, g.tgt),"],
  [MD, 'the ceiling\'s pace is not shown', "    cap: cap === null ? '' : formatClock(cap),", "    cap: '',"],
  [MD, 'with no ceiling the fast end still reads Too fast', "    fastWord: cap === null ? 'Faster' : 'Too fast',", "    fastWord: 'Too fast',"],
  [MD, 'with a ceiling the fast end reads Faster', "    fastWord: cap === null ? 'Faster' : 'Too fast',", "    fastWord: 'Faster',"],
  [MD, 'the easy end\'s word', "    easyWord: 'Easy',", "    easyWord: 'Slow',"],
  [MD, 'the band\'s low end is 0', M_BAND, "  return Math.round(Math.max(0, Math.min(97, ((seconds - (tgt - BAND_HALF_S)) / (2 * BAND_HALF_S)) * 100)) * 10) / 10;"],
  [MD, 'the band\'s high end is 100', M_BAND, "  return Math.round(Math.max(3, Math.min(100, ((seconds - (tgt - BAND_HALF_S)) / (2 * BAND_HALF_S)) * 100)) * 10) / 10;"],
  [MD, 'the band\'s place is not rounded', M_BAND, "  return Math.max(3, Math.min(97, ((seconds - (tgt - BAND_HALF_S)) / (2 * BAND_HALF_S)) * 100));"],
  [MD, 'the band runs a minute either side', "const BAND_HALF_S = 80;", "const BAND_HALF_S = 60;"],
  [MD, 'a pace over the target reads minus', M_VS, "  return (d > 0 ? '−' : '+') + Math.floor(a / 60) + ':' + String(a % 60).padStart(2, '0');"],
  [MD, 'a pace against the target has unpadded seconds', M_VS, "  return (d > 0 ? '+' : '−') + Math.floor(a / 60) + ':' + String(a % 60);"],
  [MD, 'a pace under the target reads with a hyphen', M_VS, "  return (d > 0 ? '+' : '-') + Math.floor(a / 60) + ':' + String(a % 60).padStart(2, '0');"],
  [MD, 'a pace on the target reads plus nothing', "  if (d === 0) return '±0:00';\n", ""],
  [MD, 'a pace against the target is not rounded', "  const d = Math.round(seconds - tgt);", "  const d = Math.floor(seconds - tgt);"],
  // ── Totals only, and the vs heading ──
  [MD, 'Totals only shows beside a ring', "    totalsOnly: !ring && !g,", "    totalsOnly: !g,"],
  [MD, 'Totals only never shows', "    totalsOnly: !ring && !g,", "    totalsOnly: false,"],
  [MD, 'the vs heading shows with no target', "    vsHead: g && aim ? 'vs ' + formatClock(g.tgt) : '',", "    vsHead: 'vs ' + formatClock(g ? g.tgt : 0),"],
  [MD, 'the vs heading names the ceiling', "    vsHead: g && aim ? 'vs ' + formatClock(g.tgt) : '',", "    vsHead: g ? 'vs ' + formatClock(g.cap || 0) : '',"],
  // P-EASYEFFORT (D360): a run that goes by effort.
  [MD, 'an effort run\'s vs heading names its target', "    vsHead: g && aim ? 'vs ' + formatClock(g.tgt) : '',", "    vsHead: g ? 'vs ' + formatClock(g.tgt) : '',"],
  [MD, 'an effort run\'s splits read against its target', "    vs: g && aim ? vsTarget(sp.seconds, g.tgt) : '',", "    vs: g ? vsTarget(sp.seconds, g.tgt) : '',"],
  [MD, 'an effort run\'s band marks its target', "tgtAt: effort ? null : bandAt(g.tgt, g.tgt),", "tgtAt: bandAt(g.tgt, g.tgt),"],
  [MD, 'an effort run\'s band prints its target', "tgt: effort ? '' : t,", "tgt: t,"],
  [MD, 'an effort run too fast is sent to its target', "line = effort ? 'Too fast. Ease back to ' + formatClock(cap!) + ' or slower.' : 'Too fast. Ease back toward ' + t + '.';", "line = 'Too fast. Ease back toward ' + t + '.';"],
  [MD, 'the race pace long run reads the easy one\'s line', "  else if (effort === 'finish') line = RECORDING_COPY.guardFinish;\n", ""],
  [MD, 'an effort long run is told an average', "  else if (effort && g.kind === 'avg') line = RECORDING_COPY.guardEffort;\n", ""],
  // ── The splits ──
  [MD, 'a split\'s name has no number', "    name: 'Mile ' + sp.mile,", "    name: 'Mile',"],
  [MD, 'a split\'s time is its mile', "    time: formatClock(sp.seconds),\n    climb", "    time: String(sp.mile),\n    climb"],
  [MD, 'a split carries no climb', "    climb: formatFeetChange(sp.climbM),", "    climb: '',"],
  [MD, 'a split reads against the target with no target', "    vs: g && aim ? vsTarget(sp.seconds, g.tgt) : '',", "    vs: vsTarget(sp.seconds, g ? g.tgt : 0),"],
  [MD, 'a split is never marked fast', "    tone: cap !== null && Math.round(sp.seconds) < cap ? 'fast' : 'easy',", "    tone: 'easy',"],
  [MD, 'a split at the ceiling is marked fast', "    tone: cap !== null && Math.round(sp.seconds) < cap ? 'fast' : 'easy',", "    tone: cap !== null && Math.round(sp.seconds) <= cap ? 'fast' : 'easy',"],
  [MD, 'the live row shows on a finished run', "  if ((state === 'recording' || state === 'paused') && partMi >= LIVE_ROW_MI) {", "  if (partMi >= LIVE_ROW_MI) {"],
  [MD, 'the live row goes while paused', "  if ((state === 'recording' || state === 'paused') && partMi >= LIVE_ROW_MI) {", "  if (state === 'recording' && partMi >= LIVE_ROW_MI) {"],
  [MD, 'the live row shows from the first metre', "const LIVE_ROW_MI = 0.01;", "const LIVE_ROW_MI = 0;"],
  [MD, 'the live row names the last full mile', "      name: 'Mile ' + (run.splits.length + 1),\n      time", "      name: 'Mile ' + run.splits.length,\n      time"],
  [MD, 'the live row\'s miles have no unit', "      time: partMi.toFixed(2) + ' mi',\n      climb: '',\n      vs: state", "      time: partMi.toFixed(2),\n      climb: '',\n      vs: state"],
  [MD, 'the live row never says Paused', M_LIVE_VS, "      vs: pace !== null ? formatClock(pace) + ' pace' : '',"],
  [MD, 'the live row\'s pace has no word', M_LIVE_VS, "      vs: state === 'paused' ? RECORDING_COPY.paused : pace !== null ? formatClock(pace) : '',"],
  [MD, 'the live row is not marked live', "      tone: 'live',\n      live: true,", "      tone: 'live',\n      live: false,"],
  [MD, 'the live row\'s progress is not its share of the mile', "      progress: Math.max(0, Math.min(100, Math.round(partMi * 100))),", "      progress: 0,"],
  [MD, 'a finished run has no last part row', "  if (state === 'finished' && pace !== null) {", "  if (state === 'finished' && pace === null) {"],
  [MD, 'the last part row shows while the run goes', "  if (state === 'finished' && pace !== null) {", "  if (pace !== null) {"],
  [MD, 'the last part row is named as a mile', "rows.push({ name: partMi.toFixed(2) + ' mi', time: formatClock(run.partS),", "rows.push({ name: 'Mile ' + (run.splits.length + 1), time: formatClock(run.partS),"],
  [MD, 'the last part row is not quiet', "vs: formatClock(pace) + ' pace', tone: 'quiet', live: false, progress: 0 });", "vs: formatClock(pace) + ' pace', tone: 'easy', live: false, progress: 0 });"],
  // ── D296's row ──
  [MD, 'the climb is not read', "    climb: formatFeet(run.climbM),", "    climb: formatFeet(null),"],
  [MD, 'the cadence is not read', "    cadence: formatCadence(run.cadenceSpm),", "    cadence: formatCadence(null),"],
  [MD, 'the steps are not read', "    steps: formatSteps(run.steps),", "    steps: formatSteps(null),"],
  // ── The coach's line, the buttons, the summary ──
  [MD, 'a summary with no Save tells the athlete to save', M_COACH, "    ? ('Save it to ' + day.dayName + '. The miles and the ' + (day.dose ? 'time' : 'pace') + ' fill in for you.')\n    : active ? (ring && filled >= 1 ? RECORDING_COPY.doseDone : '')\n    : RECORDING_COPY.ready;"],
  [MD, 'a run with no dose is told its time fills in', M_COACH, "    ? (saves ? 'Save it to ' + day.dayName + '. The miles and the time fill in for you.' : RECORDING_COPY.noSave)\n    : active ? (ring && filled >= 1 ? RECORDING_COPY.doseDone : '')\n    : RECORDING_COPY.ready;"],
  [MD, 'the dose is never said to be done', M_COACH, "    ? (saves ? 'Save it to ' + day.dayName + '. The miles and the ' + (day.dose ? 'time' : 'pace') + ' fill in for you.' : RECORDING_COPY.noSave)\n    : active ? ''\n    : RECORDING_COPY.ready;"],
  [MD, 'the dose is said to be done from the start', M_COACH, "    ? (saves ? 'Save it to ' + day.dayName + '. The miles and the ' + (day.dose ? 'time' : 'pace') + ' fill in for you.' : RECORDING_COPY.noSave)\n    : active ? (ring ? RECORDING_COPY.doseDone : '')\n    : RECORDING_COPY.ready;"],
  [MD, 'before Start the coach is quiet', M_COACH, "    ? (saves ? 'Save it to ' + day.dayName + '. The miles and the ' + (day.dose ? 'time' : 'pace') + ' fill in for you.' : RECORDING_COPY.noSave)\n    : active ? (ring && filled >= 1 ? RECORDING_COPY.doseDone : '')\n    : '';"],
  [MD, 'a run by reps is offered Save', "    buttons: BUTTONS[state].filter((b) => b !== 'save' || saves),", "    buttons: BUTTONS[state],"],
  [MD, 'Start is never off', "    startOff: state === 'waiting',", "    startOff: false,"],
  [MD, 'Start is off when ready', "    startOff: state === 'waiting',", "    startOff: state === 'waiting' || state === 'ready',"],
  [MD, 'the summary is not marked finished', "    finished: done,", "    finished: false,"],
  [MD, 'Save names no day', "    saveLabel: 'Save to ' + day.dayName,", "    saveLabel: 'Save to the day',"],
  [MD, 'while recording Finish comes first', "  recording: ['pause', 'finish'],", "  recording: ['finish', 'pause'],"],
  [MD, 'while paused Resume comes first', "  paused: ['finish', 'resume'],", "  paused: ['resume', 'finish'],"],
  [MD, 'the summary\'s Save comes first', "  finished: ['delete', 'share', 'save'],", "  finished: ['save', 'share', 'delete'],"],
  [MD, 'the summary has no Share', "  finished: ['delete', 'share', 'save'],", "  finished: ['delete', 'save'],"],
  [MD, 'the words: Totals only\'s note', "totalsNote: 'A speed session records the whole run. Effort by effort comes later.',", "totalsNote: 'A speed session records the whole run.',"],
  [MD, 'the words: the splits\' empty line', "noSplits: 'Splits land here, one row a mile.',", "noSplits: 'Splits land here.',"],
  [MD, 'the words: Effort, not set', "effortUnset: 'Not set',", "effortUnset: '5',"],
  [MD, 'the words: the slider\'s ends', "effortLow: '1 easy',", "effortLow: '1',"],
  [MD, 'the words: the slider\'s label', "effortLabel: 'Effort, 1 to 10',", "effortLabel: 'Effort',"],
  [MD, 'the words: a button\'s label', "start: 'Start', pause: 'Pause', resume: 'Resume'", "start: 'Go', pause: 'Pause', resume: 'Resume'"],
  [MD, 'the words: a day\'s name', "sat: 'Saturday', sun: 'Sunday' };", "sat: 'Sat', sun: 'Sunday' };"],

  // ── The run's day (record-writes.ts) ──
  [RW, 'the key\'s name', "export const RUN_DAY_KEY = 'ia_run_day';", "export const RUN_DAY_KEY = 'ia_run';"],
  [RW, 'a kept run with no id reads as one', W_VALID, "    if (v && typeof v.id === 'string' && typeof v.prog === 'string' && typeof v.week === 'number' && typeof v.key === 'string') {"],
  [RW, 'a kept run whose id is not text reads as one', W_VALID, "    if (v && v.id !== '' && typeof v.prog === 'string' && typeof v.week === 'number' && typeof v.key === 'string') {"],
  [RW, 'a kept run with no program reads as one', W_VALID, "    if (v && typeof v.id === 'string' && v.id !== '' && typeof v.week === 'number' && typeof v.key === 'string') {"],
  [RW, 'a kept run whose week is text reads as one', W_VALID, "    if (v && typeof v.id === 'string' && v.id !== '' && typeof v.prog === 'string' && typeof v.key === 'string') {"],
  [RW, 'a kept run with no day reads as one', W_VALID, "    if (v && typeof v.id === 'string' && v.id !== '' && typeof v.prog === 'string' && typeof v.week === 'number') {"],
  [RW, 'keeping the same run writes again', W_SAME, ""],
  [RW, 'another run on the same day is not kept', W_SAME, "  if (was && was.prog === run.prog && was.week === run.week && was.key === run.key) return;"],
  [RW, 'the same run in another program is not kept', W_SAME, "  if (was && was.id === run.id && was.week === run.week && was.key === run.key) return;"],
  [RW, 'the same run in another week is not kept', W_SAME, "  if (was && was.id === run.id && was.prog === run.prog && was.key === run.key) return;"],
  [RW, 'the same run on another day is not kept', W_SAME, "  if (was && was.id === run.id && was.prog === run.prog && was.week === run.week) return;"],
  [RW, 'what is kept has no day', "store.set(RUN_DAY_KEY, JSON.stringify({ id: run.id, prog: run.prog, week: run.week, key: run.key }));", "store.set(RUN_DAY_KEY, JSON.stringify({ id: run.id, prog: run.prog, week: run.week }));"],
  [RW, 'clearing nothing writes a removal', "  if (store.get(RUN_DAY_KEY) !== null) store.remove(RUN_DAY_KEY);", "  store.remove(RUN_DAY_KEY);"],
  [RW, 'clearing removes nothing', "  if (store.get(RUN_DAY_KEY) !== null) store.remove(RUN_DAY_KEY);", "  if (store.get(RUN_DAY_KEY) === null) store.remove(RUN_DAY_KEY);"],
  [RW, 'a kept run is every program\'s', W_OF, "  return kept && kept.week === week && kept.key === key ? kept.id : null;"],
  [RW, 'a kept run is every week\'s', W_OF, "  return kept && kept.prog === prog && kept.key === key ? kept.id : null;"],
  [RW, 'a kept run is every day\'s', W_OF, "  return kept && kept.prog === prog && kept.week === week ? kept.id : null;"],
  [RW, 'at launch junk is left in the store', "  if (!kept) { clearRunDay(store); return; }", "  if (!kept) return;"],
  [RW, 'at launch a run whose program is gone stays kept', "  if (!programs.some((p) => p && p.id === kept.prog)) { clearRunDay(store); return; }\n", ""],
  [RW, 'at launch a run whose file is gone stays kept', W_SETTLE, "    if (now && now.id === kept.id && runs.some((r) => r.id === kept.id)) clearRunDay(store);"],
  [RW, 'at launch a late answer lets go of a newer run', W_SETTLE, "    if (now && !runs.some((r) => r.id === kept.id)) clearRunDay(store);"],
  [RW, 'at launch every kept run is let go', W_SETTLE, "    clearRunDay(store);"],
  // ── Save to the day ──
  [RW, 'Save reads the engine\'s dose alone, not the hand log\'s', "  const dose = doseFromCardio(cardio);\n  const fields", "  const dose = (cardio && cardio.dose) || null;\n  const fields"],
  [RW, 'Save writes a run with nothing to log', "  if (!fields) return false;\n", "  if (!fields) return true;\n"],
  [RW, 'Save leaves a swapped day on its other sport', "  if (on && on !== 'run') e = parkSport(s, on, 'run');\n", ""],
  [RW, 'Save leaves the form\'s fields as they were', "  for (const node of Object.keys(nodes)) nodes[node] = got[node.slice('log_'.length)] ?? '';\n", ""],
  [RW, 'Save stores the slider\'s start as the effort', W_FORM, "    rpe: effort === null ? String(e['rpe'] || 5) : String(effort),\n    touched: true,\n    notes: String(e['notes'] || ''),"],
  [RW, 'Save never stores the effort', W_FORM, "    rpe: effort === null ? String(e['rpe'] || 5) : String(effort),\n    touched: false,\n    notes: String(e['notes'] || ''),"],
  [RW, 'Save stores another effort than the one set', W_FORM, "    rpe: String(e['rpe'] || 5),\n    touched: effort !== null,\n    notes: String(e['notes'] || ''),"],
  [RW, 'Save drops the day\'s note', W_FORM, "    rpe: effort === null ? String(e['rpe'] || 5) : String(effort),\n    touched: effort !== null,\n    notes: '',"],
  [RW, 'Save credits the run to another sport', "    wrap: { planned: 'run', active: 'run' },", "    wrap: { planned: 'run', active: 'bike' },"],
  [RW, 'Save is a draft, not a commit', "  persistLog(s, form, dose, true, now, id);", "  persistLog(s, form, dose, false, now, id);"],
  [RW, 'Save derives nothing', "  persistLog(s, form, dose, true, now, id);", "  persistLog(s, form, null, true, now, id);"],
  [RW, 'Save does not name the run\'s file', "  persistLog(s, form, dose, true, now, id);", "  persistLog(s, form, dose, true, now);"],
  // ── The hand log's writer and the park (sheet-writes.ts) ──
  [SW, 'the run\'s file id is not kept through a later edit', S_KEEP, "  const _keepGps = runGps || null;"],
  [SW, 'Save\'s file id is not written', S_KEEP, "  const _keepGps = (logs[key] && logs[key]!['run_gps']) || null;"],
  [SW, 'an older id wins over the one Save names', S_KEEP, "  const _keepGps = (logs[key] && logs[key]!['run_gps']) || runGps || null;"],
  [SW, 'the file id never reaches the entry', "  if (_keepGps) logs[key]!['run_gps'] = _keepGps;\n", ""],
  [SW, 'a swap leaves the file id on the entry', S_OUT, "    if (leaving === 'run' && e['run_gps']) { out['run_gps'] = String(e['run_gps']); }"],
  [SW, 'a swap drops the file id', S_OUT, "    if (leaving === 'run' && e['run_gps']) { delete e['run_gps']; }"],
  [SW, 'a swap does not park the file id', S_OUT, ""],
  [SW, 'the swap back does not bring the file id home', S_BACK, ""],

  // ── What a run card's screen adds to the recorder's rules (recording-rules.ts, recorder-screen.ts) ──
  [RR, 'a kept run is read while the module records', "    if (s.recording && s.id) return;\n    gps.read(\n      id,", "    gps.read(\n      id,"],
  [RR, 'a kept run for another day is opened', "  const id = runOfDay(d.store, at.prog, at.week, at.key);", "  const kept0 = readRunDay(d.store); const id = kept0 ? kept0.id : null;"],
  [RR, 'a kept run is opened with no id on the screen', R_READ, "      (text) => { st.lines = parseRecording(text); st.message = ''; d.draw(); },\n      () => { clearRunDay(d.store); d.draw(); },"],
  [RR, 'a kept run is opened with no lines', R_READ, "      (text) => { st.runId = id; st.message = ''; d.draw(); },\n      () => { clearRunDay(d.store); d.draw(); },"],
  [RR, 'a kept run is opened under an old message', R_READ, "      (text) => { st.runId = id; st.lines = parseRecording(text); d.draw(); },\n      () => { clearRunDay(d.store); d.draw(); },"],
  [RR, 'a kept run whose file is gone stays kept', R_READ, "      (text) => { st.runId = id; st.lines = parseRecording(text); st.message = ''; d.draw(); },\n      () => { d.draw(); },"],
  [RR, 'the card\'s screen does not open the recorder', "  recorderOpened(st, d);\n  const gps = d.gps;", "  const gps = d.gps;"],
  [RR, 'a live run is kept before the module names it', "  if (st.live && st.runId) keepRunDay(d.store, { id: st.runId, ...here(d) });", "  if (st.live) keepRunDay(d.store, { id: st.runId || 'run-0', ...here(d) });"],
  [RR, 'a finished run on the screen is kept again', "  if (st.live && st.runId) keepRunDay(d.store, { id: st.runId, ...here(d) });", "  if (st.runId) keepRunDay(d.store, { id: st.runId, ...here(d) });"],
  [RR, 'a live run is never kept', "  if (st.live && st.runId) keepRunDay(d.store, { id: st.runId, ...here(d) });", ""],
  [RR, 'a run is kept under the wrong week', "week: d.session.week, key: d.session.dayKey });", "week: d.session.week + 1, key: d.session.dayKey });"],
  [RR, 'Minimize lets the run go of its day', "  if (!st.live && st.runId) clearRunDay(d.store);\n  d.closed();", "  if (st.runId) clearRunDay(d.store);\n  d.closed();"],
  [RR, 'Back from a summary keeps the run on its day', "  if (!st.live && st.runId) clearRunDay(d.store);\n  d.closed();", "  d.closed();"],
  [RR, 'Back does not close', "  if (!st.live && st.runId) clearRunDay(d.store);\n  d.closed();", "  if (!st.live && st.runId) clearRunDay(d.store);"],
  [RR, 'Save saves a run still going', "  if (st.live || !st.runId) return;", "  if (!st.runId) return;"],
  [RR, 'Save with nothing to log says nothing', "    st.message = RECORDING_COPY.nothing;\n    d.draw();\n    return;", "    d.draw();\n    return;"],
  [RR, 'Save with nothing to log closes', "    st.message = RECORDING_COPY.nothing;\n    d.draw();\n    return;", "    st.message = RECORDING_COPY.nothing;\n    d.draw();"],
  [RR, 'Save with nothing to log does not draw', "    st.message = RECORDING_COPY.nothing;\n    d.draw();\n    return;", "    st.message = RECORDING_COPY.nothing;\n    return;"],
  [RR, 'Save takes the elapsed time', "{ movingS: run.movingS, distanceM: run.distanceM }", "{ movingS: run.elapsedS + 1, distanceM: run.distanceM }"],
  [RR, 'Save drops the effort', "{ movingS: run.movingS, distanceM: run.distanceM }, effort, st.runId, now)", "{ movingS: run.movingS, distanceM: run.distanceM }, null, st.runId, now)"],
  [RR, 'a saved run stays kept', R_SAVE, "  d.left({ toast: 'Saved to ' + d.day.dayName + '.', logged: here(d) });"],
  [RR, 'Save does not close', R_SAVE, "  clearRunDay(d.store);"],
  [RR, 'Save\'s toast names no day', R_SAVE, "  clearRunDay(d.store);\n  d.left({ toast: 'Saved.', logged: here(d) });"],
  [RR, 'Save does not say which day was logged', R_SAVE, "  clearRunDay(d.store);\n  d.left({ toast: 'Saved to ' + d.day.dayName + '.', logged: null });"],
  [RR, 'a deleted run stays kept', R_DEL, "{ ...d, deleted: () => { d.left({ toast: RECORDING_COPY.deleted, logged: null }); } }"],
  [RR, 'Delete does not close', R_DEL, "{ ...d, deleted: () => { clearRunDay(d.store); } }"],
  [RR, 'Delete is judged as a logged run', R_DEL, "{ ...d, deleted: () => { clearRunDay(d.store); d.left({ toast: RECORDING_COPY.deleted, logged: here(d) }); } }"],
  [RR, 'Delete does not ask', "}, 'delete');", "}, 'share');"],
  [SC, 'the recorder does not tell the screen a run was deleted', "          if (d.deleted) d.deleted();\n", ""],
  [RR, 'the door: the same day\'s kept run asks the module', R_DOOR, "  if (!kept) { open(); return; }"],
  [RR, 'the door: another program\'s day is the same day', R_DOOR, "  if (!kept || (kept.week === at.week && kept.key === at.key)) { open(); return; }"],
  [RR, 'the door: another week\'s day is the same day', R_DOOR, "  if (!kept || (kept.prog === at.prog && kept.key === at.key)) { open(); return; }"],
  [RR, 'the door: another day of the week is the same day', R_DOOR, "  if (!kept || (kept.prog === at.prog && kept.week === at.week)) { open(); return; }"],
  [RR, 'the door: any recording run blocks it', R_GOING, "    if (s.recording) say(stillGoing(kept.key));\n    else open();"],
  [RR, 'the door: a kept run that is over blocks it', R_GOING, "    if (s.id === kept.id || !s.recording) say(stillGoing(kept.key));\n    else open();"],
  [RR, 'the door: it opens over another day\'s live run', R_GOING, "    open();"],
  [RR, 'the door: it says so and opens too', R_GOING, "    if (s.recording && s.id === kept.id) say(stillGoing(kept.key));\n    open();"],
  [RR, 'the door\'s words', "'’s run is still going.'", "'’s run is going.'"],

  // ── The drawing and the wiring (RecordingScreen.tsx) ──
  [RS, 'Back does not go to its rule', "onPress={() => recordingBack(st, d)}", "onPress={() => d.closed()}"],
  [RS, 'Save goes to the recorder\'s own press', V_PRESS, "    if (b === 'delete') recordingDelete(st, d);\n    else recorderPress(st, d, b as never);"],
  [RS, 'Delete goes to the recorder\'s own press', V_PRESS, "    if (b === 'save') recordingSave(st, d, effort, Date.now());\n    else recorderPress(st, d, b);"],
  [RS, 'Save is handed no effort', V_PRESS, "    if (b === 'save') recordingSave(st, d, null, Date.now());\n    else if (b === 'delete') recordingDelete(st, d);\n    else recorderPress(st, d, b);"],
  [RS, 'Back is drawn on a summary that saves', "          {view.back !== null && (", "          {(view.back !== null || true) && ("],
  [RS, 'the chip is drawn with location off', "          {view.gps !== '' && (", "          {(view.gps !== '' || true) && ("],
  [RS, 'the workout is not drawn above the clock', "        {rec.workout && <View testID=\"rec-workout\" style={s.workout}><Cardio c={rec.workout} p={p} /></View>}\n", ""],
  [RS, 'the guard is not drawn', "          {view.guard && <Guard g={view.guard} p={p} />}\n", ""],
  [RS, 'Totals only is always drawn', "          {view.totalsOnly && (", "          {(view.totalsOnly || true) && ("],
  [RS, 'the empty splits line shows over rows', "{view.splits.length === 0 && <Text testID=\"rec-nosplits\"", "{view.splits.length >= 0 && <Text testID=\"rec-nosplits\""],
  [RS, 'the Effort card shows before the run is over', "          {view.finished && (", "          {(view.finished || true) && ("],
  [RS, 'Ran without the phone? is always offered', "        {offersHandLog(st, heading) && (", "        {(offersHandLog(st, heading) || true) && ("],
  [RS, 'Ran without the phone? goes nowhere', "<Pressable testID=\"rec-nophone\" accessibilityRole=\"button\" onPress={onHandLog} style={s.nophone}>", "<Pressable testID=\"rec-nophone\" accessibilityRole=\"button\" style={s.nophone}>"],
  [RS, 'the screen draws the test bench\'s view', "const view = recordingView(st.lines, { auth: st.auth, lastFix: st.lastFix, live: st.live, now }, d.day);", "const view = recordingView(st.lines, { auth: st.auth, lastFix: st.lastFix, live: false, now }, d.day);"],
  [RS, 'Save\'s label is the button\'s own', "{b === 'save' ? view.saveLabel : RECORDING_LABEL[b]}", "{b === 'save' ? 'Save' : RECORDING_LABEL[b]}"],
  [RS, 'a waiting Start can be pressed', "    if (b === 'start' && view.startOff) {\n              return <View key={b} testID=\"rec-start\"", "    if (b === 'start' && view.startOff && false) {\n              return <View key={b} testID=\"rec-start\""],
  [RS, 'the effort starts set', "const [effort, setEffort] = useState<number | null>(null);", "const [effort, setEffort] = useState<number | null>(5);"],
  [RS, 'an unset effort reads as 5', "{effort === null ? RECORDING_COPY.effortUnset : String(effort)}", "{effort === null ? '5' : String(effort)}"],
  [RS, 'the slider does not set the effort', "value={effort === null ? 5 : effort} onChange={setEffort} />", "value={effort === null ? 5 : effort} onChange={() => {}} />"],
  [RS, 'the run\'s day has no name', V_DAY, "  return { dayName: '', kind, race: /RACE DAY/.test(kind), dose: doseFromCardio(rec.cardio) };"],
  [RS, 'Race Day is not known', V_DAY, "  return { dayName: DAY_NAME[rec.key] || '', kind, race: false, dose: doseFromCardio(rec.cardio) };"],
  [RS, 'the run\'s dose is not read', V_DAY, "  return { dayName: DAY_NAME[rec.key] || '', kind, race: /RACE DAY/.test(kind), dose: null };"],
  [RS, 'the run\'s kind is not read', "  const kind = (rec.cardio && rec.cardio.subtype) || '';", "  const kind = '';"],
  [RS, 'Save writes to another day', "      session: { store, prog: rec.prog, week: rec.week, dayKey: rec.key },", "      session: { store, prog: rec.prog, week: rec.week, dayKey: 'mon' },"],
  [RS, 'Save is handed no cardio', "      cardio: rec.cardio,\n      day: recordDay(rec),", "      cardio: null,\n      day: recordDay(rec),"],
  [RS, 'a draw does not keep the run with its day', "draw: () => { recordingKept(st, d); if (shown.current) setDraws((n) => n + 1); },", "draw: () => { if (shown.current) setDraws((n) => n + 1); },"],
  [RS, 'an answer after the screen has gone draws', "draw: () => { recordingKept(st, d); if (shown.current) setDraws((n) => n + 1); },", "draw: () => { recordingKept(st, d); setDraws((n) => n + 1); },"],
  [RS, 'it opens by the test bench\'s rule', "    recordingOpened(st, d);\n    const tick", "    recorderResync(st, d);\n    const tick"],
  [RS, 'the run is not read back when the app returns', "if (s === 'active') recorderResync(st, d); });", "if (s === 'active') d.draw(); });"],
  [RS, 'the channel stays open as it goes', "      gps.quiet();\n      recorderGone(d);", "      recorderGone(d);"],
  [RS, 'Delete asks no question', "ask: (text, yes) => Alert.alert(ASK_TITLE, text, [{ text: 'Cancel', style: 'cancel' }, { text: 'OK', onPress: yes }]),", "ask: (_text, yes) => yes(),"],
  [RS, 'the ring is filled from the right', "transform=\"rotate(-90 100 100)\" />", "/>"],
  [RS, 'the ring is always full', "strokeDasharray={[view.ring * RING.round, RING.round]}", "strokeDasharray={[RING.round, RING.round]}"],
  [RS, 'the ring\'s size', "const RING = { size: 200, r: 88, line: 12, round: 2 * Math.PI * 88 } as const;", "const RING = { size: 180, r: 78, line: 12, round: 2 * Math.PI * 78 } as const;"],
  [RS, 'the clock does not dim', "<View style={[s.clock, view.dim && s.dim]}>", "<View style={[s.clock]}>"],
  [RS, 'the pill is signal when ready', V_PILL, "  if (state === 'recording' || state === 'ready') return { bg: 'rgba(' + p.signalRgb + ',0.18)', fg: p.signal };\n  if (state === 'finished') return { bg: tint(p.green, 0.15), fg: p.green };\n  return { bg: p.border, fg: state === 'paused' ? p.text : p.muted };"],
  [RS, 'the pill is quiet when finished', V_PILL, "  if (state === 'recording') return { bg: 'rgba(' + p.signalRgb + ',0.18)', fg: p.signal };\n  if (state === 'ready') return { bg: tint(p.green, 0.15), fg: p.green };\n  return { bg: p.border, fg: state === 'paused' ? p.text : p.muted };"],
  [RS, 'the paused pill is muted', V_PILL, "  if (state === 'recording') return { bg: 'rgba(' + p.signalRgb + ',0.18)', fg: p.signal };\n  if (state === 'ready' || state === 'finished') return { bg: tint(p.green, 0.15), fg: p.green };\n  return { bg: p.border, fg: p.muted };"],
  [RS, 'the live dot moves under Reduce Motion', "    if (calm) return;\n    const loop", "    const loop"],
  [RS, 'the live row has no dot', "          {row.live && <Pulse color={p.signal} calm={calm} />}\n", ""],
  [RS, 'a guard with no ceiling draws its ceiling mark', "        {g.capAt !== null && <View", "        {<View"],
  [RS, 'a guard with no pace draws its mark', "        {g.mark !== null && <View testID=\"rec-guard-mark\"", "        {<View testID=\"rec-guard-mark\""],
  [RS, 'the size: the clock', "  time: { fontFamily: DISPLAY, fontSize: 54,", "  time: { fontFamily: DISPLAY, fontSize: 56,"],
  [RS, 'the size: the name', "  title: { fontFamily: DISPLAY, fontSize: 30,", "  title: { fontFamily: DISPLAY, fontSize: 28,"],
  [RS, 'the size: Back\'s pill', "  back: { height: 40,", "  back: { height: 44,"],
  [RS, 'the size: a card\'s corners', "  card: { borderRadius: 24 },", "  card: { borderRadius: 20 },"],
  [RS, 'the size: the band', "  bar: { flexDirection: 'row', height: 12,", "  bar: { flexDirection: 'row', height: 10,"],
  [RS, 'the size: a split\'s row', "  rowCols: { minHeight: 48 },", "  rowCols: { minHeight: 44 },"],
  [RS, 'the size: the glowing button', "  prime: { flex: 1, height: 56,", "  prime: { flex: 1, height: 52,"],
  [RS, 'the size: the outline button', "  ghost: { flex: 1, height: 56,", "  ghost: { flex: 1, height: 52,"],
  [RS, 'a weight Helvetica Neue does not have', "  pillText: { fontFamily: DISPLAY, fontSize: 14, fontWeight: '700', lineHeight: 19 },", "  pillText: { fontFamily: DISPLAY, fontSize: 14, fontWeight: '800', lineHeight: 19 },"],
  [RS, 'the look: the top row shrinks without Back', "  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 },", "  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },"],
  [RS, 'the look: the state pill\'s line', "fontWeight: '700', lineHeight: 19 },", "fontWeight: '700', lineHeight: 17 },"],
  [RS, 'the look: the name in its line', "marginTop: 2, paddingTop: 3.7, marginBottom: -3.7 },", "marginTop: 2 },"],
  [RS, 'the look: the clock in its line', "lineHeight: 51.3, paddingTop: 5.7, marginBottom: -5.7,", "lineHeight: 51.3,"],
  [RS, 'the look: a figure under its label', "marginTop: 4, paddingTop: 3.6, marginBottom: -2.3,", "marginTop: 4,"],
  [RS, 'the look: under the guard\'s head', "alignItems: 'baseline', marginBottom: 1.3 },", "alignItems: 'baseline' },"],
  [RS, 'the look: over the guard\'s line', "  guardLine: { marginTop: 9.3 },", "  guardLine: { marginTop: 8 },"],
  [RS, 'the look: under the splits\' heading', "  colsHead: { paddingBottom: 9.4 },", "  colsHead: { paddingBottom: 8 },"],
  [RS, 'the look: the empty splits line', "paddingTop: 11, paddingBottom: 15.1 },", "paddingTop: 10, paddingBottom: 14 },"],
  [RS, 'the look: under the slider\'s ends', "paddingHorizontal: 20, paddingBottom: 19.4 },", "paddingHorizontal: 20, paddingBottom: 18 },"],
  [RS, 'the look: the slider\'s room', "  sliderRow: { flexDirection: 'row', marginTop: -9, marginBottom: -7 },", "  sliderRow: { flexDirection: 'row' },"],
  // ── The opening, This Week, the app, the hand log's slider ──
  [OP, 'Save and Delete\'s toast lands before the close', O_BODY, "      onClose={() => way.current.close()}\n      onLeave={(after) => { way.current.onAfter(after); way.current.close(); }}\n      onHandLog={() => way.current.close(way.current.rec.handLog)} />"],
  [OP, 'Save and Delete close with nothing after', O_BODY, "      onClose={() => way.current.close()}\n      onLeave={() => way.current.close()}\n      onHandLog={() => way.current.close(way.current.rec.handLog)} />"],
  [OP, 'Ran without the phone? opens no hand log', O_BODY, "      onClose={() => way.current.close()}\n      onLeave={(after) => way.current.close(() => way.current.onAfter(after))}\n      onHandLog={() => way.current.close()} />"],
  [OP, 'the opening draws the test bench\'s screen', "    <RecordingScreen palette={p} gps={gps} store={store} rec={rec} calm={calm}", "    <RecordingScreen palette={p} gps={gps} store={store} rec={rec} calm={false}"],
  [WEEK, 'Record run carries no cardio', K_REC, "handLog: () => openSheet(week, key, head), prog: prog as unknown as DeckProgram, cardio: null }, from);"],
  [APP, 'the kept run is not read at launch', "  useEffect(() => { settleRunDay(phoneStore, GPS); }, []);\n", ""],
  [APP, 'Save says no toast', A_AFTER, "onAfter={(after) => { if (after.logged) logged(after.logged.prog, after.logged.week, after.logged.key); }} />"],
  [APP, 'a saved run is not judged for the mile nudge', A_AFTER, "onAfter={(after) => { say(after.toast); }} />"],
  [APP, 'Record run opens without its door', A_DOOR, "onRecord={GPS ? (rec, from) => setRecord({ rec, from }) : null}"],
  [APP, 'the recorder is handed no store', "<RecordOpening palette={p} gps={GPS} store={phoneStore} rec={record.rec}", "<RecordOpening palette={p} gps={GPS} store={null as never} rec={record.rec}"],
  [SS, 'the hand log\'s slider loses its name', "<Slider testID=\"sheet-slider\" p={p}", "<Slider testID=\"slider\" p={p}"],
  [SS, 'the hand log\'s slider reads Effort', "testID, label = 'How hard was it, 1 to 10' }", "testID, label = 'Effort, 1 to 10' }"],
  // Three rules that left the test bench's list with the run card's pieces (native-run-recorder_breaks.mjs).
  [RS, 'the hand log link reads other words', "{RECORDER_COPY.noPhone}", "{'Log by hand'}"],
  [RS, 'the hand log link is short of 44', "nophone: { alignSelf: 'center', minHeight: 44,", "nophone: { alignSelf: 'center', minHeight: 30,"],
  [RS, 'the hand log link is not underlined', ", textDecorationLine: 'underline' },", " },"],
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
  say.push('# The Expo app\'s recording screen: a break per rule, and the test files each turns red');
  say.push('');
  say.push('Written by `node tests/measure/native-recording-screen_breaks.mjs` (read-only here; each break is made in a copy of the tree and put back).');
  say.push('');
  say.push('- The fast files, run on each break: ' + line(FAST) + '. Unbroken, they hold ' + clean.fast + ' tests and all pass.');
  say.push('- The screen has no sweep: Save to the day is one write, held against the hand log\'s on real programs in the integration file.');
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
  // A break run again later replaces its earlier row (a part named after the others wins).
  const byN = new Map();
  for (const x of parts) for (const r of x.rows) byN.set(r[0], r);
  const rows = [...byN.values()];
  if (rows.length !== BREAKS.length) throw new Error('the parts hold ' + rows.length + ' breaks of ' + BREAKS.length);
  const say = report(rows, parts[0].clean);
  writeFileSync(join(HERE, 'native-recording-screen_breaks.md'), say.join('\n') + '\n');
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
if (!only && !part && !onlyFile) writeFileSync(join(HERE, 'native-recording-screen_breaks.md'), say.join('\n') + '\n');
console.log(say.slice(-1)[0]);
