// The page's half of the Expo app's rest day sheet and mile nudge walk (tests/integration/native-rest-sheet.test.ts
// and the sweep of that name; MIGRATION.md phase 3, row 5, its second session): the sheet on today's page, each tap
// made by today's own call.
//
// THE PAGE WRITES MARKUP. Today's sheet has no model: rest-day-shell.ts writes its body as a string, which is handed
// back as it is (the Expo app's view is printed as that string by support/native-rest-sheet.ts restMarkup). Two of
// the page's taps change one button's words by hand and draw nothing (a wheel's rest, Clear's first tap): the
// button is read, then the page draws its sheet again (renderRestSheet, which changes nothing it holds).
//
// No Angular screen provides a function this walk calls on the page, bar two: openDetail, which the rest sheet calls
// after a write on a day that holds a session and a jog (in the app the session sheet's own redraw: counted here,
// never run), and the nudge, which is the Angular screen's alone: its judge is made here as that screen makes it
// (mile-nudge.ts afterLog), the Angular model handed the page's readers.
//
// It goes with the old page (the walkers' freeze, MIGRATION.md section 6, decision 28). The Expo app's taps and the
// frozen walk are in support/native-rest-sheet.ts, which calls this through its RestSheetPage only under
// UPDATE_WALKS=page, and compares what PageRests and PageNudges hand back on its tape.
import assert from 'node:assert/strict';
import { type NudgeOffer, easyTarget, judgeNudge, nudgeText } from '../../frontends/app/src/app/screens/mile-nudge/mile-nudge-model.ts';
import { mileLockFacts, mileLocked } from '../../frontends/app/src/app/screens/mile-sheet/mile-sheet-model.ts';
import { iso } from './native-deck-swap.ts';
import { launchNow, pageView } from './native-this-week-page.ts';
import { DAYS, Phone, at, firstWeek, mondayOf } from './stored-state.ts';

export {
  during, launchAt, lifeLaunch, lifePhone, lifePlan, markDayDone, pageCards, pageDeck, pageSheets, pressReminder, readingSheets, relaunch, secondPhone, seedPage, sheetDays, sheetDrawn,
  swapSheetOnPage, trainingDays, weekInView,
} from './native-cardio-sheet-page.ts';

const J = JSON.stringify;
const plain = <T>(x: T): T => JSON.parse(J(x)) as T;

// ── The phones a walk is made on ─────────────────────────────────────────────────────────────────────────────────
/** A phone holding another's keys, launched at a local date and time. */
export function phoneAt(P: Phone, when: string): Phone {
  const Q = new Phone();
  for (const [k, v] of Object.entries(P.dump())) Q.damage(k, v);
  Q.launch(when);
  Q.settle();
  return Q;
}
const isoMinute = (d: Date): string => iso(d).slice(0, 10) + 'T' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':00';
/** A phone holding another's keys, launched at the same instant. */
export const twin = (P: Phone): Phone => phoneAt(P, isoMinute(launchNow(P)));
/** The Sunday evening of a week of the phone's program, nothing more trained: every rest day of the week has come. */
export function sundayOf(P: Phone, w: number): Phone {
  return phoneAt(P, at(mondayOf(P.prog.startDate), 7 * (w - 1) + 6, '19:00'));
}
/** The Monday morning after week `w` of the phone's program. */
export function mondayAfter(P: Phone, w: number): Phone {
  return phoneAt(P, at(mondayOf(P.prog.startDate), 7 * w, '07:00'));
}
/** A twin with days of week `w` marked done on the page: the one named, or every training day of the week. */
export function trainedTwin(P: Phone, w: number, day: string | null): Phone {
  const Q = twin(P);
  for (const d of DAYS) {
    if (day !== null && d !== day) continue;
    const x = Q.day(w, d);
    if (day !== null || (x && !x.rest)) { Q.open(w, d); Q.mark(d, 'complete'); Q.settle(); }
  }
  return Q;
}
/** A twin with a rest log written into the day's entry as the page stores one (a record no tap of this walk leaves). */
export function restLogged(P: Phone, w: number, day: string, restLog: unknown): Phone {
  const Q = twin(P);
  Q.ev(`(function(){var l=getLogs();l['w${w}_${day}']={restLog:${J(restLog)},week:${w},ts:1};saveLogs(l);})()`);
  return Q;
}
/** A phone with one program made the wizard's way at `createdAt`. */
export function madePhone(cfg: unknown, createdAt: string): Phone {
  const P = new Phone().launch(createdAt);
  P.generate(cfg as never);
  return P;
}
/** The first whole week of a phone's program made at `createdAt`. */
export function firstWholeWeek(P: Phone, createdAt: string): number { return firstWeek(P, createdAt).first; }
/** A door asked on a phone with no program: the toasts the page says. */
export function doorWithNoProgram(createdAt: string): string[] {
  const P = new Phone().launch(createdAt);
  P.ev("openRestSheet(1,'mon','cardio')");
  return P.toasts.slice(-1);
}

// ── The rest day sheet ───────────────────────────────────────────────────────────────────────────────────────────
/** What one tap did on the page: its toasts, whether it drew the sheet (true), closed or refused it (false) or neither (null), and how often it drew the session sheet under it again. */
export interface PageRestTap { toasts: string[]; open: boolean | null; redrew: number }

/** The rest day sheet on today's page: what support/native-rest-sheet.ts TwoRests drives through its PageRest. `P` is a phone just launched. */
export class PageRests {
  private readonly P: Phone;
  constructor(P: Phone) {
    this.P = P;
    P.settle();
    // The page's own calls the walk reads: the sheet drawn, the sheet closed, and the session sheet drawn again.
    const ctx = P.IA.ctx as Record<string, unknown>;
    ctx['__rs'] = { drawn: 0, closed: 0, detail: 0 };
    P.ev('renderRestSheet=(function(o){return function(){__rs.drawn++;return o.apply(this,arguments);};})(renderRestSheet);');
    P.ev('closeRestSheet=(function(o){return function(){__rs.closed++;return o.apply(this,arguments);};})(closeRestSheet);');
    P.ev('openDetail=function(){__rs.detail++;};');
  }
  private calls(): { drawn: number; closed: number; detail: number } { return JSON.parse(this.P.ev('JSON.stringify(__rs)')); }
  /** One tap: today's call, then the page's queued timers. A door that neither draws nor closes has opened nothing. */
  private tap(code: string, door = false): PageRestTap {
    const P = this.P;
    P.settle();
    const t0 = P.toasts.length, c0 = this.calls();
    P.ev(code); P.settle();
    const c1 = this.calls();
    return { toasts: P.toasts.slice(t0), open: c1.closed > c0.closed ? false : c1.drawn > c0.drawn ? true : door ? false : null, redrew: c1.detail - c0.detail };
  }

  /** The grid the page holds, as its JSON text. */
  weeks(): string { return J(this.P.prog.weeks); }
  /** The week holding today on the page. */
  calcWeek(): number { return Number(this.P.ev('calcCurrentWeek()')); }
  /**
   * What stands after a tap: with the sheet open, the page's draft, the button it rewrote by hand (read before the
   * sheet is drawn again) and every byte of the sheet drawn again; and the grid in hand.
   */
  shown(open: boolean, byHand: 'restLogBtn' | 'restClearBtn' | null, what: string): { draft: unknown; hand: string | null; sheet: string | null; weeks: string } {
    let draft: unknown = null, hand: string | null = null, sheet: string | null = null;
    if (open) {
      draft = plain(this.P.ev('_restDraft'));
      if (byHand) hand = String(this.P.ev(`document.getElementById('${byHand}').textContent`));
      this.P.ev('renderRestSheet()');
      sheet = String(this.P.ev("document.getElementById('restBody').innerHTML"));
      assert.ok(sheet.length > 300 && sheet.startsWith('<div class="ov-kicker">'), what + ': the page\'s sheet was read');
    }
    return { draft, hand, sheet, weeks: this.weeks() };
  }

  door(w: number, day: string, view: string): PageRestTap { return this.tap(`openRestSheet(${w},${J(day)},${J(view)})`, true); }
  back(): PageRestTap { return this.tap('closeRestSheet()'); }
  pick(day: string): PageRestTap { return this.tap(`_rdSet('pick',${J(day)})`); }
  instead(): PageRestTap { return this.tap("_rdSet('view','cardio')"); }
  move(): PageRestTap { return this.tap('applyRestMove()'); }
  chip(t: string): PageRestTap { return this.tap(`_rdType(${J(t)})`); }
  rpe(v: number): PageRestTap { return this.tap(`_rdRpe(${v})`); }
  /** A wheel's rest on a face, or a key in the distance box: the page's input listener. */
  input(id: string, value: string): PageRestTap { return this.tap(`_restInput({target:{id:${J(id)},value:${J(value)}}})`); }
  log(): PageRestTap { return this.tap('applyRestCardio()'); }
  clear(): PageRestTap { return this.tap('clearRestCardio()'); }

  /** This Week under the sheet, for a title and a picked column. */
  weekView(title: number, col: number): unknown { return pageView(this.P, title, col, true); }
  /** The day's session sheet marked open on the page (the harness's class list holds nothing), as it is under an Edit cardio tap. */
  sessionSheetOpen(w: number, day: string): void {
    this.P.ev(`currentWeek=${w};currentDayKey=${J(day)};`);
    this.P.ev("document.getElementById('detailOverlay').classList={add:function(){},remove:function(){},toggle:function(){},contains:function(c){return c==='open';}};");
    assert.equal(this.P.ev("document.getElementById('detailOverlay').classList.contains('open')"), true);
  }
  /** One day's sections copied onto two others of the grid in hand, in memory only: nothing is stored. */
  copySections(w: number, from: string, a: string, b: string): void {
    this.P.ev(`(function(){var wk=activeProg.weeks[${w}],s=wk[${J(from)}].sections;wk[${J(a)}].sections=JSON.parse(JSON.stringify(s));wk[${J(b)}].sections=JSON.parse(JSON.stringify(s));})()`);
  }
}
/** The rest day sheet on the page of a test phone just launched (RestSheetPage.pageRests). */
export function pageRests(P: Phone): PageRests { return new PageRests(P); }

// ── The coach's mile nudge ───────────────────────────────────────────────────────────────────────────────────────
/** The easy cards of the grid a phone holds, in order, from week `from`: the day and what its run prescribes (sec/mi). */
export function easyDays(P: Phone, from: number, weeks = 3): { week: number; day: string; tgt: number }[] {
  const out: { week: number; day: string; tgt: number }[] = [];
  const total = P.prog.totalWeeks || 6;
  for (let w = from; w < from + weeks && w <= total; w++) for (const d of DAYS) {
    const x = P.day(w, d);
    const tgt = x && !x.rest ? easyTarget(plain(x)) : null;
    if (tgt) out.push({ week: w, day: d, tgt });
  }
  return out;
}

/** The nudge on today's page: what support/native-rest-sheet.ts TwoNudges drives through its PageNudge. `P` is a phone just launched. */
export class PageNudges {
  private readonly P: Phone;
  /** The offer the last judge made on the page. */
  private offer: NudgeOffer | null = null;
  constructor(P: Phone) { this.P = P; P.settle(); }

  weeks(): string { return J(this.P.prog.weeks); }
  /** The program's mile on the page, in seconds (runAnchorInfo). */
  anchor(progId: string): number {
    const p = (this.P.ev('getPrograms()') as any[]).find((x) => x.id === progId);
    return (this.P.ev('runAnchorInfo') as (c: unknown) => { anchorSec: number })(p.cfg).anchorSec;
  }
  /** The mile pencil's save (program-list's commitMile). */
  mile(progId: string, mins: string, secs: string): void {
    (this.P.IA.ctx as Record<string, unknown>)['__mileDraft'] = { progId };
    this.P.ev('_mileDraft=__mileDraft');
    this.P.type('mileSheetMins', mins); this.P.type('mileSheetSecs', secs);
    this.P.ev('commitMileChange()'); this.P.settle();
  }
  /** The judge as the Angular MileNudge makes it on the page after a Log (mile-nudge.ts afterLog), and the sheet's words for its offer. */
  judge(week: number, day: string): { offer: unknown; words: unknown } {
    const P = this.P;
    const call = <R>(name: string, ...a: unknown[]): R => (P.ev(name) as (...x: unknown[]) => R)(...a);
    const pid = P.ev('activeProgId');
    const p = (call<any[]>('getPrograms')).find((x) => x.id === pid);
    this.offer = null;
    if (p && p.cfg) {
      const info = call<{ anchorSec: number } | null>('runAnchorInfo', p.cfg);
      if (info) {
        this.offer = judgeNudge({
          week, day, hist: plain(call('getDayHist')), logs: plain(call('getLogs')), comp: plain(call('getCompleted')),
          anchor: info.anchorSec, curWeek: Number(call('_goalCurWeek', p)), totalWeeks: p.totalWeeks || 6, record: p.mileNudge ?? null,
          implied: (pace) => call<{ mile: number }>('paceChartLookup', 'recovery', pace).mile,
        });
      }
    }
    return { offer: plain(this.offer), words: this.offer ? plain(nudgeText(this.offer)) : null };
  }
  /** Keep or Update mile time: the record the Angular screen writes on the program. */
  record(progId: string, cards: [string, string], anchor: number): void {
    this.P.ev(`(function(){var ps=getPrograms();var q=ps.find(function(x){return x.id===${J(progId)};});q.mileNudge=${J({ cards, anchor })};savePrograms(ps);})()`);
  }
  /** The mile pencil's tap as the Angular MileSheet makes it on the page, the nudge's offer in its fields (program-list's pageMile). */
  pencil(progId: string, pre: { mins: string; secs: string }): unknown {
    const P = this.P;
    const p = (P.ev('getPrograms()') as any[]).find((x) => x.id === progId);
    if (!p) return null;
    const tw = p.totalWeeks || 6;
    const week: number = (P.ev('_goalCurWeek') as (x: unknown) => number)(p);
    if (mileLocked(week, tw)) {
      return plain({ kind: 'lock', facts: mileLockFacts(p.cfg?.raceDate, week, tw, {
        countdown: (i) => (P.ev('raceCountdown') as (x: string) => any)(i), words: (cd) => (P.ev('raceCountdownWords') as (x: unknown) => any)(cd), day: (i) => (P.ev('_fmtStartDay') as (x: string, y: boolean) => string)(i, true),
      }) });
    }
    return { kind: 'edit', progId, mins: pre.mins, secs: pre.secs };
  }
}
/** The nudge on the page of a test phone just launched (RestSheetPage.pageNudges). */
export function pageNudges(P: Phone): PageNudges { return new PageNudges(P); }
