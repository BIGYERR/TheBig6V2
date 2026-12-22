// wildcard: the three Wildcard reports ruled on 2026-11-29 (D299, D300, D301), measured again on The Asylum as it
// stands after the cutover and the delete step, before they are built. Read-only (measure). No ruling.
//
// The rulings were measured on today's page (tests/measure/wildcard_three-reports.md), which the delete step took
// away. Here each walk is the Expo app's own code over its own SQLite store: a program made by the wizard's own build
// (finishGenerate), each launch the app's (liveProgram), Complete and the cards' Log the Wildcard sheet's own writers
// (random-writes.ts, random-screen.ts with the deck's tapLog), This Week its own model (drawWeek). The history a walk
// stands on (days done, days skipped) is written with core's day status writer, the one the deck and the sheet call.
//
// Usage: cd tests && npm run measure -- measure/wildcard_native-recheck.ts   (writes wildcard_native-recheck.md)
// TypeScript for the harness imports; node runs it with its types stripped. Not in the tests' type check.
process.env['TZ'] = 'America/New_York';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getWeekMonday } from '@ia/core/engine/calendar.ts';
import { setDayStatus } from '@ia/core/engine/state-day-status.ts';
import { entryDay } from '@ia/core/engine/state-lift-log.ts';
import { readWildcardDone, writeWildcardDone } from '@ia/core/engine/state-programs.ts';
import type { StateStore } from '@ia/core/engine/state-store.ts';
import { PROGRAMS } from '../support/programs.ts';
import { sqliteTestStore } from '../support/sqlite-kv.ts';
import { newDayInHand, openedDay } from '../../frontends/native/src/deck/deck-screen.ts';
import { tapLog } from '../../frontends/native/src/deck/deck-writes.ts';
import { typeLoad, typeRep } from '../../frontends/native/src/deck/set-fields.ts';
import { newRandState, openRandom, randCounter, wildFields, wildMoves, wildSession } from '../../frontends/native/src/random-workout/random-screen.ts';
import { completeWildcard } from '../../frontends/native/src/random-workout/random-writes.ts';
import { RAND_POOLS } from '../../frontends/native/src/random-workout/random-pools.ts';
import { goalOf } from '../../frontends/native/src/random-workout/random-screen.ts';
import { computeStreak } from '../../frontends/native/src/this-week/week-readers.ts';
import { drawWeek, liveProgram } from '../../frontends/native/src/this-week/week-screen.ts';
import { finishGenerate } from '../../frontends/native/src/wizard/wizard-writes.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..', '..');
const J = JSON.stringify;
const out: string[] = [];
const say = (s = ''): void => { out.push(s); };
const bump = (m: Record<string, number>, k: string, n = 1): void => { m[k] = (m[k] || 0) + n; };
const ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const CREATED = '2026-08-29T09:00:00';
const failed = { overlay: () => { throw new Error('an overlay failed'); }, freeze: () => { throw new Error('the freeze failed'); }, rebuild: () => { throw new Error('the rebuild failed'); } };
function atInstant<T>(ms: number, fn: () => T): T {
  const Real = Date;
  class Pinned extends Real {
    constructor(...a: unknown[]) { if (a.length === 0) super(ms); else super(...(a as [number])); }
    static override now(): number { return ms; }
  }
  (globalThis as { Date: DateConstructor }).Date = Pinned as unknown as DateConstructor;
  try { return fn(); } finally { (globalThis as { Date: DateConstructor }).Date = Real; }
}
const walkable = (seeded: any): any => (seeded.cardioGoals.swim ? { ...seeded, cardioGoals: { ...seeded.cardioGoals, swim: { ...seeded.cardioGoals.swim, baseMins: '10', baseSecs: '30' } } } : seeded);
const iso = (d: Date): string => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const held = (s: StateStore): Record<string, string> => Object.fromEntries(s.keys().filter((k) => k.startsWith('ia_')).sort().map((k) => [k, s.get(k)!]));
function copyOf(s: StateStore): StateStore { const c = sqliteTestStore(); for (const [k, v] of Object.entries(held(s))) c.set(k, v); return c; }
/** A program made by the wizard's build on the day it was made, its start the wizard's own or one asked. */
function made(cfg: unknown, start: string | null): { store: StateStore; id: string } {
  const store = sqliteTestStore();
  const ms = new Date(CREATED).getTime();
  const d = JSON.parse(J(walkable(cfg)));
  if (start) d.startDate = start;
  const prog = atInstant(ms, () => finishGenerate(store, d as never, ms, failed)).prog;
  return { store, id: prog.id };
}
const launch = (store: StateStore, ms: number): any => atInstant(ms, () => liveProgram(store, ms, failed));
const dayMs = (prog: any, week: number, key: string, hour = 12): number => { const d = getWeekMonday(prog.startDate); d.setDate(d.getDate() + (week - 1) * 7 + ORDER.indexOf(key)); d.setHours(hour, 0, 0, 0); return d.getTime(); };
const NAMES = Object.keys(PROGRAMS);
const CFGS = Object.values(PROGRAMS);
/** What This Week draws for a date: the strip's mark on that date's cell, and the tag under the hero. */
function drawn(store: StateStore, prog: any, ms: number): { mark: boolean; tag: string | null; streak: number; counter: string } {
  const now = new Date(ms);
  const v = drawWeek(store, prog, now, { shown: null, picked: null }, false).view;
  const strip = v.days ? v.days.strip : [];
  const cell = strip.find((c: any) => !c.empty && c.today) as any;
  return { mark: !!(cell && cell.mark === 'wild'), tag: v.days ? v.days.wildcard : null, streak: computeStreak(store, prog, prog.id, new Date(now.getFullYear(), now.getMonth(), now.getDate())), counter: randCounter(store, prog) };
}

say('# The three Wildcard reports measured again on The Asylum (D299, D300, D301)');
say();
say('Written by `cd tests && npm run measure -- measure/wildcard_native-recheck.ts` (read-only). The Expo app\'s own code over its own SQLite store: the ten seeded programs made by the wizard\'s build on ' + CREATED + ' (New York), each launch the app\'s, Complete and Log the Wildcard sheet\'s own writers, This Week its own model. The rulings\' measure ran on today\'s page (`wildcard_three-reports.md`); each section names its count beside today\'s.');
say();

// ── A ───────────────────────────────────────────────────────────────────────────────────────────────────────────────
{
  say('## A (D299). A Wildcard done off the program\'s calendar');
  say();
  const T: Record<string, number> = {};
  for (const [which, start] of [['own start', null], ['10 days on', '2026-09-08']] as const) {
    CFGS.forEach((c) => {
      const base = made(c, start);
      const prog0 = launch(base.store, new Date(CREATED).getTime());
      const first = new Date(prog0.startDate + 'T12:00:00');
      const days: Date[] = [];
      for (let d = new Date(CREATED.slice(0, 10) + 'T12:00:00'); d <= first; d.setDate(d.getDate() + 1)) days.push(new Date(d));
      const after = getWeekMonday(prog0.startDate); after.setDate(after.getDate() + prog0.totalWeeks * 7); after.setHours(12);
      days.push(after);
      for (const day of days) {
        const ms = day.getTime();
        const store = copyOf(base.store);
        const prog = launch(store, ms);
        atInstant(ms, () => completeWildcard(store, prog, 'Probe', new Date(ms)));
        const rec = readWildcardDone(store, prog.id).find((x) => x.title === 'Probe')!;
        const where = day >= after ? 'the day after the last week' : iso(day) === prog.startDate ? 'the first day' : 'before the first day';
        const v = drawn(store, prog, ms);
        // A before-start cell stands for a day of week 1 before the start (week-view-model.ts draws it empty, with its date).
        const cellWas = day >= getWeekMonday(prog.startDate) && iso(day) < prog.startDate;
        bump(T, which + ': ' + where + ': ' + (rec.week ? 'a day stamped' : 'no day stamped') + (where === 'before the first day' ? (cellWas ? ', a strip cell stands for it' : ', no strip cell') : '') + ' → ' + (v.mark || v.tag ? (v.mark ? 'mark' : '') + (v.tag ? (v.mark ? ', ' : '') + 'tag' : '') : 'nothing drawn'));
      }
    });
  }
  say('| The day Complete landed on: what the record holds → what This Week draws that day | Count |'); say('|---|---|');
  for (const [k, v] of Object.entries(T)) say('| ' + k + ' | ' + v + ' |');
  say();
  say('The earlier measure: own start 122 off the calendar before week 1, no day drawn; 10 days on 174 with no cell and 6 with a before-start cell, no day drawn; the day after the last week 10 of 10, no day drawn.');
  say();
}

// ── B ───────────────────────────────────────────────────────────────────────────────────────────────────────────────
{
  say('## B (D300). One Wildcard cannot be taken back');
  say();
  const sheet = readFileSync(join(REPO, 'frontends/native/src/random-workout/RandomWorkout.tsx'), 'utf8');
  const doneBlock = sheet.slice(sheet.indexOf('testID="rand-done"'), sheet.indexOf(') : (', sheet.indexOf('testID="rand-done"')));
  say('The sheet\'s done block (`RandomWorkout.tsx`) holds ' + (/Pressable/.test(doneBlock) ? 'a control' : 'no control, only its words (`RAND_WORDS.' + (doneBlock.match(/RAND_WORDS\.(\w+)/) || ['', '?'])[1] + '`, "✓ You\'ve done this one before")') + '; the one writer that takes entries out is the reset (`resetWildcards`, ' + (sheet.match(/resetWildcards\(/g) || []).length + ' call), which empties the record.');
  say();
  const T: Record<string, number> = {};
  CFGS.forEach((c) => {
    for (const skipFirst of [false, true]) for (const key of ORDER) {
      const base = made(c, null);
      let prog = launch(base.store, new Date(CREATED).getTime());
      // Weeks 1 and 2 done, and week 3 up to the day; the day itself skipped first in the second pass.
      for (let w = 1; w <= 3; w++) for (const k of ORDER) {
        if (w === 3 && ORDER.indexOf(k) >= ORDER.indexOf(key)) break;
        const d = prog.weeks[w][k];
        if (d && !d.rest) setDayStatus(base.store, prog.id, w, k, d.title, 'complete', dayMs(prog, w, k, 18));
      }
      const day = prog.weeks[3][key];
      if (!day) continue;
      if (skipFirst && day.rest) continue;
      const ms = dayMs(prog, 3, key, 19);
      if (skipFirst) setDayStatus(base.store, prog.id, 3, key, day.title, 'skipped', ms - 3600000);
      prog = launch(base.store, ms);
      const keys0 = held(base.store), v0 = drawn(base.store, prog, ms);
      const title = (RAND_POOLS[goalOf(prog)] || RAND_POOLS['balanced']!)[0]!.title;
      const wild0 = J(readWildcardDone(base.store, prog.id));
      atInstant(ms, () => completeWildcard(base.store, prog, title, new Date(ms)));
      const v1 = drawn(base.store, prog, ms);
      const changed = Object.keys(held(base.store)).filter((k) => keys0[k] !== base.store.get(k)).map((k) => k.split(prog.id).join('<id>'));
      // The undo, by hand: the record less its one entry, through core's writer.
      writeWildcardDone(base.store, prog.id, readWildcardDone(base.store, prog.id).filter((x) => x.title !== title));
      const v2 = drawn(base.store, prog, ms);
      const others = (k: Record<string, string>): string => J(Object.fromEntries(Object.entries(k).filter(([n]) => !n.startsWith('ia_wild_'))));
      const same = others(held(base.store)) === others(keys0) && J(readWildcardDone(base.store, prog.id)) === wild0 && J(v2) === J(v0);
      bump(T, (day.rest ? 'a rest day' : skipFirst ? 'a training day skipped first' : 'a training day') + ': streak ' + (v1.streak > v0.streak ? 'up' : 'held') + ' by Complete; ' + (v1.mark ? 'mark' : 'no mark') + ', ' + (v1.tag ? 'tag' : 'no tag') + ', counter ' + v0.counter + ' → ' + v1.counter + '; Complete wrote ' + changed.join(', ') + '; the entry taken out: ' + (same ? 'every other key, the record\'s entries, the mark, the tag, the streak and the counter as before' : '**not as before**'));
    }
  });
  say('| Day Complete landed on (week 3): what it moved, and the entry taken out | Count |'); say('|---|---|');
  for (const [k, v] of Object.entries(T)) say('| ' + k + ' | ' + v + ' |');
  say();
  say('The earlier measure: 122 of 122, each Complete writing `ia_wild_<id>` alone, and the entry taken out putting the counter, the W mark, the tag and the streak back.');
  say();
}

// ── C ───────────────────────────────────────────────────────────────────────────────────────────────────────────────
{
  say('## C (D301). A Wildcard card\'s Log lands on a program day');
  say();
  const T: Record<string, number> = {};
  let pairs = 0, onDay = 0;
  CFGS.forEach((c) => {
    for (const where of ['a later training day opened first', 'no day opened, This Week on this week', 'no day opened, This Week on next week'] as const) {
      const base = made(c, null);
      let prog = launch(base.store, new Date(CREATED).getTime());
      const ms = dayMs(prog, 3, 'mon', 10);
      prog = launch(base.store, ms);
      const hand = newDayInHand();
      let week = 3;
      if (where.startsWith('a later')) {
        const later = ORDER.slice(2).find((k) => prog.weeks[3][k] && !prog.weeks[3][k].rest)!;
        openedDay(hand, prog, later);
      } else if (where.endsWith('next week')) week = 4;
      const before = held(base.store);
      const sheet = openRandom(newRandState(), base.store, prog, hand, week, () => 0.37, ms);
      const x = wildMoves(sheet.sections).find((m) => m.log && m.log.sets && m.log.load);
      if (!x) { bump(T, where + ': the draw holds no card with a load'); continue; }
      let F = wildFields(sheet.sections);
      F = { ...F, [x.exKey]: typeLoad(typeRep(typeRep(F[x.exKey]!, 0, '5'), 1, '5'), '100') };
      tapLog(wildSession(base.store, prog, hand, week), F, x, ms);
      const after = held(base.store);
      const fams = Object.keys(after).filter((k) => before[k] !== after[k]).map((k) => k.split(prog.id).join('<id>')).sort();
      const exw = JSON.parse(after['ia_exw_' + prog.id] || '{}');
      const ent = Object.values(exw).flatMap((v: any) => (v && v.entries) || []).pop() as any;
      const dk = ent ? entryDay(ent) : null;
      const d = ent && dk ? prog.weeks[ent.week] && prog.weeks[ent.week][dk] : null;
      const hist0 = JSON.parse(before['ia_hist_' + prog.id] || '{}'), hist1 = JSON.parse(after['ia_hist_' + prog.id] || '{}');
      const snapped = Object.keys(hist1).filter((k) => !hist0[k]);
      bump(T, where + ' → stored under week ' + (ent ? (ent.week === 3 ? 'this one' : 'a later one') : 'none') + ', read as ' + (dk ? dk + ' (' + (d ? (d.rest ? 'a rest day' : 'a training day') : 'no day') + ')' : 'no day') + '; keys written: ' + fams.join(', ') + (snapped.length ? '; a day snapshotted' : ''));
    }
    // How often a Wildcard's lift is on the training day its Log would land on: every workout against week 3's days.
    const base = made(c, null);
    const prog = launch(base.store, dayMs(launch(base.store, new Date(CREATED).getTime()), 3, 'mon', 10));
    const st = newRandState();
    st.filter = 'mine';
    const seen = new Set<string>();
    for (let i = 0; i < 400; i++) {
      const sh = openRandom(st, base.store, prog, newDayInHand(), 3, () => (i * 0.6180339) % 1, dayMs(prog, 3, 'mon'));
      if (seen.has(sh.head.title)) continue;
      seen.add(sh.head.title);
      const names = new Set(wildMoves(sh.sections).map((m) => m.name));
      for (const k of ORDER) {
        const d = prog.weeks[3][k];
        if (!d || d.rest) continue;
        pairs++;
        if ((d.sections || []).some((s: any) => (s.items || []).some((it: any) => names.has(it.name)))) onDay++;
      }
    }
  });
  say('| Where the Log was made → where its entry is read | Count |'); say('|---|---|');
  for (const [k, v] of Object.entries(T)) say('| ' + k + ' | ' + v + ' |');
  say();
  say('A Wildcard\'s lift also on the program day its Log lands on (each workout drawn from each program\'s own pool, against each training day of week 3): ' + onDay + ' of ' + pairs + ' pairs (' + (100 * onDay / pairs).toFixed(1) + '%). The earlier measure: 50 of 50 Logs on a program day the athlete did not train; 253 of 1,555 pairs (16.3%), every pool.');
  say();
}

writeFileSync(join(HERE, 'wildcard_native-recheck.md'), out.join('\n'));
console.log(out.join('\n'));
