// native-sim: a test phone's keys written into the iOS simulator's beta store, for a look at a piece the copy of
// Mario's backup has no day for (CLAUDE.md, Native: the simulator's store is saved aside first and put back after,
// both hashes in the report). The phone is a fresh HALF_MANNY, created on a Monday ten days before the instant it is
// launched at, so its runs carry the engine's own doses (a target and a ceiling on every easy and long run).
// Only the simulator's store is ever written this way, never a phone's.
//
// Usage, from tests/, with the beta stopped (xcrun simctl terminate booted com.bigyerr.ironasylum.next):
//   node --no-warnings --import ./measure/native-deck-popups_resolve.mjs measure/native-sim_seed.ts
//        (writes nothing: prints the program's id and the runs of its first three weeks and its last two)
//   node --no-warnings --import ./measure/native-deck-popups_resolve.mjs measure/native-sim_seed.ts "<store>" [now]
//        (every key of <store> removed, the phone's keys written; `now` is the launch's instant, a local date
//        and time such as 2026-12-03T20:00:00, by default this Mac's own)
// <store> is Documents/SQLite/iron-asylum-state in the beta's data container. The container moves at every install,
// so its path is read again after each build: xcrun simctl get_app_container booted com.bigyerr.ironasylum.next data
import '../support/native-launch.ts';
import { fixtures } from '../support/app.ts';
import { DAYS7 } from '../support/native-deck.ts';
import { sqliteTestStore } from '../support/sqlite-kv.ts';
import { Phone } from '../support/stored-state.ts';

const pad = (n: number): string => String(n).padStart(2, '0');
const local = (d: Date): string => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':00';

const path = process.argv[2] || '';
const now = process.argv[3] || local(new Date());
// The Monday on or before ten days back, 9 in the morning.
const made = new Date(now);
made.setDate(made.getDate() - 10);
made.setDate(made.getDate() - ((made.getDay() + 6) % 7));
made.setHours(9, 0, 0, 0);

const P = new Phone().launch(local(made));
P.generate(fixtures.HALF_MANNY);
P.launch(now);

type Day = { rest?: boolean; cardio?: { type?: string; subtype?: string; dose?: Record<string, unknown> | null } | null } | null;
const total: number = P.prog.totalWeeks;
console.log('program ' + P.prog.id + ', ' + total + ' weeks, made ' + local(made) + ', launched ' + now);
for (let w = 1; w <= total; w++) {
  if (w > 3 && w < total - 1) continue;
  for (const d of DAYS7) {
    const day = P.day(w, d as never) as Day;
    if (!day || day.rest || !day.cardio) continue;
    console.log('  week ' + w + ' ' + d + ': ' + day.cardio.type + ', ' + day.cardio.subtype + ', dose ' + JSON.stringify(day.cardio.dose || null));
  }
}
if (!path) {
  console.log('no store named: nothing written');
} else {
  const store = sqliteTestStore(path);
  const had = store.keys().length;
  for (const k of store.keys()) store.remove(k);
  const keys = Object.entries(P.dump());
  for (const [k, v] of keys) store.set(k, v);
  console.log('wrote ' + keys.length + ' keys over ' + had + ' in ' + path);
}
