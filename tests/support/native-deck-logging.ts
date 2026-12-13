// The Expo deck's logging, held to the old page's (tests/integration/native-deck-logging.test.ts and the sweep of
// that name; D289, docs/decisions/data-backup.md). The walkers' freeze (MIGRATION.md section 6, decision 28): one
// day's deck opened over the keys both apps launched on, then the same taps made on each, and what the page stored,
// drew and said after every tap is on the walk's tape (support/walk-tape.ts). This file makes the Expo app's taps
// alone.
//
//   the page   today's own handlers, run on the page of a test phone, its fields placed from today's own card model
//              (support/native-deck-logging-page.ts PageDeck). Driven only under UPDATE_WALKS=page, where every
//              comparison below is made live and recorded.
//   the beta   the Expo app's own taps (frontends/native/src/deck/deck-writes.ts over set-fields.ts), the ones its
//              screen calls, over its own SQLite store (support/sqlite-kv.ts) and the grid its own launch handed back;
//              its swap sheet is deck-swaps.ts swapSheetOf.
//
// After every tap: the two stores hold each ia_ key equal, value for value; every field of every move holds the same
// text, placeholder and inherit mark; the set summary, its words, Varied and the load's label read the same; and the
// toast raised is the same. No key is left out. Mark the day done raises the same pop-up on both, whole; a nudge that
// comes due carries the same words on both and is answered on both, Make the change and Leave the plan alone in
// turn, after which the program in hand is the same program, whole.
//
// Nothing here writes a key itself. The taps are chosen from what the Expo app's own deck holds, which each
// comparison holds equal to the page's; what the walk takes from the page (whether a deck opens, the instant) is on
// the tape whole. The hand-typed values are in tests/unit/native-deck-logging.test.ts.
import assert from 'node:assert/strict';
import type { StateStore } from '@ia/core/engine/state-store.ts';
import type { CardAct, DeckCard } from '../../frontends/native/src/deck/deck-model.ts';
import type { ExCard } from '../../frontends/native/src/day-detail/session-sections-model.ts';
import { parseRx } from '../../frontends/native/src/deck/deck-readers.ts';
import { type DeckProgram, type DeckView, type Fields, deckView, freshFields, loggedCards, movesOf } from '../../frontends/native/src/deck/deck-screen.ts';
import { type SwapOpen, swapSheetOf } from '../../frontends/native/src/deck/deck-swaps.ts';
import { type Session, acceptNudge, act, dismissNudge, leftField, nudgeWords, swapMove, tapDone, tapFill, tapLog, tapReuse, tapStep, undoSwap } from '../../frontends/native/src/deck/deck-writes.ts';
import type { PopSession } from '../../frontends/native/src/pop-up/pop-ups.ts';
import { PLAN_CHANGE_FAILED } from '../../frontends/native/src/this-week/week-screen.ts';
import { fieldsView, openedSets, typeLoad, typeRep, typeSetLoad } from '../../frontends/native/src/deck/set-fields.ts';
import { nativeDay } from './native-deck.ts';
import { type Pop, type PopUpsPage, held, markBoth, seedBoth } from './native-pop-ups.ts';
import type { PagePhone, Tape } from './walk-tape.ts';

export { held };

/** The keys only the pop-ups write (popups-streaks-reminders.ts; the beta's pop-up/pop-ups.ts), to count what a pop-up stored. */
export const POPUP_KEYS = /^ia_(pop_idx|pop_dismiss|season_shown|remind_last|reminded)_/;

const plain = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/**
 * One day's deck on the page (support/native-deck-logging-page.ts PageDeck): each tap made by today's own handler,
 * its queued timers run, and the toasts it raised handed back.
 */
export interface PageDeck {
  /** Start session: false where today's opens no deck; else the page's state set as deck.ts open() sets it and its fields placed. */
  open(): boolean;
  /** The page's cards as last drawn, and their keys. */
  cards(): unknown;
  keys(): string[];
  /** What the page's elements hold for every move as last drawn: see TwoDecks.shown, which builds the Expo app's side. */
  shown(topped: string[], reuse: string[]): unknown;
  toggle(exKey: string): string[];
  step(exKey: string, row: number, by: number): string[];
  typeRep(exKey: string, row: number, text: string): string[];
  typeSetLoad(exKey: string, row: number, text: string): string[];
  typeLoad(exKey: string, text: string): string[];
  leave(exKey: string): string[];
  reuse(exKey: string, value: number): string[];
  fill(exKey: string, value: number): string[];
  log(x: { exKey: string; name: string; rxDetail: string }): string[];
  done(cardKey: string): string[];
  edit(a: CardAct, off: boolean): string[];
  /** The Angular swap sheet's open() over the page, for one lift of the day. */
  sheet(secIdx: number, itemIdx: number): unknown;
  /** A pick, as the Angular sheet writes it: the toasts, and whether the nudge came due. */
  swap(ctx: unknown, to: string): { toasts: string[]; due: boolean };
  /** The nudge's words, as the Angular SwapNudge draws them over the page's _pattern. */
  nudgeText(from: string, to: string): unknown;
  answerNudge(from: string, to: string, accept: boolean): string[];
  /** The program the page holds, as plain data. */
  program(): unknown;
  unswap(from: string): string[];
  /** The day drawn again by today's deck (support/native-deck-page.ts pageDay). */
  day(): unknown;
}
/** The page's half, as these walks call it (support/native-deck-logging-page.ts; null when the walk runs from its record). */
export interface DeckLoggingPage extends PopUpsPage {
  pageDeck(P: any, week: number, dayKey: string): PageDeck;
}

/**
 * Both apps after one launch on one set of keys (support/native-deck-swap.ts both): the walk's tape, the page's half
 * and its phone (null from the record), and the beta's side: its SQLite store, the grid its own launch handed back
 * (the launch's own object, as the app holds it, never a copy), and the launch's instant.
 */
export interface Two<PG = DeckLoggingPage> { T: Tape; PAGE: PG | null; P: PagePhone | null; store: StateStore; grid: DeckProgram; now: number }

/** What a walk compared, so a test can say each kind of tap was made. */
export interface Tally {
  days: number; taps: number; checks: number; steps: number; typed: number; pills: number; logs: number; dones: number; commits: number;
  skips: number; undos: number; marks: number; drafts: number; loaded: number; toasts: number; popups: number;
  /** The swap sheet: sheets compared, their rows, sheets with no row, picks, put backs, nudges that came due, and each toast's kind. */
  sheets: number; rows: number; empty: number; picks: number; unswaps: number; nudges: number; swapToasts: Record<string, number>;
  /** The nudge answered on both apps: Make the change, Leave the plan alone, and the days of the grid a change moved. */
  accepted: number; declined: number; moved: number;
}
export const tally = (): Tally => ({ days: 0, taps: 0, checks: 0, steps: 0, typed: 0, pills: 0, logs: 0, dones: 0, commits: 0, skips: 0, undos: 0, marks: 0, drafts: 0, loaded: 0, toasts: 0, popups: 0,
  sheets: 0, rows: 0, empty: 0, picks: 0, unswaps: 0, nudges: 0, swapToasts: {}, accepted: 0, declined: 0, moved: 0 });

/** The kind of toast a pick raised, by its words (swap-sheet.ts applySwapChoice has six). */
export function swapToastKind(t: string): string {
  const hold = /Your injury plan holds this one at RPE 7\.$/.test(t);
  const kind = /The load runs out before the reps do here\./.test(t) ? 'window' : /No load to add here/.test(t) ? 'no load' : /Same job, same numbers\.$|Same sets, same reps\./.test(t) ? 'same' : 'other';
  return kind + (hold ? ', held' : '');
}

/** One day's deck, open on today's page (under UPDATE_WALKS=page) and in the Expo app, over the same keys. */
export class TwoDecks {
  /** The beta's side: its session, the day as drawn, each move's fields, the once-per-open stale warning. */
  readonly s: Session;
  view!: DeckView;
  fields: Fields = {};
  private readonly warn = { shown: false, src: '' };
  /** The moves whose top set a tap has marked on the page since its cards were last drawn. */
  private readonly topped = new Set<string>();
  /** The moves whose sets stand open (the page's exset-open class), which a redraw closes again. */
  private readonly setsOpen = new Set<string>();
  /** Whether a nudge that comes due is answered (in turn: Make the change, Leave the plan alone). A measure that reads it unanswered sets this off. */
  answers = true;
  /** The toasts the beta raised at the last tap, which the tap held equal to the page's. */
  said: string[] = [];
  private readonly now: number;
  private readonly unit: string;

  private readonly X: Pop;
  private readonly tape: Tape;
  /** The page's deck for the day: null from the record. */
  private readonly PD: PageDeck | null;
  readonly week: number;
  readonly dayKey: string;
  private readonly T: Tally;
  private readonly what: string;

  constructor(B: Two, week: number, dayKey: string, T: Tally, what: string) {
    this.X = { T: B.T, PAGE: B.PAGE, P: B.P };
    this.tape = B.T;
    this.PD = B.PAGE ? B.PAGE.pageDeck(B.P, week, dayKey) : null;
    this.week = week;
    this.dayKey = dayKey;
    this.T = T;
    this.what = what;
    this.s = { store: B.store, prog: B.grid, week, dayKey };
    this.now = B.now;
    this.unit = B.grid.cfg && B.grid.cfg.unit === 'kg' ? 'kg' : 'lbs';
    this.tape.sameStore(what + ': both apps start from the same keys', held(B.store), () => B.P!.dump());
  }

  // ── Drawing ────────────────────────────────────────────────────────────────────────────────────────────────────
  /** The page drew its cards afresh: what the walk holds of the page's marks goes with the old elements. */
  private placed(): void {
    this.topped.clear();
    this.setsOpen.clear();
  }
  private nativeDraw(): void {
    const v = deckView(this.s.store, this.s.prog, this.week, this.dayKey, this.now, this.warn);
    assert.ok(v, this.what + ': the Expo app opens a deck where today\'s does');
    this.view = v;
    this.fields = freshFields(v.cards);
  }

  /** Start session: both decks open, or false where today's opens none. */
  open(): boolean {
    if (!this.tape.input('today\'s opens a deck', () => this.PD!.open())) return false;
    this.placed();
    this.nativeDraw();
    this.T.days++;
    this.sameCards('opened');
    this.check('opened');
    return true;
  }

  /** Right after both apps drew the day: every card whole, the once-per-open stale warning included. */
  private sameCards(when: string): void {
    this.tape.same(this.what + ', ' + when + ': the cards as drawn', plain(this.view.cards), () => this.PD!.cards());
  }

  /** The beta's cards as its screen holds them: what this open has logged laid over the day as drawn. */
  cards(): DeckCard[] { return loggedCards(this.view.cards, this.fields); }
  card(key: string): DeckCard | undefined { return this.cards().find((c) => c.key === key); }
  moves(c: DeckCard): ExCard[] { return movesOf([c]); }

  // ── The check, after every tap ─────────────────────────────────────────────────────────────────────────────────
  /**
   * Every field of every move as drawn, and what the card says from them: the Expo app's side of the check, in the
   * shape the page's half builds from its elements (PageDeck.shown). A move's foot and top sets are read once a tap
   * has marked its top set; its pill's words once Log has restated them.
   */
  private shown(): { moves: string[]; fields: unknown[]; reuse: string[] } {
    const drawn = movesOf(this.view.cards);
    const footed = new Set(drawn.filter((x) => x.log && x.log.sets && x.log.sets.foot).map((x) => x.exKey));
    const pilled = new Set(drawn.filter((x) => x.log && x.log.load && x.log.load.reuse).map((x) => x.exKey));
    const reuse: string[] = [];
    const fields = drawn.map((x) => {
      const k = x.exKey, f = this.fields[k];
      if (!f) return { k, fields: null };
      const o: Record<string, unknown> = { k, reps: f.reps.map((r) => ({ value: r.value, placeholder: r.placeholder })), loads: f.loads, load: f.load, logged: f.logged };
      if (!x.log) return o;
      const fv = fieldsView(f, parseRx(x.rxDetail, x.name), this.unit);
      if (x.log.sets) { o['summary'] = [fv.head, fv.sub, fv.varied]; o['deltas'] = fv.delta; }
      if (x.log.load) o['loadLabel'] = fv.loadLabel;
      if (this.topped.has(k) && footed.has(k)) { o['foot'] = [fv.footLabel, fv.footValue]; o['top'] = fv.top; }
      // Log restates the pill's words where the card has a pill (the page finds none on a card without one).
      if (f.reuse) { if (!reuse.includes(k)) reuse.push(k); if (pilled.has(k)) o['reuse'] = f.reuse; }
      return o;
    });
    return { moves: Object.keys(this.fields).sort(), fields: plain(fields), reuse };
  }
  /**
   * After a tap: the stores, key for key; then, as one comparison, the toasts the tap raised (where it is a tap
   * that can raise one), the cards, and every field of every move with what the card says from them.
   */
  check(tap: string, toasts?: { said: string[]; raised: () => string[] | null }): void {
    const what = this.what + ', after ' + tap;
    this.T.checks++;
    this.tape.sameStore(what + ': the stores', held(this.s.store), () => this.X.P!.dump());
    const mine = this.shown();
    const said = toasts ? { toasts: toasts.said } : {};
    this.tape.same(what + ': ' + (toasts ? 'the toasts, ' : '') + 'the cards and the fields of every move', { ...said, cards: this.view.cards.map((c) => c.key), moves: mine.moves, fields: mine.fields },
      () => ({ ...(toasts ? { toasts: toasts.raised() } : {}), cards: this.PD!.keys(), ...(this.PD!.shown([...this.topped], mine.reuse) as object) }));
  }

  /** A tap: made on the page, then on the beta, then checked. `page` hands back the toasts the page raised. */
  private tap(name: string, page: (d: PageDeck) => string[], beta: () => string[]): void {
    const raised = this.PD ? page(this.PD) : null;
    const said = beta();
    this.said = said;
    this.T.taps++;
    // The page's last toast is the one left on screen; the pop-up's own words are not toasts.
    this.T.toasts += said.length;
    this.check(name, { said, raised: () => raised });
  }

  // ── The taps ───────────────────────────────────────────────────────────────────────────────────────────────────
  /** A move's sets opened (today's toggleSets, which marks the top set): nothing is stored, the foot is then compared. */
  toggle(exKey: string): void {
    // The page's toggle opens and closes; the top set is marked, and the summary restated, as the sets open.
    const opening = !this.setsOpen.has(exKey);
    if (opening) this.setsOpen.add(exKey); else this.setsOpen.delete(exKey);
    this.topped.add(exKey);
    this.tap('the sets of ' + exKey + (opening ? ' opened' : ' closed'), (d) => d.toggle(exKey),
      () => { if (opening) this.fields = { ...this.fields, [exKey]: openedSets(this.fields[exKey]!) }; return []; });
  }
  step(exKey: string, row: number, dir: 1 | -1): void {
    const f = this.fields[exKey]!, by = dir * f.reps[row]!.step;
    const logged = f.logged;
    this.tap('a step on ' + exKey, (d) => d.step(exKey, row, by), () => { this.fields = tapStep(this.s, this.fields, exKey, row, by, this.now); return []; });
    this.T.steps++;
    if (logged) this.T.commits++; else this.T.drafts++;
  }
  /** A rep typed into a row. Nothing is saved until the field is left. */
  typeRep(exKey: string, row: number, text: string): void {
    this.tap('a rep typed on ' + exKey, (d) => d.typeRep(exKey, row, text), () => { this.fields = { ...this.fields, [exKey]: typeRep(this.fields[exKey]!, row, text) }; return []; });
    this.T.typed++;
  }
  typeSetLoad(exKey: string, row: number, text: string): void {
    this.topped.add(exKey);
    this.tap('a set\'s load typed on ' + exKey, (d) => d.typeSetLoad(exKey, row, text),
      () => { this.fields = { ...this.fields, [exKey]: typeSetLoad(this.fields[exKey]!, row, text) }; return []; });
    this.T.typed++;
  }
  typeLoad(exKey: string, text: string): void {
    this.topped.add(exKey);
    this.tap('the load typed on ' + exKey, (d) => d.typeLoad(exKey, text),
      () => { this.fields = { ...this.fields, [exKey]: typeLoad(this.fields[exKey]!, text) }; return []; });
    this.T.typed++;
  }
  /** The field is left (the page's blur): what the move's cells hold is saved. */
  leave(exKey: string): void {
    const logged = this.fields[exKey]!.logged;
    this.tap('a field of ' + exKey + ' left', (d) => d.leave(exKey), () => { this.fields = leftField(this.s, this.fields, exKey, this.now); return []; });
    if (logged) this.T.commits++; else this.T.drafts++;
  }
  reuse(exKey: string, value: number): void {
    this.topped.add(exKey);
    this.tap('the reuse pill of ' + exKey, (d) => d.reuse(exKey, value), () => { this.fields = tapReuse(this.s, this.fields, exKey, value, this.now); return []; });
    this.T.pills++;
  }
  fill(exKey: string, value: number): void {
    this.topped.add(exKey);
    this.tap('Fill every set on ' + exKey, (d) => d.fill(exKey, value), () => { this.fields = tapFill(this.s, this.fields, exKey, value, this.now); return []; });
    this.T.pills++;
  }
  log(x: { exKey: string; name: string; rxDetail: string }): void {
    this.tap('Log on ' + x.exKey, (d) => d.log({ exKey: x.exKey, name: x.name, rxDetail: x.rxDetail }),
      () => { const r = tapLog(this.s, this.fields, x, this.now); this.fields = r.fields; return r.toast ? [r.toast] : []; });
    this.T.logs++;
  }
  /** Done, next one on a card: today's deck logs, quietly, each of its moves the store holds no entry for today. */
  done(cardKey: string): void {
    this.tap('Done, next one on ' + cardKey, (d) => d.done(cardKey),
      () => { const r = tapDone(this.s, this.fields, this.card(cardKey)!.moves, this.now); this.fields = r.fields; return r.toasts; });
    this.T.dones++;
  }
  /** A skip or its undo (deck.ts act): today's handlers, each redrawing the cards; the beta's, then its own redraw. */
  edit(a: CardAct, off: boolean): void {
    this.tap((off ? 'a skip' : 'a put back') + ' of ' + JSON.stringify(a), (d) => d.edit(a, off), () => {
      // The page raises a toast for each name; the beta shows the last, as the page's one toast line does.
      const said: string[] = [];
      if (a.kind === 'names') for (const n of a.names) { const t = act(this.s, { kind: 'exercise', name: n }, off); if (t) said.push(t); } else { const t = act(this.s, a, off); if (t) said.push(t); }
      this.placed();
      this.nativeDraw();
      this.sameCards('drawn again after ' + (off ? 'a skip' : 'a put back'));
      return said;
    });
    if (off) this.T.skips++; else this.T.undos++;
  }
  // ── The swap sheet (swap-sheet.ts) ─────────────────────────────────────────────────────────────────────────────
  /** The sheet for one lift, on both apps: the same sheet, whole. Nothing is stored by opening it. */
  sheet(secIdx: number, itemIdx: number): SwapOpen | null {
    const before = held(this.s.store);
    const beta = swapSheetOf(this.s.prog, this.week, this.dayKey, secIdx, itemIdx);
    this.tape.same(this.what + ': the swap sheet of section ' + secIdx + ', item ' + itemIdx, beta ? plain(beta.view) : null, () => this.PD!.sheet(secIdx, itemIdx));
    assert.deepStrictEqual(held(this.s.store), before, this.what + ': opening the sheet stored something');
    this.T.sheets++;
    if (beta) { const rows = beta.view.sameJob.length + beta.view.otherJob.length; this.T.rows += rows; if (!rows) this.T.empty++; }
    return beta;
  }
  /**
   * A pick: today's sheet writes the lift in hand as the Angular sheet does, then applySwapChoice, which draws the
   * cards afresh; the beta's swapMove, then its own redraw. The nudge that comes due on the third pick running of one
   * pair is due on both, and is then answered on both (answerNudge).
   */
  swap(open: SwapOpen, to: string): void {
    let pageDue: boolean | null = null;
    let due = false;
    this.tap('a swap of ' + open.ctx.name + ' for ' + to, (d) => { const r = d.swap({ ...open.ctx }, to); pageDue = r.due; return r.toasts; }, () => {
      const r = swapMove(this.s, open.ctx, to, this.now);
      assert.ok(r, this.what + ': the beta swapped where today\'s did');
      this.tape.same(this.what + ': the nudge is due on both, or on neither', r.nudge, () => pageDue);
      due = r.nudge;
      const k = swapToastKind(r.toast);
      this.T.swapToasts[k] = (this.T.swapToasts[k] || 0) + 1;
      this.placed();
      this.nativeDraw();
      this.sameCards('drawn again after a swap');
      return [r.toast];
    });
    this.T.picks++;
    if (!due) return;
    this.T.nudges++;
    if (!this.answers) return;
    // Make the change and Leave the plan alone in turn, whatever the lift: a core, trunk or carry move as any other
    // (D291: a preference that names one no longer reaches the engine's own table).
    this.answerNudge(open.ctx.name, to, (this.T.accepted + this.T.declined) % 2 === 0);
  }
  /**
   * The nudge, on both apps: the card's words (the Angular SwapNudge's nudgeText over the page's _pattern; the beta's
   * nudgeWords), then its answer. Leave the plan alone marks the pair offered. Make the change writes the preference
   * into the program, marks the pair offered and rebuilds the program: the page redraws the day, the beta takes the
   * program handed back in place of the one it holds, and the two programs in hand are then the same program, whole
   * (D291).
   */
  answerNudge(from: string, to: string, accept: boolean): void {
    this.tape.same(this.what + ': the nudge\'s words', nudgeWords(from, to), () => this.PD!.nudgeText(from, to));
    const before = accept ? JSON.stringify(this.s.prog.weeks) : '';
    this.tap(accept ? 'Make the change' : 'Leave the plan alone', (d) => d.answerNudge(from, to, accept), () => {
      if (!accept) { dismissNudge(this.s, from); return []; }
      const said: string[] = [];
      const r = acceptNudge(this.s, from, to, this.now, { overlay: () => { said.push(PLAN_CHANGE_FAILED); }, freeze: () => {}, rebuild: () => {} });
      assert.ok(r.prog, this.what + ': Make the change hands back the program');
      // The screen holds the new program in place of the old one. Here every holder of the grid has the one object
      // (the test that made it, the walk of the next day), so its contents are replaced where it stands, with the
      // program as the rebuild handed it back: the walk's grid is the grid the app holds, never a copy (D291).
      const g = this.s.prog as unknown as Record<string, unknown>;
      for (const k of Object.keys(g)) delete g[k];
      Object.assign(g, r.prog);
      this.placed();
      this.nativeDraw();
      this.sameCards('drawn again after Make the change');
      this.tape.same(this.what + ': the program in hand after Make the change', plain(this.s.prog), () => this.PD!.program());
      return [...said, r.toast];
    });
    // The days a change moved, read from the Expo app's grid, which the line above holds equal to the page's.
    if (accept) { this.T.accepted++; if (JSON.stringify(this.s.prog.weeks) !== before) this.T.moved++; } else this.T.declined++;
  }
  /** Put it back: today's undoSwap, which draws the cards afresh; the beta's, then its own redraw. */
  unswap(from: string): void {
    this.tap('a put back of ' + from, (d) => d.unswap(from), () => {
      const t = undoSwap(this.s, from);
      this.placed();
      this.nativeDraw();
      this.sameCards('drawn again after a put back');
      return t ? [t] : [];
    });
    this.T.unswaps++;
  }

  /** Mark the day done, as deck.ts markDay writes it, with the deck's close and the pop-up over This Week. */
  mark(rpe: number | null, notes: string): void {
    const before = held(this.s.store), toasts = this.X.P ? this.X.P.toasts.length : 0;
    // Both apps draw the pop-up's line from the start of one pinned sequence, another one for each day marked.
    const random = seedBoth(this.X, (this.T.marks * 69069 + 12345) % 4294967296);
    markBoth(this.X, { store: this.s.store, prog: this.s.prog } as unknown as PopSession, this.week, this.dayKey, this.view.title, rpe, notes, this.now, random, null, this.what);
    if (this.X.P) assert.equal(this.X.P.toasts.length, toasts, this.what + ': the pop-up stands where the toast would, and no toast is raised');
    this.T.taps++;
    this.check('Mark the day done');
    this.T.marks++;
    // What the pop-up stored, read from the Expo app's store, which the check has just held equal to the page's.
    const after = held(this.s.store);
    if (Object.keys(after).some((k) => POPUP_KEYS.test(k) && after[k] !== before[k])) this.T.popups++;
  }
  /** The deck closed: the day drawn again by both apps is the same day, whole. */
  close(): void {
    this.tape.same(this.what + ': the day drawn again after the deck closed', nativeDay(this.s.store, this.s.prog, this.week, this.dayKey, this.now), () => this.PD!.day());
  }
}

/**
 * One day worked through its deck on both apps, the taps chosen from what the day holds and from `n` so that each
 * kind of tap falls on some card: sets stepped and typed, a load typed, a set's load typed and cleared, the reuse
 * pill, Fill every set, Log, a change after Log, Done next one, a card skipped and put back, a move skipped inside a
 * card, drafts left unlogged, then Call it with the effort moved or left alone. False where no deck opens.
 */
export function workDay(B: Two, week: number, dayKey: string, n: number, T: Tally, mark = true): boolean {
  const D = new TwoDecks(B, week, dayKey, T, 'week ' + week + ', ' + dayKey);
  if (!D.open()) return false;
  const keys = D.view.cards.map((c) => c.key);
  keys.forEach((key, ci) => {
    let c = D.card(key);
    if (!c || c.kind === 'finish' || c.skipped) return;
    D.moves(c).forEach((x, mi) => {
      if (!x.log) return;
      const k = x.exKey, f = D.fields[k]!, rows = f.reps.length;
      if (rows && (ci + mi + n) % 2 === 0) D.toggle(k);
      if (rows) D.step(k, 0, 1);
      if (rows >= 2) { D.typeRep(k, 1, String(5 + ((n + mi) % 4))); D.leave(k); }
      if (rows >= 3 && (mi + n) % 2) D.step(k, 2, -1);
      if (!f.load) return;
      T.loaded++;
      const ld = x.log.load!;
      const pick = (ci + mi + n) % 3;
      if (pick === 0) {
        D.typeLoad(k, String(95 + 10 * n + 5 * mi)); D.leave(k);
        if (f.loads.length >= 2) { D.typeSetLoad(k, 1, String(105 + 10 * n)); D.leave(k); }
      } else if (pick === 1) {
        if (ld.reuse) D.reuse(k, ld.reuse.value); else { D.typeLoad(k, '80.5'); D.leave(k); }
      } else {
        if (ld.fill) D.fill(k, ld.fill.value); else { D.typeLoad(k, '60'); D.leave(k); }
        if (f.loads.length >= 2) { D.typeSetLoad(k, 0, ''); D.leave(k); D.typeLoad(k, '70'); D.leave(k); }
      }
    });
    const first = D.moves(c).find((x) => x.log);
    const v = (ci + n) % 4;
    if (v === 0 && first) {
      D.log(first);
      const f = D.fields[first.exKey]!;
      if (f.reps.length) D.step(first.exKey, 0, 1);
      if (f.load) { D.typeLoad(first.exKey, '200'); D.leave(first.exKey); }
      D.done(key);
    } else if (v === 1) {
      D.done(key);
    } else if (v === 2) {
      if (c.skip) {
        D.edit(c.skip, true);
        c = D.card(key);
        if (c && c.undo) D.edit(c.undo, false);
      }
      D.done(key);
    } else {
      // Drafts left as they are; and inside a card of several moves, one skipped by its own minus, put back on odd days.
      const inner = c.kind !== 'lift' ? D.moves(c).filter((x) => x.skip).pop() : undefined;
      if (inner) {
        D.edit({ kind: 'exercise', name: inner.name }, true);
        if (n % 2) D.edit({ kind: 'exercise', name: inner.name }, false);
      }
    }
  });
  if (mark) { if (n % 2 === 0) D.mark(8 - (n % 3), 'Deck day ' + n + ' 💪'); else D.mark(null, ''); }
  D.close();
  return true;
}
