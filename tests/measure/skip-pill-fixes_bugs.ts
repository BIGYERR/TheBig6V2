// skip-pill-fixes: four small bugs from the handoff's section 12, measured before any ruling or build.
// Read-only (measure). For each: the cause, shown at a seed, and how often it happens.
//   (a) the mile nudge's judge never reads a card as skipped (mile-nudge-model.ts easyCard tests comp[key] === 'skipped',
//       and comp[key] is a record);
//   (b) the swap nudge counts taps, not sessions (core countSwap);
//   (c) every Monday after the clocks go forward reads as the week before (This Week's currentWeek, the launch's _curWk);
//   (d) a moved session comes back on its old day (the rest sheet's Move offers a day its snapshot already holds).
//
// Usage: cd tests && node --no-warnings --import ./measure/native-deck-popups_resolve.mjs measure/skip-pill-fixes_bugs.ts
process.env['TZ'] = 'America/New_York';
import { fixtures } from '../support/app.ts';
import { loadCore } from '../support/core-engine.ts';
import { PROGRAMS } from '../support/programs.ts';
import { easyCard, easyTarget, judgeNudge, type NudgeInput } from '../../frontends/native/src/mile-nudge/mile-nudge-model.ts';
import { currentWeek } from '../../frontends/native/src/this-week/week-readers.ts';
import { restMoveCandidates } from '../../frontends/native/src/rest-sheet/rest-sheet-model.ts';
import { memoryStore } from '../../core/src/engine/state-store.ts';
import { countSwap } from '../../core/src/engine/state-swaps.ts';
import { readCompleted, skipDayPart } from '../../core/src/engine/state-day-status.ts';

const say = (s = '') => console.log(s);
const Q = loadCore();
const cl = <T>(x: T): T => JSON.parse(JSON.stringify(x));
const build = (c: unknown) => Q.buildProgram(cl(c));
const ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const all: Record<string, unknown> = { HALF_MANNY: fixtures.HALF_MANNY, ...PROGRAMS };

// ── (a) ────────────────────────────────────────────────────────────────────────────────────────────────────────────
say('(a) the mile nudge and a skipped card');
{
  const hm = build(fixtures.HALF_MANNY);
  const easy: { w: number; d: string; tgt: number }[] = [];
  for (let w = 1; w <= hm.totalWeeks; w++) for (const d of ORDER) { const t = easyTarget(hm.weeks[w]?.[d]); if (t) easy.push({ w, d, tgt: t }); }
  const [x, y] = [easy[0]!, easy[1]!];
  const hist = { ['w' + x.w + '_' + x.d]: hm.weeks[x.w][x.d], ['w' + y.w + '_' + y.d]: hm.weeks[y.w][y.d] };
  // Both runs logged 60 s a mile slower than their targets; the first card then skipped by the session sheet's Skip.
  const slow = (t: number) => ({ run_dist: '3', run_mins: String((3 * (t + 60)) / 60) });
  const logs = { ['w' + x.w + '_' + x.d]: slow(x.tgt), ['w' + y.w + '_' + y.d]: slow(y.tgt) };
  const comp = { ['w' + x.w + '_' + x.d]: { title: 't', ts: 1, status: 'skipped' } };
  const input: NudgeInput = {
    week: y.w, day: y.d, hist: hist as never, logs, comp: comp as never,
    anchor: 600, curWeek: 1, totalWeeks: hm.totalWeeks, record: null, implied: (p) => p + 120,
  };
  say('  HALF_MANNY: the first two easy cards are w' + x.w + ' ' + x.d + ' and w' + y.w + ' ' + y.d + '; the first skipped (status record), both logged slow.');
  say('  easyCard on the skipped card: ' + (easyCard(input, x.w, x.d) ? 'COUNTED (the bug)' : 'passed over'));
  say('  judgeNudge: ' + (judgeNudge(input) ? 'offers the sheet, built on the skipped card' : 'stays shut'));
  const asWord = { ...input, comp: { ['w' + x.w + '_' + x.d]: 'skipped' } };
  say('  the same with the mark the code expects (the bare word): easyCard ' + (easyCard(asWord, x.w, x.d) ? 'counted' : 'passed over') + ', judgeNudge ' + (judgeNudge(asWord) ? 'offers' : 'stays shut'));
  // How many cards the rule is meant to pass over: easy cards across the seeded programs.
  let runs = 0, easyN = 0;
  for (const [, c] of Object.entries(all)) {
    const p = build(c);
    for (let w = 1; w <= p.totalWeeks; w++) for (const d of ORDER) {
      const day = p.weeks[w]?.[d];
      const list = Array.isArray(day?.cardio) ? day.cardio : day?.cardio ? [day.cardio] : [];
      if (list.some((k: { type?: string }) => k && k.type === 'run')) runs++;
      if (easyTarget(day)) easyN++;
    }
  }
  say('  Easy cards (the judge reads them) across the ' + Object.keys(all).length + ' seeded programs: ' + easyN + ' of ' + runs + ' run days.');
  say('  Store shapes: ia_comp_ holds {title, ts, status[, parts]} on every write since its first (setDayStatus, settleDayParts);');
  say('  a bare string is never written, so no skipped card has ever been passed over: every skipped easy card with a log counts.');
  // A run skipped by the pill alone writes no ia_comp_ record: is it read as skipped once the word test is fixed?
  const st = memoryStore();
  const two = (() => { for (let w = 1; w <= hm.totalWeeks; w++) for (const d of ORDER) { const day = hm.weeks[w]?.[d]; if (easyTarget(day) && (day.sections || []).length) return { w, d, day }; } return null; })();
  if (two) {
    skipDayPart(st, 'm', two.w, two.d, two.day, 'run', 1);
    const rec = readCompleted(st, 'm')['w' + two.w + '_' + two.d];
    say('  A run skipped alone by the pill (w' + two.w + ' ' + two.d + ', a run and a lift): ia_comp_ ' + (rec ? JSON.stringify(rec) : 'none') + '; only ia_parts_ holds it.');
  }
}

// ── (b) ────────────────────────────────────────────────────────────────────────────────────────────────────────────
say('\n(b) the swap nudge');
{
  const st = memoryStore();
  const r: string[] = [];
  for (let i = 1; i <= 3; i++) r.push(countSwap(st, 'm', 'Back squat', 'Goblet squat') ? 'nudge' : 'no');
  say('  One day, swap and undo three times (the undo writes nothing to ia_swapct_): countSwap answers ' + r.join(', ') + '.');
  say('  Stored: ' + st.get('ia_swapct_m'));
  say('  The count holds {to, n, offered} per lift; nothing in it says which day a tap came from, so counting sessions needs');
  say('  either a new field (the key\'s shape changes) or a count read from ia_swaps_ by day (a different rule): both are coach\'s.');
}

// ── (c) ────────────────────────────────────────────────────────────────────────────────────────────────────────────
say('\n(c) the Monday after the clocks go forward (TZ ' + process.env['TZ'] + ')');
{
  const iso = (d: Date) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const calWeek = (start: string, today: Date, tw: number) => {
    const [y, m, dd] = start.split('-').map(Number) as [number, number, number];
    const s = Date.UTC(y, m - 1, dd);
    const mon = s - (((new Date(s).getUTCDay() + 6) % 7) * 864e5);
    const t = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    const diff = Math.round((t - mon) / 864e5);
    return diff < 0 ? 1 : Math.min(tw, Math.floor(diff / 7) + 1);
  };
  // Every start date from 2026-12-14 to 2027-03-13 (each one before the spring change, 2027-03-14), an 18-week program;
  // every day of its span read by This Week's currentWeek against a count by calendar date.
  let starts = 0, hit = 0, days = 0, wrong = 0;
  const wd = new Map<string, number>();
  for (let s = new Date(2026, 11, 14); s < new Date(2027, 2, 14); s.setDate(s.getDate() + 1)) {
    starts++;
    const prog = { startDate: iso(s), totalWeeks: 18 };
    let any = false;
    for (let t = new Date(s); ; t.setDate(t.getDate() + 1)) {
      const want = calWeek(prog.startDate, t, 18);
      if (want >= 18 && t.getDay() === 0) break;
      days++;
      const got = currentWeek(prog, new Date(t.getFullYear(), t.getMonth(), t.getDate()));
      if (got !== want) { wrong++; any = true; const n = t.toLocaleDateString('en-US', { weekday: 'short' }); wd.set(n, (wd.get(n) || 0) + 1); }
    }
    if (any) hit++;
  }
  say('  ' + starts + ' start dates, 18 weeks each: ' + hit + ' programs read a wrong week on ' + wrong + ' of ' + days + ' days; by weekday ' + JSON.stringify(Object.fromEntries(wd)) + '.');
  const one = { startDate: '2027-01-04', totalWeeks: 18 };
  const mons: string[] = [];
  for (let t = new Date(2027, 2, 15); t < new Date(2027, 4, 10); t.setDate(t.getDate() + 7)) mons.push(iso(t) + ' reads ' + currentWeek(one, new Date(t)) + ' for ' + calWeek(one.startDate, t, 18));
  say('  A program started 2027-01-04: ' + mons.join('; ') + '.');
  say('  The launch\'s _curWk (core/src/engine/state-refresh.ts, Math.floor over 86,400,000 ms) is the same count, and it sets the');
  say('  freeze\'s cut: on those Mondays the week before is the current one, so the launch rebuilds and stores one week more.');
}

// ── (d) ────────────────────────────────────────────────────────────────────────────────────────────────────────────
say('\n(d) a moved session comes back on its old day');
{
  const hm = build(fixtures.HALF_MANNY);
  let offered = 0, touched = 0;
  for (let w = 1; w <= hm.totalWeeks; w++) {
    const c = restMoveCandidates(hm, {}, {}, w);
    offered += c.length;
    // Each candidate whose day holds a run and a lift: the pill skips one part, which snapshots the day and writes no
    // completion and no log, so the day stays offered.
    for (const m of c) {
      const day = hm.weeks[w][m.day];
      const st = memoryStore();
      skipDayPart(st, 'm', w, m.day, day, 'run', 1);
      const still = restMoveCandidates(hm, readCompleted(st, 'm'), {}, w).some((x) => x.day === m.day);
      if (still && (day.sections || []).length && day.cardio) touched++;
    }
  }
  say('  HALF_MANNY: the rest sheet\'s Move offers ' + offered + ' sessions over the program; ' + touched + ' of them hold a run and a lift,');
  say('  and after the pill skips that run alone each is still offered (no completion, no log), though the tap snapshots the day.');
  say('  Moved and trained elsewhere, the next launch restores both days\' snapshots: the session shows on both');
  say('  (tests/measure/stored-state_first-touch.md, section 4, with a logged lift; the same path).');
}
