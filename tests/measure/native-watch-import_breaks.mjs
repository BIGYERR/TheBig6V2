// native-watch-import: when one rule of the Expo app's watch import is broken, which test files go red?
// Read-only on this checkout (measure). Each break changes one rule in a copy of the tree: a rule of core's
// (core/src/watch/import.ts: the phone's date, the program day, which sessions are filled, the sum), of what is kept
// (frontends/native/src/watch-import/watch-store.ts), of where a run goes (watch-rules.ts), of the writes
// (watch-writes.ts), of the read (watch-read.ts), of what Health is asked (health-bridge.ts, health.ts), of the
// block's words (your-watch-model.ts), of its drawing (YourWatch.tsx, FromWatch.tsx), of Save on a card the watch
// filled (run-recorder/record-writes.ts), of the config (app.config.js), or of the wiring (App.tsx, bugs/Bugs.tsx,
// this-week/ThisWeek.tsx). The fast files are run on each; the files and tests that turn red are counted. A break no
// file turns red on is a rule no test holds. The import has no sweep: its writes are the hand log's own, which the
// session sheet's and the cardio sheet's lists hold.
//
// Usage: node tools/tree-at.mjs --working <scratch>/tree     (a copy of this checkout, the tests' packages alone)
//        node tests/measure/native-watch-import_breaks.mjs <scratch>/tree [--only <text in a break's name>] [--file <the end of a source file's path>]
//        (writes tests/measure/native-watch-import_breaks.md here; each file of the copy is put back after its break)
// It runs in parts from its first run, each in a copy of its own, at once:
//        node tests/measure/native-watch-import_breaks.mjs <scratch>/tree1 --part 0/4 --json <scratch>/part0.json
//        (and 1/4, 2/4, 3/4 on three more copies), then
//        node tests/measure/native-watch-import_breaks.mjs --merge <scratch>/part0.json <scratch>/part1.json ...
// A break run again alone (--only <text> --json <file>) is merged after the parts and replaces its earlier row.
// Before a list written in an earlier session runs again, it is read against the code as it stands, with no copy:
//        node tests/measure/native-watch-import_breaks.mjs --check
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
if (!tree && !merging && !checking) { console.error('usage: node tests/measure/native-watch-import_breaks.mjs <a tools/tree-at.mjs --working copy> [--only <text>] [--part k/n --json <file>] | --merge <files> | --check'); process.exit(2); }
const only = arg('--only');
const onlyFile = arg('--file');
const part = arg('--part') ? arg('--part').split('/').map(Number) : null;
const TESTS = tree ? join(tree, 'tests') : '';
const FAST = ['unit/coros-sign-in.test.ts', 'unit/watch-import.test.ts', 'unit/native-watch-import.test.ts', 'integration/native-watch-import.test.ts', 'unit/native-shell.test.ts', 'unit/native-run-recorder.test.ts', 'unit/native-testflight.test.ts'];
const N = 'frontends/native/src/';
const CI = 'core/src/watch/import.ts', CC = 'core/src/watch/coros.ts';
const WS = N + 'watch-import/watch-store.ts', WR = N + 'watch-import/watch-rules.ts', WW = N + 'watch-import/watch-writes.ts';
const CA = N + 'watch-import/coros-account.ts', RD = N + 'watch-import/watch-read.ts', HB = N + 'watch-import/health-bridge.ts', HF = N + 'watch-import/health.ts';
const YM = N + 'watch-import/your-watch-model.ts', YW = N + 'watch-import/YourWatch.tsx', FW = N + 'watch-import/FromWatch.tsx';
const SAVE = N + 'run-recorder/record-writes.ts', CFG = 'frontends/native/app.config.js';
const APP = N + 'App.tsx', BUGS = N + 'bugs/Bugs.tsx', WEEK = N + 'this-week/ThisWeek.tsx';
const PKG = 'frontends/native/package.json', IOS = 'frontends/native/scripts/ios.mjs', TF = 'frontends/native/scripts/testflight.mjs';

// ── Texts broken more than one way ──
const C_DAY = "  return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate());";
const C_BEFORE = "  if (!start || !day || day < start) return null;";
const C_KEYS = "const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;";
const C_BLOCK = "const BLOCK_NAME = /^(Short Interval|Long Interval|Continuous High Intensity|Benchmark Run)/;";
const C_KIND = "  if (dose.k !== 'time' && dose.k !== 'dist') return false;";
const C_FAMILY = "  return dose.key !== 'chi' && dose.key !== 'bench' && dose.key !== 'int';";
const C_SUM = "  for (const r of runs) { seconds += r.seconds; metres += r.metres; }";
const C_REST_MINS = "  const mins = Number((Math.round(seconds) / 60).toFixed(2));";
const C_REST_DIST = "  const dist = Number((metres / METRES_PER_MILE).toFixed(2));";
const C_REST = "  return mins > 0 && dist > 0 ? { mins, dist } : null;";
const C_READS = "  return watchMade(run, source) && watchDate(run.startMs) >= since;";
// Every watch on the pick (Amendment 3, 2026-12-13): the rule each watch is read by.
const C_NAME = "  return fold(run.source) === w;";
const C_FOLD = "const fold = (s: string | undefined): string => (s || '').trim().toLowerCase();";
const C_APPLE = "  if (w === 'apple watch') return /^Watch/.test(run.device || '');";
const C_GARMIN = "  if (w === 'garmin') return run.app === GARMIN_APP || GARMIN_NAMES.includes(fold(run.source));";
const H_RUN = "    ...(app ? { app } : {}),\n    ...(device ? { device } : {}),";

const S_KEEP = "export const WATCH_KEEP = { runs: 30, ids: 400 } as const;";
const S_SINCE = "      since: typeof v.since === 'string' && v.since !== '' ? v.since : null,";
const S_SOURCE = "      source: typeof v.source === 'string' && v.source !== '' ? v.source : WATCH_SOURCE,";
const S_LAST = "      last: typeof v.last === 'string' && v.last !== '' ? v.last : null,";
const S_IDS = "      ids: Array.isArray(v.ids) ? v.ids.filter((x): x is string => typeof x === 'string') : [],";
const S_RUNS = "      runs: Array.isArray(v.runs) ? v.runs.filter(isRecord).map((r) => ({ ...r, told: !!r.told })) : [],";
const S_ISREC = "    && (v.to === 'card' || v.to === 'rest' || v.to === 'none') && typeof v.at === 'number';";
const S_CUT_IDS = "    ids: state.ids.slice(-WATCH_KEEP.ids),";
const S_CUT_RUNS = "    runs: state.runs.slice(0, WATCH_KEEP.runs),";
const S_OF = "  return state.runs.find((r) => r.to === to && r.prog === prog && r.week === week && r.key === key) || null;";
const S_FIELDS = "export const RUN_FIELDS = ['run_dist', 'run_pace', 'run_mins', 'run_reps', 'run_rep_time'] as const;";
const S_ARE = "  return RUN_FIELDS.every((f) => held(entry[f]) === held(fields[f]));";
const S_REST = "  return n(r.mins) === n(wrote['mins']) && n(r.dist) === n(wrote['dist']);";
const S_FROM = "  return !!r && runFieldsAre(entry, r.wrote);";
const S_UNTOLD = "  return state.runs.filter((r) => !r.told && r.to !== 'none');";
const S_MARK = "  if (n) writeWatch(store, { ...state, runs: state.runs.map((r) => (r.told ? r : { ...r, told: true })) });";

const R_RESTREC = "  return r && typeof r === 'object' && (+(r.mins as number) > 0 || +(r.dist as number) > 0) ? r : null;";
const R_RESTHELD = "      if (!(f.earlier && f.earlier.to === 'rest' && restRunIs(restRunOf(entry), f.earlier.wrote))) return none('logged');";
const R_RESTOUT = "    return rec ? { to: 'rest', seconds: total.seconds, metres: total.metres, rec, over } : none('noRun');";
const R_SPORT = "  if (!c || String(c.type || '').toLowerCase() !== 'run') return none('noRun');";
const R_SWAP = "  if (on && on !== 'run') return none('noRun');";
const R_SKIP = "  if (f.skipped) return none('skipped');";
const R_FILLS = "  if (!watchFills(dose, c.subtype)) return none('splits');";
const R_LOGGED = "  if (cardioEntryLogged(entry as never, 'run')) {";
const R_OWN = "    if (f.earlier && f.earlier.to === 'card' && runFieldsAre(entry, f.earlier.wrote)) { total = watchSum([f.earlier, run]); over = 'watch'; }";
const R_PHONE = "    else if (entry['run_gps'] && f.phone && runFieldsAre(entry, f.phone as unknown as Record<string, string>)) over = 'phone';";
const R_OUT = "  return fields ? { to: 'card', seconds: total.seconds, metres: total.metres, fields, over } : none('noRun');";

const W_ON = "  if (!at || dayBeforeStart(prog as never, at.week, at.key)) return null;";
const W_SKIPDAY = "  if (dayStatus(store, prog.id, week, key) === 'skipped') return true;";
const W_SKIPPART = "  return !!(parts && parts['run']);";
const W_FRESH = "    .filter((r) => watchReads(r, state.source, state.since!) && !seen.has(r.id) && r.seconds > 0 && r.metres > 0)";
const W_ONCE = "    .filter((r) => (got.has(r.id) ? false : (got.add(r.id), true)))";
const W_ORDER = "    .sort((a, b) => a.startMs - b.startMs);";
const W_FORM = "  const form: LogForm = { rpe: String(e['rpe'] || 5), touched: false, notes: String(e['notes'] || ''), nodes, wrap: { planned: 'run', active: 'run' } };";
const W_RESTREC = "  rl['run'] = o; e['restLog'] = rl; e['week'] = week; e['ts'] = now;";
const W_BASE = "    ({ ids, date, seconds, metres, prog: at && prog ? prog.id : null, week: at ? at.week : null, key: at ? at.key : null, to: 'none', at: now, told: true });";
const W_FACTS_PHONE = "      phone: gps && day && day.cardio ? runLogFields(gps.movingS, gps.distanceM, doseFromCardio(day.cardio) as RunDose | null) : null,";
const W_MADE = "    made.push({ ...base([...added, ...ids], date, put.seconds, put.metres, at), to: put.to, wrote, told: false });";
const W_KEPT = "  writeWatch(store, { ...state, last: today, ids: [...state.ids, ...fresh.map((r) => r.id)], runs: [...made, ...kept] });";

const D_BACK = "  return back > from ? back : from;";
const D_READ = "  const read: WatchRun[] | null = await d.health.runs(readFrom(state.since, d.now()), new Date(d.now()));";
const D_LOOK = "    if (d.covered()) { d.later(look, WATCH_TELL_MS); return; }";
const D_PHONE = "  if (d.gps) for (const id of phoneIdsFor(d.store, prog, runs)) phone[id] = await phoneRun(d.gps, id);";
const D_AGAIN = "    if (busy) { again = true; return; }";
const D_DONE = "      if (again) { again = false; run(); }";

const H_READS = "export const HEALTH_READS = ['HKWorkoutTypeIdentifier', 'HKQuantityTypeIdentifierDistanceWalkingRunning', 'HKWorkoutRouteTypeIdentifier'] as const;";
const H_ENTRIES = "      filter: { date: { startDate: w.startDate, endDate: w.endDate, strictStartDate: true, strictEndDate: true } }, unit: 'm', limit: 0,";
const H_QUERY = "        found = await calls.queryWorkoutSamples({ filter: { workoutActivityType: RUNNING, date: { startDate: from, endDate: to } }, limit: 0, ascending: true });";
const H_SORT = "      return runs.filter((r) => r.startMs >= from.getTime()).sort((a, b) => a.startMs - b.startMs);";

const M_OFF = "  if (!setUp(state.since, asked)) return { note: WATCH_COPY.off, button: WATCH_COPY.setUp, runs: [] };";
const M_FOUND = "  const found = check && check.found > 0 ? WATCH_COPY.found(check.found) : runs.length ? '' : WATCH_COPY.waiting;";
const M_BLOCK = "  return { note: state.source + WATCH_COPY.via + found, button: WATCH_COPY.open, runs };";
const M_HEAD = "  return watchDay(r.date) + ' · ' + +(r.metres / METRES_PER_MILE).toFixed(2) + ' mi · ' + clock(r.seconds);";

const A_COVER = "  coveredRef.current = !!pop || !!toast;";
const A_WROTE = "    () => { setWrites((n) => n + 1); tellWatch(); },";
const A_START = "    readHealth();\n    tellWatch();\n    const stop = HEALTH.watch(readHealth);";
const A_FRONT = "    const front = AppState.addEventListener('change', (s) => { if (s === 'active') { readHealth(); tellWatch(); } });";
const A_ALLOWED = "    if (ok) { setWatchOn(true); setHealthAsked(true); setWrites((n) => n + 1); }";
const A_GUARD = "    if (!HEALTH || !readHealth || !watchOn || healthAsked !== true) return;";
const A_ASKED = "  useEffect(() => { if (HEALTH) HEALTH.asked().then(setHealthAsked, () => setHealthAsked(false)); }, []);";
const A_BUGS = "          onWatch={HEALTH ? allowHealth : null} watchAsked={healthAsked !== false}";
const B_BLOCK = "        {onWatch && <YourWatch palette={p} store={store} asked={watchAsked} />}\n";
const K_LINE = "        {k.done && k.kind === 'run' && <FromWatch week={k.week} dayKey={k.key} palette={p} />}";
const Y_READ = "  const b = watchBlock(state, asked, setup.check);";
// The block is a card on the Profile page since D298 (docs/decisions/profile-page.md): its button is an ink pill, its word a line of its own.
const Y_OPEN = "      <Pressable testID=\"watch-open\" accessibilityRole=\"button\" onPress={() => setup.open('bugs')} style={({ pressed }) => [s.go, { backgroundColor: p.accent }, pressed && s.sunk]}>";
const Y_WORD = "        <Text style={[s.goText, { color: p.onInk }]}>{b.button}</Text>";
const F_SHOWS = "  if (!useContext(WatchContext).shows(week, dayKey)) return null;";
const V_KEEP = "  if (fromWatch(readWatch(s.store), s.prog.id, s.week, s.dayKey, e)) Object.assign(nodes, nodesOf(drawn));";
const G_SIGN = "    ...(LOCAL ? ['CODE_SIGN_IDENTITY=-', 'CODE_SIGNING_REQUIRED=NO'] : ['CODE_SIGNING_ALLOWED=NO']), 'build',";

// [file, the rule broken (its name), the text in the file, what it becomes]
const BREAKS = [
  // ── core: the phone's date (D292: never UTC's) ──
  [CI, 'the date\'s month is counted from zero', C_DAY, C_DAY.replace('d.getMonth() + 1', 'd.getMonth()')],
  [CI, 'the date\'s day is the weekday', C_DAY, C_DAY.replace('d.getDate()', 'd.getDay()')],
  [CI, 'a date is written without its zeros', "const two = (n: number): string => (n < 10 ? '0' : '') + n;", "const two = (n: number): string => String(n);"],
  [CI, 'a workout\'s date is UTC\'s', "  return localDay(new Date(startMs));", "  return new Date(startMs).toISOString().slice(0, 10);"],
  // ── core: the program day a date is ──
  [CI, 'a date before the start has a day', C_BEFORE, "  if (!start || !day) return null;"],
  [CI, 'the start\'s own day has none', C_BEFORE, C_BEFORE.replace('day < start', 'day <= start')],
  [CI, 'a program with no start still finds a day', C_BEFORE, "  if (!day) return null;\n  if (!start) return { week: 1, key: 'mon' };\n  if (day < start) return null;"],
  [CI, 'a week\'s Monday is found as if Sunday began it', "  mon.setDate(mon.getDate() - (day === 0 ? 6 : day - 1));", "  mon.setDate(mon.getDate() - (day - 1));"],
  [CI, 'a week\'s Monday is the day itself', "  mon.setDate(mon.getDate() - (day === 0 ? 6 : day - 1));", "  mon.setDate(mon.getDate());"],
  [CI, 'the last week has no day', "  for (let week = 1; week <= totalWeeks; week++) {", "  for (let week = 1; week < totalWeeks; week++) {"],
  [CI, 'weeks are counted from zero', "      if (at.getTime() === day.getTime()) return { week, key: DAY_KEYS[off]! };", "      if (at.getTime() === day.getTime()) return { week: week - 1, key: DAY_KEYS[off]! };"],
  [CI, 'days are counted by milliseconds over a day', "      at.setDate(mon.getDate() + (week - 1) * 7 + off);", "      at.setTime(mon.getTime() + ((week - 1) * 7 + off) * 86400000);"],
  [CI, 'a week is six days', "      at.setDate(mon.getDate() + (week - 1) * 7 + off);", "      at.setDate(mon.getDate() + (week - 1) * 6 + off);"],
  [CI, 'Saturday and Sunday change places', C_KEYS, C_KEYS.replace("'sat', 'sun'", "'sun', 'sat'")],
  [CI, 'the week begins on Sunday', C_KEYS, "const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;"],
  [CI, 'a date that is not one reads as a day', "  if (!m) return null;\n  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));\n  d.setHours(0, 0, 0, 0);", "  if (!m) return new Date(2026, 8, 9);\n  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));\n  d.setHours(0, 0, 0, 0);"],
  // ── core: which sessions the watch's totals fit ──
  [CI, 'a Short Interval told by its name is filled', C_BLOCK, C_BLOCK.replace('Short Interval|', '')],
  [CI, 'a Long Interval told by its name is filled', C_BLOCK, C_BLOCK.replace('|Long Interval', '')],
  [CI, 'Continuous High Intensity told by its name is filled', C_BLOCK, C_BLOCK.replace('|Continuous High Intensity', '')],
  [CI, 'a Benchmark Run told by its name is filled', C_BLOCK, C_BLOCK.replace('|Benchmark Run', '')],
  [CI, 'a block\'s name is found anywhere in the session\'s', C_BLOCK, C_BLOCK.replace('/^(', '/(')],
  [CI, 'a run with no dose is not filled', "  if (!dose) return true;", "  if (!dose) return false;"],
  [CI, 'a dose by reps is filled', C_KIND, "  if (dose.k === 'never') return false;"],
  [CI, 'a dose by distance is not filled', C_KIND, "  if (dose.k !== 'time') return false;"],
  [CI, 'a dose by time is not filled', C_KIND, "  if (dose.k !== 'dist') return false;"],
  [CI, 'a Long Interval by its family is filled', C_FAMILY, C_FAMILY.replace("dose.key !== 'chi' && ", '')],
  [CI, 'a Benchmark Run by its family is filled', C_FAMILY, C_FAMILY.replace(" && dose.key !== 'bench'", '')],
  [CI, 'an interval by its family is filled', C_FAMILY, C_FAMILY.replace(" && dose.key !== 'int'", '')],
  [CI, 'an easy run is not filled', C_FAMILY, C_FAMILY.replace("dose.key !== 'chi'", "dose.key !== 'chi' && dose.key !== 'easy'")],
  [CI, 'a long run is not filled', C_FAMILY, C_FAMILY.replace("dose.key !== 'chi'", "dose.key !== 'chi' && dose.key !== 'long'")],
  // ── core: one run, and its fields ──
  [CI, 'the seconds of two runs are not added', C_SUM, C_SUM.replace('seconds += r.seconds', 'seconds = r.seconds')],
  [CI, 'the metres of two runs are not added', C_SUM, C_SUM.replace('metres += r.metres', 'metres = r.metres')],
  [CI, 'the watch\'s fields ignore the dose', "  return runLogFields(seconds, metres, dose);", "  return runLogFields(seconds, metres, null);"],
  [CI, 'the watch\'s fields are a time dose\'s on every run', "  return runLogFields(seconds, metres, dose);", "  return runLogFields(seconds, metres, dose || { k: 'time' });"],
  [CI, 'a rest day\'s minutes are whole', C_REST_MINS, C_REST_MINS.replace('toFixed(2)', 'toFixed(0)')],
  [CI, 'a rest day\'s minutes are the seconds', C_REST_MINS, C_REST_MINS.replace(' / 60', '')],
  [CI, 'a rest day\'s miles are to one place', C_REST_DIST, C_REST_DIST.replace('toFixed(2)', 'toFixed(1)')],
  [CI, 'a rest day\'s miles are kilometres', C_REST_DIST, C_REST_DIST.replace('metres / METRES_PER_MILE', 'metres / 1000')],
  [CI, 'a rest day\'s record with no time is written', C_REST, C_REST.replace('mins > 0 && ', '')],
  [CI, 'a rest day\'s record with no distance is written', C_REST, C_REST.replace(' && dist > 0', '')],
  // ── core: which workouts are read ──
  [CI, 'another app whose name holds the watch\'s is read', C_NAME, "  return fold(run.source).includes(w);"],
  [CI, 'every app\'s workouts are read', C_READS, "  return watchDate(run.startMs) >= since;"],
  [CI, 'the app\'s name is matched by its case', C_FOLD, C_FOLD.replace(".trim().toLowerCase()", ".trim()")],
  [CI, 'the app\'s name is matched with its spaces', C_FOLD, C_FOLD.replace(".trim().toLowerCase()", ".toLowerCase()")],
  [CI, 'a run from before the day connected is read', C_READS, C_READS.replace(" && watchDate(run.startMs) >= since", '')],
  [CI, 'a run on the day connected is not read', C_READS, C_READS.replace('>= since', '> since')],
  [CI, 'the watch read by default is another', "export const WATCH_SOURCE = 'COROS';", "export const WATCH_SOURCE = 'Garmin Connect';"],

  // ── what is kept (watch-store.ts) ──
  [WS, 'the key is another', "export const WATCH_KEY = 'ia_watch';", "export const WATCH_KEY = 'ia_watch_runs';"],
  [WS, 'twenty imports are kept', S_KEEP, S_KEEP.replace('runs: 30', 'runs: 20')],
  [WS, 'three hundred ids are kept', S_KEEP, S_KEEP.replace('ids: 400', 'ids: 300')],
  [WS, 'a day connected that is not a date is kept', S_SINCE, "      since: (v.since as string) || null,"],
  [WS, 'a stored day connected is not read', S_SINCE, "      since: null,"],
  [WS, 'an empty watch app is kept', S_SOURCE, "      source: typeof v.source === 'string' ? v.source : WATCH_SOURCE,"],
  [WS, 'a stored watch app is not read', S_SOURCE, "      source: WATCH_SOURCE,"],
  [WS, 'an empty last read is kept', S_LAST, "      last: typeof v.last === 'string' ? v.last : null,"],
  [WS, 'a stored last read is not read', S_LAST, "      last: null,"],
  [WS, 'an id that is not a text is kept', S_IDS, "      ids: Array.isArray(v.ids) ? (v.ids as string[]) : [],"],
  [WS, 'stored ids are not read', S_IDS, "      ids: [],"],
  [WS, 'an import that is not one is kept', S_RUNS, "      runs: Array.isArray(v.runs) ? (v.runs as WatchRecord[]).filter((r) => !!r).map((r) => ({ ...r, told: !!r.told })) : [],"],
  [WS, 'an import\'s told mark is kept as stored', S_RUNS, S_RUNS.replace('told: !!r.told', 'told: r.told')],
  [WS, 'stored imports are not read', S_RUNS, "      runs: [],"],
  [WS, 'an import that went nowhere known is kept', S_ISREC, "    && typeof v.to === 'string' && typeof v.at === 'number';"],
  [WS, 'an import of a rest day is not one', S_ISREC, S_ISREC.replace(" || v.to === 'rest'", '')],
  [WS, 'an import that was not placed is not one', S_ISREC, S_ISREC.replace(" || v.to === 'none'", '')],
  [WS, 'a key that is not this app\'s reads as connected', "    if (!v || typeof v !== 'object') return fresh();", "    if (!v || typeof v !== 'object') return { ...fresh(), since: '2026-01-01' };"],
  [WS, 'the oldest ids are kept', S_CUT_IDS, "    ids: state.ids.slice(0, WATCH_KEEP.ids),"],
  [WS, 'every id is kept', S_CUT_IDS, "    ids: state.ids,"],
  [WS, 'the oldest imports are kept', S_CUT_RUNS, "    runs: state.runs.slice(-WATCH_KEEP.runs),"],
  [WS, 'every import is kept', S_CUT_RUNS, "    runs: state.runs,"],
  [WS, 'the last read is not stored', "    since: state.since, source: state.source, last: state.last,", "    since: state.since, source: state.source, last: null,"],
  [WS, 'the watch app is not stored', "    since: state.since, source: state.source, last: state.last,", "    since: state.since, source: 'COROS', last: state.last,"],
  [WS, 'a later answer moves the day connected', "  if (state.since) return state;", "  if (state.since === today) return state;"],
  [WS, 'the day connected is not stored', "  const next = { ...state, since: today };\n  writeWatch(store, next);", "  const next = { ...state, since: today };"],
  [WS, 'an import of another kind counts as the day\'s', S_OF, S_OF.replace('r.to === to && ', '')],
  [WS, 'an import of another program counts as the day\'s', S_OF, S_OF.replace('r.prog === prog && ', '')],
  [WS, 'an import of another week counts as the day\'s', S_OF, S_OF.replace('r.week === week && ', '')],
  [WS, 'an import of another day counts as the day\'s', S_OF, S_OF.replace(' && r.key === key', '')],
  [WS, 'the oldest import of a day is the one read', S_OF, S_OF.replace('state.runs.find(', '[...state.runs].reverse().find(')],
  [WS, 'the miles are not compared', S_FIELDS, S_FIELDS.replace("'run_dist', ", '')],
  [WS, 'the pace is not compared', S_FIELDS, S_FIELDS.replace("'run_pace', ", '')],
  [WS, 'the minutes are not compared', S_FIELDS, S_FIELDS.replace("'run_mins', ", '')],
  [WS, 'the reps are not compared', S_FIELDS, S_FIELDS.replace("'run_reps', ", '')],
  [WS, 'the rep time is not compared', S_FIELDS, S_FIELDS.replace(", 'run_rep_time'", '')],
  [WS, 'one equal field makes an entry an import\'s', S_ARE, S_ARE.replace('.every(', '.some(')],
  [WS, 'an entry with nothing to compare is an import\'s', "  if (!entry || !fields) return false;", "  if (!entry) return false;\n  if (!fields) return true;"],
  [WS, 'no entry is an import\'s', "  if (!entry || !fields) return false;", "  if (!fields) return false;\n  if (!entry) return true;"],
  [WS, 'a field stored as nothing is not empty', "const held = (v: unknown): string => (v === undefined || v === null ? '' : String(v));", "const held = (v: unknown): string => String(v);"],
  [WS, 'a rest record\'s minutes are not compared', S_REST, "  return n(r.dist) === n(wrote['dist']);"],
  [WS, 'a rest record\'s miles are not compared', S_REST, "  return n(r.mins) === n(wrote['mins']);"],
  [WS, 'a rest record is compared as stored, not as numbers', S_REST, "  return r.mins === wrote['mins'] && r.dist === wrote['dist'];"],
  [WS, 'no rest record is an import\'s', "  if (!r || typeof r !== 'object' || !wrote) return false;", "  if (!wrote) return false;\n  if (!r || typeof r !== 'object') return true;"],
  [WS, 'From your watch shows after an edit', S_FROM, "  return !!r;"],
  [WS, 'From your watch shows on any entry equal to nothing', S_FROM, "  return runFieldsAre(entry, r ? r.wrote : {});"],
  [WS, 'From your watch reads a rest day\'s import', "  const r = importOf(state, prog, week, key, 'card');\n  return !!r && runFieldsAre(entry, r.wrote);", "  const r = importOf(state, prog, week, key, 'rest');\n  return !!r && runFieldsAre(entry, r.wrote);"],
  [WS, 'the card\'s line reads another day\'s entry', "[dayStoreKey(week, key)];\n  return fromWatch(state, prog, week, key, entry);", "[dayStoreKey(week + 1, key)];\n  return fromWatch(state, prog, week, key, entry);"],
  [WS, 'a told import waits to be told again', S_UNTOLD, S_UNTOLD.replace('!r.told && ', '')],
  [WS, 'a run not placed waits to be told', S_UNTOLD, S_UNTOLD.replace(" && r.to !== 'none'", '')],
  [WS, 'telling marks nothing', S_MARK, S_MARK.replace("(r.told ? r : { ...r, told: true })", "r")],
  [WS, 'telling answers none', "  const n = untold(state).length;", "  const n = 0;"],

  // ── where a run goes (watch-rules.ts) ──
  [WR, 'a date on no day is logged already', "  if (!day) return none('noRun');", "  if (!day) return none('logged');"],
  [WR, 'a rest day is read as a training day', "  if (day.rest) {", "  if (day.rest && false) {"],
  [WR, 'a rest record of zero is a record', R_RESTREC, R_RESTREC.replace("(+(r.mins as number) > 0 || +(r.dist as number) > 0)", "true")],
  [WR, 'a rest record with a time alone is none', R_RESTREC, R_RESTREC.replace("+(r.mins as number) > 0 || ", '')],
  [WR, 'a rest record with a distance alone is none', R_RESTREC, R_RESTREC.replace(" || +(r.dist as number) > 0", '')],
  [WR, 'a rest day reads its walk as its run', "  const r = rl && typeof rl === 'object' ? (rl['run'] as", "  const r = rl && typeof rl === 'object' ? ((rl['run'] || rl['walk']) as"],
  [WR, 'a rest day holding a run is written over', R_RESTHELD, "      if (false) return none('logged');"],
  [WR, 'a rest day holding the watch\'s own run is not added to', R_RESTHELD, "      if (true) return none('logged');"],
  [WR, 'a rest day adds to a card\'s import', R_RESTHELD, R_RESTHELD.replace("f.earlier.to === 'rest' && ", '')],
  [WR, 'a rest day adds to a record edited since', R_RESTHELD, R_RESTHELD.replace(" && restRunIs(restRunOf(entry), f.earlier.wrote)", '')],
  [WR, 'a rest day\'s second run replaces the first', "      total = watchSum([f.earlier, run]);\n      over = 'watch';\n    }\n    const rec", "      over = 'watch';\n    }\n    const rec"],
  [WR, 'a rest day\'s run with nothing to log is logged already', R_RESTOUT, R_RESTOUT.replace("none('noRun')", "none('logged')")],
  [WR, 'a rest day\'s record is the run\'s own, not the sum', R_RESTOUT, R_RESTOUT.replace('seconds: total.seconds', 'seconds: run.seconds')],
  [WR, 'a day with no cardio takes the run', R_SPORT, "  if (!c) return { to: 'card', seconds: run.seconds, metres: run.metres, fields: { run_dist: '0', run_pace: '0' }, over: 'none' };\n  if (String(c.type || '').toLowerCase() !== 'run') return none('noRun');"],
  [WR, 'a ride takes the run', R_SPORT, "  if (!c) return none('noRun');"],
  [WR, 'the sport is read by its case', R_SPORT, R_SPORT.replace(".toLowerCase()", '')],
  [WR, 'a run swapped to another sport takes the run', R_SWAP, "  if (on && on === 'none') return none('noRun');"],
  [WR, 'a day swapped back to the run has no card', R_SWAP, "  if (on) return none('noRun');"],
  [WR, 'a day never swapped has no card', R_SWAP, "  if (on !== 'run') return none('noRun');"],
  [WR, 'a skipped run is written', R_SKIP, "  if (f.skipped && false) return none('skipped');"],
  [WR, 'a skipped run is named as logged', R_SKIP, "  if (f.skipped) return none('logged');"],
  [WR, 'a run not skipped is named as skipped', R_SKIP, "  if (!f.skipped) return none('skipped');"],
  [WR, 'a block session is written', R_FILLS, "  if (false) return none('splits');"],
  [WR, 'a block session is named as logged', R_FILLS, R_FILLS.replace("none('splits')", "none('logged')")],
  [WR, 'the session\'s name is not read', R_FILLS, R_FILLS.replace('c.subtype', 'null')],
  [WR, 'the dose is the grid\'s, not the hand log\'s', "  const dose = doseFromCardio(c);\n  if (!watchFills", "  const dose = (c.dose && c.dose.k ? c.dose : null);\n  if (!watchFills"],
  [WR, 'the splits are read before the skip', R_SKIP + "\n  const dose = doseFromCardio(c);\n" + R_FILLS, "  const dose = doseFromCardio(c);\n" + R_FILLS + "\n" + R_SKIP],
  [WR, 'the skip is read before the swap', R_SWAP + "\n" + R_SKIP, R_SKIP + "\n" + R_SWAP],
  [WR, 'a typed run is written over', R_LOGGED, "  if (false) {"],
  [WR, 'a logged ride counts as a logged run', R_LOGGED, R_LOGGED.replace("'run'", "'bike'")],
  [WR, 'the watch\'s own import is not added to', R_OWN, R_OWN.replace("f.earlier && ", "false && f.earlier && ")],
  [WR, 'a card adds to a rest day\'s import', R_OWN, R_OWN.replace("f.earlier.to === 'card' && ", '')],
  [WR, 'a card adds to an import edited since', R_OWN, R_OWN.replace(" && runFieldsAre(entry, f.earlier.wrote)", '')],
  [WR, 'a card\'s second run replaces the first', R_OWN, R_OWN.replace("total = watchSum([f.earlier, run]); ", '')],
  [WR, 'a run added to the watch\'s own is not marked so', R_OWN, R_OWN.replace("over = 'watch'; ", '')],
  [WR, 'a phone recording is never written over', R_PHONE, R_PHONE.replace("entry['run_gps'] && ", "false && ")],
  [WR, 'an entry with no file id is taken for a recording', R_PHONE, R_PHONE.replace("entry['run_gps'] && ", '')],
  [WR, 'a recording edited since is written over', R_PHONE, "    else if (entry['run_gps'] && f.phone) over = 'phone';"],
  [WR, 'a typed run is written over, after the watch\'s and the phone\'s', "    else return none('logged');", "    else over = 'phone';"],
  [WR, 'a typed run is named as skipped', "    else return none('logged');", "    else return none('skipped');"],
  [WR, 'a card\'s fields are the run\'s own, not the sum', "  const fields = watchFields(total.seconds, total.metres, dose as RunDose | null);", "  const fields = watchFields(run.seconds, run.metres, dose as RunDose | null);"],
  [WR, 'a card\'s fields ignore the dose', "  const fields = watchFields(total.seconds, total.metres, dose as RunDose | null);", "  const fields = watchFields(total.seconds, total.metres, null);"],
  [WR, 'a card\'s record keeps the run\'s own seconds', R_OUT, R_OUT.replace('seconds: total.seconds', 'seconds: run.seconds')],
  [WR, 'a card\'s record keeps the run\'s own metres', R_OUT, R_OUT.replace('metres: total.metres', 'metres: run.metres')],
  [WR, 'a run with nothing to log is logged already', R_OUT, R_OUT.replace("none('noRun')", "none('logged')")],

  // ── the writes (watch-writes.ts) ──
  [WW, 'a date before the block opens has a day', W_ON, "  if (!at) return null;"],
  [WW, 'every date is before the start', W_ON, "  if (!at || !dayBeforeStart(prog as never, at.week, at.key)) return null;"],
  [WW, 'no program still finds a day', "  if (!prog) return null;\n  const at = watchDayOf(", "  if (!prog) return { week: 1, key: 'mon' };\n  const at = watchDayOf("],
  [WW, 'the program\'s length is not read', "  const at = watchDayOf(prog.startDate, weeksOf(prog), date);", "  const at = watchDayOf(prog.startDate, 1, date);"],
  [WW, 'a day skipped whole is not skipped', W_SKIPDAY, "  if (dayStatus(store, prog.id, week, key) === 'never') return true;"],
  [WW, 'a done day counts as skipped', W_SKIPDAY, W_SKIPDAY.replace("=== 'skipped'", "!== null")],
  [WW, 'a run skipped alone is not skipped', W_SKIPPART, "  return false;"],
  [WW, 'a lift skipped alone skips the run', W_SKIPPART, W_SKIPPART.replace("parts['run']", "parts['lift']")],
  [WW, 'a pass before the connect handles runs', "  if (!state.since) return [];\n  const seen", "  if (!state.since) state = { ...state, since: '2000-01-01' };\n  const seen"],
  [WW, 'another app\'s run is handled', W_FRESH, W_FRESH.replace("watchReads(r, state.source, state.since!) && ", '')],
  [WW, 'a run handled before is handled again', W_FRESH, W_FRESH.replace(" && !seen.has(r.id)", '')],
  [WW, 'a run of no seconds is handled', W_FRESH, W_FRESH.replace(" && r.seconds > 0", '')],
  [WW, 'a run of no distance is handled', W_FRESH, W_FRESH.replace(" && r.metres > 0", '')],
  [WW, 'one workout handed over twice is two', W_ONCE, "    .filter(() => true)"],
  [WW, 'the newest run is handled first', W_ORDER, "    .sort((a, b) => b.startMs - a.startMs);"],
  [WW, 'an indoor run asks for a phone\'s file', "    if (r.indoor) continue;\n    const at = dayOnDate(prog, watchDate(r.startMs));\n    const e = at &&", "    const at = dayOnDate(prog, watchDate(r.startMs));\n    const e = at &&"],
  [WW, 'no phone file is asked for', "    if (e && e['run_gps']) ids.add(String(e['run_gps']));", "    if (e && e['run_gps'] && false) ids.add(String(e['run_gps']));"],
  [WW, 'the phone\'s files are asked for with no program', "  if (!prog) return [];\n  const ids = new Set<string>();", "  if (!prog) return ['none'];\n  const ids = new Set<string>();"],
  [WW, 'the watch writes an effort', W_FORM, W_FORM.replace('touched: false', 'touched: true')],
  [WW, 'the watch drops the day\'s note', W_FORM, W_FORM.replace("notes: String(e['notes'] || '')", "notes: ''")],
  [WW, 'the watch\'s fields go to the wrong nodes', "  for (const node of Object.keys(nodes)) nodes[node] = got[node.slice('log_'.length)] ?? '';\n  const form: LogForm = { rpe: String(e['rpe'] || 5)", "  for (const node of Object.keys(nodes)) nodes[node] = got[node] ?? '';\n  const form: LogForm = { rpe: String(e['rpe'] || 5)"],
  [WW, 'the watch\'s write is a draft, not a log', "  persistLog(s, form, dose, true, now);", "  persistLog(s, form, dose, false, now);"],
  [WW, 'the watch writes with no dose', "  persistLog(s, form, dose, true, now);", "  persistLog(s, form, null, true, now);"],
  [WW, 'what was written is recorded with its empty fields', "  for (const f of RUN_FIELDS) if (after[f]) wrote[f] = String(after[f]);", "  for (const f of RUN_FIELDS) wrote[f] = String(after[f] || '');"],
  [WW, 'what was written is not recorded', "  for (const f of RUN_FIELDS) if (after[f]) wrote[f] = String(after[f]);", "  for (const f of RUN_FIELDS) if (after[f] && false) wrote[f] = String(after[f]);"],
  [WW, 'a rest day\'s other records are dropped', "  const rl: Record<string, unknown> = Object.assign({}, (e['restLog'] as Record<string, unknown>) || {});\n  const was = restRunOf(e);", "  const rl: Record<string, unknown> = {};\n  const was = restRunOf(e);"],
  [WW, 'a rest day\'s effort is dropped', "  if (was && was.rpe != null && isFinite(+(was.rpe as number))) o.rpe = +(was.rpe as number);", "  if (false) o.rpe = 0;"],
  [WW, 'a rest day\'s run is written as a walk', W_RESTREC, W_RESTREC.replace("rl['run'] = o;", "rl['walk'] = o;")],
  [WW, 'a rest day\'s entry is not stamped', W_RESTREC, W_RESTREC.replace(" e['ts'] = now;", '')],
  [WW, 'a rest day\'s entry carries no week', W_RESTREC, W_RESTREC.replace(" e['week'] = week;", '')],
  [WW, 'a rest day\'s write is not stored', "  logs[k] = e;\n  writeDayLogs(store, prog.id, logs as never);\n  return { mins: rec.mins, dist: rec.dist };", "  logs[k] = e;\n  return { mins: rec.mins, dist: rec.dist };"],
  [WW, 'a pass before the connect writes', "  if (!state.since) return { records: [], placed: 0 };", "  if (!state.since) state.since = '2000-01-01';"],
  [WW, 'a pass with nothing fresh keeps no last read', "    if (state.last !== today) writeWatch(store, { ...state, last: today });", "    if (false) writeWatch(store, { ...state, last: today });"],
  [WW, 'an indoor run is named as having no run', "why: 'indoor' });", "why: 'noRun' });"],
  [WW, 'an indoor run is placed', "  for (const r of fresh.filter((x) => !x.indoor)) {", "  for (const r of fresh) {"],
  [WW, 'an outdoor run is named as indoor', "  for (const r of fresh.filter((x) => x.indoor)) {", "  for (const r of fresh) {"],
  [WW, 'the last run of a date is the date\'s run', "    byDate.set(date, [...(byDate.get(date) || []), r]);", "    byDate.set(date, [r]);"],
  [WW, 'a date outside the program is named as logged', "why: 'noRun' }); continue; }\n    const day = dayOf(prog, at.week, at.key);", "why: 'logged' }); continue; }\n    const day = dayOf(prog, at.week, at.key);"],
  [WW, 'the day read is another week\'s', "    const day = dayOf(prog, at.week, at.key);", "    const day = dayOf(prog, at.week + 1, at.key);"],
  [WW, 'the entry read is another day\'s', "    const entry = entryOf(store, prog, at.week, at.key);\n    const earlier", "    const entry = entryOf(store, prog, at.week + 1, at.key);\n    const earlier"],
  [WW, 'a rest day reads a card\'s import as its own', "day && day.rest ? 'rest' : 'card');", "'card');"],
  [WW, 'a card reads a rest day\'s import as its own', "day && day.rest ? 'rest' : 'card');", "'rest');"],
  [WW, 'the phone\'s file is found under another id', "    const gps = entry && entry['run_gps'] ? phone[String(entry['run_gps'])] : null;", "    const gps = entry && entry['run_gps'] ? phone['run'] : null;"],
  [WW, 'a skipped run is not read as skipped', "      skipped: runSkipped(store, prog, at.week, at.key),", "      skipped: false,"],
  [WW, 'the phone\'s recording is never handed to the rule', W_FACTS_PHONE, "      phone: null,"],
  [WW, 'the phone\'s recording is read with no dose', W_FACTS_PHONE, W_FACTS_PHONE.replace("doseFromCardio(day.cardio) as RunDose | null", "null")],
  [WW, 'the phone\'s recording is read with its numbers changed over', W_FACTS_PHONE, W_FACTS_PHONE.replace("gps.movingS, gps.distanceM", "gps.distanceM, gps.movingS")],
  [WW, 'a run not placed carries no reason', "    if (put.to === 'none') { made.push({ ...base(ids, date, run.seconds, run.metres, at), why: put.why }); continue; }", "    if (put.to === 'none') { made.push({ ...base(ids, date, run.seconds, run.metres, at) }); continue; }"],
  [WW, 'a run not placed is written all the same', "    if (put.to === 'none') { made.push({ ...base(ids, date, run.seconds, run.metres, at), why: put.why }); continue; }", "    if (put.to === 'none') { made.push({ ...base(ids, date, run.seconds, run.metres, at), why: put.why }); }\n    if (put.to === 'none') { if (day && day.cardio) writeCard({ store, prog: prog as never, week: at.week, dayKey: at.key }, day.cardio, { run_dist: '1.00', run_pace: '9:00' }, now); continue; }"],
  [WW, 'a run added to an earlier one keeps the earlier one\'s line', "      kept = kept.filter((r) => r !== earlier);", "      kept = kept.filter((r) => r !== null);"],
  [WW, 'a run added to an earlier one drops the earlier one\'s ids', "    const added = put.over === 'watch' && earlier ? earlier.ids : [];", "    const added: string[] = [];\n    void earlier;"],
  [WW, 'a run over a phone\'s Save takes the earlier ids', "    const added = put.over === 'watch' && earlier ? earlier.ids : [];", "    const added = put.over !== 'none' && earlier ? earlier.ids : [];"],
  // (A rest day's grid day carries no cardio, so sending a rest day's run to a card only where it has one changed nothing.)
  [WW, 'a card\'s run is written as a rest day\'s', "    const wrote = put.to === 'card'\n      ? writeCard(", "    const wrote = put.to === 'never'\n      ? writeCard("],
  [WW, 'a placed run\'s record keeps the run\'s own seconds', W_MADE, W_MADE.replace('put.seconds', 'run.seconds')],
  [WW, 'a placed run\'s record keeps the run\'s own metres', W_MADE, W_MADE.replace('put.metres', 'run.metres')],
  [WW, 'a placed run is recorded as not placed', W_MADE, W_MADE.replace('to: put.to, ', '')],
  [WW, 'a placed run\'s record holds nothing written', W_MADE, W_MADE.replace(' wrote,', '')],
  [WW, 'a placed run is marked told at once', W_MADE, W_MADE.replace('told: false', 'told: true')],
  [WW, 'a run not placed is recorded as untold', W_BASE, W_BASE.replace('told: true', 'told: false')],
  [WW, 'a record carries no program', W_BASE, W_BASE.replace("prog: at && prog ? prog.id : null", "prog: null")],
  [WW, 'a record carries no week', W_BASE, W_BASE.replace("week: at ? at.week : null", "week: null")],
  [WW, 'a record carries no day', W_BASE, W_BASE.replace("key: at ? at.key : null", "key: null")],
  [WW, 'a record carries no time read', W_BASE, W_BASE.replace("at: now", "at: 0")],
  [WW, 'the imports of a pass are kept oldest first', "  made.reverse();", "  made.sort();"],
  [WW, 'the last read is not kept after a pass', W_KEPT, W_KEPT.replace('last: today, ', '')],
  [WW, 'the ids handled before are forgotten', W_KEPT, W_KEPT.replace('[...state.ids, ...fresh.map((r) => r.id)]', 'fresh.map((r) => r.id)')],
  [WW, 'the ids of a pass are not kept', W_KEPT, W_KEPT.replace('[...state.ids, ...fresh.map((r) => r.id)]', 'state.ids')],
  [WW, 'the imports kept before go first', W_KEPT, W_KEPT.replace('[...made, ...kept]', '[...kept, ...made]')],
  [WW, 'the imports kept before are dropped', W_KEPT, W_KEPT.replace('[...made, ...kept]', 'made')],
  [WW, 'a pass counts every run as placed', "placed: made.filter((r) => r.to !== 'none').length };", "placed: made.length };"],

  // ── the read (watch-read.ts) ──
  [RD, 'the toast\'s words are others', "export const WATCH_TOAST = 'Your run is in.';", "export const WATCH_TOAST = 'Run imported.';"],
  [RD, 'a read asks twenty days back', "export const WATCH_WINDOW_DAYS = 30;", "export const WATCH_WINDOW_DAYS = 20;"],
  [RD, 'a read asks forty days back', "export const WATCH_WINDOW_DAYS = 30;", "export const WATCH_WINDOW_DAYS = 40;"],
  [RD, 'a read asks from before the day connected', D_BACK, "  return back;"],
  [RD, 'a read asks from the day connected every time', D_BACK, "  return from;"],
  [RD, 'the window is counted from the instant, not its midnight', "  back.setHours(0, 0, 0, 0);\n  back.setDate(back.getDate() - WATCH_WINDOW_DAYS);", "  back.setDate(back.getDate() - WATCH_WINDOW_DAYS);"],
  [RD, 'the window is counted in days of milliseconds', "  back.setDate(back.getDate() - WATCH_WINDOW_DAYS);", "  back.setTime(back.getTime() - WATCH_WINDOW_DAYS * 86400000);"],
  [RD, 'the day connected is read a month late', "  const from = new Date(y!, m! - 1, d!, 0, 0, 0, 0);", "  const from = new Date(y!, m!, d!, 0, 0, 0, 0);"],
  [RD, 'a file that fails to read stops the read', "      }, () => done(null));\n    } catch { done(null); }", "      }, () => { /* never answered */ });\n    } catch { done(null); }"],
  [RD, 'a recording\'s totals are changed over', "          done({ movingS: run.movingS, distanceM: run.distanceM });", "          done({ movingS: run.distanceM, distanceM: run.movingS });"],
  // (With no active program a launch hands back none by itself, so dropping the guard before it changed nothing.)
  [RD, 'the active program is taken to be the one in hand', "  const active = readActiveProgramId(store);", "  const active = inHand ? inHand.id : readActiveProgramId(store);"],
  [RD, 'a program in hand that is not the active one is used', "  if (inHand && inHand.id === active) return inHand as unknown as ImportProgram;", "  if (inHand) return inHand as unknown as ImportProgram;"],
  [RD, 'the program in hand is never used', "  if (inHand && inHand.id === active) return inHand as unknown as ImportProgram;", "  if (false) return inHand as unknown as ImportProgram;"],
  [RD, 'a read before the connect asks Health', "  if (!state.since) return null;\n  const read", "  if (!state.since) state.since = '2000-01-01';\n  const read"],
  [RD, 'a read asks Health from another instant\'s window', D_READ, D_READ.replace("readFrom(state.since, d.now())", "readFrom(state.since, 0)")],
  [RD, 'a read Health does not answer still writes', "  if (!read) return null;", "  if (!read) return importRuns(d.store, d.program(), [], {}, d.now());"],
  [RD, 'a read asks Health up to no instant', D_READ, D_READ.replace("new Date(d.now())", "new Date(0)")],
  [RD, 'a read never reads the phone\'s files', D_PHONE, "  if (false) for (const id of phoneIdsFor(d.store, prog, runs)) phone[id] = null;"],
  [RD, 'a read stamps its writes with no time', "  return importRuns(d.store, prog, runs, phone, d.now());", "  return importRuns(d.store, prog, runs, phone, 0);"],
  [RD, 'a read places on no program', "  return importRuns(d.store, prog, runs, phone, d.now());", "  return importRuns(d.store, null, runs, phone, d.now());"],
  [RD, 'two reads run at once', D_AGAIN, "    if (busy && false) { again = true; return; }"],
  [RD, 'a read asked for meanwhile is dropped', D_AGAIN, "    if (busy) { return; }"],
  [RD, 'a read asked for meanwhile is never run', D_DONE, "      if (again) { again = false; }"],
  [RD, 'a read runs again for ever', D_DONE, "      if (again) { run(); }"],
  [RD, 'a pass that placed nothing is told of', "    readOnce(d).then((r) => { if (r && r.placed) wrote(r); }", "    readOnce(d).then((r) => { if (r) wrote(r); }"],
  [RD, 'a pass that placed a run is not told of', "    readOnce(d).then((r) => { if (r && r.placed) wrote(r); }", "    readOnce(d).then((r) => { if (r && !r.placed) wrote(r); }"],
  [RD, 'a refused ask still connects', "  if (!(await health.allow())) return false;", "  await health.allow();"],
  [RD, 'Allow keeps no day', "  connectWatch(store, localDay(new Date(now)));\n  return true;", "  return true;"],
  [RD, 'Allow answers that Health refused', "  connectWatch(store, localDay(new Date(now)));\n  return true;", "  connectWatch(store, localDay(new Date(now)));\n  return false;"],
  [RD, 'the telling looks 300 ms on', "export const WATCH_TELL_MS = 900;", "export const WATCH_TELL_MS = 300;"],
  [RD, 'the telling waits with nothing to tell', "  if (!untold(readWatch(d.store)).length) return;", "  if (false) return;"],
  [RD, 'the telling speaks with the app behind', "    if (!d.front()) return;", "    if (false) return;"],
  [RD, 'the telling speaks over a pop-up', D_LOOK, "    if (false) { d.later(look, WATCH_TELL_MS); return; }"],
  [RD, 'the telling gives up under a pop-up', D_LOOK, "    if (d.covered()) { return; }"],
  [RD, 'the telling looks again at once under a pop-up', D_LOOK, "    if (d.covered()) { d.later(look, 0); return; }"],
  [RD, 'the telling does not wait before it looks', "  d.later(look, WATCH_TELL_MS);\n}", "  look();\n}"],
  [RD, 'the telling says nothing', "    const words = tellOf(d.store);\n    if (words) d.say(words);", "    const words = tellOf(d.store);\n    if (words && false) d.say(words);"],
  [RD, 'the toast is said with nothing placed', "  if (!untold(readWatch(store)).length) return null;", "  if (false) return null;"],
  [RD, 'the toast is said again each time', "  markTold(store);\n  return WATCH_TOAST;", "  return WATCH_TOAST;"],
  [RD, 'nothing is said of a placed run', "  markTold(store);\n  return WATCH_TOAST;", "  markTold(store);\n  return null;"],

  // ── what Health is asked (health-bridge.ts) ──
  [HB, 'workouts are not asked for', H_READS, H_READS.replace("'HKWorkoutTypeIdentifier', ", '')],
  [HB, 'the distance is not asked for', H_READS, H_READS.replace("'HKQuantityTypeIdentifierDistanceWalkingRunning', ", '')],
  [HB, 'routes are not asked for', H_READS, H_READS.replace(", 'HKWorkoutRouteTypeIdentifier'", '')],
  [HB, 'walks are read as runs', "export const RUNNING = 37;", "export const RUNNING = 52;"],
  [HB, 'iOS wanting to ask reads as asked', "const ASKED = 2;", "const ASKED = 1;"],
  [HB, 'Health wakes the app hourly', "const AT_ONCE = 1;", "const AT_ONCE = 2;"],
  [HB, 'the app\'s name is its bundle', "s.sourceRevision.source.name) || '');", "(s.sourceRevision.source as { bundleIdentifier?: string }).bundleIdentifier) || '');"],
  [HB, 'a distance of nothing counts', "const metresOf = (a: Amount | null | undefined): number => (a && a.quantity > 0 ? a.quantity : 0);", "const metresOf = (a: Amount | null | undefined): number => (a ? a.quantity : 1);"],
  [HB, 'the workout\'s own distance is not read first', "  if (own > 0) return own;", "  if (own > 0 && false) return own;"],
  [HB, 'the statistic is asked in kilometres', "await w.getStatistic(DISTANCE, 'm')", "await w.getStatistic(DISTANCE, 'km')"],
  [HB, 'the statistic is asked for the workouts', "await w.getStatistic(DISTANCE, 'm')", "await w.getStatistic(WORKOUT, 'm')"],
  [HB, 'the statistic is not read', "    if (sum > 0) return sum;", "    if (sum > 0 && false) return sum;"],
  [HB, 'a statistic that fails stops the distance', "  } catch { /* no statistic: the entries below */ }", "  } catch { return 0; }"],
  [HB, 'the entries asked for may reach outside the workout', H_ENTRIES, H_ENTRIES.replace(", strictStartDate: true, strictEndDate: true", '')],
  [HB, 'the entries are asked for in no unit', H_ENTRIES, H_ENTRIES.replace(" unit: 'm',", '')],
  [HB, 'only the first entry is asked for', H_ENTRIES, H_ENTRIES.replace("limit: 0", "limit: 1")],
  [HB, 'the entries are asked for over no window', H_ENTRIES, H_ENTRIES.replace("startDate: w.startDate, endDate: w.endDate, ", '')],
  [HB, 'another app\'s entries are added', "    return entries.filter((e) => nameOf(e) === app).reduce(", "    return entries.reduce("],
  [HB, 'the entries are not added', "(sum, e) => sum + (e.quantity > 0 ? e.quantity : 0), 0);", "(sum, e) => (e.quantity > 0 ? e.quantity : sum), 0);"],
  [HB, 'entries that fail give a distance', "  } catch { return 0; }\n}\n\n/** A workout as the import reads it. */", "  } catch { return 1; }\n}\n\n/** A workout as the import reads it. */"],
  [HB, 'a workout\'s id is its app', "    id: w.uuid,", "    id: nameOf(w),"],
  [HB, 'a workout\'s app is not read', "    source: nameOf(w),", "    source: 'COROS',"],
  [HB, 'a workout starts when it ends', "    startMs: w.startDate.getTime(),", "    startMs: w.endDate.getTime(),"],
  [HB, 'a workout\'s length is its span', "    seconds: w.duration && w.duration.quantity > 0 ? w.duration.quantity : 0,", "    seconds: (w.endDate.getTime() - w.startDate.getTime()) / 1000 + 1,"],
  [HB, 'every workout is outdoor', "    indoor: !!(w.metadata && w.metadata['HKIndoorWorkout'] === true),", "    indoor: false,"],
  [HB, 'every workout with metadata is indoor', "    indoor: !!(w.metadata && w.metadata['HKIndoorWorkout'] === true),", "    indoor: !!w.metadata,"],
  [HB, 'a device with no Health has an import', "  try { if (!calls.isHealthDataAvailable()) return null; } catch { return null; }", "  try { calls.isHealthDataAvailable(); } catch { return null; }"],
  [HB, 'a Health that throws has an import', "  try { if (!calls.isHealthDataAvailable()) return null; } catch { return null; }", "  try { if (!calls.isHealthDataAvailable()) return null; } catch { /* go on */ }"],
  [HB, 'asked is always true', "(await calls.getRequestStatusForAuthorization(types)) === ASKED; } catch { return false; }", "(await calls.getRequestStatusForAuthorization(types)) >= 0; } catch { return false; }"],
  [HB, 'a status that fails reads as asked', "(await calls.getRequestStatusForAuthorization(types)) === ASKED; } catch { return false; }", "(await calls.getRequestStatusForAuthorization(types)) === ASKED; } catch { return true; }"],
  [HB, 'an ask that fails reads as allowed', "      try { await calls.requestAuthorization(types); return true; } catch { return false; }", "      try { await calls.requestAuthorization(types); return true; } catch { return true; }"],
  [HB, 'the ask is never made', "      try { await calls.requestAuthorization(types); return true; } catch { return false; }", "      try { return true; } catch { return false; }"],
  [HB, 'the app asks to write the workouts', "  const types = { toRead: HEALTH_READS };", "  const types = { toRead: HEALTH_READS, toShare: [WORKOUT] };"],
  [HB, 'every kind of workout is read', H_QUERY, H_QUERY.replace("workoutActivityType: RUNNING, ", '')],
  [HB, 'workouts are read over no window', H_QUERY, H_QUERY.replace(", date: { startDate: from, endDate: to }", '')],
  [HB, 'only one workout is read', H_QUERY, H_QUERY.replace("limit: 0", "limit: 1")],
  [HB, 'workouts are asked for newest first', H_QUERY, H_QUERY.replace("ascending: true", "ascending: false")],
  [HB, 'a workout begun before the window is read', H_SORT, "      return runs.sort((a, b) => a.startMs - b.startMs);"],
  [HB, 'the runs come back as Health gave them', H_SORT, "      return runs.filter((r) => r.startMs >= from.getTime());"],
  [HB, 'a read that fails reads as no runs', "      } catch { return null; }\n      const runs: WatchRun[] = [];", "      } catch { return []; }\n      const runs: WatchRun[] = [];"],
  [HB, 'Health is not told to wake the app', "      calls.configureBackgroundTypes([WORKOUT], AT_ONCE).catch(", "      Promise.resolve(true).catch("],
  [HB, 'Health wakes the app for the distance', "      calls.configureBackgroundTypes([WORKOUT], AT_ONCE).catch(", "      calls.configureBackgroundTypes([DISTANCE], AT_ONCE).catch("],
  [HB, 'the app listens for the distance', "      try { sub = calls.subscribeToChanges(WORKOUT, on); } catch {", "      try { sub = calls.subscribeToChanges(DISTANCE, on); } catch {"],
  [HB, 'the listener is never let go', "      return () => { if (sub) sub.remove(); };", "      return () => { /* kept */ };"],
  [HB, 'a build that cannot listen throws', "      try { sub = calls.subscribeToChanges(WORKOUT, on); } catch { /* no listener: the app still reads as it opens */ }", "      sub = calls.subscribeToChanges(WORKOUT, on);"],

  // ── the block's words and what it lists (your-watch-model.ts) ──
  [YM, 'the block\'s label is another', "  label: 'Your watch',", "  label: 'Watch runs',"],
  [YM, 'the line before Allow is another', "  off: 'Not set up. Runs from your watch can fill your run cards by themselves.',", "  off: 'Not connected.',"],
  [YM, 'the button is Connect', "  setUp: 'Set it up',", "  setUp: 'Connect',"],
  [YM, 'the route is not named', "  via: ' through Apple Health.',", "  via: '.',"],
  [YM, 'the waiting line is another', "  waiting: ' Waiting for your first run.',", "  waiting: ' No runs yet.',"],
  [YM, 'the refusal\'s words are others', "  refused: 'Health did not open. Try again.',", "  refused: 'Error.',"],
  [YM, 'a card\'s words are others', "  card: 'On your run card.',", "  card: 'Placed.',"],
  [YM, 'a rest day\'s words are others', "  rest: 'On your rest day.',", "  rest: 'On a rest day.',"],
  [YM, 'not placed is said another way', "  none: 'Not placed.',", "  none: 'Skipped.',"],
  [YM, 'the card\'s line is another', "export const FROM_WATCH = 'From your watch';", "export const FROM_WATCH = 'Imported';"],
  [YM, 'logged already is said another way', "  logged: 'You logged this run already.',", "  logged: 'Already logged.',"],
  [YM, 'the splits are said another way', "  splits: 'This session needs its splits.',", "  splits: 'Needs laps.',"],
  [YM, 'no run is said another way', "  noRun: 'No run on this day.',", "  noRun: 'No run that day.',"],
  [YM, 'skipped is said another way', "  skipped: 'You skipped this run.',", "  skipped: 'Run skipped.',"],
  [YM, 'indoor is said another way', "  indoor: 'Indoor runs are logged by hand.',", "  indoor: 'Indoor run - not placed.',"],
  [YM, 'four runs are listed', "export const WATCH_LISTED = 5;", "export const WATCH_LISTED = 4;"],
  [YM, 'the week\'s days begin on Monday', "const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];", "const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];"],
  [YM, 'the months begin a month late', "const MONTHS = ['Jan', 'Feb',", "const MONTHS = ['Dec', 'Jan', 'Feb',"],
  [YM, 'a run\'s day is written with no comma', "  return DAYS[d.getDay()] + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate();", "  return DAYS[d.getDay()] + ' ' + MONTHS[d.getMonth()] + ' ' + d.getDate();"],
  [YM, 'a run\'s day is read a month late', "  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));\n  return DAYS", "  const d = new Date(Number(m[1]), Number(m[2]), Number(m[3]));\n  return DAYS"],
  [YM, 'a date that is not one is named Sunday', "  if (!m) return date;\n  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));\n  return DAYS", "  if (!m) return 'Sun';\n  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));\n  return DAYS"],
  [YM, 'a run\'s miles keep their zeros', M_HEAD, M_HEAD.replace("+(r.metres / METRES_PER_MILE).toFixed(2)", "(r.metres / METRES_PER_MILE).toFixed(2)")],
  [YM, 'a run\'s miles are to one place', M_HEAD, M_HEAD.replace("toFixed(2)", "toFixed(1)")],
  [YM, 'a run\'s miles are kilometres', M_HEAD, M_HEAD.replace("r.metres / METRES_PER_MILE", "r.metres / 1000")],
  [YM, 'a run\'s time is its minutes', M_HEAD, M_HEAD.replace("clock(r.seconds)", "Math.round(r.seconds / 60) + ' min'")],
  [YM, 'a run\'s line is joined by dashes', M_HEAD, M_HEAD.replace("' mi · '", "' mi - '")],
  [YM, 'a card\'s run reads as a rest day\'s', "  if (r.to === 'card') return WATCH_COPY.card;", "  if (r.to === 'card') return WATCH_COPY.rest;"],
  [YM, 'a rest day\'s run reads as not placed', "  if (r.to === 'rest') return WATCH_COPY.rest;", "  if (r.to === 'rest' && false) return WATCH_COPY.rest;"],
  [YM, 'a run not placed gives no reason', "  return WATCH_COPY.none + ' ' + WATCH_WHY[r.why || 'noRun'];", "  return WATCH_COPY.none;"],
  [YM, 'a run not placed with no reason kept reads as logged', "  return WATCH_COPY.none + ' ' + WATCH_WHY[r.why || 'noRun'];", "  return WATCH_COPY.none + ' ' + WATCH_WHY[r.why || 'logged'];"],
  [YM, 'the button reads Open before the watch is set up', M_OFF, M_OFF.replace('button: WATCH_COPY.setUp', 'button: WATCH_COPY.open')],
  [YM, 'the block before the connect reads as waiting', M_OFF, M_OFF.replace('note: WATCH_COPY.off', 'note: state.source + WATCH_COPY.via + WATCH_COPY.waiting')],
  [YM, 'a store that says connected is believed though iOS has not asked', M_OFF, M_OFF.replace('setUp(state.since, asked)', 'setUp(state.since, true)')],
  [YM, 'a store never connected reads as connected once iOS has asked', M_OFF, M_OFF.replace('!setUp(state.since, asked)', '!asked')],
  [YM, 'iOS reads as not having asked unless told', "export function watchBlock(state: WatchState, asked = true, check: WatchCheck | null = null): WatchBlock {", "export function watchBlock(state: WatchState, asked = false, check: WatchCheck | null = null): WatchBlock {"],
  [YM, 'the oldest runs are listed', "  const runs = state.runs.slice(0, WATCH_LISTED).map(", "  const runs = state.runs.slice(-WATCH_LISTED).map("],
  [YM, 'a listed run is keyed by its first id', "id: r.ids.join('+'),", "id: r.ids[0] || '',"],
  [YM, 'the button reads Set it up after the watch is set up', M_BLOCK, M_BLOCK.replace('button: WATCH_COPY.open', 'button: WATCH_COPY.setUp')],
  [YM, 'waiting is said with runs listed', M_FOUND, M_FOUND.replace("runs.length ? '' : WATCH_COPY.waiting", "WATCH_COPY.waiting")],
  [YM, 'waiting is never said', M_FOUND, M_FOUND.replace("runs.length ? '' : WATCH_COPY.waiting", "''")],
  [YM, 'the block names COROS whatever is read', M_BLOCK, M_BLOCK.replace("state.source + ", "'COROS' + ")],
  [YM, 'the block lists nothing', M_BLOCK, M_BLOCK.replace("button: WATCH_COPY.open, runs }", "button: WATCH_COPY.open, runs: [] }")],

  // ── the block's drawing (YourWatch.tsx) ──
  [YW, 'the block reads another store', "  const state = readWatch(store);", "  const state = readWatch({ get: () => null } as never);"],
  [YW, 'the block does not hear that iOS has not asked', Y_READ, Y_READ.replace('asked, setup.check', 'true, setup.check')],
  [YW, 'the block is not told what the check found', Y_READ, Y_READ.replace('setup.check', 'null')],
  [YW, 'the block opens the setup as the card does', Y_OPEN, Y_OPEN.replace("setup.open('bugs')", "setup.open('week')")],
  [YW, 'the block\'s button opens nothing', Y_OPEN, Y_OPEN.replace("() => setup.open('bugs')", "() => {}")],
  [YW, 'the block\'s button reads one word whatever the state', Y_WORD, Y_WORD.replace('{b.button}', '{W.open}')],
  [YW, 'the block draws no state line', "      <Text testID=\"watch-note\" accessibilityLiveRegion=\"polite\" style={[s.note, { color: p.muted }]}>{b.note}</Text>", "      <Text testID=\"watch-note\" accessibilityLiveRegion=\"polite\" style={[s.note, { color: p.muted }]}>{''}</Text>"],
  [YW, 'the block is labelled as another row', "      <Text style={[s.over, { color: p.muted }]}>{W.label}</Text>", "      <Text style={[s.over, { color: p.muted }]}>{W.off}</Text>"],
  [YW, 'a run\'s line is drawn as where it went', "          <Text style={[s.head, { color: p.text }]}>{r.head}</Text>", "          <Text style={[s.head, { color: p.text }]}>{r.where}</Text>"],
  [YW, 'where a run went is not drawn', "          <Text style={[s.where, { color: p.muted }]}>{r.where}</Text>", "          <Text style={[s.where, { color: p.muted }]}>{''}</Text>"],
  [YW, 'the block draws no button', Y_OPEN + "\n" + Y_WORD + "\n      </Pressable>\n", ""],
  [YW, 'the block reads no setup from the shell', "  const setup = useContext(SetupContext);", "  const setup = { check: null, open: (_from: string) => {} };"],
  // The row's outline button, never drawn as chosen, is the card's ink pill since D298: the old rule is gone, and
  // this break takes its place.
  [YW, 'the block\'s button is drawn as an outline, not in ink', Y_OPEN, Y_OPEN.replace('{ backgroundColor: p.accent }', "{ borderWidth: 1, borderColor: p.border2 }")],
  // ── the card's line (FromWatch.tsx) ──
  [FW, 'the line shows on every done run', F_SHOWS, "  if (false) return null;"],
  [FW, 'the line never shows', F_SHOWS, "  if (useContext(WatchContext).shows(week, dayKey)) return null;"],
  [FW, 'the line asks the shell about another day', F_SHOWS, F_SHOWS.replace("shows(week, dayKey)", "shows(week, 'mon')")],
  [FW, 'with no shell every card shows the line', "createContext<WatchShell>({ shows: () => false });", "createContext<WatchShell>({ shows: () => true });"],
  [FW, 'the line is drawn in the loud colour', "style={[s.line, { color: p.muted }]}>{FROM_WATCH}</Text>;", "style={[s.line, { color: p.text }]}>{FROM_WATCH}</Text>;"],
  [FW, 'the line draws other words', "style={[s.line, { color: p.muted }]}>{FROM_WATCH}</Text>;", "style={[s.line, { color: p.muted }]}>{'Imported'}</Text>;"],
  // ── Save on a card the watch filled (record-writes.ts; Amendment 4) ──
  [SAVE, 'Save writes the recording over the watch\'s numbers', V_KEEP, V_KEEP.replace("if (fromWatch(", "if (false && fromWatch(")],
  [SAVE, 'Save keeps whatever the entry held', V_KEEP, "  if (true) Object.assign(nodes, nodesOf(drawn));"],
  [SAVE, 'Save reads the watch\'s import of another week', V_KEEP, V_KEEP.replace("s.week, s.dayKey, e)", "s.week + 1, s.dayKey, e)")],
  [SAVE, 'Save reads the watch\'s import against no entry', V_KEEP, V_KEEP.replace("s.dayKey, e)", "s.dayKey, null)")],
  // ── the package, the read string and the two entitlements (app.config.js, package.json, health.ts) ──
  [CFG, 'the read string is another', "const HEALTH_READ = 'The Asylum reads the runs your watch saves to Health, so they fill your run cards. It stays on this phone.';", "const HEALTH_READ = 'IA Next wants to read your health data';"],
  [CFG, 'the write string is left out, which App Store Connect refuses', "        NSHealthUpdateUsageDescription: HEALTH_WRITE,", "        NSHealthUpdateUsageDescription: false,"],
  [CFG, 'the write string is left to the plugin', "        NSHealthUpdateUsageDescription: HEALTH_WRITE,\n", ""],
  [CFG, 'background delivery is off', "        background: true,", "        background: false,"],
  [CFG, 'the plugin is not HealthKit\'s', "      ['@kingstinct/react-native-healthkit', {", "      ['expo-health', {"],
  [CFG, 'the read string is not handed to the plugin', "        NSHealthShareUsageDescription: HEALTH_READ,\n", ""],
  [PKG, 'the HealthKit package floats', "\"@kingstinct/react-native-healthkit\": \"16.2.0\"", "\"@kingstinct/react-native-healthkit\": \"^16.2.0\""],
  [PKG, 'the nitro modules float', "\"react-native-nitro-modules\": \"0.37.2\"", "\"react-native-nitro-modules\": \"^0.37.2\""],
  [HF, 'a build without the package fails as it loads', "  } catch {\n    return null;\n  }", "  } catch (e) {\n    throw e;\n  }"],
  [HF, 'Health is never found', "    return kit && typeof kit.isHealthDataAvailable === 'function' ? healthOver(kit) : null;", "    return null;"],
  [HF, 'the package is asked for outside the try', "  try {\n    // Asked for here", "  {\n    // Asked for here"],
  // ── the builds (scripts/ios.mjs, scripts/testflight.mjs) ──
  [IOS, 'the simulator build a developer runs is unsigned', G_SIGN, "    'CODE_SIGNING_ALLOWED=NO', 'build',"],
  [IOS, 'CI\'s simulator build is signed', G_SIGN, "    'CODE_SIGN_IDENTITY=-', 'CODE_SIGNING_REQUIRED=NO', 'build',"],
  [IOS, 'the developer\'s build is CI\'s', "const LOCAL = cmd === 'sim';", "const LOCAL = cmd === 'never';"],
  [IOS, 'every simulator build is the developer\'s', "const LOCAL = cmd === 'sim';", "const LOCAL = cmd === 'sim' || cmd === 'build';"],
  [IOS, 'the release archives under a profile that does not allow HealthKit', "  if (health) fail(health);", "  if (health) warn(health);"],
  [IOS, 'the release checks the widget\'s profile for HealthKit', "profiles.filter((p) => p.bundleId === nextRelease().bundleId).map((p) => healthkitProblem(p))", "profiles.map((p) => healthkitProblem(p))"],
  [IOS, 'the profile\'s text is not kept for the check', "    return { ...profile, path, text };", "    return { ...profile, path };"],
  [TF, 'the entitlement checked is background delivery', "export const HEALTHKIT = 'com.apple.developer.healthkit';", "export const HEALTHKIT = 'com.apple.developer.healthkit.background-delivery';"],
  [TF, 'an entitlement set false is allowed', "'</key>\\\\s*<true/>').test(profile);", "'</key>').test(profile);"],
  [TF, 'every profile allows HealthKit', "  if (profileAllows(profile.text, HEALTHKIT)) return null;", "  if (true) return null;"],
  [TF, 'no profile allows HealthKit', "  if (profileAllows(profile.text, HEALTHKIT)) return null;", "  if (false) return null;"],
  [TF, 'the refusal does not name the secret', "make the profile again and replace the secret IOS_PROFILE_APP ", "make the profile again "],
  // ── the wiring (App.tsx, bugs/Bugs.tsx, this-week/ThisWeek.tsx) ──
  [APP, 'the app starts as never connected', "  const [watchOn, setWatchOn] = useState(() => !!readWatch(phoneStore).since);", "  const [watchOn, setWatchOn] = useState(false);"],
  [APP, 'a pop-up does not cover the telling', A_COVER, "  coveredRef.current = !!toast;"],
  [APP, 'a toast does not cover the telling', A_COVER, "  coveredRef.current = !!pop;"],
  [APP, 'the telling is made with the app behind', "    front: () => AppState.currentState === 'active',", "    front: () => true,"],
  [APP, 'the telling never sees the screen covered', "    covered: () => coveredRef.current,", "    covered: () => false,"],
  [APP, 'the telling\'s timers are not the app\'s', "    later: (run, ms) => { timers.current.push(setTimeout(run, ms)); },", "    later: (run, ms) => { setTimeout(run, ms); },"],
  [APP, 'the read places on the program in hand whatever is active', "program: () => programFor(phoneStore, hand.prog, Date.now()),", "program: () => hand.prog as never,"],
  [APP, 'the read has no recorder to ask', "{ store: phoneStore, health: HEALTH, gps: GPS, program:", "{ store: phoneStore, health: HEALTH, gps: null, program:"],
  [APP, 'a placed run does not draw This Week again', A_WROTE, "    () => { tellWatch(); },"],
  [APP, 'a placed run is not told of', A_WROTE, "    () => { setWrites((n) => n + 1); },"],
  [APP, 'Health is read before the athlete connects', A_GUARD, A_GUARD.replace(" || !watchOn", "")],
  [APP, 'Health is read before iOS has asked', A_GUARD, A_GUARD.replace(" || healthAsked !== true", "")],
  [APP, 'Health is read while iOS is still being asked', A_GUARD, A_GUARD.replace("healthAsked !== true", "healthAsked === false")],
  [APP, 'iOS is never asked whether it has shown its sheet', A_ASKED, "  useEffect(() => { /* never asked */ }, []);"],
  [APP, 'a failed ask of iOS reads as shown', A_ASKED, A_ASKED.replace("() => setHealthAsked(false)", "() => setHealthAsked(true)")],
  [APP, 'the app starts as though iOS had asked', "  const [healthAsked, setHealthAsked] = useState<boolean | null>(null);", "  const [healthAsked, setHealthAsked] = useState<boolean | null>(true);"],
  [APP, 'Allow does not mark iOS as having asked', A_ALLOWED, A_ALLOWED.replace(" setHealthAsked(true);", "")],
  [APP, 'Bugs is not told that iOS has not asked', A_BUGS, A_BUGS.replace("watchAsked={healthAsked !== false}", "watchAsked={true}")],
  [APP, 'Bugs offers Allow while iOS is still being asked', A_BUGS, A_BUGS.replace("healthAsked !== false", "healthAsked === true")],
  [APP, 'Health is not read as the app launches', A_START, A_START.replace("    readHealth();\n", "")],
  [APP, 'a run placed while the app was shut is not told of', A_START, A_START.replace("    tellWatch();\n", "")],
  [APP, 'Health does not wake the app', A_START, A_START.replace("HEALTH.watch(readHealth)", "((): void => {})")],
  [APP, 'Health is not read on the return to the front', A_FRONT, A_FRONT.replace("{ readHealth(); tellWatch(); }", "{ tellWatch(); }")],
  [APP, 'the return to the front tells of nothing', A_FRONT, A_FRONT.replace("{ readHealth(); tellWatch(); }", "{ readHealth(); }")],
  [APP, 'Health is read as the app goes behind', A_FRONT, A_FRONT.replace("s === 'active'", "s !== 'active'")],
  [APP, 'the listeners are never let go', "    return () => { front.remove(); stop(); };\n  }, [readHealth, tellWatch, watchOn, healthAsked]);", "    return () => {};\n  }, [readHealth, tellWatch, watchOn, healthAsked]);"],
  [APP, 'the read does not start when the athlete connects', "  }, [readHealth, tellWatch, watchOn, healthAsked]);", "  }, [readHealth, tellWatch, healthAsked]);"],
  [APP, 'the read does not start when iOS answers', "  }, [readHealth, tellWatch, watchOn, healthAsked]);", "  }, [readHealth, tellWatch, watchOn]);"],
  [APP, 'Allow does not start the read', A_ALLOWED, A_ALLOWED.replace("setWatchOn(true); ", "")],
  [APP, 'Allow does not draw Bugs again', A_ALLOWED, A_ALLOWED.replace(" setWrites((n) => n + 1);", "")],
  [APP, 'a refusal starts the read', A_ALLOWED, A_ALLOWED.replace("if (ok) ", "")],
  [APP, 'Allow answers that Health opened whatever it did', "    return ok;\n  });\n  const watchShell", "    return true;\n  });\n  const watchShell"],
  [APP, 'Allow in the shell keeps no day', "allowWatch(phoneStore, HEALTH, Date.now())", "HEALTH.allow()"],
  [APP, 'the card\'s line reads no program', "    shows: (week, key) => !!hand.prog && watchShows(phoneStore, hand.prog.id, week, key),", "    shows: () => false,"],
  [APP, 'This Week is not told of the watch', "          <WatchContext.Provider value={watchShell}>", "          <WatchContext.Provider value={{ shows: () => false }}>"],
  [APP, 'Bugs has no Your watch though the build holds Health', A_BUGS, A_BUGS.replace("HEALTH ? allowHealth : null", "null")],
  [APP, 'Bugs offers Your watch with no Health', A_BUGS, A_BUGS.replace("HEALTH ? allowHealth : null", "allowHealth")],
  [BUGS, 'Bugs draws no Your watch', B_BLOCK, ""],
  [BUGS, 'Your watch stands with no Health in the build', B_BLOCK, "        {<YourWatch palette={p} store={store} asked={watchAsked} />}\n"],
  [BUGS, 'Your watch is told iOS has asked whatever it said', B_BLOCK, B_BLOCK.replace("asked={watchAsked}", "asked={true}")],
  [BUGS, 'Your watch reads no store', B_BLOCK, B_BLOCK.replace("store={store}", "store={null as never}")],
  [WEEK, 'the line shows on a lift card', K_LINE, K_LINE.replace("k.done && k.kind === 'run' && ", "k.done && ")],
  [WEEK, 'the line shows on a run not done', K_LINE, K_LINE.replace("k.done && k.kind === 'run' && ", "k.kind === 'run' && ")],
  [WEEK, 'This Week draws no line', K_LINE, K_LINE.replace("{k.done && ", "{false && k.done && ")],
  [WEEK, 'the line asks about another day', K_LINE, K_LINE.replace("dayKey={k.key}", "dayKey={'mon'}")],

  // ── every watch on the pick (Amendment 3, 2026-12-13): the rule each watch is read by, and what Health hands over ──
  [CI, 'an Apple Watch is read by its name', C_APPLE, "  if (w === 'apple watch') return fold(run.source) === w;"],
  [CI, 'an Apple Watch reads every device', C_APPLE, "  if (w === 'apple watch') return true;"],
  [CI, 'an Apple Watch reads a model id that holds Watch anywhere', C_APPLE, C_APPLE.replace("/^Watch/", "/Watch/")],
  [CI, 'the Apple Watch rule is never asked', C_APPLE, ""],
  [CI, 'Garmin is read by its bundle id alone', C_GARMIN, C_GARMIN.replace(" || GARMIN_NAMES.includes(fold(run.source))", "")],
  [CI, 'Garmin is read by its name alone', C_GARMIN, C_GARMIN.replace("run.app === GARMIN_APP || ", "")],
  [CI, 'Garmin reads every app', C_GARMIN, "  if (w === 'garmin') return true;"],
  [CI, 'Garmin Connect has another bundle id', "const GARMIN_APP = 'com.garmin.connect.mobile';", "const GARMIN_APP = 'com.garmin.connect';"],
  [CI, 'Garmin Connect is not read by its short name', "const GARMIN_NAMES = ['connect', 'garmin connect'];", "const GARMIN_NAMES = ['garmin connect'];"],
  [CI, 'Garmin Connect is not read by its full name', "const GARMIN_NAMES = ['connect', 'garmin connect'];", "const GARMIN_NAMES = ['connect'];"],
  [CI, 'the watch asked is matched by its case', "  const w = fold(watch);", "  const w = watch.trim();"],
  [CI, 'the pick offers Garmin before COROS', "export const WATCHES = ['COROS', 'Garmin', 'Apple Watch'] as const;", "export const WATCHES = ['Garmin', 'COROS', 'Apple Watch'] as const;"],
  [CI, 'the pick offers no Apple Watch', "export const WATCHES = ['COROS', 'Garmin', 'Apple Watch'] as const;", "export const WATCHES = ['COROS', 'Garmin'] as const;"],
  [HB, 'a run carries no bundle id', H_RUN, "    ...(device ? { device } : {}),"],
  [HB, 'a run carries no model id', H_RUN, "    ...(app ? { app } : {}),"],
  [HB, 'a run carries empty ids where Health hands none', H_RUN, "    app,\n    device,"],
  [HB, 'the bundle id is the app\'s name', "s.sourceRevision.source.bundleIdentifier) || '');", "s.sourceRevision.source.name) || '');"],
  [HB, 'the model id is not read', "const deviceOf = (s: Sourced): string => String((s.sourceRevision && s.sourceRevision.productType) || '');", "const deviceOf = (s: Sourced): string => String((s.sourceRevision && '') || '');"],
  // ── Sign in to COROS (D354 with Amendment 2): core's reading of COROS's answer, the account, the read, the row ──
  [CC, 'a start 3 minutes off is the same run', "export const COROS_START_MS = 2 * 60 * 1000;", "export const COROS_START_MS = 3 * 60 * 1000;"],
  [CC, 'a span 5 s off is the same run', "export const COROS_SPAN_S = 2;", "export const COROS_SPAN_S = 5;"],
  [CC, 'hours are not read', "  return (m[1] ? +m[1] * 3600 : 0) + +m[2]! * 60 + +m[3]!;", "  return +m[2]! * 60 + +m[3]!;"],
  [CC, 'a quoted answer is read as it came', "  if (/^\\s*\"/.test(text)) {", "  if (false) {"],
  [CC, 'a block with no time is read as 0', "    if (!w || !d) continue;", "    if (!w) continue;"],
  [CC, 'a window of nothing is a record', "    if (seconds === null || !(seconds > 0) || !(endMs > startMs)) continue;", "    if (seconds === null || !(seconds > 0)) continue;"],
  [CC, 'the window is read in seconds as ms', "    const startMs = +w[1]! * 1000, endMs = +w[2]! * 1000;", "    const startMs = +w[1]!, endMs = +w[2]!;"],
  [CC, 'any start is the same run', "    if (Math.abs(r.startMs - run.startMs) > COROS_START_MS) continue;", "    if (false) continue;"],
  [CC, 'any span is the same run', "    if (Math.abs((r.endMs - r.startMs) / 1000 - run.seconds) > COROS_SPAN_S) continue;", "    if (false) continue;"],
  [CC, 'the last record near the start is taken', "    if (!best || Math.abs(r.startMs - run.startMs) < Math.abs(best.startMs - run.startMs)) best = r;", "    best = r;"],
  [CC, 'a time over the window is trusted', "  if (!best || best.seconds > (best.endMs - best.startMs) / 1000) return null;", "  if (!best) return null;"],
  [CC, 'COROS is asked from the run\'s own day', "  return { startDate: day(lo - 86400000), endDate: day(hi + 86400000) };", "  return { startDate: day(lo), endDate: day(hi + 86400000) };"],
  [CC, 'COROS is asked up to the first run', "  return { startDate: day(lo - 86400000), endDate: day(hi + 86400000) };", "  return { startDate: day(lo - 86400000), endDate: day(lo + 86400000) };"],
  [CA, 'another client signs in', "  client: '2bf6fa00-75f7-42e2-8052-147b8a16fbb0',", "  client: 'iron-asylum',"],
  [CA, 'the sign in returns to the app\'s scheme', "  returnPage: 'https://bigyerr.github.io/TheBig6V2/oauth/coros',", "  returnPage: 'com.bigyerr.ironasylum://oauth/coros',"],
  [CA, 'every sport is read', "export const COROS_RUNS = [100, 101, 102, 103] as const;", "export const COROS_RUNS = [] as const;"],
  [CA, 'a token is refreshed only once it has ended', "export const COROS_SLACK_MS = 60 * 1000;", "export const COROS_SLACK_MS = 0;"],
  [CA, 'the challenge is the verifier itself', "    code_challenge: b64url(await d.sha256(verifier)), code_challenge_method: 'S256', state,", "    code_challenge: verifier, code_challenge_method: 'S256', state,"],
  [CA, 'the state is not checked', "  if (q.get('state') !== state || !code) return false;", "  if (!code) return false;"],
  [CA, 'the verifier is not sent', "code, redirect_uri: COROS.returnPage, client_id: COROS.client, code_verifier: verifier, resource: COROS.issuer,", "code, redirect_uri: COROS.returnPage, client_id: COROS.client, resource: COROS.issuer,"],
  [CA, 'a token answer without a refresh is kept', "    if (!t.access_token || !t.refresh_token) return null;", "    if (!t.access_token) return null;"],
  [CA, 'sign out revokes nothing', "      try { await d.fetch(COROS.issuer + '/oauth2/revoke',", "      try { if (0) await d.fetch(COROS.issuer + '/oauth2/revoke',"],
  [CA, 'sign out keeps the tokens', "  try { await d.keys.del(COROS_ITEM); } catch { /* nothing kept */ }", "  try { /* kept */ } catch { /* nothing kept */ }"],
  [CA, 'a refused refresh keeps the tokens', "    if (r.status === 400 || r.status === 401) { await d.keys.del(COROS_ITEM); return 'out'; }", "    if (r.status === 400 || r.status === 401) return 'out';"],
  [CA, 'a refreshed token is not kept', "    await d.keys.set(COROS_ITEM, JSON.stringify(n));\n    return n.access;", "    return n.access;"],
  [CA, 'a 401 keeps the tokens', "    if (init.status === 401) { await d.keys.del(COROS_ITEM); return 'out'; }", "    if (init.status === 401) return null;"],
  [CA, 'the session is not carried', "    if (session) headers['mcp-session-id'] = session;", "    if (session) headers['x-session'] = session;"],
  [CA, 'the read is told of no dates', "arguments: { ...dates, sportTypeCodes: [...COROS_RUNS], limit: 100 } } });", "arguments: { sportTypeCodes: [...COROS_RUNS], limit: 100 } } });"],
  [RD, 'COROS is asked for every watch', "  if (!ask || state.source.trim().toLowerCase() !== 'coros') return runs;", "  if (!ask) return runs;"],
  [RD, 'COROS is asked for indoor runs', "  const fresh = freshRuns(state, runs).filter((r) => !r.indoor);", "  const fresh = freshRuns(state, runs);"],
  [RD, 'not signed in drops every run', "  if (got === 'out') return runs;", "  if (got === 'out') return [];"],
  [RD, 'a run waits for COROS forever', "    const held = new Set(fresh.filter((r) => now - r.startMs < COROS_WAIT_MS).map((r) => r.id));", "    const held = new Set(fresh.map((r) => r.id));"],
  [RD, 'no run waits for COROS', "    return runs.filter((r) => !held.has(r.id));", "    return runs;"],
  [RD, 'a run already handled takes COROS\'s time', "    if (!ids.has(r.id)) return r;", "    if (false) return r;"],
  [RD, 'COROS\'s time is not taken', "    return t === null ? r : { ...r, seconds: t };", "    return r;"],
  [RD, 'the pass is handed Health\'s times', "  const runs = await withCorosTimes(state, read, d.coros, d.now());", "  const runs = read;"],
  [YM, 'the row shows for every watch', "  if (!can || signedIn === null || !setUp(state.since, asked) || state.source.trim().toLowerCase() !== 'coros') return null;", "  if (!can || signedIn === null || !setUp(state.since, asked)) return null;"],
  [YM, 'the row shows before the Keychain answers', "  if (!can || signedIn === null || !setUp(state.since, asked) ||", "  if (!can || !setUp(state.since, asked) ||"],
  [YM, 'a failed sign in is not said', "  return { note: failed ? WATCH_COPY.corosFailed : '', button: WATCH_COPY.coros, does: 'in' };", "  return { note: '', button: WATCH_COPY.coros, does: 'in' };"],
  [YM, 'signed in offers Sign in', "  if (signedIn) return { note: WATCH_COPY.corosIn, button: WATCH_COPY.corosOut, does: 'out' };", "  if (signedIn) return { note: WATCH_COPY.corosIn, button: WATCH_COPY.coros, does: 'in' };"],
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
  say.push('# The Expo app\'s watch import: a break per rule, and the test files each turns red');
  say.push('');
  say.push('Written by `node tests/measure/native-watch-import_breaks.mjs` (read-only here; each break is made in a copy of the tree and put back).');
  say.push('');
  say.push('- The fast files, run on each break: ' + line(FAST) + '. Unbroken, they hold ' + clean.fast + ' tests and all pass.');
  say.push('- The import has no sweep: a run card is written through the hand log\'s own writer and a rest day as the rest sheet writes it, which the session sheet\'s, the cardio sheet\'s and the rest sheet\'s lists hold.');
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
  writeFileSync(join(HERE, 'native-watch-import_breaks.md'), say.join('\n') + '\n');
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
if (!only && !part && !onlyFile) writeFileSync(join(HERE, 'native-watch-import_breaks.md'), say.join('\n') + '\n');
console.log(say.slice(-1)[0]);
