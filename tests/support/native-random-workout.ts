// The Expo app's Random Workout, held to the old page's (tests/integration/native-random-workout.test.ts and the sweep
// of that name; MIGRATION.md phase 3, row 7; D289, docs/decisions/data-backup.md). The walkers' freeze (MIGRATION.md
// section 6, decision 28): the sheet opened over the keys both apps launched on, then the same taps made on each, and
// what the page stored, drew and said after every tap is on the walk's tape (support/walk-tape.ts). This file makes
// the Expo app's taps alone.
//
//   the page   today's own handlers, run on the page of a test phone, its sheet the Angular screen's draw made step
//              for step from the page's own Math.random and pools (support/native-random-workout-page.ts
//              PageRandoms). Driven only under UPDATE_WALKS=page, where every comparison below is made live and
//              recorded.
//   the beta   the Expo app's own view and taps (frontends/native/src/random-workout and the deck's writes handed
//              the Wildcard's working day), the ones its screen calls, over its own SQLite store and the grid its
//              own launch handed back.
//
// After every tap: the two stores hold each ia_ key equal, value for value, no family left out; the toasts raised
// are the same; what a day's open leaves behind (the day, the unit, the stale warning's two marks) is the same; the
// counter on This Week's button is the same; every field of every card holds the same value. After every draw the
// two sheets are the same sheet, whole: the head, and every section and card. Complete raises the same pop-up, whole.
//
// Nothing here writes a key itself. The taps are chosen from what the Expo app's own sheet holds, which each
// comparison holds equal to the page's. The hand-typed values are in tests/unit/native-random-workout.test.ts.
import assert from 'node:assert/strict';
import type { StateStore } from '@ia/core/engine/state-store.ts';
import { readWildcardDone } from '@ia/core/engine/state-programs.ts';
import type { ExCard, ExSection } from '../../frontends/native/src/day-detail/session-sections-model.ts';
import { sheetView } from '../../frontends/native/src/day-detail/sheet-screen.ts';
import type { CardAct } from '../../frontends/native/src/deck/deck-model.ts';
import { parseRx } from '../../frontends/native/src/deck/deck-readers.ts';
import { type DayInHand, type Fields, newDayInHand } from '../../frontends/native/src/deck/deck-screen.ts';
import { type SwapOpen, swapSheetOn } from '../../frontends/native/src/deck/deck-swaps.ts';
import { type Session, act, leftField, swapMove, tapLog, tapStep, undoSwap } from '../../frontends/native/src/deck/deck-writes.ts';
import { fieldsView, typeLoad, typeRep } from '../../frontends/native/src/deck/set-fields.ts';
import { type PopSession } from '../../frontends/native/src/pop-up/pop-ups.ts';
import { RAND_POOLS } from '../../frontends/native/src/random-workout/random-pools.ts';
import { type RandFilter, type RandWorkout, randPool, randView } from '../../frontends/native/src/random-workout/random-workout-model.ts';
import { type RandProgram, type RandSheet, type RandState, type WildDraw, goalOf, newRandState, openRandom, randCounter, wildFields, wildMoves, wildSections, wildSession } from '../../frontends/native/src/random-workout/random-screen.ts';
import { completeWildcard, fireWildcardPopup, resetWildcards, wildcardDayFor } from '../../frontends/native/src/random-workout/random-writes.ts';
import { currentWeek } from '../../frontends/native/src/this-week/week-readers.ts';
import { midnight } from '../../frontends/native/src/this-week/week-screen.ts';
import { type Two, held } from './native-deck-logging.ts';
import type { DeckSwapPage } from './native-deck-swap.ts';
import { type Pop, type Raised, sameView, seedBoth } from './native-pop-ups.ts';
import { nativeView } from './native-this-week.ts';
import type { Tape } from './walk-tape.ts';

const J = JSON.stringify;
const plain = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const bump = (m: Record<string, number>, k: string, n = 1): void => { m[k] = (m[k] || 0) + n; };

/** What a walk compared, so a test can say each kind of tap was made and each kind of thing drawn. */
export interface RandTally {
  opens: number; draws: number; filters: number; shown: number; daysOpened: number; sheets: number; rows: number; picks: number; unswaps: number;
  skips: number; undos: number; steps: number; typed: number; drafts: number; logs: number; resets: number; completes: number; weeks: number;
  checks: number; taps: number; toasts: number;
  /** Each kind of thing a draw held, counted at every draw: the head's, the sections', the cards'. */
  kinds: Record<string, number>;
  /** Complete, by the day it landed on and the pop-up's sub line. */
  landed: Record<string, number>;
  /** The keys a tap changed, by tap and family. */
  wrote: Record<string, number>;
}
export const randTally = (): RandTally => ({
  opens: 0, draws: 0, filters: 0, shown: 0, daysOpened: 0, sheets: 0, rows: 0, picks: 0, unswaps: 0, skips: 0, undos: 0, steps: 0, typed: 0, drafts: 0, logs: 0, resets: 0, completes: 0, weeks: 0,
  checks: 0, taps: 0, toasts: 0, kinds: {}, landed: {}, wrote: {},
});

/**
 * Random Workout on the page (support/native-random-workout-page.ts PageRandoms): each tap made by today's own
 * handler, and the toasts it raised handed back.
 */
export interface PageRandom {
  /** The week the page has in hand (currentWeek). */
  week(): number;
  /** The sheet as the page last drew it: see TwoRandoms.sameSheet, which builds the Expo app's side. */
  drawn(): unknown;
  /** What a day's open left behind, the week in hand and the counter: see TwoRandoms.check. */
  state(): unknown;
  /** What the page's elements hold for every card as last drawn: see TwoRandoms.shown. */
  shown(reuse: string[]): unknown;
  /** A day's session sheet as today's open() draws it; null where it opens none. */
  daySheet(week: number, dayKey: string): unknown;
  /** The Angular reroll() under a filter, from the page's own Math.random and pools. */
  draw(filter: RandFilter): string[];
  /** One workout of See All, from the page's own pools, and a workout handed to it, as the draw in hand. */
  show(i: number): void;
  showWorkout(w: unknown): void;
  step(exKey: string, row: number, by: number): string[];
  typeRep(exKey: string, row: number, text: string): string[];
  typeLoad(exKey: string, text: string): string[];
  log(x: { exKey: string; name: string; rxDetail: string }): string[];
  edit(a: CardAct, off: boolean): string[];
  /** The Angular swap sheet's open() over the page, for one lift of the working day. */
  swapSheet(secIdx: number, itemIdx: number): unknown;
  pick(ctx: unknown, to: string): string[];
  unswap(from: string): string[];
  reset(): string[];
  complete(title: string): string[];
  /** After Complete: the sheet closed and nothing raised yet, then the pop-up its 380 ms raise. */
  popAfterComplete(what: string): Raised[];
  /** This Week under the sheet, with the title holding today. */
  weekView(): unknown;
}
/** The page's half, as these walks call it (support/native-random-workout-page.ts; null when the walk runs from its record). */
export interface RandomWorkoutPage extends DeckSwapPage {
  pageRandom(P: any): PageRandom;
}

/** Random Workout, open on today's page (under UPDATE_WALKS=page) and in the Expo app, over the same keys. */
export class TwoRandoms {
  /** The beta's side: what outlives the sheet, what a day's open left behind, the sheet as drawn, each move's fields. */
  readonly st: RandState = newRandState();
  readonly hand: DayInHand = newDayInHand();
  sheet!: RandSheet;
  fields: Fields = {};
  /** The filter in hand on both (the Angular screen's filter signal). */
  private filterNow: RandFilter = 'mine';
  /** The week in hand on both (the page's currentWeek; the week This Week holds as its own). */
  week: number;
  /** The toasts the beta raised at the last tap, which the tap held equal to the page's. */
  said: string[] = [];
  private readonly random: () => number;
  private readonly now: number;

  private readonly X: Pop;
  private readonly tape: Tape;
  /** Random Workout on the page: null from the record. */
  private readonly PR: PageRandom | null;
  readonly store: StateStore;
  readonly grid: RandProgram;
  private readonly T: RandTally;
  private readonly what: string;

  constructor(B: Two<RandomWorkoutPage>, seed: number, T: RandTally, what: string) {
    this.X = { T: B.T, PAGE: B.PAGE, P: B.P };
    this.tape = B.T;
    this.store = B.store;
    this.grid = B.grid as RandProgram;
    this.T = T;
    this.what = what;
    this.now = B.now;
    this.PR = B.PAGE ? B.PAGE.pageRandom(B.P) : null;
    this.random = seedBoth(this.X, seed);
    this.week = currentWeek(this.grid as never, midnight(new Date(this.now)));
    this.tape.same(what + ': the week in hand at a launch', this.week, () => this.PR!.week());
    this.tape.sameStore(what + ': both apps start from the same keys', held(this.store), () => B.P!.dump());
  }

  private get goal(): string { return goalOf(this.grid); }
  get session(): Session { return wildSession(this.store, this.grid, this.hand, this.week); }
  get wild(): WildDraw { return this.sheet.wild; }
  moves(): ExCard[] { return wildMoves(this.sheet.sections); }

  // ── Drawing ────────────────────────────────────────────────────────────────────────────────────────────────────
  private betaDraw(): void {
    this.sheet = { ...this.sheet, sections: wildSections(this.store, this.grid, this.hand, this.week, this.sheet.wild, this.now) };
    this.fields = wildFields(this.sheet.sections);
  }
  /** After a draw on both: the same sheet, whole, and the same working day under it. */
  private sameSheet(when: string): void {
    const what = this.what + ', ' + when;
    this.tape.same(what + ': the head, the sections and their cards, the working day and the last draw',
      plain({ head: this.sheet.head, sections: this.sheet.sections, wild: { w: this.wild.w, sections: this.wild.sections, swaps: this.wild.swaps }, lastIdx: this.st.lastIdx }), () => this.PR!.drawn());
    this.T.draws++;
    // The kinds this draw held, read off the model's builders (randView, sectionsView).
    const K = this.T.kinds, h = this.sheet.head;
    bump(K, h.done ? 'head: done before' : 'head: not done');
    bump(K, h.cardio ? 'cardio: ' + h.cardio.blockCls : 'cardio: none');
    if (h.note) bump(K, 'note');
    for (const sec of this.sheet.sections) {
      bump(K, sec.kind === 'skippedRound' ? 'section: a skipped round' : 'section: ' + sec.body.kind);
      if (sec.kind !== 'section') continue;
      for (const x of sec.body.items) {
        bump(K, 'item: ' + x.kind);
        if (x.kind !== 'card') continue;
        if (x.swap) bump(K, 'card: offers a swap');
        if (x.skip) bump(K, 'card: offers a minus');
        if (x.swappedFrom) bump(K, 'card: swapped in');
        if (x.logged) bump(K, 'card: logged on the day in hand');
        if (x.log) bump(K, 'card: a log');
        if (x.log && x.log.sets) bump(K, 'card: set rows');
        if (x.log && x.log.load) bump(K, 'card: a load field');
        if (x.log && x.log.load && x.log.load.reuse) bump(K, x.log.load.reuse.stale ? 'card: a stale reuse pill' : 'card: a reuse pill');
        if (x.log && x.log.load && x.log.load.warn) bump(K, 'card: the stale warning spoken');
      }
    }
  }

  // ── The check, after every tap ─────────────────────────────────────────────────────────────────────────────────
  /**
   * Every field of every card as drawn, and what the card says from them: the Expo app's side of the check, in the
   * shape the page's half builds from its elements (PageRandom.shown). A pill's words are read once Log has restated
   * them, where the card has a pill.
   */
  private shown(): { moves: string[]; fields: unknown[]; reuse: string[] } {
    const drawn = wildMoves(this.sheet.sections), unit = this.hand.unit;
    const pilled = new Set(drawn.filter((x) => x.log && x.log.load && x.log.load.reuse).map((x) => x.exKey));
    const reuse: string[] = [];
    const fields = drawn.map((x) => {
      const k = x.exKey, f = this.fields[k]!;
      const o: Record<string, unknown> = { k, reps: f.reps.map((r) => ({ value: r.value, placeholder: r.placeholder })), loads: f.loads, load: f.load, logged: f.logged };
      if (!x.log) return o;
      const fv = fieldsView(f, parseRx(x.rxDetail, x.name), unit);
      if (x.log.sets) { o['summary'] = [fv.head, fv.sub, fv.varied]; o['deltas'] = fv.delta; }
      if (x.log.load) o['loadLabel'] = fv.loadLabel;
      if (f.reuse) { if (!reuse.includes(k)) reuse.push(k); if (pilled.has(k)) o['reuse'] = f.reuse; }
      return o;
    });
    return { moves: Object.keys(this.fields).sort(), fields: plain(fields), reuse };
  }
  /**
   * After a tap: the stores, key for key; then, as one comparison, the toasts the tap raised (where it is a tap),
   * what a day's open left behind (which a Wildcard's cards read), the week in hand, the counter on This Week's
   * button (the Angular updateCounter), and every field of every card with what the card says from them.
   */
  check(tap: string, toasts?: { said: string[]; raised: () => string[] | null }): void {
    const what = this.what + ', after ' + tap;
    this.T.checks++;
    this.tape.sameStore(what + ': the stores', held(this.store), () => this.X.P!.dump());
    const mine = this.sheet ? this.shown() : null;
    const state = { hand: [this.hand.dayKey, this.hand.unit, this.hand.warn.shown, this.hand.warn.src], week: this.week, counter: randCounter(this.store, this.grid) };
    this.tape.same(what + ': ' + (toasts ? 'the toasts, ' : '') + 'the day in hand, the counter and the fields of every card',
      { ...(toasts ? { toasts: toasts.said } : {}), state, ...(mine ? { moves: mine.moves, fields: mine.fields } : {}) },
      () => ({ ...(toasts ? { toasts: toasts.raised() } : {}), state: this.PR!.state(), ...(mine ? (this.PR!.shown(mine.reuse) as object) : {}) }));
  }

  /** A tap: made on the page, then on the beta, then checked. `kind` names it in the record of what each tap stored. */
  private tap(name: string, kind: string, page: (d: PageRandom) => string[], beta: () => string[]): void {
    const pre = held(this.store);
    const raised = this.PR ? page(this.PR) : null;
    const said = beta();
    this.said = said;
    this.T.taps++;
    this.T.toasts += said.length;
    this.check(name, { said, raised: () => raised });
    // What the tap stored, read from the Expo app's store, which the check has just held equal to the page's.
    const post = held(this.store), id = this.grid.id;
    const fams = [...new Set([...Object.keys(pre), ...Object.keys(post)])].filter((k) => pre[k] !== post[k]).map((k) => k.split(id).join('<id>')).sort();
    bump(this.T.wrote, kind + ': ' + (fams.join(', ') || 'nothing'));
  }

  // ── A day opened before the Wildcard: what its open leaves behind ──────────────────────────────────────────────
  /** A day's session sheet drawn on both apps (today's open(), the beta's sheetView with the app's day in hand): the same sheet. */
  openDay(week: number, dayKey: string): boolean {
    const beta = sheetView(this.store, this.grid as never, week, dayKey, this.now, this.hand);
    this.tape.same(this.what + ': the session sheet of week ' + week + ', ' + dayKey, beta ? plain(beta) : null, () => this.PR!.daySheet(week, dayKey));
    if (!beta) return false;
    this.week = week;
    this.T.daysOpened++;
    this.check('week ' + week + ', ' + dayKey + ' opened');
    return true;
  }

  // ── The sheet ──────────────────────────────────────────────────────────────────────────────────────────────────
  /** The Angular reroll(): made on the page from its own Math.random and pools, then the beta's own, from the same pinned sequence. */
  private drawBoth(name: string, kind: string, when: string): void {
    this.tap(name, kind, (d) => d.draw(this.filterNow), () => {
      this.sheet = openRandom(this.st, this.store, this.grid, this.hand, this.week, this.random, this.now);
      this.fields = wildFields(this.sheet.sections);
      this.sameSheet(when);
      return [];
    });
  }
  /** The button on This Week: a fresh draw on both. */
  open(): void {
    this.drawBoth('Random Workout opened', 'open', 'opened');
    this.T.opens++;
  }
  /** A filter's tap (the Angular setFilter): the filter kept, then a fresh draw. */
  filter(f: RandFilter): void {
    this.filterNow = f;
    this.st.filter = f;
    this.drawBoth('the filter ' + f, 'a filter', 'drawn again on ' + f);
    this.T.filters++;
  }
  /**
   * One workout of See All shown on both without a draw: its head and its cards, the same. For reading every
   * workout the pools hold; the last draw's index is left where it stood.
   */
  show(i: number): void {
    if (this.PR) this.PR.show(i);
    this.shownBoth(randPool(RAND_POOLS, this.goal, 'all')[i]!, 'workout ' + i + ' of See All');
  }
  /** A workout handed to both as the draw in hand: a copy to the page, and the beta's own. */
  showWorkout(mine: RandWorkout, which: string): void {
    if (this.PR) this.PR.showWorkout(plain(mine));
    this.shownBoth(mine, which);
  }
  private shownBoth(mine: RandWorkout, which: string): void {
    const wild: WildDraw = { w: mine, sections: plain(mine.sections || []) as ExSection[], swaps: [] };
    this.sheet = { wild, head: randView(mine, readWildcardDone(this.store, this.grid.id), this.goal), sections: wildSections(this.store, this.grid, this.hand, this.week, wild, this.now) };
    this.fields = wildFields(this.sheet.sections);
    const was = this.T.draws;
    this.sameSheet(which + ', ' + mine.title);
    this.T.draws = was;
    this.T.shown++;
    this.check(which + ' shown');
  }

  // ── A card's taps (the session sheet's own handlers, under the week in hand and the day last opened) ───────────
  step(exKey: string, row: number, dir: 1 | -1): void {
    const f = this.fields[exKey]!, by = dir * f.reps[row]!.step;
    this.tap('a step on ' + exKey, f.logged ? 'a step on a logged card' : 'a step', (d) => d.step(exKey, row, by), () => { this.fields = tapStep(this.session, this.fields, exKey, row, by, this.now); return []; });
    this.T.steps++;
  }
  /** A rep typed into a row, then the field left (the page's blur): what the move's cells hold is saved. */
  typeRep(exKey: string, row: number, text: string): void {
    this.tap('a rep typed on ' + exKey, 'a rep typed and left', (d) => d.typeRep(exKey, row, text),
      () => { this.fields = { ...this.fields, [exKey]: typeRep(this.fields[exKey]!, row, text) }; this.fields = leftField(this.session, this.fields, exKey, this.now); return []; });
    this.T.typed++;
  }
  /** The load typed, then the field left. */
  typeLoad(exKey: string, text: string): void {
    this.tap('the load typed on ' + exKey, 'a load typed and left', (d) => d.typeLoad(exKey, text),
      () => { this.fields = { ...this.fields, [exKey]: typeLoad(this.fields[exKey]!, text) }; this.fields = leftField(this.session, this.fields, exKey, this.now); return []; });
    this.T.typed++;
  }
  log(x: { exKey: string; name: string; rxDetail: string }): void {
    this.tap('Log on ' + x.exKey, 'Log', (d) => d.log({ exKey: x.exKey, name: x.name, rxDetail: x.rxDetail }),
      () => { const r = tapLog(this.session, this.fields, x, this.now); this.fields = r.fields; return r.toast ? [r.toast] : []; });
    this.T.logs++;
  }
  /** A minus or its put back, on a card or a round: today's handlers with the source 'wild', each drawing the cards again. */
  edit(a: CardAct, off: boolean): void {
    this.tap((off ? 'a minus' : 'a put back') + ' of ' + J(a), off ? 'a minus' : 'a put back', (d) => d.edit(a, off), () => {
      const t = act(this.session, a, off, this.wild);
      this.betaDraw();
      this.sameSheet('drawn again after ' + (off ? 'a minus' : 'a put back'));
      return t ? [t] : [];
    });
    if (off) this.T.skips++; else this.T.undos++;
  }

  // ── The swap sheet over the Wildcard (swap-sheet.ts with the source 'wild') ────────────────────────────────────
  /** The sheet for one lift, on both apps: the same sheet, whole. Nothing is stored by opening it. */
  swapSheet(secIdx: number, itemIdx: number): SwapOpen | null {
    const before = held(this.store);
    const beta = swapSheetOn(this.grid, this.wild, secIdx, itemIdx);
    this.tape.same(this.what + ': the swap sheet of ' + secIdx + ',' + itemIdx, beta ? plain(beta.view) : null, () => this.PR!.swapSheet(secIdx, itemIdx));
    assert.deepStrictEqual(held(this.store), before, this.what + ': opening the swap sheet stored something');
    if (beta) { this.T.sheets++; this.T.rows += beta.view.sameJob.length + beta.view.otherJob.length; }
    return beta;
  }
  /** A move picked in the sheet (applySwapChoice with the source 'wild'). */
  pick(open: SwapOpen, to: string): void {
    this.tap('a swap of ' + open.ctx.name + ' for ' + to, 'a swap', (d) => d.pick({ ...open.ctx }, to), () => {
      const r = swapMove(this.session, open.ctx, to, this.now, this.wild);
      assert.ok(r, this.what + ': the beta made the swap');
      assert.equal(r.nudge, false, this.what + ': a Wildcard\'s swap never comes due for the coach\'s nudge');
      this.betaDraw();
      this.sameSheet('drawn again after a swap');
      return [r.toast];
    });
    this.T.picks++;
  }
  unswap(from: string): void {
    this.tap('put it back, ' + from, 'a swap put back', (d) => d.unswap(from), () => {
      const t = undoSwap(this.session, from, this.wild);
      this.betaDraw();
      this.sameSheet('drawn again after a swap put back');
      return t ? [t] : [];
    });
    this.T.unswaps++;
  }

  // ── The counter's reset, and Complete ──────────────────────────────────────────────────────────────────────────
  /** The reset's second tap, as the Angular reset() makes it: the record emptied, the toast. The first tap stores nothing. */
  reset(): void {
    this.tap('the reset, tapped twice', 'the reset', (d) => d.reset(), () => [resetWildcards(this.store, this.grid)]);
    this.T.resets++;
  }
  /** Complete on the workout in hand: the record, the toast, the sheet gone, then the pop-up 380 ms on, the same on both. */
  complete(): void {
    const title = this.sheet.head.title, now = new Date(this.now);
    let isTraining = false;
    this.tap('Complete on ' + title, 'Complete', (d) => d.complete(title), () => {
      const r = completeWildcard(this.store, this.grid, title, now);
      isTraining = r.isTraining;
      return [r.toast];
    });
    const raised = this.PR ? this.PR.popAfterComplete(this.what) : null;
    const ps = { store: this.store, prog: this.grid } as unknown as PopSession;
    const v = sameView(this.X, ps, fireWildcardPopup(this.store, this.grid, isTraining, now), now, this.random, () => raised![0], this.what + ', the Wildcard\'s pop-up');
    const slot = wildcardDayFor(this.grid, now);
    bump(this.T.landed, (slot ? (isTraining ? 'a training day' : 'a rest day') : 'no day of the program') + ' → ' + String(v.sub).replace(/\d+/, 'N'));
    this.T.completes++;
    this.sheet = undefined as unknown as RandSheet;
    this.fields = {};
    this.check('the pop-up after Complete');
  }
  /** This Week under the sheet, drawn again on both: the same screen, whole (the Wildcard's tag, its mark, the streak). */
  weekAfter(): void {
    this.tape.same(this.what + ': This Week after the Wildcard', nativeView(this.store, this.grid as never, new Date(this.now), null, null, false), () => this.PR!.weekView());
    this.T.weeks++;
  }
}

const DAYS7 = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const rowsOf = (sh: SwapOpen): string[] => [...sh.view.sameJob, ...sh.view.otherJob].map((r) => r.name);

/**
 * Random Workout worked through on both apps over the keys they launched on (support/native-deck-swap.ts both). The taps are chosen from what the draw holds and
 * from `n`, so each kind falls on some draw across a history. With `day`, the first training day of the week in hand
 * is opened first, so the Wildcard's cards are read and logged under a day last opened; without, under none.
 */
export function walkRandom(B: Two<RandomWorkoutPage>, n: number, T: RandTally, what: string, opts: { day?: boolean } = {}): TwoRandoms {
  const R = new TwoRandoms(B, 7001 + n * 131, T, what);
  if (opts.day) DAYS7.some((d) => R.openDay(R.week, d));
  R.open();
  for (let i = 0; i < 3; i++) R.filter((i + n) % 2 ? 'mine' : 'all');
  // A swap on the first card whose sheet lists a move, put back on every other walk.
  for (const x of R.moves().filter((m) => m.swap).slice(0, 3)) {
    const sh = R.swapSheet(x.swap!.secIdx, x.swap!.itemIdx);
    const rows = sh ? rowsOf(sh) : [];
    if (!sh || !rows.length) continue;
    R.pick(sh, rows[n % rows.length]!);
    if (n % 2 === 0) R.unswap(x.name);
    break;
  }
  // A minus on a card and on a round, each put back on some walks.
  const off = R.moves().filter((m) => m.skip)[1];
  if (off) { R.edit({ kind: 'exercise', name: off.name }, true); if (n % 2 === 0) R.edit({ kind: 'exercise', name: off.name }, false); }
  const round = R.sheet.sections.find((s) => s.kind === 'section' && s.body.kind === 'round');
  if (round && round.kind === 'section' && round.body.kind === 'round') {
    const secIdx = round.body.secIdx;
    R.edit({ kind: 'round', secIdx }, true);
    if (n % 3 !== 0) R.edit({ kind: 'round', secIdx }, false);
  }
  // Set logging on the cards left: a step, a rep and a load typed, Log, then a step on the logged card.
  const lg = R.moves().filter((m) => m.log);
  const a = lg[0];
  if (a && a.log) {
    if (a.log.sets) { R.step(a.exKey, 0, 1); R.typeRep(a.exKey, 0, '6'); }
    if (a.log.load) R.typeLoad(a.exKey, '135');
    R.log(a);
    if (a.log.sets) R.step(a.exKey, 0, -1);
  }
  if (lg[1]) R.log(lg[1]);
  if (n % 2) R.reset();
  if (!R.sheet.head.done) { R.complete(); R.weekAfter(); R.open(); }
  return R;
}
