// day-edits: the This Week and day edit rulings of 2026-11-29 (D302, D303, D304, D305, D308, D309), measured again on
// The Asylum as it stands after the cutover and the delete step, before they are built. Read-only (measure). No ruling.
//
// The rulings were measured on today's page (tests/measure/day-edits_this-week-calls.md, day-edits_added-move.md),
// which the delete step took away. Here each walk is the Expo app's own code over its own SQLite store: a program
// made by the wizard's own build (finishGenerate), each launch the app's (liveProgram), each tap the deck's, the
// session sheet's or the rest sheet's own writer, each screen its own model. Nothing here writes a key itself.
//
// Usage: cd tests && npm run measure -- measure/day-edits_native-recheck.ts   (writes day-edits_native-recheck.md)
// TypeScript for the harness imports; node runs it with its types stripped. Not in the tests' type check.
process.env['TZ'] = 'America/New_York';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getWeekMonday } from '@ia/core/engine/calendar.ts';
import { readDayEdits } from '@ia/core/engine/state-day-edits.ts';
import { readDayLogs } from '@ia/core/engine/state-day-log.ts';
import { dayStatus, partsOfDay, readCompleted } from '@ia/core/engine/state-day-status.ts';
import type { StateStore } from '@ia/core/engine/state-store.ts';
import { readSwapCounts } from '@ia/core/engine/state-swaps.ts';
import { PROGRAMS } from '../support/programs.ts';
import { sqliteTestStore } from '../support/sqlite-kv.ts';
import { addMove } from '../../frontends/native/src/day-detail/sheet-writes.ts';
import { dayCards, freshFields, movesOf } from '../../frontends/native/src/deck/deck-screen.ts';
import { swapSheetOn } from '../../frontends/native/src/deck/deck-swaps.ts';
import { type Session, act, markDay, swapMove, tapLog, undoSwap } from '../../frontends/native/src/deck/deck-writes.ts';
import { typeLoad, typeRep } from '../../frontends/native/src/deck/set-fields.ts';
import { dayRegion, restMoveCandidates, restMoveCollisions } from '../../frontends/native/src/rest-sheet/rest-sheet-model.ts';
import { applyRestMove } from '../../frontends/native/src/rest-sheet/rest-writes.ts';
import { drawWeek, liveProgram } from '../../frontends/native/src/this-week/week-screen.ts';
import { finishGenerate } from '../../frontends/native/src/wizard/wizard-writes.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const J = JSON.stringify;
const out: string[] = [];
const say = (s = ''): void => { out.push(s); };
const pct = (a: number, b: number): string => (b ? (100 * a / b).toFixed(1) + '%' : 'n/a');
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

/** A test phone: a fresh store, the program built by the wizard's own build on the day it was made. */
class Phone {
  store: StateStore = sqliteTestStore();
  prog: any;
  constructor(cfg: unknown) {
    const ms = new Date(CREATED).getTime();
    this.prog = atInstant(ms, () => finishGenerate(this.store, JSON.parse(J(walkable(cfg))) as never, ms, failed)).prog;
  }
  get id(): string { return this.prog.id; }
  /** The instant of a program day, at an hour. */
  at(week: number, dayKey: string, hour = 9): number {
    const d = getWeekMonday(this.prog.startDate); d.setDate(d.getDate() + (week - 1) * 7 + ORDER.indexOf(dayKey)); d.setHours(hour, 0, 0, 0);
    return d.getTime();
  }
  /** The app's launch at an instant: the grid it hands back is the program in hand. */
  launch(ms: number): any { this.prog = atInstant(ms, () => liveProgram(this.store, ms, failed)); return this.prog; }
  session(week: number, dayKey: string): Session { return { store: this.store, prog: this.prog, week, dayKey }; }
  /** The deck's Log on the day's first move with a load field: two sets of 5 at 100. */
  logFirstLift(week: number, dayKey: string, ms: number): string | null {
    const cards = dayCards(this.store, this.prog, week, dayKey, ms);
    const x = movesOf(cards).find((m) => m.log && m.log.load && m.log.sets);
    if (!x) return null;
    let F = freshFields(cards);
    let f = F[x.exKey]!;
    f = typeLoad(typeRep(typeRep(f, 0, '5'), 1, '5'), '100');
    F = { ...F, [x.exKey]: f };
    tapLog(this.session(week, dayKey), F, x, ms);
    return x.name;
  }
  /** The deck's finish: Mark the day done. */
  finish(week: number, dayKey: string, ms: number): void { markDay(this.session(week, dayKey), this.prog.weeks[week][dayKey].title, null, '', ms); }
  day(week: number, dayKey: string): any { return this.prog.weeks[week] && this.prog.weeks[week][dayKey]; }
  firstTraining(): { week: number; key: string } {
    for (let w = 1; w <= this.prog.totalWeeks; w++) for (const k of ORDER) { const d = this.day(w, k); if (d && !d.rest && (d.sections || []).some((s: any) => (s.items || []).length)) return { week: w, key: k }; }
    throw new Error('no training day');
  }
}
const NAMES = Object.keys(PROGRAMS);
const CFGS = Object.values(PROGRAMS);
const HM = PROGRAMS[NAMES[0]!];

say('# Day edits: the 2026-11-29 This Week rulings measured again on The Asylum (D302, D303, D304, D305, D308, D309)');
say();
say('Written by `cd tests && npm run measure -- measure/day-edits_native-recheck.ts` (read-only). The Expo app\'s own code over its own SQLite store: each program made by the wizard\'s build on ' + CREATED + ' (New York), each launch the app\'s, each tap its own writer. The rulings\' measures ran on today\'s page, which the delete step took away; each section below names the earlier count beside today\'s.');
say();

// ── D302 ────────────────────────────────────────────────────────────────────────────────────────────────────────────
{
  say('## D302 P-LIFTDONE: the deck\'s finish closes the run');
  say();
  say('| Program | Training days | Days with a run and a lift | Share |'); say('|---|---|---|---|');
  let tt = 0, tb = 0;
  CFGS.forEach((c, i) => {
    const P = new Phone(c);
    const g = P.launch(P.at(1, 'mon'));
    let t = 0, b = 0;
    for (let w = 1; w <= g.totalWeeks; w++) for (const k of ORDER) { const d = g.weeks[w][k]; if (!d || d.rest) continue; t++; const parts = partsOfDay(d); if (parts.includes('run') && parts.includes('lift')) b++; }
    tt += t; tb += b;
    say('| ' + NAMES[i] + ' | ' + t + ' | ' + b + ' | ' + pct(b, t) + ' |');
  });
  say('| **all ten** | ' + tt + ' | ' + tb + ' | ' + pct(tb, tt) + ' |');
  say();
  const P = new Phone(HM);
  const ms = P.at(1, 'mon', 18);
  P.launch(ms);
  const lift = P.logFirstLift(1, 'mon', ms);
  P.finish(1, 'mon', ms);
  const v = drawWeek(P.store, P.prog, new Date(ms), { shown: 1, picked: 1 }, false).view;
  const cards = v.days!.cards.map((c) => c.kind + ': ' + (c.done ? 'done, "' + c.done.line + '"' : 'open, button ' + J(c.button && c.button.text)));
  const logs = readDayLogs(P.store, P.id) as any;
  const runFields = Object.keys(logs['w1_mon'] || {}).filter((f) => /^run_|^cardio_/.test(f));
  say('HALF_MANNY week 1 Monday (a run and a lift): ' + lift + ' logged on the deck, then Mark the day done. The day\'s status: `' + dayStatus(P.store, P.id, 1, 'mon') + '`. Run fields in its log: ' + (runFields.length ? runFields.join(', ') : '**none**') + '. This Week\'s cards that day: ' + cards.join('; ') + '. The earlier measure: 368 of 541 days (68.0%), and the run card "Closed out" with no run logged.');
  say();
}

// ── D303 ────────────────────────────────────────────────────────────────────────────────────────────────────────────
{
  say('## D303 P-MOVEUNTOUCHED: a session with a lift logged is offered to Move, and comes back on its old day');
  say();
  const P = new Phone(HM);
  const mon = P.at(1, 'mon', 18);
  P.launch(mon);
  const lift = P.logFirstLift(1, 'mon', mon);
  const wed = P.at(1, 'wed', 9);
  P.launch(wed);
  const offered = restMoveCandidates(P.prog, readCompleted(P.store, P.id) as never, readDayLogs(P.store, P.id) as never, 1).map((c) => c.day);
  const hist0 = JSON.parse(P.store.get('ia_hist_' + P.id) || '{}');
  applyRestMove({ store: P.store, prog: P.prog }, { w: 1, day: 'wed', pick: 'mon' } as never, wed);
  P.logFirstLift(1, 'wed', wed + 3600000);
  P.finish(1, 'wed', wed + 3600000);
  const thu = P.launch(P.at(1, 'thu', 9));
  const monNow = thu.weeks[1].mon, wedNow = thu.weeks[1].wed;
  const hist1 = JSON.parse(P.store.get('ia_hist_' + P.id) || '{}');
  say('HALF_MANNY week 1: ' + lift + ' logged on Monday, no status. On Wednesday\'s rest sheet Move offers ' + offered.join(', ') + ' (mon ' + (offered.includes('mon') ? '**offered**' : 'not offered') + '; Monday\'s snapshot ' + (hist0['w1_mon'] ? 'held' : 'none') + '). Moved onto Wednesday, a lift logged there and the day marked done, then a launch on Thursday: Monday reads ' + (monNow.rest ? 'rest' : '**' + monNow.title + ', a training day again**') + ', Wednesday reads ' + (wedNow.rest ? 'rest' : wedNow.title) + '. Snapshots: mon ' + (hist1['w1_mon'] ? 'yes' : 'no') + ', wed ' + (hist1['w1_wed'] ? 'yes' : 'no') + '. The earlier measure: mon offered, and Monday read Posterior Chain again.');
  say();
}

// ── D304 ────────────────────────────────────────────────────────────────────────────────────────────────────────────
{
  say('## D304 P-EDITSKEEP: a skip or an added move on a day not yet trained, lost at the next launch');
  say();
  say('| Before the edit | The edit, on the week\'s last training day | In the session | After a launch the same evening | `ia_edits_` after |'); say('|---|---|---|---|---|');
  for (const trained of [false, true]) for (const kind of ['skip', 'add'] as const) {
    const P = new Phone(HM);
    P.launch(P.at(1, 'mon', 7));
    if (trained) { const m = P.at(1, 'mon', 18); P.logFirstLift(1, 'mon', m); P.finish(1, 'mon', m); }
    const last = [...ORDER].reverse().find((k) => { const d = P.day(1, k); return d && !d.rest && (d.sections || []).some((s: any) => (s.items || []).length); })!;
    const ms = P.at(1, last, 7);
    P.launch(ms);
    const s = P.session(1, last);
    let name: string, inSession: boolean;
    if (kind === 'skip') {
      name = movesOf(dayCards(P.store, P.prog, 1, last, ms)).filter((x) => x.skip).pop()!.name;
      act(s, { kind: 'exercise', name }, true);
      inSession = (P.day(1, last).sections || []).some((sec: any) => (sec.items || []).some((it: any) => it.name === name && it._skipped));
    } else {
      name = 'Barbell Romanian deadlift';
      addMove(s, name, ms);
      inSession = (P.day(1, last).sections || []).some((sec: any) => sec._added && (sec.items || []).some((it: any) => it.name === name));
    }
    const g = P.launch(P.at(1, last, 20));
    const d = g.weeks[1][last];
    const after = kind === 'skip'
      ? (d.sections || []).some((sec: any) => (sec.items || []).some((it: any) => it.name === name && it._skipped))
      : (d.sections || []).some((sec: any) => sec._added && (sec.items || []).some((it: any) => it.name === name));
    const ed = readDayEdits(P.store, P.id);
    say('| ' + (trained ? 'week 1, mon trained and done' : 'no day of week 1 trained') + ' | ' + kind + ' ' + name + ', on ' + last + ' | ' + (inSession ? 'kept' : 'not made') + ' | ' + (after ? 'kept' : '**gone**') + ' | ' + (Object.keys(ed).length ? 'holds it' : '`{}`') + ' |');
  }
  say();
  say('The earlier measure: kept, kept when no day was trained; **gone** and `ia_edits_` `{}` when Monday was trained and done.');
  say();
}

// ── D305 ────────────────────────────────────────────────────────────────────────────────────────────────────────────
{
  say('## D305 P-ADDEDLIKEANY: an added move, skipped or swapped, and the next launch');
  say();
  say('| The tap on the added move | In the session | The next morning |'); say('|---|---|---|');
  for (const tap of ['none', 'skip', 'swap'] as const) {
    const P = new Phone(HM);
    const ft = P.firstTraining();
    const ms = P.at(ft.week, ft.key, 7);
    P.launch(ms);
    const s = P.session(ft.week, ft.key);
    const name = 'Deadlift';
    addMove(s, name, ms);
    const day = P.day(ft.week, ft.key);
    const si = day.sections.findIndex((x: any) => x._added);
    const ii = day.sections[si].items.findIndex((it: any) => it.name === name);
    let to = '';
    let inSession = 'there';
    if (tap === 'skip') {
      act(s, { kind: 'exercise', name }, true);
      inSession = day.sections[si].items[ii]._skipped ? 'skipped' : 'not skipped';
    } else if (tap === 'swap') {
      const sheet = swapSheetOn(P.prog, day, si, ii)!;
      to = (sheet.view as any).groups ? (sheet.view as any).groups[0].rows[0].name : J(sheet.view).match(/"name":"([^"]+)"/)![1]!;
      swapMove(s, sheet.ctx, to, ms);
      inSession = day.sections[si].items[ii].name === to ? to + ' in its place' : 'not swapped';
    }
    const g = P.launch(P.at(ft.week, ft.key, 7) + 86400000);
    const d2 = g.weeks[ft.week][ft.key];
    const blk = (d2.sections || []).find((x: any) => x._added);
    const it = blk && blk.items.find((x: any) => x.name === name || (to && x.name === to));
    const next = !it ? 'gone' : tap === 'skip' ? (it._skipped ? 'there, skipped' : '**there, not skipped**') : tap === 'swap' ? (it.name === to ? to + ' in its place' : '**' + it.name + ' back, not swapped**') : 'there';
    say('| ' + (tap === 'none' ? 'none (' + name + ' added)' : tap === 'swap' ? 'swap to ' + to : 'skip') + ' | ' + inSession + ' | ' + next + ' |');
  }
  say();
  say('HALF_MANNY\'s first training day. The earlier measure (Deadlift added): skip there, not skipped the next morning; swapped to Sumo deadlift, Deadlift back.');
  say();
}

// ── D308 ────────────────────────────────────────────────────────────────────────────────────────────────────────────
{
  say('## D308 P-SWAPSESSIONS: the swap nudge counts taps, not sessions');
  say();
  const P = new Phone(HM);
  const ms = P.at(1, 'mon', 7);
  P.launch(ms);
  const s = P.session(1, 'mon');
  const day = P.day(1, 'mon');
  let si = -1, ii = -1;
  day.sections.forEach((sec: any, a: number) => (sec.items || []).forEach((it: any, b: number) => { if (si < 0 && it.name === 'Barbell Romanian deadlift') { si = a; ii = b; } }));
  const from = 'Barbell Romanian deadlift', to = 'Deadlift';
  const counts: number[] = [];
  let nudges = 0;
  for (let n = 0; n < 3; n++) {
    const sheet = swapSheetOn(P.prog, day, si, ii)!;
    const r = swapMove(s, sheet.ctx, to, ms + n * 60000)!;
    if (r.nudge) nudges++;
    counts.push((readSwapCounts(P.store, P.id)[from] || { n: 0 }).n);
    if (n < 2) undoSwap(s, from);
  }
  say('HALF_MANNY week 1 Monday, ' + from + ' to ' + to + ', swapped and put back twice, then swapped a third time, all on one day: the count reads ' + counts.join(', ') + '; the nudge raised ' + nudges + ' time' + (nudges === 1 ? '' : 's') + '. `ia_swapct_` after: `' + P.store.get('ia_swapct_' + P.id) + '`. The earlier measure: 1, 2, 3, and the nudge once.');
  say();
}

// ── D309 ────────────────────────────────────────────────────────────────────────────────────────────────────────────
{
  say('## D309 P-MOVEWARN: the spacing warning names the day the session leaves');
  say();
  say('| Program | Moves offered | Warned | Warned about the leaving day alone | The leaving day beside a real one |'); say('|---|---|---|---|---|');
  let T = [0, 0, 0, 0];
  CFGS.forEach((c, i) => {
    const P = new Phone(c);
    const g = P.launch(P.at(1, 'mon', 7));
    const t = [0, 0, 0, 0];
    for (let w = 1; w <= g.totalWeeks; w++) {
      const wk = g.weeks[w];
      for (const rest of ORDER) {
        if (!wk[rest] || !wk[rest].rest) continue;
        for (const src of ORDER) {
          const d = wk[src];
          if (!d || d.rest || !dayRegion(d)) continue;
          t[0]++;
          const col = restMoveCollisions(g, w, rest, d).map((x) => x.day);
          if (!col.length) continue;
          t[1]++;
          if (col.every((x) => x === src)) t[2]++;
          else if (col.includes(src)) t[3]++;
        }
      }
    }
    T = T.map((v, k) => v + t[k]!);
    say('| ' + NAMES[i] + ' | ' + t.join(' | ') + ' |');
  });
  say('| **all ten** | ' + T[0] + ' | ' + T[1] + ' | ' + T[2] + ' (' + pct(T[2]!, T[1]!) + ' of warnings) | ' + T[3] + ' |');
  say();
  say('Warnings naming only real neighbours: ' + (T[1]! - T[2]! - T[3]!) + '. The earlier measure: 703 moves, 204 warned, 159 naming only the leaving day (77.9%), 0 beside a real one, 45 real.');
  say();
}

writeFileSync(join(HERE, 'day-edits_native-recheck.md'), out.join('\n'));
console.log(out.join('\n'));
