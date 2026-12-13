// The Expo app's cardio sheet, held to the old page's (MIGRATION.md phase 3, row 3): the walker of the session sheet
// (support/native-session-sheet.ts TwoSheets) with the cardio log's taps. The walkers' freeze (MIGRATION.md section 6,
// decision 28): each tap is made on the Expo app, and what the page stored, drew and said after it is on the walk's
// tape (support/walk-tape.ts); the walker's check holds every ia_ key, the form and the cardio card to it.
//
//   the page   its wheels are the page's own, each a stub holding its columns and rows as the Angular template
//              writes them, seeded by the page's iaWheelInit and brought to rest by its own settle; its sport picker
//              is the legacy setCardioSwap, whose markup is held to the Angular model's fields
//              (support/native-cardio-sheet-page.ts PageCards). Driven only under UPDATE_WALKS=page.
//   the beta   wheels.ts and cardio-log.ts, with no element at all.
import assert from 'node:assert/strict';
import type { CardioFields, Dose, WheelView } from '../../frontends/native/src/day-detail/cardio-fields-model.ts';
import { type CardioLog, type ReadoutRow, cardioLogOf, doseReadout, logCardio, setNode, stepReps, swapSport, togglePicker } from '../../frontends/native/src/day-detail/cardio-log.ts';
import { cardioLogLabel } from '../../frontends/native/src/day-detail/sheet-readers.ts';
import { type SheetProgram, logOf, sheetDay, sheetFrame } from '../../frontends/native/src/day-detail/sheet-screen.ts';
import { cardioLive } from '../../frontends/native/src/day-detail/sheet-writes.ts';
import { WHEEL_ROW, type WheelMoved, wheelRecentre, wheelRest, wheelSeed, wheelSel } from '../../frontends/native/src/day-detail/wheels.ts';
import type { Two } from './native-deck-logging.ts';
import { type PageSheet, type SessionSheetPage, type SheetTally, TwoSheets } from './native-session-sheet.ts';

const J = JSON.stringify;
const plain = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
/** The sheet opened for one cardio alone, as the Expo app's frame takes it. */
export type CardioOnly = NonNullable<Parameters<typeof sheetFrame>[1]>;

/** One day's sheet on the page, with the cardio card's taps (support/native-cardio-sheet-page.ts PageCards). */
export interface PageCard extends PageSheet {
  /**
   * What the page's cardio card shows, in the shape TwoCards.cardioShown builds the Expo app's: draft or logged, the
   * Log button's words (`button` handed back where the page's button holds none), the dose in hand, the fields on
   * show, the picker, the note, the reps shown, the readout, and each wheel named: where it stands, the face it
   * opened on, whether it has left it.
   */
  cardio(button: string, wheels: string[]): unknown;
  roll(id: string, ci: number, row: number): string[];
  yards(text: string): string[];
  step(delta: number): string[];
  log(): string[];
  picker(): string[];
  /** A sport chip: the legacy picker, its markup held to the Angular template's fields, the page's wheels seeded afresh. */
  chip(sport: string): string[];
  /** The Angular sheet's last step over the page's day and the page's sheet, for one cardio alone or whole. */
  frame(only: CardioOnly | null): unknown;
}
/** The page's half, as these walks call it (support/native-cardio-sheet-page.ts; null when the walk runs from its record). */
export interface CardioSheetPage extends SessionSheetPage {
  pageCards(P: any, week: number, dayKey: string): PageCard;
}

/** What the cardio taps of a walk added up to. */
export interface CardioTally {
  sheets: number; alone: number; aloneWithFoot: number;
  rolls: number; rollsWritten: number; rollsHeld: number; recentres: number; steps: number;
  logs: number; logsEmpty: number; pickers: number; chips: number; chipsSame: number; parked: number; returned: number;
  readouts: number; forms: Record<string, number>; toasts: Record<string, number>;
}
export const cardioTally = (): CardioTally => ({ sheets: 0, alone: 0, aloneWithFoot: 0, rolls: 0, rollsWritten: 0, rollsHeld: 0, recentres: 0, steps: 0, logs: 0, logsEmpty: 0, pickers: 0, chips: 0, chipsSame: 0, parked: 0, returned: 0, readouts: 0, forms: {}, toasts: {} });

const wheelsOf = (f: CardioFields): WheelView[] => (f.kind === 'time' || f.kind === 'dist' ? [f.first, f.second] : f.kind === 'reps_dist' || f.kind === 'reps_time' || f.kind === 'bike' ? [f.wheel] : f.kind === 'run' ? [f.dist, f.pace] : []);
/** The readout as the page's updateDoseDerived writes it, from the rows the Expo app draws. */
function readoutMarkup(rows: ReadoutRow[]): string {
  return rows.map((r) => {
    if (r.empty) return '<div class="derived"><span class="d-lbl">' + r.label + '</span><span class="d-val empty">' + r.value + '</span></div>';
    if (r.label === 'Work done') return '<div class="derived"><span class="d-lbl">Work done</span><span class="d-val">' + r.value + '<small>' + r.small + '</small></span></div>';
    return '<div class="derived"' + (r.joined ? ' style="border-top:none;padding-top:0"' : '') + '><span class="d-lbl">Your pace</span><span class="d-val">' + r.value + (r.small ? '<small>' + r.small + '</small>' : '') + '</span></div>';
  }).join('');
}

/** One day's sheet on both apps, with the cardio log's taps. */
export class TwoCards extends TwoSheets {
  /** The Expo app's side: the cardio card, and what each wheel remembers and where its columns stand. */
  cardio!: CardioLog;
  private wheels: Record<string, { w: WheelView; st: WheelMoved; offsets: number[] }> = {};
  /** The page's sheet for the day, with its cardio card: null from the record. */
  private readonly PC: PageCard | null;
  readonly C: CardioTally;

  constructor(B: Two<CardioSheetPage>, week: number, dayKey: string, T: SheetTally, C: CardioTally, what: string) {
    const PC = B.PAGE ? B.PAGE.pageCards(B.P, week, dayKey) : null;
    super(B, week, dayKey, T, what, PC);
    this.PC = PC;
    this.C = C;
  }
  protected override doseNow(): Dose | null { return this.cardio ? this.cardio.dose : this.view.dose; }

  // ── Drawing ────────────────────────────────────────────────────────────────────────────────────────────────────
  /** The Expo app's wheels as they open: each on its seed, nothing moved. */
  private seedWheels(f: CardioFields): void {
    this.wheels = {};
    for (const w of wheelsOf(f)) { const seed = wheelSeed(w); this.wheels[w.hiddenId] = { w, st: { moved: false, seedFace: seed.face }, offsets: seed.rows.map((r) => r * WHEEL_ROW) }; }
  }
  protected override nativeDraw(): void {
    super.nativeDraw();
    const day = sheetDay(this.s.prog as SheetProgram, this.week, this.dayKey);
    this.cardio = cardioLogOf(logOf(this.view), day && day.cardio, this.view.dose);
    this.seedWheels(this.cardio.fields);
    if (logOf(this.view).view.cardio) { this.C.sheets++; this.C.forms[this.cardio.fields.kind] = (this.C.forms[this.cardio.fields.kind] || 0) + 1; }
  }

  // ── The check, after every tap ─────────────────────────────────────────────────────────────────────────────────
  /** The cardio card as the beta holds it, in the shape the page's half builds from its elements (PageCard.cardio). */
  private cardioShown(live: boolean, button: string): unknown {
    const kind = this.cardio.fields.kind;
    const wheels: Record<string, unknown> = {};
    // Every wheel stands where the page's stands, and remembers what it remembers.
    for (const [id, bw] of Object.entries(this.wheels)) wheels[id] = { at: bw.offsets.join(' '), face: bw.st.seedFace, moved: bw.st.moved };
    return plain({
      // Draft or logged, and the button's words (D218).
      live, button,
      // The dose the fields were drawn with, the fields, the picker, the note, the stepper, the readout.
      dose: this.cardio.dose, fields: this.cardio.fields, picker: this.cardio.picker, note: this.cardio.note,
      reps: kind === 'reps_dist' || kind === 'reps_time' ? this.cardio.repsShown : null,
      readout: readoutMarkup(doseReadout(this.cardio.dose, this.form.nodes)),
      wheels,
    });
  }
  override check(tap: string, toasts?: { said: string[]; raised: () => string[] | null }): void {
    super.check(tap, toasts);
    if (!this.open_ || !this.form.wrap) return;
    const live = cardioLive(this.s, this.form), button = cardioLogLabel(live);
    this.tape.same(this.what + ', after ' + tap + ': the cardio card', this.cardioShown(live, button), () => this.PC!.cardio(button, Object.keys(this.wheels)));
    this.C.readouts++;
  }

  // ── The taps ───────────────────────────────────────────────────────────────────────────────────────────────────
  /** The wheels on show, by their field. */
  wheelIds(): string[] { return Object.keys(this.wheels); }
  /** A wheel's columns: how many, one as drawn, and the row one stands on. */
  columns(id: string): number { return this.wheels[id]!.w.cols.length; }
  column(id: string, ci: number): WheelView['cols'][number] { return this.wheels[id]!.w.cols[ci]!; }
  rowOf(id: string, ci: number): number { return Math.round(this.wheels[id]!.offsets[ci]! / WHEEL_ROW); }
  /**
   * One column of a wheel brought to rest on a row (the row's index in the column as drawn, any of its copies): the
   * page's own settle, then the Expo app's rules on the same offset.
   */
  roll(id: string, ci: number, row: number): void {
    const bw = this.wheels[id]!;
    const before = this.form.nodes[id];
    this.tap('wheel ' + id + ' column ' + ci + ' to row ' + row, () => this.PC!.roll(id, ci, row), () => {
      const y = row * WHEEL_ROW, back = wheelRecentre(bw.w.cols[ci]!, y);
      if (back !== y) this.C.recentres++;
      bw.offsets[ci] = back;
      const r = wheelRest(bw.w.kind, bw.st, bw.w.cols.map((c, i) => wheelSel(c, bw.offsets[i]!)), this.form.nodes[id] || '');
      bw.st = r.st;
      if (r.write !== null) this.form = setNode(this.s, this.form, this.cardio, id, r.write, this.now);
      return [];
    });
    this.C.rolls++;
    if (this.form.nodes[id] !== before) this.C.rollsWritten++; else this.C.rollsHeld++;
  }
  /** A wheel brought to a face: each column in turn to the first row from where it stands that holds the value. */
  face(id: string, vals: string[]): void {
    const bw = this.wheels[id]!;
    vals.forEach((v, ci) => {
      const col = bw.w.cols[ci]!, at = Math.round(bw.offsets[ci]! / WHEEL_ROW);
      let row = col.items.findIndex((it, i) => i >= at && it.v === v);
      if (row < 0) row = col.items.findIndex((it) => it.v === v);
      assert.ok(row >= 0, this.what + ': ' + id + ' column ' + ci + ' has no row ' + v);
      if (row !== at) this.roll(id, ci, row);
    });
  }
  /** The swim's box typed into. */
  yards(text: string): void {
    this.tap('yards typed', () => this.PC!.yards(text), () => { this.form = setNode(this.s, this.form, this.cardio, 'log_swim_yards', text, this.now); return []; });
  }
  /** The reps stepper, one rep fewer or more. */
  step(delta: number): void {
    this.tap('the stepper ' + delta, () => this.PC!.step(delta), () => { const r = stepReps(this.s, this.form, this.cardio, delta, this.now); this.form = r.form; this.cardio = r.log; return []; });
    this.C.steps++;
  }
  /** Log. Returns the toast. */
  log(): string {
    let said = '';
    this.tap('Log', () => this.PC!.log(), () => { const t = logCardio(this.s, this.form, this.cardio, this.now); said = t || ''; return t ? [t] : []; });
    this.C.logs++;
    if (said === 'Nothing to log yet.') this.C.logsEmpty++;
    this.C.toasts[said] = (this.C.toasts[said] || 0) + 1;
    return said;
  }
  /** Did a different activity? */
  picker(): void {
    this.tap('the picker', () => this.PC!.picker(), () => { this.cardio = togglePicker(this.cardio); return []; });
    this.C.pickers++;
  }
  /** A sport chip. The page's fields are then the Angular model's for the sport, and its wheels start afresh on both. */
  chip(sport: string): void {
    const same = sport === (this.form.wrap!.active || this.form.wrap!.planned);
    const parkedBefore = J((this.entry() || {})['parked'] || {});
    this.tap('the ' + sport + ' chip', () => this.PC!.chip(sport), () => {
      const r = swapSport(this.s, this.form, this.cardio, sport, this.now);
      this.form = r.form; this.cardio = r.log;
      this.seedWheels(this.cardio.fields);
      return [];
    });
    this.C.chips++;
    if (same) this.C.chipsSame++;
    const parkedAfter = (this.entry() || {})['parked'] as Record<string, unknown> | undefined;
    if (!same && J(parkedAfter || {}) !== parkedBefore) { if (parkedAfter && Object.keys(parkedAfter).length) this.C.parked++; if (JSON.parse(parkedBefore)[sport]) this.C.returned++; }
  }

  /**
   * The sheet as it draws when it is opened for one cardio alone (D278 item 3), on both: the Angular sheet's last
   * step over the page's day and the page's sheet, and the Expo app's frame.
   */
  frame(only: CardioOnly | null): ReturnType<typeof sheetFrame> {
    const beta = sheetFrame(this.view, only, this.s.prog as SheetProgram);
    this.tape.same(this.what + ': the sheet\'s frame' + (only ? ', one cardio alone' : ''), plain(beta), () => this.PC!.frame(only));
    if (only) { this.C.alone++; if (beta.foot) this.C.aloneWithFoot++; }
    return beta;
  }
}

/** The face a walk rolls a wheel to, by its field and the day's turn: never the zero face, and different each turn. */
function faceFor(id: string, turn: number): string[] {
  if (id === 'log_run_dist') return [String(2 + (turn % 5)), String(turn % 10), String((turn * 3) % 10)];
  if (id === 'log_run_pace') return [String(7 + (turn % 6)), String((turn * 11) % 60)];
  if (id === 'log_run_rep_time') return [String(1 + (turn % 3)), String((turn * 13) % 60)];
  return ['0', String(24 + (turn % 30)), String((turn * 7) % 60)];   // a clock with hours: the run's, the ride's
}

/**
 * One day's cardio log worked through on both apps, the taps chosen from the form the day draws and from `n` so each
 * kind falls on some day: Log on an empty card, a wrapped column turned to another copy of its face and far toward
 * its first copy (jumped back), each wheel rolled, the stepper, the slider and the notes over a draft, Log, each wheel
 * rolled again on the logged card, the picker, a chip and back with a number logged under the other sport, the chip
 * the card is on, and on some days Done over a rolled card that was never logged. False where the day draws no
 * cardio log.
 */
export function workCard(B: Two<CardioSheetPage>, week: number, dayKey: string, n: number, T: SheetTally, C: CardioTally): boolean {
  const S = new TwoCards(B, week, dayKey, T, C, 'week ' + week + ', ' + dayKey);
  if (!S.open()) return false;
  if (!S.form.wrap) return false;
  T.days++;
  // The sheet opened for the cardio alone, and whole.
  S.frame({ over: 'Today', title: S.view.title });
  S.frame(null);
  const planned = S.form.wrap.planned;
  if (!cardioLive(S.s, S.form) && Object.values(S.form.nodes).every((v) => v === '')) assert.equal(S.log(), 'Nothing to log yet.');
  const rollAll = (turn: number): void => {
    for (const id of S.wheelIds()) S.face(id, faceFor(id, turn));
    if (S.cardio.fields.kind === 'swim') S.yards(String(600 + 25 * (turn % 20)));
  };
  if (n % 2 === 0) for (const id of S.wheelIds()) {
    const last = S.columns(id) - 1, col = S.column(id, last);
    if (col.wrap) {
      S.roll(id, last, S.rowOf(id, last) + col.len);    // the same face, a copy on: nothing left, nothing written
      S.roll(id, last, 2 + (n % 5));                     // inside the first copy: jumped half a span back
    }
  }
  rollAll(n);
  if (S.cardio.repsShown !== null) { S.step(-1); if (n % 3 === 0) S.step(-1); }
  if (n % 3 === 0) S.slide(3 + (n % 7));
  if (n % 3 === 1) S.notes('Run day ' + n);
  if (n % 5 === 4) {
    // Done over a card rolled and never logged: the status tap is the commit. Then the undo, and the day closed again.
    const closed = S.view.foot[0].undo ? S.view.foot[0].status : null;
    if (closed) S.status(closed);
    S.status('complete');
    S.reopen();
    S.status('complete');
  } else {
    const said = S.log();
    assert.ok(said === 'Run logged ✓' || said === 'Ride logged ✓' || said === 'Swim logged ✓', S.view.title + ': ' + said);
  }
  rollAll(n + 1);
  if (S.cardio.repsShown !== null) S.step(1);
  // The picker: another sport, a number logged under it, the chip the card is on, and back.
  S.picker();
  const others = ['run', 'bike', 'swim'].filter((x) => x !== planned);
  const other = others[(n >> 1) % 2]!;
  S.chip(other);
  if (n % 2) { rollAll(n + 2); S.log(); }
  S.chip(other);
  if (n % 4 === 0) { S.chip(others[(n + 1) % 2]!); rollAll(n + 3); if (n % 8 === 0) S.log(); }
  if (n % 3 !== 2) { S.chip(planned); if (S.cardio.repsShown !== null) S.step(1); rollAll(n + 4); }
  S.picker();
  if (n % 7 === 3) { const st = S.view.foot[0].undo ? S.view.foot[0].status : 'skipped'; S.status(st); if (!S.open_) { S.reopen(); S.status(st); } }
  return true;
}
