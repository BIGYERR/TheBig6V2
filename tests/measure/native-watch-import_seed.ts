// native-watch-import: made up watch runs placed on a test phone in the iOS simulator's beta store, for a look at
// From your watch and the Your watch block (D292, docs/decisions/watch-import.md). The simulator's Health holds no
// workout from a watch, so the runs are handed to the import's own pass here (watch-writes.ts importRuns), which
// writes them as it would write Health's: through the hand log's writer, with the import's key beside them.
//
// It runs on a store native-sim_seed.ts has just written (a fresh HALF_MANNY made on a Monday ten days back), with
// the beta stopped. Only the simulator's store is ever written this way, never a phone's (CLAUDE.md, Native: the
// store is saved aside first and put back after, both hashes in the report).
//
// Usage, from tests/:
//   node --no-warnings --import ./measure/native-deck-popups_resolve.mjs measure/native-watch-import_seed.ts "<store>" [now] [--off]
//        `now` is the instant the seed was launched at (a local date and time, by default this Mac's own).
//        --off writes nothing of the watch's: the block as it stands before Allow.
//   node --no-warnings --import ./measure/native-deck-popups_resolve.mjs measure/native-watch-import_seed.ts "<store>" --source Health
//        writes one thing: the app whose workouts are read, on a store the athlete has connected (Allow, in the
//        app). A run added by hand in the simulator's Health app is saved by "Health", so with this the import reads
//        it through HealthKit itself, end to end. Nothing else of the key is touched.
// It prints each run and where it went. What it places, from the program's start to today, oldest first: an indoor
// run, a run on a lift only day, a run on a day the athlete had typed, a run on a rest day, a run on a session that
// needs its splits where the program has one, and a run on the newest run card that is a whole outing.
import '../support/native-launch.ts';
import type { WatchRun } from '@ia/core';
import { dayStoreKey, readDayLogs, writeDayLogs } from '@ia/core/engine/state-day-log.ts';
import { doseFromCardio } from '../../frontends/native/src/day-detail/sheet-readers.ts';
import { liveProgram } from '../../frontends/native/src/this-week/week-screen.ts';
import { WATCH_KEY, connectWatch, readWatch, writeWatch } from '../../frontends/native/src/watch-import/watch-store.ts';
import { type ImportProgram, dayOnDate, importRuns } from '../../frontends/native/src/watch-import/watch-writes.ts';
import { watchBlock } from '../../frontends/native/src/watch-import/your-watch-model.ts';
import { sqliteTestStore } from '../support/sqlite-kv.ts';

const path = process.argv[2] || '';
const off = process.argv.includes('--off');
const sourceAt = process.argv.indexOf('--source');
const given = process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : '';
if (!path) { console.error('usage: native-watch-import_seed.ts "<store>" [now] [--off]'); process.exit(2); }
const now = given ? new Date(given) : new Date();

const pad = (n: number): string => String(n).padStart(2, '0');
const iso = (d: Date): string => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());

const store = sqliteTestStore(path);
if (sourceAt > 0) {
  const state = readWatch(store), source = process.argv[sourceAt + 1] || '';
  if (!state.since || !source) { console.error('--source needs a name and a store the athlete has connected (Allow, in the app)'); process.exit(1); }
  writeWatch(store, { ...state, source });
  console.log('the watch app read is now ' + source + ' (connected ' + state.since + ', ' + state.runs.length + ' runs kept)');
  process.exit(0);
}
store.remove(WATCH_KEY);
if (off) { console.log('the watch\'s key removed: the block as it stands before Allow'); process.exit(0); }

const quiet = { overlay: () => {}, freeze: () => {}, rebuild: () => {} };
const prog = liveProgram(store, now.getTime(), quiet) as unknown as (ImportProgram & { startDate: string }) | null;
if (!prog) { console.error('the store holds no active program: run native-sim_seed.ts on it first'); process.exit(1); }

type Day = { rest?: boolean; cardio?: { type?: string; subtype?: string } | null; sections?: { items?: unknown[] }[] };
const days: { date: string; week: number; key: string; day: Day }[] = [];
for (let d = new Date(prog.startDate + 'T00:00:00'); iso(d) <= iso(now); d.setDate(d.getDate() + 1)) {
  const at = dayOnDate(prog, iso(d));
  const day = at && (prog.weeks[at.week]![at.key] as Day | null);
  if (at && day) days.push({ date: iso(d), week: at.week, key: at.key, day });
}
const isRun = (x: Day): boolean => !x.rest && !!x.cardio && String(x.cardio.type).toLowerCase() === 'run';
const whole = (x: Day): boolean => isRun(x) && (() => { const dose = doseFromCardio(x.cardio as never); return !dose || dose.k === 'time' || dose.k === 'dist'; })();
const used = new Set<string>();
const pick = (want: (x: Day) => boolean, newest = false): (typeof days)[number] | null => {
  const list = newest ? [...days].reverse() : days;
  const hit = list.find((x) => !used.has(x.date) && want(x.day)) || null;
  if (hit) used.add(hit.date);
  return hit;
};

connectWatch(store, prog.startDate);
const runs: WatchRun[] = [];
let n = 0;
const run = (at: { date: string } | null, seconds: number, metres: number, over: Partial<WatchRun> = {}): void => {
  if (!at) return;
  const [y, m, d] = at.date.split('-').map(Number);
  runs.push({ id: 'look-' + ++n, source: 'COROS', startMs: new Date(y!, m! - 1, d!, 7, 30).getTime(), seconds, metres, indoor: false, ...over });
};

const card = pick(whole, true);
const typed = pick(whole, true);
if (typed) {
  // A run the athlete typed by hand, before the watch's lands.
  const logs = readDayLogs(store, prog.id) as unknown as Record<string, Record<string, unknown>>;
  logs[dayStoreKey(typed.week, typed.key)] = { rpe: '', run_dist: '3.10', run_pace: '', run_mins: '31.00', run_reps: '', run_rep_time: '', bike_mins: '', swim_yards: '', notes: '', swapFrom: '', swapTo: '', week: typed.week, ts: now.getTime() - 86400000 };
  writeDayLogs(store, prog.id, logs as never);
}
run(pick(isRun), 1800, 5000, { indoor: true });
run(pick((x) => !x.rest && !x.cardio), 1500, 4200);
run(typed, 2400, 6400);
run(pick((x) => !!x.rest), 1830, 5000);
run(card, 2700, 7500);

const r = importRuns(store, prog, runs, {}, now.getTime());
console.log('program ' + prog.id + ', started ' + prog.startDate + ', now ' + now.toString());
for (const line of watchBlock(readWatch(store)).runs) console.log('  ' + line.head + '  ->  ' + line.where);
console.log(r.records.length + ' runs read, ' + r.placed + ' placed' + (card ? '; the run card is week ' + card.week + ' ' + card.key + ' (' + card.date + ')' : ''));
