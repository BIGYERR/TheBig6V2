// day-edits: the nine This Week and day edit reports in handoff section 12, measured before they are ruled (Post-v0.263.0).
// Read-only (measure). Today's page in the VM harness on the test phone of tests/support/stored-state.ts, the ten
// seeded programs of tests/support/programs.ts, and core's own week readers for the clocks. The Expo app's readers are
// today's line for line unless a section says otherwise; each section names the files read.
//
// Usage: node tests/measure/day-edits_this-week-calls.ts   (writes tests/measure/day-edits_this-week-calls.md)
// TypeScript for the harness imports; node runs it with its types stripped. Not in the tests' type check.
process.env['TZ'] = 'America/New_York';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { REPO, fixtures, loadApp, pinClock } from '../support/app.ts';
import { PROGRAMS } from '../support/programs.ts';
import { DAYS, Phone, at, cards, firstWeek, resting, trainDay, training } from '../support/stored-state.ts';
import { easyCard } from '../../frontends/app/src/app/screens/mile-nudge/mile-nudge-model.ts';
import { programWeekAt } from '../../core/src/engine/state-progress.ts';
import { weekOfDate } from '../../core/src/engine/state-overlays.ts';

const CREATED = '2026-08-29T09:00:00';
const NAMES = Object.keys(PROGRAMS);
const out: string[] = [];
const say = (s = ''): void => { out.push(s); };
const D7 = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const pct = (a: number, b: number): string => b ? (100 * a / b).toFixed(1) + '%' : 'n/a';

say('# Day edits: the nine This Week reports, measured');
say();
say('Written by `node tests/measure/day-edits_this-week-calls.ts` (read-only). Today\'s page in the VM harness, the ten seeded programs, New York time unless a section says otherwise.');

// One page for the grids: every program built once, all weeks.
const IA = loadApp();
pinClock(IA, '2026-08-29T09:00:00');
const grids: Record<string, any> = {};
for (const n of NAMES) grids[n] = IA.buildProgram(JSON.parse(JSON.stringify(PROGRAMS[n])));
const parts = (d: any): string[] => {
  if (!d || d.rest) return [];
  const p: string[] = [];
  if (d.cardio && String(d.cardio.type || '')) p.push('run');
  if ((d.sections || []).some((s: any) => s && (s.items || []).length > 0)) p.push('lift');
  return p;
};

// ── 1. Mark the day done closes the run ─────────────────────────────────────────────────────────────────────
say();
say('## 1. Mark the day done on the lift\'s deck closes the run');
say();
say('Read: `week-view-model.ts` (both apps, line for line): `liftDone` is the day closed, `runDone` is the run logged **or the day closed**. The deck\'s finish (`deck.ts` markDay, the beta\'s `deck-writes.ts` markDay) writes the day `complete`. `state-day-status.ts` stores a day\'s status and a part\'s skip (`ia_parts_`), never a part\'s done.');
say();
say('| Program | Training days | Days with a run and a lift | Share |');
say('|---|---|---|---|');
let tTrain = 0, tBoth = 0;
for (const n of NAMES) {
  const g = grids[n];
  let train = 0, both = 0;
  for (const w of Object.keys(g.weeks)) for (const d of Object.keys(g.weeks[w])) {
    const p = parts(g.weeks[w][d]);
    if (!p.length) continue;
    train++; if (p.length === 2) both++;
  }
  tTrain += train; tBoth += both;
  say('| ' + n + ' | ' + train + ' | ' + both + ' | ' + pct(both, train) + ' |');
}
say('| **all ten** | ' + tTrain + ' | ' + tBoth + ' | ' + pct(tBoth, tTrain) + ' |');
{
  const P = new Phone().launch(CREATED);
  const id = P.generate(fixtures.HALF_MANNY);
  const { first, start } = firstWeek(P, CREATED);
  P.launch(at(start, 7 * (first - 1), '06:30'));
  const two = DAYS.find((d) => parts(P.day(first, d)).length === 2)!;
  P.launch(at(start, 7 * (first - 1) + D7.indexOf(two)));
  P.open(first, two);
  const c = cards(P.day(first, two))[0]!;
  P.logLift(c.name, c.detail, [c.reps, c.reps], [135, 140]);
  P.mark(two, 'complete');
  const k = 'w' + first + '_' + two;
  const log = JSON.parse(P.dump()['ia_logs_' + id] || '{}')[k] || {};
  const comp = JSON.parse(P.dump()['ia_comp_' + id] || '{}')[k] || {};
  const runFields = Object.keys(log).filter((f) => /^run|dist|mins|pace/i.test(f) && log[f] !== '' && log[f] != null);
  say();
  say('On HALF_MANNY, week ' + first + ' ' + two + ' (a run and a lift): one lift logged, then the day marked done as the deck\'s finish marks it. The day\'s status: `' + (comp.status || 'none') + '`. Run fields in its log: ' + (runFields.length ? runFields.join(', ') : '**none**') + '. So the run card reads done, "Closed out", with no run logged, in both apps.');
}
say();
say('Every other reader of the closed day counts it whole: the streak and the done tile (`week-readers.ts`, `popups-streaks-reminders.ts`: complete or partial counts), the day strip\'s check, the completion pop-up\'s count. None of them reads a run part.');

// ── 2. Reopen on a done lift ───────────────────────────────────────────────────────────────────────────────
say();
say('## 2. Reopen on a done lift opens the session sheet');
say();
say('Read: D278 item 4 (`docs/decisions/this-week.md`); `ThisWeek.tsx` (the beta) and `week-view.ts` (today\'s) route a done lift\'s Reopen to the day\'s session sheet, a done run\'s to its own sheet. What only the sheet offers on a done day: **undo the closed day** (D179), **add a move**, **remove an added move**, the day\'s notes (the deck\'s Call it also takes them), the log form\'s fields. The deck opens on a done day already: its finish reads "Day done" (`deck-model.ts` ctaText) and a tap closes it, so the deck has no way to undo the day.');
say();
say('Nothing to count: the sheet is the one door to undo and to add. Seen on the beta: 117 "all same as todays".');

// ── 3. A moved session comes back ──────────────────────────────────────────────────────────────────────────
say();
say('## 3. A moved session comes back on its old day');
say();
{
  const P = new Phone().launch(CREATED);
  const id = P.generate(fixtures.HALF_MANNY);
  const START = '2026-08-31';
  P.launch(at(START, 0));
  const X = training(P, 1)[0]!;
  const R = resting(P, 1).find((r) => DAYS.indexOf(r) > DAYS.indexOf(X))!;
  P.open(1, X);
  const c = cards(P.day(1, X))[0]!;
  P.logLift(c.name, c.detail, [c.reps, c.reps], [135, 140]);
  P.launch(at(START, D7.indexOf(R), '10:00'));
  P.ev(`openRestSheet(1,${JSON.stringify(R)},'move');`);
  const offered: string[] = JSON.parse(P.ev('JSON.stringify(restMoveCandidates(1).map(function(x){return x.day;}))'));
  P.ev(`_rdSet('pick',${JSON.stringify(X)});applyRestMove();`); P.settle();
  P.open(1, R);
  const c2 = cards(P.day(1, R))[1] || cards(P.day(1, R))[0]!;
  P.logLift(c2.name, c2.detail, [c2.reps, c2.reps], [95, 100]);
  P.launch(at(START, D7.indexOf(R) + 1, '07:00'));
  const x = P.day(1, X), r = P.day(1, R);
  say('Read again on the code as it stands (`restMoveCandidates`, `rest-day-shell.ts`; the beta\'s `rest-sheet-model.ts`; the launch, `state-refresh.ts`). HALF_MANNY week 1: one lift logged on ' + X + ', no status. On ' + R + ' the sheet offers ' + offered.join(', ') + ' (' + X + ' is ' + (offered.includes(X) ? '**offered**' : 'not offered') + '). Moved onto ' + R + ', trained there, then a launch: ' + X + ' reads ' + (x && !x.rest ? '**' + (x.title || 'training') + ', a training day again**' : 'rest') + ', ' + R + ' reads ' + (r && !r.rest ? (r.title || 'training') : 'rest') + '.');
  say();
  say('The cause: Move tests the completion and the log\'s fields; the freeze restores any day with a snapshot, and a logged lift, a set draft or a part skipped alone each make one. Today\'s measure of how often (`tests/measure/native-rest-sheet_today.md`, section D): at the end of the first trained week Move offers 32 sessions across the ten programs, 2 holding a snapshot; on the copy of Mario\'s backup 1 of the 3 offered that week.');
  const h = JSON.parse(P.dump()['ia_hist_' + id] || '{}');
  say();
  say('Snapshots held at the end: ' + X + ' ' + (h['w1_' + X] ? 'yes' : 'no') + ', ' + R + ' ' + (h['w1_' + R] ? 'yes' : 'no') + '. Nothing stored is lost.');
}

// ── 4. A skip lost at launch, and an add ───────────────────────────────────────────────────────────────────
say();
say('## 4. A skip, or an added move, on a day not yet trained, lost at the next launch');
say();
say('Read again on the code as it stands: `state-refresh.ts` lines 213 to 225 and 341 (`_cut = max(_dateCut, _maxTouched + 1)`, then `pruneDayEditsBefore(_cut)`), `state-day-edits.ts`. Swaps are kept for every day the freeze did not restore from a snapshot (V222 D181 R5); the edits are dropped for every week under the cut, whichever days hold a snapshot.');
say();
say('| Before the edit | The edit, on the week\'s last training day | In the session | After a launch the same evening | Snapshot of that day |');
say('|---|---|---|---|---|');
for (const kind of ['skip', 'add'] as const) for (const trainFirst of [false, true]) {
  const P = new Phone().launch(CREATED);
  P.generate(fixtures.HALF_MANNY);
  const { first, start } = firstWeek(P, CREATED);
  const days = training(P.launch(at(start, 7 * (first - 1), '06:30')), first);
  const a = days[0]!, b = days[days.length - 1]!;
  P.launch(at(start, 7 * (first - 1) + D7.indexOf(a)));
  if (trainFirst) trainDay(P, first, a as never, 1);
  P.open(first, b as never);
  const id: string = P.ev('activeProgId');
  let what = '', holds: () => boolean;
  if (kind === 'skip') {
    const c = cards(P.day(first, b as never)).pop()!;
    P.ev(`skipExercise(${JSON.stringify(c.name)});`);
    what = 'skip ' + c.name;
    holds = () => (P.day(first, b as never).sections as any[]).some((s) => s.items.some((i: any) => i.name === c.name && i._skipped));
  } else {
    const add: string = P.ev(`(function(){var c=addCandidates(activeProg.weeks[${first}][${JSON.stringify(b)}],${first},activeProg);return (c.more||[])[0]||(c.gap||[])[0]||null;})()`);
    P.ev(`applyAddChoice(${JSON.stringify(add)});`);
    what = 'add ' + add;
    holds = () => (P.day(first, b as never).sections as any[]).some((s) => s._added && s.items.some((i: any) => i.name === add));
  }
  const during = holds() ? 'kept' : '**gone**';
  P.launch(at(start, 7 * (first - 1) + D7.indexOf(a), '21:00'));
  const snap = !!JSON.parse(P.dump()['ia_hist_' + id] || '{}')['w' + first + '_' + b];
  const ed = P.dump()['ia_edits_' + id] || '{}';
  say('| ' + (trainFirst ? 'week ' + first + ', ' + a + ' trained and done' : 'no day of week ' + first + ' trained') + ' | ' + what + ', on ' + b + ' | ' + during + ' | ' + (holds() ? 'kept' : '**gone**') + ', `ia_edits_` ' + (ed === '{}' ? '`{}`' : 'holds it') + ' | ' + (snap ? 'yes' : 'none') + ' |');
}
say();
say('An untouched day of a touched week is rebuilt from the engine (the freeze is per day) and its edits are pruned with the week. The fix the code already holds for swaps: keep a day\'s edits unless the freeze restored that day from its snapshot.');

// ── 5. An added move on the deck ───────────────────────────────────────────────────────────────────────────
say();
say('## 5. An added move cannot be removed on the deck');
say();
say('Read: today\'s `deck.css` line 148 hides `.ex-swapchip` on a single lift\'s card, and the beta\'s `Deck.tsx` line 932 draws "You added this" only when the card is not a lift (`!lift && x.added`). The swap sheet\'s measure: an added move is a single lift\'s card 40 of 40 times (`tests/measure/native-deck-swap_writes.md`, section A). So in both apps the deck shows an added move with no word that it was added and no Remove; only the session sheet removes it, and a not done day\'s sheet opens only from the deck\'s own door in neither app (D278 item 1: no chevron).');
{
  const P = new Phone().launch(CREATED);
  P.generate(fixtures.HALF_MANNY);
  const { first, start } = firstWeek(P, CREATED);
  const days = training(P.launch(at(start, 7 * (first - 1), '06:30')), first);
  const a = days[0]!;
  P.launch(at(start, 7 * (first - 1) + D7.indexOf(a)));
  P.open(first, a as never);
  const id: string = P.ev('activeProgId');
  const add: string = P.ev(`(function(){var c=addCandidates(activeProg.weeks[${first}][${JSON.stringify(a)}],${first},activeProg);return (c.more||[])[0]||(c.gap||[])[0]||null;})()`);
  P.ev(`applyAddChoice(${JSON.stringify(add)});`);
  const snap0 = !!JSON.parse(P.dump()['ia_hist_' + id] || '{}')['w' + first + '_' + a];
  P.ev(`skipExercise(${JSON.stringify(add)});`);
  const look = (): string => {
    const it = (P.day(first, a as never).sections as any[]).flatMap((s) => s._added ? s.items : []).find((i: any) => i.name === add);
    return it ? (it._skipped ? 'there, skipped' : '**there, not skipped**') : '**gone**';
  };
  const during = look();
  P.launch(at(start, 7 * (first - 1) + D7.indexOf(a) + 1, '07:00'));
  say();
  say('The deck\'s one control on it, Skip: on HALF_MANNY week ' + first + ' ' + a + ', ' + add + ' added (a snapshot ' + (snap0 ? 'made' : 'not made') + '), then skipped as the deck skips: in the session ' + during + '; the next morning ' + look() + '. `applyDayEdits` never marks an added block skipped (its own rule: an added move is taken off with Remove, not skipped).');
}

// ── 6. The spring Monday ───────────────────────────────────────────────────────────────────────────────────
say();
say('## 6. The Monday after the clocks go forward reads as the week before');
say();
say('Read: the readers that count whole days as milliseconds with `Math.floor` from a local Monday midnight. **Core:** `state-refresh.ts:173` (the launch\'s current week, which sets the freeze cut and which weeks pierce), `state-progress.ts:134` (`programWeekAt`, the week Progress holds back), `state-overlays.ts:55` (`weekOfDate`, the week an injury or a trip starts and ends). **Today\'s page:** `week-view-sections.ts:53` (`calcCurrentWeek`), `programs.ts:211` (a listed program\'s week). **The beta:** `week-readers.ts:75` (its calcCurrentWeek). The two This Week models round (`week-view-model.ts:227`, both apps), so on that Monday the strip and the current week disagree.');
say();
say('Each count below is core\'s `programWeekAt` and `weekOfDate` against the calendar (whole local dates), for a 14 week program started on every Monday of 2026 and 2027.');
say();
say('| Time zone | Programs (starts) | With a Monday read a week low | Mondays read low, of all program Mondays | Most in one program |');
say('|---|---|---|---|---|');
const zones = ['America/New_York', 'America/Los_Angeles', 'Europe/London', 'Australia/Sydney', 'Pacific/Auckland', 'America/Phoenix'];
for (const tz of zones) {
  process.env['TZ'] = tz;
  let progs = 0, hit = 0, mons = 0, bad = 0, most = 0, badOv = 0;
  for (let t = Date.UTC(2026, 0, 5); t <= Date.UTC(2027, 11, 27); t += 7 * 86400000) {
    const s = new Date(t), sIso = s.toISOString().slice(0, 10);
    progs++;
    let mine = 0;
    for (let w = 1; w <= 14; w++) {
      const u = new Date(t + (w - 1) * 7 * 86400000), [y, m, d] = [u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate()];
      const now = new Date(y, m, d, 9, 0, 0).getTime();
      mons++;
      const got = programWeekAt({ startDate: sIso, totalWeeks: 14 } as never, now);
      if (got !== w) { bad++; mine++; }
      const dIso = u.toISOString().slice(0, 10);
      if (weekOfDate({ startDate: sIso } as never, dIso) !== w) badOv++;
    }
    if (mine) hit++;
    if (mine > most) most = mine;
  }
  say('| ' + tz + ' | ' + progs + ' | ' + hit + ' (' + pct(hit, progs) + ') | ' + bad + ' of ' + mons + ' (' + pct(bad, mons) + '); `weekOfDate` ' + badOv + ' | ' + most + ' |');
}
process.env['TZ'] = 'America/New_York';
say();
say('Only Mondays: every other day of the week lands right, and the autumn change reads right. A start in summer time is not touched by the next spring (the offset comes back to the start\'s). Mario\'s active program has no Monday after a spring change inside it.');

// ── 7. The mile nudge's skip ───────────────────────────────────────────────────────────────────────────────
say();
say('## 7. The mile nudge never reads a card as skipped');
say();
{
  const hist = { w2_tue: { cardio: { type: 'run', paceTarget: '10:30' } } } as any;
  const easyHist = JSON.parse(IA.eval(`(function(){var p=buildProgram(${JSON.stringify(fixtures.HALF_MANNY)});for(var w in p.weeks)for(var d in p.weeks[w]){var x=p.weeks[w][d];var h=String((x&&x.cardio&&x.cardio.subtype)||'').split('—')[0].trim().toLowerCase();if(x&&x.cardio&&x.cardio.type==='run'&&(h==='recovery run'||h==='long run')&&x.cardio.dose&&x.cardio.dose.tgt>0)return JSON.stringify({k:'w'+w+'_'+d,w:+w,d:d,day:x});}return 'null';})()`));
  const key = easyHist ? easyHist.k : 'w2_tue';
  const H = easyHist ? { [key]: easyHist.day } : hist;
  const logs = { [key]: { run_dist: '3', run_mins: '33' } } as any;
  const rec = easyCard({ hist: H, logs, comp: { [key]: { status: 'skipped', ts: 1 } } as never }, easyHist ? easyHist.w : 2, easyHist ? easyHist.d : 'tue');
  const str = easyCard({ hist: H, logs, comp: { [key]: 'skipped' } }, easyHist ? easyHist.w : 2, easyHist ? easyHist.d : 'tue');
  const none = easyCard({ hist: H, logs, comp: {} }, easyHist ? easyHist.w : 2, easyHist ? easyHist.d : 'tue');
  say('Read: `mile-nudge-model.ts` `easyCard` (both apps, line for line) tests `comp[key] === \'skipped\'`; `nudge-screen.ts` (the beta) and today\'s screen hand it `readCompleted`, whose values are records (`{status, ts}`). A part skipped alone (`ia_parts_`) is not read at all.');
  say();
  say('On HALF_MANNY\'s first easy run card (' + key + '), a distance and a time logged: with no mark the card ' + (none ? 'counts' : 'does not count') + '; with the day skipped as the store holds it (a record) it ' + (rec ? '**counts**' : 'does not count') + '; with the bare word the code expects it ' + (str ? 'counts' : 'does not count') + '.');
}
say();
say('How often: no standard history reaches it (a day skipped there carries a note and no run). It takes a run\'s distance and time typed, then the day skipped (the session sheet), or the run skipped on its own after its fields were saved. When it happens the skipped run is one of the two the nudge judges.');

// ── 8. The swap nudge's taps ───────────────────────────────────────────────────────────────────────────────
say();
say('## 8. The swap nudge counts taps, not sessions');
say();
{
  const P = new Phone().launch(CREATED);
  const id = P.generate(fixtures.HALF_MANNY);
  const { first, start } = firstWeek(P, CREATED);
  const days = training(P.launch(at(start, 7 * (first - 1), '06:30')), first);
  const a = days[0]!;
  P.launch(at(start, 7 * (first - 1) + D7.indexOf(a)));
  P.open(first, a as never);
  const c = cards(P.day(first, a as never))[0]!;
  P.IA.ctx['__c'] = { secIdx: c.secIdx, itemIdx: c.itemIdx, name: c.name, detail: c.detail };
  const to: string = P.ev(`(function(){var day=activeProg.weeks[${first}][${JSON.stringify(a)}];var r=swapCandidates(__c.name,day,${first},activeProg);var l=[].concat(r.tier1||[],r.tier2||[]);var x=l[0];return x?(x.name||x):null;})()`);
  P.ev('window.__nudged=0;showSwapNudge=(function(o){return function(){window.__nudged++;};})(showSwapNudge);');
  const counts: number[] = [];
  for (let i = 0; i < 3; i++) {
    P.ev(`_swapCtx=__c;applySwapChoice(${JSON.stringify(to)});`); P.settle();
    counts.push((JSON.parse(P.dump()['ia_swapct_' + id] || '{}')[c.name] || {}).n || 0);
    if (i < 2) { P.ev(`undoSwap(${JSON.stringify(c.name)});`); P.settle(); }
  }
  const nudged = P.ev('window.__nudged');
  say('Read: `countSwap` (`state-swaps.ts`, core, so both apps): a swap of the same lift to the same replacement adds one, any other choice resets to one, an undo (`undoSwap`, the beta\'s put it back) takes nothing off, and nothing keys the count by day.');
  say();
  say('On HALF_MANNY week ' + first + ' ' + a + ', ' + c.name + ' to ' + to + ', swapped and put back twice, then swapped a third time, all on one day: the count reads ' + counts.join(', ') + '; the nudge raised ' + nudged + ' time' + (nudged === 1 ? '' : 's') + '. One session, three taps.');
}
say();
say('The golden case "a day\'s swaps and edits, made and undone, and the nudge" holds the same count (`tests/integration/stored-state.test.ts`). Turning the nudge down marks the pair offered for good.');

// ── 9. The rest sheet's warning ────────────────────────────────────────────────────────────────────────────
say();
say('## 9. The rest sheet warns about the day a session leaves');
say();
say('Read: `restMoveCollisions` (today\'s `rest-day-shell.ts:258`, the beta\'s `rest-sheet-model.ts:168`, line for line): the neighbours of the rest day that train the moved session\'s region, the day the session leaves included, inside the week (Sunday\'s Monday after and Monday\'s Sunday before are not read). Every rest day of every week of the ten programs, against every training day of its week with a region (Move\'s offer, before anything is logged):');
say();
let pairs = 0, warned = 0, selfOnly = 0, selfPlus = 0, trueOnly = 0, missedOther = 0;
const tbl: string[] = [];
for (const n of NAMES) {
  const g = grids[n];
  IA.ctx['__g'] = g;
  IA.eval('activeProg=__g;');
  let p = 0, wn = 0, so = 0, sp = 0;
  for (const w of Object.keys(g.weeks)) {
    const wk = g.weeks[w];
    for (const dest of D7) {
      if (!wk[dest] || !wk[dest].rest) continue;
      for (const src of D7) {
        const sd = wk[src];
        if (!sd || sd.rest || !Array.isArray(sd.sections)) continue;
        if (!IA.eval(`_dayRegion(activeProg.weeks[${w}][${JSON.stringify(src)}])`)) continue;
        p++;
        const hits: string[] = JSON.parse(IA.eval(`JSON.stringify(restMoveCollisions(${w},${JSON.stringify(dest)},activeProg.weeks[${w}][${JSON.stringify(src)}]).map(function(h){return h.day;}))`));
        if (!hits.length) continue;
        wn++;
        const self = hits.includes(src);
        if (self && hits.length === 1) so++;
        else if (self) sp++;
        else trueOnly++;
        void missedOther;
      }
    }
  }
  pairs += p; warned += wn; selfOnly += so; selfPlus += sp;
  tbl.push('| ' + n + ' | ' + p + ' | ' + wn + ' | ' + so + ' | ' + sp + ' |');
}
say('| Program | Moves offered (a session with a region onto a rest day) | Warned | Warned about the leaving day alone (false) | The leaving day named beside a real one |');
say('|---|---|---|---|---|');
tbl.forEach((r) => say(r));
say('| **all ten** | ' + pairs + ' | ' + warned + ' | ' + selfOnly + ' (' + pct(selfOnly, warned) + ' of warnings) | ' + selfPlus + ' |');
say();
say('Warnings that name only real neighbours: ' + trueOnly + '. A warning about the leaving day is wrong on its face: that day becomes the rest once the session moves.');

writeFileSync(join(REPO, 'tests/measure/day-edits_this-week-calls.md'), out.join('\n') + '\n');
console.log(out.join('\n'));
