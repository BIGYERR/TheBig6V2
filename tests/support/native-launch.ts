// One launch of the Expo app's seam, held to the launch the old page made on the same keys (the walkers' freeze,
// MIGRATION.md section 6, decision 28; before it, support/native-launch-page.ts made the comparison live at every
// launch of every test phone, and still does for a walk not yet frozen).
//
// At each launch the page made, with the keys as they stood BEFORE it, in the Expo app's SQLite store
// (support/sqlite-kv.ts), at the page's own instant and in its zone:
//
// 1. liveProgram (frontends/native/src/this-week/week-screen.ts) hands back the program the page held after its
//    launch (activeProg), whole, every field; or none where the page held none.
// 2. Its store then holds every ia_ key as the page's own launch left it, value for value (D289: the launch is
//    handed the store itself, and writes what the page's launch wrote: the active program put right, the lift log's
//    old keys folded, an older program repaired, the day edits of frozen weeks dropped).
// 3. The seam reported an overlay that failed as often as the page showed its toast.
//
// Under the page (UPDATE_WALKS=page) the page half marks each launch on the walk's tape and this compares live and
// records; from the record, the tape replays each launch where it fell (a walk file says
// `T.on('launch', (what) => sameLaunch(T, null, null, what))`). The keys before the launch, the instant, the zone,
// whether the page held a program and how often it showed its toast are what the seam starts from, so the record
// holds them whole. `launches` counts what was compared, so a test can say the check fired.
import assert from 'node:assert/strict';
import type { StateStore } from '@ia/core/engine/state-store.ts';
import * as screen from '../../frontends/native/src/this-week/week-screen.ts';
import { sqliteTestStore } from './sqlite-kv.ts';
import type { PagePhone, Tape } from './walk-tape.ts';

/** The page's toast for an overlay that did not apply (program-manage.ts), typed here by hand. */
export const TOAST = 'A plan change failed to apply. Flag it in Bugs.';

/** What the launches compared so far held. */
export const launches = { compared: 0, none: 0, wrote: 0, wroteKeys: 0, overlayFailed: 0, families: {} as Record<string, number> };

const held = (s: StateStore): Record<string, string> => Object.fromEntries(s.keys().filter((k) => k.startsWith('ia_')).sort().map((k) => [k, s.get(k)!]));
const filled = (keys: Record<string, string>): StateStore => { const s = sqliteTestStore(); for (const [k, v] of Object.entries(keys)) s.set(k, v); return s; };
const plain = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/**
 * One launch: the seam over the keys the page held before it launched, against the page `P` as that launch left it.
 * `P` and `pre` are the page's and are null from the record.
 */
export function sameLaunch(T: Tape, P: PagePhone | null, pre: Record<string, string> | null, what: string): void {
  // A history may move the zone between launches (the stored-state sweep walks three); the seam reads local time.
  const zone = T.input('the zone', () => process.env['TZ'] ?? null);
  const zoneWas = process.env['TZ'];
  if (zone !== null) process.env['TZ'] = zone;
  try {
    const before = T.inputStore('the keys before the launch', () => pre!);
    const now = T.input('the instant', () => P!.ev('Date.now()') as number);
    const told = { overlay: 0, freeze: 0, rebuild: 0 };
    const report = { overlay: () => { told.overlay++; }, freeze: () => { told.freeze++; }, rebuild: () => { told.rebuild++; } };

    const store = filled(before);
    const grid = screen.liveProgram(store, now, report);
    const after = held(store);
    // 2: every key, as the page's own launch left it.
    T.sameStore(what + ': the launch left the store other than the page\'s own launch left it', after, () => P!.dump());
    const wrote = [...new Set([...Object.keys(before), ...Object.keys(after)])].filter((k) => before[k] !== after[k]);
    if (wrote.length) {
      launches.wrote++;
      launches.wroteKeys += wrote.length;
      for (const k of wrote) { const f = k.replace(/_prog_.*$/, '_'); launches.families[f] = (launches.families[f] || 0) + 1; }
    }
    const has = T.input('the page holds a program', () => !!P!.prog);
    if (!has) {
      assert.equal(grid, null, what + ': the page holds no program, and the seam hands one back');
      launches.none++;
      return;
    }
    assert.ok(grid, what + ': the page holds a program, and the seam hands back none');
    T.same(what + ': the program the seam hands back is not the one the page holds', plain(grid), () => plain(P!.prog));
    const toasts = T.input('the page\'s toasts for an overlay that failed', () => P!.toasts.filter((t) => t === TOAST).length);
    assert.equal(told.overlay, toasts, what + ': the seam reported ' + told.overlay + ' overlays that failed, the page showed its toast ' + toasts + ' times');
    launches.compared++;
    launches.overlayFailed += told.overlay;
  } finally {
    if (zoneWas === undefined) delete process.env['TZ']; else process.env['TZ'] = zoneWas;
  }
}
