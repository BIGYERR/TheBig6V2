// wildcard: the three Wildcard reports in the handoff's section 12, measured on today's page before any ruling.
// Read-only (measure). Today's page in the VM harness on the test phone of tests/support/stored-state.ts, on the ten
// seeded programs. The beta's Wildcard is the page's code line for line (frontends/native/src/random-workout/
// random-writes.ts, held equal by tests/integration/native-random-workout.test.ts and its sweep), so each number here
// is the beta's too; the beta's readers are listed from its sources in the report, not counted.
//
// A. A Wildcard done before the program starts, or after it ends: which days store no day, and what is drawn.
// B. One Wildcard cannot be undone: what one record feeds, and what taking it out would move.
// C. A Wildcard card's Log: which program day it lands on, and what that day then reads.
//
// Usage: cd tests && node measure/wildcard_three-reports.ts   (writes tests/measure/wildcard_three-reports.md)
process.env['TZ'] = 'America/New_York';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { REPO } from '../support/app.ts';
import { PROGRAMS } from '../support/programs.ts';
import { Phone, at, life, DAYS } from '../support/stored-state.ts';

const out: string[] = [];
const say = (s = ''): void => { out.push(s); };
const CREATED = '2026-08-29T09:00:00';   // a Saturday
const walkable = (seeded: any): any => (seeded.cardioGoals && seeded.cardioGoals.swim ? { ...seeded, cardioGoals: { ...seeded.cardioGoals, swim: { ...seeded.cardioGoals.swim, baseMins: '10', baseSecs: '30' } } } : seeded);
const NAMES = Object.keys(PROGRAMS);
const CFGS = Object.values(PROGRAMS).map(walkable);
const J = JSON.stringify;
const bump = (T: Record<string, number>, k: string, n = 1): void => { T[k] = (T[k] || 0) + n; };
const table = (T: Record<string, number>, head: string): void => {
  say('| ' + head + ' | Count |'); say('|---|---|');
  for (const k of Object.keys(T).sort()) say('| ' + k + ' | ' + T[k] + ' |');
  say();
};
const nowIso = (P: Phone): string => P.ev(`(function(){var d=new Date();var p=function(n){return String(n).padStart(2,'0')};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes())+':00';})()`);
interface Snap { keys: Record<string, string>; iso: string }
function phoneOf(s: Snap, iso = s.iso): Phone {
  const P = new Phone();
  for (const [k, v] of Object.entries(s.keys)) P.damage(k, v);
  P.launch(iso); P.settle();
  return P;
}
const COMPLETE = 'openRandom();completeWildcard(_wildDraw.w.title);';
const COUNT = '(function(){return getWildcardDone().length;})()';
// What This Week draws for today: the W mark in a strip cell, the tag under the hero, or nothing.
const DRAWN = `(function(){var s=wildcardDayFor(new Date());if(!s)return 'no day';var m=wildcardOn(s.week,s.dayKey)?'mark':'no mark';var t=wildcardTagHTML(s.week,s.dayKey)?'tag':'no tag';return m+', '+t;})()`;

// ── A. Before the start and after the end ─────────────────────────────────────────────────────────────────────────
say('# The three Wildcard reports, measured on today\'s page (before any ruling)');
say();
say('Today\'s page in the VM harness, the ten seeded programs, the test phone of `tests/support/stored-state.ts`. The beta\'s Wildcard is the page\'s code line for line (`frontends/native/src/random-workout/random-writes.ts`, held equal by `tests/integration/native-random-workout.test.ts` and its sweep), so every count here is the beta\'s too.');
say();
say('## A. A Wildcard done before the program starts, or after it ends');
say();
say('`wildcardDayFor` reads today\'s date against the program\'s calendar. Off it (before week 1\'s Monday, on a day of week 1 before the start, after the last week) it hands back no day: `completeWildcard` stores `{week:null, dayKey:null}`, the counter goes up, and `wildcardDaySet` drops the record before any mark, tag or streak reads it (V195 D64, by design: "refuses to stamp any day at all rather than stamping the wrong one").');
say();
const startA: Record<string, number> = {}, offA: Record<string, number> = {}, drawnA: Record<string, number> = {};
let offDays = 0, allDays = 0;
NAMES.forEach((name, i) => {
  for (const lead of [0, 10]) {
    const P = new Phone().launch(CREATED);
    const cfg = lead ? { ...CFGS[i], startDate: at(CREATED.slice(0, 10), lead, '00:00').slice(0, 10) } : CFGS[i];
    P.generate(cfg);
    const sd: string = P.prog.startDate;
    const keys = P.dump();
    const gap = Math.round((new Date(sd + 'T12:00:00').getTime() - new Date(CREATED.slice(0, 10) + 'T12:00:00').getTime()) / 86400000);
    bump(startA, (lead ? 'start asked 10 days on' : 'the wizard\'s own start') + ': ' + gap + ' days from the day it was made to its first day (' + new Date(sd + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' }) + ')');
    // Every day from the day it was made up to the first day: Complete on a fresh copy, then what This Week draws.
    for (let k = 0; k <= gap; k++) {
      const iso = at(CREATED.slice(0, 10), k, '18:00');
      const Q = phoneOf({ keys, iso });
      const slot = Q.ev('wildcardDayFor(new Date())');
      const before: number = Q.ev(COUNT);
      Q.ev(COMPLETE); Q.settle();
      const counted = (Q.ev(COUNT) as number) > before;
      allDays++;
      const cell: boolean = Q.ev(`(function(){var mon=getWeekMonday(activeProg.startDate);var d=new Date();d.setHours(0,0,0,0);return d>=mon;})()`);
      const where = slot ? 'a day of the program' : cell ? 'off the calendar, but in week 1, so a before-start cell stands for it on the strip' : 'off the calendar, before week 1, so no cell stands for it';
      if (!slot) offDays++;
      bump(offA, (lead ? '10 days on' : 'own start') + ': ' + where + (counted ? ', counted' : ', not counted'));
      bump(drawnA, (lead ? '10 days on' : 'own start') + ': ' + where + ' → ' + Q.ev(DRAWN));
    }
    // After the last week: the day after the program's last Sunday.
    if (!lead) {
      const tw: number = P.prog.totalWeeks || Object.keys(P.prog.weeks).length;
      const mon: string = P.ev('(function(){var m=getWeekMonday(activeProg.startDate);var p=function(n){return String(n).padStart(2,"0")};return m.getFullYear()+"-"+p(m.getMonth()+1)+"-"+p(m.getDate());})()');
      const Q = phoneOf({ keys, iso: at(mon, 7 * tw, '18:00') });
      const slot = Q.ev('wildcardDayFor(new Date())');
      const before: number = Q.ev(COUNT);
      Q.ev(COMPLETE); Q.settle();
      bump(offA, 'the day after the last week: ' + (slot ? 'a day of the program' : 'off the calendar') + ((Q.ev(COUNT) as number) > before ? ', counted' : ', not counted'));
      bump(drawnA, 'the day after the last week → ' + Q.ev(DRAWN));
    }
  }
});
say('Where each program\'s first day falls (made on Saturday ' + CREATED.slice(0, 10) + '):');
say();
table(startA, 'Program start');
say('Complete on every day from the day the program was made up to its first day, each on a fresh copy, and once the day after its last week (' + allDays + ' days before the start, ' + offDays + ' of them off the calendar):');
say();
table(offA, 'The day: what the record holds');
table(drawnA, 'The day → what This Week draws for it');
say('What This Week draws before week 1 (the page shows week 1, `calcCurrentWeek` floors at 1): the strip\'s before-start cells show their dates with no codes and no tap (V174 D24), and the hero is week 1\'s first training day. A record with no day is read by the counter (`updateRandCounter`, by title) and the sheet\'s Done Before (by title), and by nothing on the calendar.');
say();

// ── The ten third-week phones, for B and C ────────────────────────────────────────────────────────────────────────
const thirds: Snap[] = [], ids: string[] = [];
NAMES.forEach((name, i) => {
  life(CFGS[i], CREATED, undefined, (stage, P) => {
    if (stage === '3 third week') { thirds.push({ keys: P.dump(), iso: nowIso(P) }); ids.push(P.ev('activeProgId')); }
  });
});

// ── B. Undo ───────────────────────────────────────────────────────────────────────────────────────────────────────
say('## B. One Wildcard cannot be undone');
say();
say('After Complete the sheet shows "✓ You\'ve done this one before" and no button (`renderRand`, by title). The only way out is Reset, two taps, which empties the whole record (`resetWildcardCounter`). Complete writes one key, `ia_wild_<id>`, and nothing else (`tests/measure/native-row7_today.md`, section C, 10 of 10), so taking one Wildcard out is that record less one entry. Below: what one entry moves, on the ten phones on their third week, Complete on each day of that week, the entry then taken out by hand (`saveWildcardDone` without it), as an undo would.');
say();
const undoB: Record<string, number> = {};
let titles = 0, dupTitles = 0;
thirds.forEach((s, n) => {
  const base = phoneOf(s);
  const week: number = base.ev('calcCurrentWeek()');
  const mon: string = base.ev('(function(){var m=getWeekMonday(activeProg.startDate);var p=function(n){return String(n).padStart(2,"0")};return m.getFullYear()+"-"+p(m.getMonth()+1)+"-"+p(m.getDate());})()');
  DAYS.forEach((d, k) => {
    const day = base.day(week, d);
    const iso = at(mon, 7 * (week - 1) + k, '18:00');
    for (const skipFirst of [false, true]) {
      if (skipFirst && (!day || day.rest)) continue;
      const P = phoneOf(s, iso);
      if (skipFirst) { P.open(week, d); P.mark(d, 'skipped'); P.settle(); }
      const kind = (day && day.rest) ? 'a rest day' : skipFirst ? 'a training day skipped first' : 'a training day';
      const s0: number = P.ev('computeStreak()'), c0: string = P.ev(COUNT);
      P.ev(COMPLETE); P.settle();
      const s1: number = P.ev('computeStreak()'), drawn1: string = P.ev(DRAWN);
      const keys1 = P.dump();
      P.ev('(function(){var a=getWildcardDone();a.pop();saveWildcardDone(a);})()');
      const s2: number = P.ev('computeStreak()'), drawn2: string = P.ev(DRAWN), c2: string = P.ev(COUNT);
      const keys2 = P.dump();
      const moved = Object.keys({ ...keys1, ...keys2 }).filter((x) => keys1[x] !== keys2[x]).map((x) => x.split(ids[n]!).join('<id>'));
      bump(undoB, kind + ': streak ' + (s1 === s0 ? 'held' : s1 > s0 ? 'up' : 'down') + ' by Complete, ' + (s2 === s0 ? 'back' : 'not back') + ' after the undo; ' + drawn1 + ' → ' + drawn2 + '; counter ' + (c2 === c0 ? 'back' : 'not back') + '; keys the undo changes: ' + (moved.join(', ') || 'none'));
    }
  });
  const pool: any[] = base.ev('getActivePool()');
  titles += pool.length;
  dupTitles += pool.length - new Set(pool.map((w: any) => w.title)).size;
});
table(undoB, 'Day Complete landed on: what Complete and the undo moved');
say('A Wildcard is stored once per title (`completeWildcard` pushes only a title not yet in the record), and a title done once never offers Complete again: the same workout done on two days counts once and marks the first day alone. The ten programs\' pools hold ' + titles + ' workouts, ' + dupTitles + ' sharing a title.');
say();

// ── C. A Wildcard card's Log ──────────────────────────────────────────────────────────────────────────────────────
say('## C. A Wildcard card\'s Log lands on a program day');
say();
say('`saveExWeight` stores the entry under `currentWeek` (the week This Week shows) and `currentDayKey` (the day last opened since the launch, blank when none was). Every reader of a lift entry\'s day goes through `entryDay`, which reads a blank day as the weekday of its time (the rule for entries made before V117). So with no day opened the entry is read as today\'s weekday of the week being viewed. Three readers then treat it as that day\'s own: the day\'s card of the same lift reads it as logged this day (`set-logging.ts` `thisDayEntry`, by week and `entryDay`); the freeze counts the day as touched (`state-refresh.ts`, V202 D108, which reads `ia_exw_` through `entryDay`); and with a day opened, `logExerciseWeight` snapshots that day (`snapshotDay`, `ia_hist_`), and a set changed before Log is kept as that day\'s draft (`ia_logs_`).');
say();
const cases: Record<string, number> = {};
let draws = 0, overlap = 0, overlapAny = 0, poolDays = 0;
thirds.forEach((s, n) => {
  const id = ids[n]!;
  const base = phoneOf(s);
  const week: number = base.ev('calcCurrentWeek()');
  const todayKey: string = base.ev("['sun','mon','tue','wed','thu','fri','sat'][new Date().getDay()]");
  const train = DAYS.filter((d) => { const x = base.day(week, d); return x && !x.rest && Array.isArray(x.sections) && x.sections.length; });
  const later = train.find((d) => DAYS.indexOf(d) > DAYS.indexOf(todayKey as any));
  const touched = (keys: Record<string, string>, w: number, d: string): boolean => {
    const has = (k: string): boolean => !!JSON.parse(keys[k + id] || '{}')['w' + w + '_' + d];
    if (has('ia_comp_') || has('ia_logs_') || has('ia_hist_')) return true;
    const exw = JSON.parse(keys['ia_exw_' + id] || '{}');
    return Object.values(exw).some((r: any) => (r.entries || []).some((e: any) => +e.week === w && (e.day || ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][new Date(e.ts).getDay()]) === d));
  };
  const run = (label: string, setup: (P: Phone) => void): void => {
    const P = phoneOf(s);
    setup(P);
    P.ev('openRandom();');
    const c: { name: string; detail: string } = JSON.parse(P.ev('JSON.stringify(_wildDraw.sections[0].items[0])'));
    const w: number = P.ev('currentWeek'), dk: string = P.ev('currentDayKey') || '';
    const pre = P.dump();
    P.logLift(c.name, c.detail, [5, 5], [100, 100]); P.settle();
    const post = P.dump();
    const key: string = P.ev(`exStoreKey(${J(c.name)})`);
    const e = (JSON.parse(post['ia_exw_' + id] || '{}')[key] || { entries: [] }).entries.slice(-1)[0];
    const readDay: string = P.ev(`entryDay(${J(e)})`);
    const realDay = P.day(e.week, readDay as any);
    const where = 'week ' + (e.week === week ? 'this one' : e.week > week ? 'a later one' : 'an earlier one') + ', read as ' + (readDay === todayKey ? 'today\'s weekday' : 'a later day') + (realDay ? (realDay.rest ? ' (a rest day)' : ' (a training day)') : ' (no day)');
    const newly = !touched(pre, e.week, readDay) && touched(post, e.week, readDay);
    const hist = !JSON.parse(pre['ia_hist_' + id] || '{}')['w' + e.week + '_' + readDay] && !!JSON.parse(post['ia_hist_' + id] || '{}')['w' + e.week + '_' + readDay];
    bump(cases, label + ' → ' + where + '; ' + (newly ? 'a day with no record now touched' : 'the day already touched') + (hist ? ', and snapshotted' : ''));
    void dk;
  };
  run('No day opened, This Week on this week', () => {});
  run('No day opened, This Week moved to next week', (P) => { P.ev(`currentWeek=${week + 1};renderWeekView();`); });
  if (later) run('A later training day of this week opened first', (P) => { P.open(week, later as any); P.ev(`currentWeek=${week};`); });
  // How often a drawn Wildcard's lift is also on the day it lands on: every workout of the program's pool against
  // every training day of the week, by the lift log's own key.
  const pool: any[] = base.ev('getActivePool()');
  train.forEach((d) => {
    const dayKeys = new Set<string>();
    (base.day(week, d).sections || []).forEach((sec: any) => (sec.items || []).forEach((it: any) => { if (it.name) dayKeys.add(base.ev(`exStoreKey(${J(it.name)})`)); }));
    poolDays++;
    pool.forEach((w: any) => {
      draws++;
      const names: string[] = []; (w.sections || []).forEach((sec: any) => (sec.items || []).forEach((it: any) => { if (it.name) names.push(it.name); }));
      const ks = names.map((x) => base.ev(`exStoreKey(${J(x)})`) as string);
      if (ks[0] && dayKeys.has(ks[0])) overlap++;
      if (ks.some((k) => dayKeys.has(k))) overlapAny++;
    });
  });
});
say('The ten third-week phones, Log on the first card of a draw (two sets typed):');
say();
table(cases, 'Where the Log was made → where its entry is read');
say('How often a Wildcard\'s lift is also on the program day its Log lands on (every workout of each program\'s pool against every training day of the third week, ' + poolDays + ' days, ' + draws + ' pairs): the first card\'s lift on that day ' + overlap + ' of ' + draws + ' (' + (100 * overlap / draws).toFixed(1) + '%); any card\'s lift ' + overlapAny + ' of ' + draws + ' (' + (100 * overlapAny / draws).toFixed(1) + '%). In those, the day\'s own card of that lift reads the Wildcard\'s sets as logged this day.');
say();

// ── D. Root causes and every reader, in both apps (read from the sources, not counted) ─────────────────────────────
say('## D. The root causes, and every reader of the same value, in both apps');
say();
say('Read from the sources. The beta\'s files are the page\'s, line for line, so each cause is in both.');
say();
say('- **A, no mark before the start.** `wildcardDayFor` hands back no day off the calendar, and the record is kept with none. Readers of a record: the counter and Done Before read its title; the W mark, both day tags and the streak read its day, so they never see it. Today: `random-wildcard.ts` (`wildcardDayFor`, `completeWildcard`, `wildcardDaySet`, `wildcardTagHTML`, `updateRandCounter`, `renderRand`), `week-view-sections.ts` (the strip), `day-detail.ts` (the sheet\'s tag), `popups-streaks-reminders.ts` (`computeStreak`). The beta: `random-workout/random-writes.ts`, `random-screen.ts`, `random-workout-model.ts`, `this-week/week-readers.ts` (`wildcardDaySet`, `wildcardOn`, `computeStreak`), `this-week/week-screen.ts`, `day-detail/sheet-screen.ts`. The record already holds the time it was made (`ts`), which no reader reads.');
say('- **B, no undo.** Nothing removes one entry: Done Before hides Complete by title, and the one writer that takes entries out is Reset, which takes all of them. Today: `renderRand`, `resetWildcardCounter`, the Angular `random-workout.ts`. The beta: `randView`, `RandomWorkout.tsx`, `resetWildcards`. One entry feeds the counter, Done Before, the W mark, the tag and the streak (section B); the undo is the same write as Complete, backwards, on one key.');
say('- **C, the card\'s Log.** The Wildcard\'s cards are the session sheet\'s, and their Log is the session sheet\'s writer, which takes the week in view and the day last opened (`day-detail.ts saveExWeight` → `log-entries.ts logExerciseWeight`, which also snapshots the day; `set-logging.ts` for the draft). v0.246.0 D250 gave a swap and a minus their own Wildcard day, and left the Log out. Readers of the entry\'s day: `entryDay` (`core/src/engine/state-lift-log.ts`), the freeze (`core/src/engine/state-refresh.ts`), the day\'s card (`set-logging.ts` `thisDayEntry`; the beta\'s `day-detail/sheet-readers.ts` and `deck/deck-screen.ts`). The beta: `deck/deck-writes.ts` with `deck-screen.ts DayInHand`. Also from the same cause (`tests/measure/native-row7_today.md`, section G): pounds on the cards until a day is opened, and a kilogram program\'s toast saying kg over loads stored as the pounds shown.');
say();

writeFileSync(join(REPO, 'tests/measure/wildcard_three-reports.md'), out.join('\n') + '\n');
console.log(out.join('\n'));
