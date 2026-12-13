// The Expo session sheet, held to the old page's (tests/integration/native-session-sheet.test.ts and the sweep of
// that name; MIGRATION.md phase 3, the session sheet's first session; D289, docs/decisions/data-backup.md). The
// walkers' freeze (MIGRATION.md section 6, decision 28): one day's sheet opened over the keys both apps launched on,
// then the same taps made on each, and what the page stored, drew and said after every tap is on the walk's tape
// (support/walk-tape.ts). This file makes the Expo app's taps alone.
//
//   the page   today's own handlers, run on the page of a test phone, its sheet the Angular sheet's open() over the
//              page and its log's form placed as the Angular templates draw it (support/native-session-sheet-page.ts
//              PageSheets). Driven only under UPDATE_WALKS=page, where every comparison below is made live and
//              recorded.
//   the beta   the Expo app's own view and taps (frontends/native/src/day-detail/sheet-screen.ts and
//              sheet-writes.ts), the ones its screen calls, over its own SQLite store (support/sqlite-kv.ts) and
//              the grid its own launch handed back.
//
// After every tap: the two stores hold each ia_ key equal, value for value, no family left out; the toast raised is
// the same; a Done raises the same pop-up on both, whole. After every draw: the two sheets are the same sheet, whole
// (the header, the counter, every block of the body in order, the log, the foot), and the form each draw leaves
// holds the same value in every field.
//
// Nothing here writes a key itself. The taps are chosen from what the Expo app's own sheet holds, which each
// comparison holds equal to the page's; what the walk takes from the page (whether a sheet opens, the days of a
// grid) is on the tape whole. The hand-typed values are in tests/unit/native-session-sheet.test.ts.
import assert from 'node:assert/strict';
import type { AddSheetView } from '../../frontends/native/src/add-sheet/add-sheet-model.ts';
import type { Dose } from '../../frontends/native/src/day-detail/cardio-fields-model.ts';
import type { E1rmCard } from '../../frontends/native/src/day-detail/day-detail-model.ts';
import { addSheetOf } from '../../frontends/native/src/day-detail/sheet-adds.ts';
import { type SheetProgram, type SheetView, footOf, logOf, sheetView } from '../../frontends/native/src/day-detail/sheet-screen.ts';
import { type LogForm, addMove, formOf, moveRpe, persistLog, removeAdded, saveTestMax, tapStatus, typeNotes } from '../../frontends/native/src/day-detail/sheet-writes.ts';
import { type Session, act } from '../../frontends/native/src/deck/deck-writes.ts';
import { type PopSession, fireCompletionPopup } from '../../frontends/native/src/pop-up/pop-ups.ts';
import { type Two, held } from './native-deck-logging.ts';
import type { DeckSwapPage } from './native-deck-swap.ts';
import { type Pop, type Raised, sameView, seedBoth } from './native-pop-ups.ts';
import { gridOf, storeOf } from './native-this-week.ts';
import type { PagePhone, Tape } from './walk-tape.ts';

const plain = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/**
 * One day's sheet on the page (support/native-session-sheet-page.ts PageSheets): each tap made by today's own
 * handler, its queued timers run, and the toasts it raised handed back.
 */
export interface PageSheet {
  /** Whether the day opens a sheet: a training day. */
  opens(): boolean;
  /** The page's sheet drawn afresh and its log's form placed as the templates write it. */
  draw(): void;
  /** The page's sheet as last drawn. */
  view(): unknown;
  /** The form on the page: each of the cardio nodes named, and the slider, its mark, the notes and the sport in hand. */
  form(ids: string[]): unknown;
  slide(v: number): string[];
  notes(text: string): string[];
  /** Done or Skip at the foot: the toasts, and the pop-ups the tap raised. */
  status(status: 'complete' | 'skipped', title: string): { toasts: string[]; raised: Raised[] };
  /** The pop-up dismissed, as the athlete dismisses it before the next tap. */
  dismissPop(): void;
  /** The foot the page draws for the day's status. */
  foot(): unknown;
  /** A move's minus or its Put it back, and the redraw it asks for. */
  edit(name: string, off: boolean): string[];
  /** Today's add sheet for the day in hand; null where today's says "Nothing to add to here". */
  addSheet(): unknown;
  add(name: string): string[];
  remove(name: string): string[];
  /** The Angular 1RM card's save: the toasts, the line the card then shows, and the max the page's program carries. */
  saveMax(lift: string, unit: string, weight: string, reps: string): { toasts: string[]; said: string | null; max: unknown };
}
/** The page's half, as these walks call it (support/native-session-sheet-page.ts; null when the walk runs from its record). */
export interface SessionSheetPage extends DeckSwapPage {
  pageSheets(P: any, week: number, dayKey: string): PageSheet;
  /** Every day of every week the page's grid holds, in order, and whether it rests. */
  sheetDays(P: any): [number, string, boolean][];
  /** Reading every sheet: the page's state as it stood, kept and put back, and its keys the same after. */
  readingSheets<R>(P: any, read: () => R): R;
  /** Today's sheet and add sheet for a day, with the cardio nodes its form holds; nulls for a day that opens none. */
  sheetDrawn(P: any, week: number, dayKey: string): { sheet: unknown; nodes: unknown; add: unknown };
}

/** What a walk compared, so a test can say each kind of tap was made and each kind of sheet drawn. */
export interface SheetTally {
  days: number; draws: number; checks: number; taps: number; slides: number; notes: number; dones: number; skips: number; undone: number; popups: number; toasts: number;
  edits: number; reopens: number;
  /** Sheets drawn by what they held: a run beside the lift, a cardio entry that is live, a counter, each nudge, a day done, a day skipped, drafts carried by a save. */
  cardio: number; live: number; counters: number; rangeNudges: number; logNudges: number; drawnDone: number; drawnSkipped: number; carried: number;
  /** Saves that wrote the derived pace or distance, and status taps that cleared a day's skipped parts or let the season's pop-up go. */
  parts: number; seasons: number;
  /** The sheet's second session: add sheets compared and the rows they held by tier, picks, removes, sheets drawn holding an added block, 1RM saves. */
  addSheets: number; addRows: Record<string, number>; adds: number; removes: number; addedDrawn: number; maxSaves: number;
  /** Picks by what the dose was: the conservative fallback, open sets on a lift with no load to move, anything else. */
  addDoses: Record<string, number>;
  kinds: Record<string, number>;
}
export const sheetTally = (): SheetTally => ({ days: 0, draws: 0, checks: 0, taps: 0, slides: 0, notes: 0, dones: 0, skips: 0, undone: 0, popups: 0, toasts: 0, edits: 0, reopens: 0,
  cardio: 0, live: 0, counters: 0, rangeNudges: 0, logNudges: 0, drawnDone: 0, drawnSkipped: 0, carried: 0, parts: 0, seasons: 0,
  addSheets: 0, addRows: {}, adds: 0, removes: 0, addedDrawn: 0, maxSaves: 0, addDoses: {}, kinds: {} });

/** One day's sheet, open on today's page (under UPDATE_WALKS=page) and in the Expo app, over the same keys. */
export class TwoSheets {
  /** The beta's side: its session, the sheet as drawn, the form the draw left. */
  readonly s: Session;
  view!: SheetView;
  form!: LogForm;
  open_ = false;
  /** The toasts the beta raised at the last tap, which the tap held equal to the page's. */
  said: string[] = [];
  protected readonly now: number;
  protected readonly X: Pop;
  protected readonly tape: Tape;
  /** The page's sheet for the day: null from the record. */
  protected readonly PS: PageSheet | null;
  readonly week: number;
  readonly dayKey: string;
  protected readonly T: SheetTally;
  protected readonly what: string;
  private marks = 0;

  constructor(B: Two<SessionSheetPage>, week: number, dayKey: string, T: SheetTally, what: string, PS?: PageSheet | null) {
    this.X = { T: B.T, PAGE: B.PAGE, P: B.P };
    this.tape = B.T;
    this.week = week;
    this.dayKey = dayKey;
    this.T = T;
    this.what = what;
    this.s = { store: B.store, prog: B.grid, week, dayKey };
    this.now = B.now;
    this.tape.sameStore(what + ': both apps start from the same keys', held(B.store), () => B.P!.dump());
    // The page's side counts the redraws an edit asks for and stands its pop-up where the toast would (PageSheets).
    this.PS = PS !== undefined ? PS : B.PAGE ? B.PAGE.pageSheets(B.P, week, dayKey) : null;
  }

  /** The dose a save derives from: the draw's, until the sport picker changes it (support/native-cardio-sheet.ts). */
  protected doseNow(): Dose | null { return this.view.dose; }

  // ── Drawing ────────────────────────────────────────────────────────────────────────────────────────────────────
  protected nativeDraw(): void {
    const v = sheetView(this.s.store, this.s.prog as SheetProgram, this.week, this.dayKey, this.now);
    assert.ok(v, this.what + ': the Expo app opens a sheet where today\'s does');
    this.view = v;
    this.form = formOf(logOf(v));
  }
  /** The sheet the beta has just drawn again is the page's, whole. */
  protected sameSheet(when: string): void {
    this.tape.same(this.what + ', ' + when, plain(this.view), () => this.PS!.view());
  }
  /** Both apps draw the day: the same sheet, whole, and the same form. */
  private draw(when: string): void {
    if (this.PS) this.PS.draw();
    this.nativeDraw();
    this.T.draws++;
    this.sameSheet(when + ': the sheet as drawn');
    this.sameForm(when);
    this.count();
  }
  /** What the sheet just drawn held, for the tally. */
  protected count(): void {
    const T = this.T, log = logOf(this.view);
    if (log.view.cardio) { T.cardio++; if (log.view.cardio.logged) T.live++; }
    if (this.view.counter !== null) T.counters++;
    for (const b of this.view.body) { T.kinds[b.kind] = (T.kinds[b.kind] || 0) + 1; if (b.kind === 'nudge') T.rangeNudges++; if (b.kind === 'logNudge') T.logNudges++; }
    if (this.view.foot[0].undo) { if (this.view.foot[0].status === 'complete') T.drawnDone++; else T.drawnSkipped++; }
    if (removable(this.view)) T.addedDrawn++;
  }
  /** The form as the beta holds it, in the shape the page's half builds from its fields (PageSheet.form). */
  protected formShown(): unknown {
    const f = this.form;
    return { nodes: f.nodes, form: { rpe: f.rpe, touched: f.touched, notes: f.notes, wrap: f.wrap } };
  }
  /** Every field of the log's form holds the same value on both, and the slider's mark is the same. */
  private sameForm(when: string): void {
    this.tape.same(this.what + ', ' + when + ': the form', this.formShown(), () => this.PS!.form(Object.keys(this.form.nodes)));
  }

  /** The sheet opened on both (a tap that reaches the day's sheet). False where today's opens none. */
  open(): boolean {
    if (!this.tape.input('today\'s opens a sheet', () => this.PS!.opens())) return false;
    this.draw('opened');
    this.open_ = true;
    this.check('opened');
    return true;
  }

  // ── The check, after every tap ─────────────────────────────────────────────────────────────────────────────────
  /**
   * After a tap: the stores, key for key; then, as one comparison, the toasts the tap raised (where it is a tap
   * that can raise one) and, while the sheet is open, every field of the form.
   */
  check(tap: string, toasts?: { said: string[]; raised: () => string[] | null }): void {
    const what = this.what + ', after ' + tap;
    this.T.checks++;
    this.tape.sameStore(what + ': the stores', held(this.s.store), () => this.X.P!.dump());
    if (!toasts && !this.open_) return;
    const mine = this.open_ ? (this.formShown() as object) : {};
    this.tape.same(what + ': ' + [toasts ? 'the toasts' : '', this.open_ ? 'the form' : ''].filter(Boolean).join(' and '), { ...(toasts ? { toasts: toasts.said } : {}), ...mine },
      () => ({ ...(toasts ? { toasts: toasts.raised() } : {}), ...(this.open_ ? (this.PS!.form(Object.keys(this.form.nodes)) as object) : {}) }));
  }
  /** A tap: made on the page, then on the beta, then checked. `page` hands back the toasts the page raised. */
  protected tap(name: string, page: (p: PageSheet) => string[], beta: () => string[]): void {
    const raised = this.PS ? page(this.PS) : null;
    const said = beta();
    this.said = said;
    this.T.taps++;
    this.T.toasts += said.length;
    this.check(name, { said, raised: () => raised });
  }
  protected entry(): Record<string, unknown> | undefined {
    return (JSON.parse(this.s.store.get('ia_logs_' + this.s.prog.id) || '{}') as Record<string, Record<string, unknown>>)['w' + this.week + '_' + this.dayKey];
  }

  // ── The taps ───────────────────────────────────────────────────────────────────────────────────────────────────
  /** The effort slider moved: its words, the mark that it was moved, and the save its input raises. */
  slide(v: number): void {
    const had = this.entry();
    this.tap('the slider to ' + v, (p) => p.slide(v), () => { this.form = moveRpe(this.form, v); persistLog(this.s, this.form, this.doseNow(), false, this.now); return []; });
    this.T.slides++;
    if (had && had['sets']) this.T.carried++;
  }
  /** The notes typed: saved as they change. */
  notes(text: string): void {
    const had = this.entry();
    this.tap('notes typed', (p) => p.notes(text), () => { this.form = typeNotes(this.form, text); persistLog(this.s, this.form, this.doseNow(), false, this.now); return []; });
    this.T.notes++;
    if (had && had['sets']) this.T.carried++;
  }
  /**
   * Done or Skip at the foot (or their undo, which is the same tap on the status the day carries). A status set
   * closes the sheet on both, and Done raises the same pop-up on both; an undo leaves it open, its foot drawn again.
   */
  status(status: 'complete' | 'skipped', title: string = this.view.footTitle): void {
    const before = held(this.s.store);
    const random = seedBoth(this.X, ((this.T.dones + this.marks++) * 69069 + 54321) % 4294967296);
    const pop = { store: this.s.store, prog: this.s.prog } as unknown as PopSession;
    let closed = false;
    let pageRaised: Raised[] | null = null;
    this.tap((status === 'complete' ? 'Done' : 'Skip') + ' at the foot', (p) => { const r = p.status(status, title); pageRaised = r.raised; return r.toasts; }, () => {
      const r = tapStatus(this.s, this.form, this.doseNow(), title, status, this.now);
      closed = r.closed;
      this.tape.same(this.what + ': a Done that sets the status raises one pop-up, anything else none', r.popup ? 1 : 0, () => pageRaised!.length);
      if (r.popup) {
        const now = new Date(this.now);
        sameView(this.X, pop, fireCompletionPopup(pop, this.week, this.dayKey, now), now, random, () => pageRaised![0], this.what + ', Done');
        this.T.popups++;
      }
      return r.toast ? [r.toast] : [];
    });
    // The pop-up is dismissed before the next tap, as the athlete dismisses it.
    if (this.PS) this.PS.dismissPop();
    // What the tap stored, read from the Expo app's store, which the check has just held equal to the page's.
    const after = held(this.s.store);
    const fam = (k: string): boolean => Object.keys({ ...before, ...after }).some((x) => x.startsWith(k) && before[x] !== after[x]);
    if (fam('ia_parts_')) this.T.parts++;
    if (fam('ia_season_shown_') && !closed) this.T.seasons++;
    if (closed) {
      if (status === 'complete') this.T.dones++; else this.T.skips++;
      this.open_ = false;
    } else {
      this.T.undone++;
      // The page draws the foot again and nothing else (renderStatusFoot); so does the beta.
      this.view = { ...this.view, foot: footOf(this.s.store, this.s.prog as SheetProgram, this.week, this.dayKey) };
      this.tape.same(this.what + ': the foot after an undo', plain(this.view.foot), () => this.PS!.foot());
    }
  }
  /** The sheet opened again after a status closed it (Reopen): the same sheet on both. */
  reopen(): void {
    assert.equal(this.open_, false, 'reopen after a close');
    this.draw('reopened');
    this.open_ = true;
    this.T.reopens++;
    this.check('reopened');
  }
  /** A move's minus, or its Put it back: today's handler, whose redraw draws the whole sheet anew; the beta's, then its own redraw. */
  edit(name: string, off: boolean): void {
    this.tap((off ? 'a skip of ' : 'a put back of ') + name, (p) => p.edit(name, off), () => {
      const t = act(this.s, { kind: 'exercise', name }, off);
      this.nativeDraw();
      this.sameSheet('the sheet drawn again after ' + (off ? 'a skip' : 'a put back'));
      this.count();
      return t ? [t] : [];
    });
    this.T.edits++;
    this.T.draws++;
  }

  // ── The sheet's second session: the add sheet, a pick, a remove, the 1RM card's save ───────────────────────────
  /** The add button: the add sheet both apps open for the day in hand is the same sheet, whole. It writes nothing. */
  addSheet(): AddSheetView {
    const before = held(this.s.store);
    const beta = addSheetOf(this.s.prog, this.week, this.dayKey);
    assert.ok(beta, this.what + ': the beta opens an add sheet');
    this.tape.same(this.what + ': the add sheet as drawn', plain(beta), () => this.PS!.addSheet());
    assert.deepStrictEqual(held(this.s.store), before, this.what + ': opening the add sheet wrote no key');
    this.T.addSheets++;
    for (const t of ['gap', 'more', 'off'] as const) this.T.addRows[t] = (this.T.addRows[t] || 0) + beta[t].length;
    this.check('the add sheet opened');
    return plain(beta);
  }
  /** A row picked: today's applyAddChoice, whose redraw draws the whole sheet anew; the beta's addMove, then its own redraw. */
  add(name: string): void {
    this.tap('an add of ' + name, (p) => p.add(name), () => {
      const t = addMove(this.s, name, this.now);
      this.nativeDraw();
      this.sameSheet('the sheet drawn again after an add');
      this.count();
      return t ? [t] : [];
    });
    assert.equal(removable(this.view, name), name, this.what + ': the added move carries its remove');
    // The toast the beta raised, which the tap has just held equal to the page's.
    const said = this.said[this.said.length - 1] || '';
    const kind = / added at 3×10 — RPE 7\.$/.test(said) ? 'fallback' : / added at \d+ sets? — /.test(said) ? 'open sets' : 'a donor\'s';
    this.T.addDoses[kind] = (this.T.addDoses[kind] || 0) + 1;
    this.T.adds++;
    this.T.draws++;
  }
  /** An added move's remove: today's removeAddedExercise and its redraw; the beta's removeAdded and its own. */
  remove(name: string): void {
    this.tap('a remove of ' + name, (p) => p.remove(name), () => {
      const t = removeAdded(this.s, name);
      this.nativeDraw();
      this.sameSheet('the sheet drawn again after a remove');
      this.count();
      return t ? [t] : [];
    });
    assert.equal(removable(this.view, name), null, this.what + ': the move is off the card');
    this.T.removes++;
    this.T.draws++;
  }
  /** The 1RM card of the sheet as drawn, or null: both apps hold the same card (the sheet was compared whole). */
  maxCard(): E1rmCard | null {
    const b = this.view.body.find((x) => x.kind === 'e1rm') as { card: E1rmCard } | undefined;
    return b ? b.card : null;
  }
  /**
   * The 1RM card's save with these two fields: today's is the Angular card's save() (e1rm-card.ts), made on the
   * page's own getPrograms and savePrograms through today's own epley; the beta's is saveTestMax. The line each card
   * then shows is the same, and so is the max the program in hand carries. No toast on either, no redraw.
   */
  saveMax(weight: string, reps: string): string | null {
    const card = this.maxCard();
    assert.ok(card, this.what + ': the sheet holds a 1RM card');
    const lift = card.lift;
    let page: { said: string | null; max: unknown } | null = null, betaSaid: string | null = null;
    this.tap('the 1RM card saved', (p) => { const r = p.saveMax(lift, card.unit, weight, reps); page = r; return r.toasts; },
      () => { betaSaid = saveTestMax(this.s, lift, card.unit, weight, reps).saved; return []; });
    this.tape.same(this.what + ': the line the card shows after its save', betaSaid, () => page!.said);
    this.tape.same(this.what + ': the max the program in hand carries', (this.s.prog.cfg as Record<string, unknown>)[lift], () => page!.max);
    this.T.maxSaves++;
    return betaSaid;
  }
}

/** The first added move of a sheet (one that carries a remove), or the named one where it is added; null when there is none. */
export function removable(v: SheetView, name?: string): string | null {
  for (const b of v.body) if (b.kind === 'sections') for (const sec of b.sections) if (sec.kind === 'section') for (const x of sec.body.items) if (x.kind === 'card' && x.added && (name === undefined || x.name === name)) return x.name;
  return null;
}

/** The first move of a day that carries a minus, for an edit, or null. */
export function skippable(v: SheetView): string | null {
  for (const b of v.body) if (b.kind === 'sections') for (const sec of b.sections) if (sec.kind === 'section') for (const x of sec.body.items) if (x.kind === 'card' && x.skip) return x.name;
  return null;
}

/**
 * One day worked through its sheet on both apps, the taps chosen from the day's status and from `n` so that each kind
 * falls on some day: the slider moved or left alone, notes typed, a move skipped and put back with the slider moved
 * before it (the redraw forgets the move, the store keeps it), Done, Skip, each one's undo, Done over Skipped and
 * Skip over Done, and the sheet opened again after each close. False where no sheet opens.
 */
export function workSheet(B: Two<SessionSheetPage>, week: number, dayKey: string, n: number, T: SheetTally): boolean {
  const S = new TwoSheets(B, week, dayKey, T, 'week ' + week + ', ' + dayKey);
  if (!S.open()) return false;
  T.days++;
  if (n % 3 === 0) { S.slide(4 + (n % 6)); S.notes('Sheet day ' + n + ' 💪'); }
  else if (n % 3 === 1) S.notes('Notes alone, day ' + n);
  const name = n % 2 ? skippable(S.view) : null;
  if (name) {
    S.slide(9 - (n % 4));
    S.edit(name, true);
    S.notes('After a skip, day ' + n);
    S.edit(name, false);
  }
  // The sheet's second session. A move the history itself added (the page's own applyAddChoice, weeks back) is
  // removed on every other day that holds one. On two days of five the add sheet is opened and a row picked, the tier
  // and the row chosen from `n`: on one the move is removed again after notes typed (the redraw forgets the form,
  // the store keeps the notes); on the other a second move joins the block and the first is removed, so the block
  // outlives its first move and the day goes on to its status holding an added move.
  const old = removable(S.view);
  if (old && n % 2 === 0) S.remove(old);
  if (n % 5 === 1 || n % 5 === 3) {
    const a = S.addSheet();
    const rows = [...a.gap, ...a.more, ...a.off];
    const row = rows[(n * 7) % (rows.length || 1)];
    if (row) {
      S.slide(3 + (n % 5));
      S.add(row.name);
      if (n % 5 === 3) { S.notes('Before a remove, day ' + n); S.remove(row.name); }
      else {
        const b = S.addSheet();
        assert.ok(![...b.gap, ...b.more, ...b.off].some((r) => r.name === row.name), 'week ' + week + ', ' + dayKey + ': a move on the card is offered no more');
        const next = [...b.off, ...b.more, ...b.gap][(n * 3) % ((b.gap.length + b.more.length + b.off.length) || 1)];
        if (next) { S.add(next.name); S.remove(row.name); }
      }
    }
  }
  const cur = S.view.foot[0].undo ? S.view.foot[0].status : null;
  const other = (st: 'complete' | 'skipped'): 'complete' | 'skipped' => (st === 'complete' ? 'skipped' : 'complete');
  if (cur) {
    // A day already closed: undone, then closed again one way or the other; or closed the other way straight over.
    if (n % 3 === 0) { S.status(cur); S.slide(7); S.status(n % 2 ? cur : other(cur)); }
    else if (n % 3 === 1) { S.status(other(cur)); S.reopen(); S.status(other(cur)); S.status(cur); }
    else { S.status(cur); }
  } else {
    const v = n % 4;
    if (v === 0) { S.status('complete'); S.reopen(); S.status('complete'); S.status('complete'); }
    else if (v === 1) { S.status('skipped'); S.reopen(); S.status('skipped'); }
    else if (v === 2) { S.status('complete'); }
    else { S.status('skipped'); S.reopen(); S.status('complete'); }
  }
  if (!S.open_) S.reopen();
  // On a day already closed and opened again: a pick, and on every other such day its remove.
  if (n % 6 === 2) {
    const a = S.addSheet();
    const row = [...a.more, ...a.gap, ...a.off][n % ((a.gap.length + a.more.length + a.off.length) || 1)];
    if (row) { S.add(row.name); if (n % 4 === 0) S.remove(row.name); }
  }
  return true;
}

/** What a read of every sheet held. */
export interface SheetsSeen {
  days: number; rests: number; kinds: Record<string, number>; cardio: number; live: number; done: number; skipped: number; counters: number;
  /** The add sheets compared, the rows they held, and the sheets that held an added move. */
  addSheets: number; addRows: number; added: number;
}
export const sheetsSeen = (): SheetsSeen => ({ days: 0, rests: 0, kinds: {}, cardio: 0, live: 0, done: 0, skipped: 0, counters: 0, addSheets: 0, addRows: 0, added: 0 });

/**
 * Every training day of every week the phone's program holds: the two sheets, compared whole, and the form each
 * leaves. The Expo app draws over its own launch's grid, from a store holding the phone's keys. Nothing is tapped.
 * `P` is the page's phone, null from the record: the keys, the instant and the days of the page's grid are then the
 * record's. What the sheets held is read from the Expo app's, which each comparison holds equal to the page's.
 */
export function everySheetDrawn(T: Tape, PAGE: SessionSheetPage | null, P: PagePhone | null, tally: SheetsSeen = sheetsSeen()): SheetsSeen {
  const store = storeOf(T.inputStore('the phone\'s keys', () => P!.dump()));
  const now = T.input('the instant', () => P!.ev('Date.now()') as number);
  const grid = gridOf(store, new Date(now)) as unknown as SheetProgram;
  const mine = held(store);
  const days = T.input('the days of the page\'s grid', () => PAGE!.sheetDays(P));
  const read = (): void => {
    for (const [w, d, rest] of days) {
      const what = 'week ' + w + ', ' + d;
      const beta = sheetView(store, grid, w, d, now);
      let drawn: { sheet: unknown; nodes: unknown; add: unknown } | null = null;
      const page = (): { sheet: unknown; nodes: unknown; add: unknown } => (drawn ??= PAGE!.sheetDrawn(P, w, d));
      if (rest) {
        if (PAGE) assert.equal(page().sheet, null, what);
        assert.equal(beta, null, what + ': a rest day opens no sheet');
        tally.rests++;
        continue;
      }
      assert.ok(beta, what + ': the beta draws a sheet');
      T.same(what + ': the sheet, whole', plain(beta), () => page().sheet);
      T.same(what + ': the form\'s cardio nodes', formOf(logOf(beta)).nodes, () => page().nodes);
      tally.days++;
      for (const b of beta.body) tally.kinds[b.kind] = (tally.kinds[b.kind] || 0) + 1;
      const c = logOf(beta).view.cardio;
      if (c) { tally.cardio++; if (c.logged) tally.live++; }
      if (beta.counter !== null) tally.counters++;
      if (beta.foot[0].undo) { if (beta.foot[0].status === 'complete') tally.done++; else tally.skipped++; }
      if (removable(beta)) tally.added++;
      // The add sheet the day's add button opens, on both: the same sheet, whole.
      const addBeta = addSheetOf(grid, w, d);
      assert.ok(addBeta, what + ': the beta opens an add sheet');
      T.same(what + ': the add sheet', plain(addBeta), () => page().add);
      tally.addSheets++;
      tally.addRows += addBeta.gap.length + addBeta.more.length + addBeta.off.length;
    }
  };
  if (PAGE) PAGE.readingSheets(P, read); else read();
  assert.deepStrictEqual(held(store), mine, 'reading every sheet wrote no key in the beta');
  return tally;
}
