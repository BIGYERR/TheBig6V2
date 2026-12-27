// Where This Week opens right after Generate, against the week holding today (docs/decisions/wizard.md, the landing).
// Each start is the wizard's own Generate (beginGenerate, finishGenerate) over an empty store on a pinned day. The
// title holding today is counted here off the calendar, Sunday first, and never asked of the app; the title a launch
// shows is read off the app beside it. Counts only, no athlete's data.
//   cd tests && npm run measure -- measure/wizard_landing.ts
process.env['TZ'] = 'America/New_York';
import { memoryStore } from '../../core/src/engine/state-store.ts';
import { drawWeek, launchTitle } from '../../frontends/native/src/this-week/week-screen.ts';
import { currentWeek } from '../../frontends/native/src/this-week/week-readers.ts';
import { type Draft, newDraft } from '../../frontends/native/src/wizard/wizard-readers.ts';
import { beginGenerate, finishGenerate } from '../../frontends/native/src/wizard/wizard-writes.ts';

const boom = { overlay: () => { throw new Error('overlay'); }, freeze: () => { throw new Error('freeze'); }, rebuild: () => { throw new Error('rebuild'); } };
const at = (iso: string): Date => { const [y, m, d] = iso.split('-').map(Number); return new Date(y!, m! - 1, d!, 9); };
const plus = (iso: string, n: number): string => { const x = at(iso); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
const daysTo = (a: string, b: string): number => Math.round((Date.UTC(...ymd(b)) - Date.UTC(...ymd(a))) / 864e5);
const ymd = (iso: string): [number, number, number] => { const [y, m, d] = iso.split('-').map(Number); return [y!, m! - 1, d!]; };
function atInstant<T>(ms: number, fn: () => T): T {
  const Real = Date;
  class Pinned extends Real { constructor(...a: unknown[]) { if (a.length === 0) super(ms); else super(...(a as [number])); } static override now(): number { return ms; } }
  (globalThis as { Date: DateConstructor }).Date = Pinned as unknown as DateConstructor;
  try { return fn(); } finally { (globalThis as { Date: DateConstructor }).Date = Real; }
}
/** The title holding today, by the calendar: titles run Sunday to Saturday, title 1 the week of the start's Monday. */
function titleOf(start: string, today: string, weeks: number): number {
  const mon = plus(start, -((at(start).getDay() + 6) % 7));
  return Math.min(weeks + 1, Math.max(1, Math.floor((daysTo(mon, today) + 1) / 7) + 1));
}
interface Got { today: number; now: number; relaunch: number; empty: boolean; emptyToday: boolean; begun: boolean }
function open(d: Draft, today: string): Got {
  const now = at(today), store = memoryStore();
  return atInstant(now.getTime(), () => {
    beginGenerate(d, now);
    const p: any = finishGenerate(store, d, now.getTime(), boom).prog;
    const mid = new Date(now); mid.setHours(0, 0, 0, 0);
    // The rule as it shipped to 1.14.0, typed here so this file reads the same on a later tree.
    const pick = currentWeek(p, mid) === 1 ? null : 1, shown = pick ?? launchTitle(p, now);
    // "No sessions" is what ThisWeek.tsx draws for a picked day with no card and no rest card.
    const blank = (n: number): boolean => { const d = drawWeek(store, p, now, { shown: n, picked: null }, true).view.days!; return !d.cards.length && !d.rest; };
    const title = titleOf(p.startDate, today, p.totalWeeks);
    return { today: title, now: shown, relaunch: launchTitle(p, now), empty: blank(shown), emptyToday: blank(title), begun: daysTo(p.startDate, today) >= 0 };
  });
}
const base = (today: string, over: object): Draft => ({ ...newDraft(at(today)), name: 'LANDING', liftingFocus: 'support_strength', restDays: ['wed'], bench: 135, squat: 155, deadlift: 185, seed: 1013, ...over }) as Draft;
const DAYS = Array.from({ length: 7 }, (_, i) => plus('2026-08-31', i));   // Monday to Sunday
const row = (name: string, got: Got[]): void => {
  const c = (f: (g: Got) => boolean): number => got.filter(f).length, wrong = got.filter((g) => g.now !== g.today);
  console.log(`| ${name} | ${got.length} | ${wrong.length} | ${wrong.filter((g) => g.empty).length} | ${wrong.filter((g) => g.emptyToday).length} | ${wrong.length ? Math.max(...wrong.map((g) => g.today - g.now)) : 0} | ${c((g) => g.relaunch !== g.today)} | ${c((g) => !g.begun)} | ${c((g) => !g.begun && g.today !== 1)} |`);
};
console.log('| Start | starts | opens away from today | of those, on "No sessions" | the week holding today on "No sessions" | furthest, weeks | relaunch away from today | not begun | not begun, today past title 1 |\n|---|---|---|---|---|---|---|---|---|');
const RACES: [string, string, number][] = [['run_5k', '5K', 8], ['run_10k', '10K', 8], ['run_half', 'half', 14], ['run_marathon', 'marathon', 18]];
const race = (id: string, today: string, days: number): Draft => base(today, { primaryPath: 'event', cardioTypes: ['run'], eventTargeted: true, raceDate: plus(today, days), cardioGoals: { run: { id, label: id, mileBestMins: '8', mileBestSecs: '00', baseline: '5 mi', baselineDist: '5' } } });
for (const [id, name, tw] of RACES) {
  const late: Got[] = [], full: Got[] = [], early: Got[] = [];
  for (const t of DAYS) for (let n = 0; n <= (tw + 6) * 7; n++) { const g = open(race(id, t, n), t); (!g.begun ? early : g.today > 1 ? late : full).push(g); }
  row(`${name}, race date, joined after week 1`, late); row(`${name}, race date, joined in week 1`, full); row(`${name}, race date, begins later`, early);
}
const KINDS: [string, object][] = [
  ['strength path', { primaryPath: 'body', liftingFocus: 'strength', cardioTypes: [], cardioGoals: {} }],
  ['running base', { primaryPath: 'hybrid', cardioTypes: ['run'], cardioGoals: { run: { id: 'run_base', label: 'Build Running Base', mileBestMins: '8', mileBestSecs: '00', baseline: '5 mi' } } }],
  ['half, no race date', { primaryPath: 'event', cardioTypes: ['run'], eventTargeted: false, raceDate: '', cardioGoals: { run: { id: 'run_half', label: 'half', mileBestMins: '8', mileBestSecs: '00', baseline: '5 mi' } } }],
];
for (const [name, k] of KINDS) for (const [when, lo, hi] of [['blank', 0, 0], ['today to 4 weeks out', 0, 28], ['1 day to 8 weeks back', -56, -1]] as const) {
  const got: Got[] = [];
  for (const t of DAYS) for (let n = lo; n <= hi; n++) got.push(open(base(t, { ...k, startDate: when === 'blank' ? '' : plus(t, n) }), t));
  row(`${name}, start ${when}`, got);
}
