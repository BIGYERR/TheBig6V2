// The page's half of the Expo cardio sheet's walk. It goes with the old page (the walkers' freeze, MIGRATION.md
// section 6, decision 28). The frozen walk and the beta's taps are in support/native-cardio-sheet.ts, which calls
// PageCards (at the foot of this file) through its CardioSheetPage only under UPDATE_WALKS=page. The walk as it ran
// before the freeze (TwoCards, both apps tapped and compared live) stood here until the rest sheet's walk, the last
// to stand on it, was frozen at the freeze's third slice.
//
// The Expo app's cardio sheet against today's page (MIGRATION.md phase 3, row 3): the walker of the session sheet
// (support/native-session-sheet.ts TwoSheets) with the cardio log's taps. Each tap is made on today's page, by the
// page's own handlers, and then on the Expo app, and the walker's check holds every ia_ key and the form equal after
// each one.
//
// A wheel is the page's own. Each wheel of the page's form is a stub holding its columns and rows as the Angular
// template writes them (cardio-fields.ts over cardio-fields-model.ts); the page's iaWheelInit seeds it, a rest is the
// page's own settle (its _iawRecenter and _iawCommit), and the field's input listener is the one the Angular sheet
// wires (day-detail.ts open()). The Expo app's side is wheels.ts and cardio-log.ts, with no element at all.
//
// The sport picker: in the app setCardioSwap is the Angular SessionLog's (session-log.ts, through
// LegacyBridge.provide); on the page the harness boots it is the legacy function, which that one ports line for line
// and which draws the fields as markup. The walker parses that markup into the page's fields as it is written, so the
// function's last save reads the arriving sport's fields, and then holds the markup's fields equal to the Angular
// model's for the same sport, entry and dose.
import assert from 'node:assert/strict';
import { type CardioFields, type Dose, type WheelView, cardioFields } from '../../frontends/app/src/app/screens/day-detail/cardio-fields-model.ts';
import { fieldReads } from '../../frontends/app/src/app/screens/day-detail/cardio-fields-reads.ts';
import { type CardioOnly, cardioSheet, liftOnDay } from '../../frontends/app/src/app/screens/day-detail/cardio-sheet-model.ts';
import { logOf } from '../../frontends/native/src/day-detail/sheet-screen.ts';
import { WHEEL_ROW } from '../../frontends/native/src/day-detail/wheels.ts';
import { type CardioTally, cardioTally } from './native-cardio-sheet.ts';
import { PageSheets } from './native-session-sheet-page.ts';
import type { Phone } from './stored-state.ts';

export { type CardioTally, cardioTally };
export { during, launchAt, lifeLaunch, lifePhone, lifePlan, markDayDone, pageDeck, pageSheets, pressReminder, readingSheets, relaunch, secondPhone, seedPage, sheetDays, sheetDrawn, swapSheetOnPage, trainingDays, weekInView } from './native-session-sheet-page.ts';

const J = JSON.stringify;
const plain = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/** A page element of the cardio card, as far as today's handlers read and change one. */
interface Node {
  id: string; value: string; textContent: string; innerHTML: string; dataset: Record<string, string>; style: Record<string, string>;
  classList: { add(c: string): void; remove(c: string): void; contains(c: string): boolean; toggle(c: string, on?: boolean): boolean };
  addEventListener(): void; dispatchEvent(e: unknown): boolean; querySelectorAll(sel: string): unknown[];
}
function node(id: string, value = '', onInput?: () => void): Node {
  const set = new Set<string>();
  // An input holds text: a number written to it reads back as a string, as the page's own fields do (doseRep writes one).
  let v = String(value);
  return {
    id, get value() { return v; }, set value(x: string) { v = String(x); }, textContent: '', innerHTML: '', dataset: {}, style: {},
    classList: { add: (c) => { set.add(c); }, remove: (c) => { set.delete(c); }, contains: (c) => set.has(c), toggle: (c, on) => { const want = on === undefined ? !set.has(c) : on; if (want) set.add(c); else set.delete(c); return want; } },
    addEventListener() {}, dispatchEvent() { if (onInput) onInput(); return true; }, querySelectorAll: () => [],
  };
}
/** A wheel of the page, as the template writes it and the page's wheel code reads it. */
interface PageCol { scrollTop: number; _iawSettle?: () => void; _iawT?: unknown; items: { v: string; style: Record<string, string> }[] }
interface PageWheel { cols: PageCol[]; stub: Record<string, unknown> }
function pageWheel(w: WheelView): PageWheel {
  const cols: PageCol[] = w.cols.map((c) => ({ scrollTop: 0, items: c.items.map((it) => ({ v: it.v, style: {} })) }));
  const stub: Record<string, unknown> = {
    getAttribute: (k: string) => (k === 'data-kind' ? w.kind : k === 'data-for' ? w.hiddenId : k === 'data-plan' ? w.plan : null),
    querySelectorAll: (sel: string) => (sel === '.iaw-col' ? cols.map((col, ci) => Object.assign(col, {
      getAttribute: (k: string) => (k === 'data-wrap' ? (w.cols[ci]!.wrap ? '1' : '') : k === 'data-len' ? String(w.cols[ci]!.len) : null),
      addEventListener() {},
      querySelectorAll: (s2: string) => (s2 === '.iaw-it' ? col.items.map((it) => Object.assign(it, { getAttribute: (k: string) => (k === 'data-v' ? it.v : null) })) : []),
    })) : []),
  };
  return { cols, stub };
}
const wheelsOf = (f: CardioFields): WheelView[] => (f.kind === 'time' || f.kind === 'dist' ? [f.first, f.second] : f.kind === 'reps_dist' || f.kind === 'reps_time' || f.kind === 'bike' ? [f.wheel] : f.kind === 'run' ? [f.dist, f.pace] : []);
const nodesOfFields = (f: CardioFields): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const w of wheelsOf(f)) out[w.hiddenId] = w.value;
  if (f.kind === 'reps_dist' || f.kind === 'reps_time') out['log_run_reps'] = f.stepper.stored;
  if (f.kind === 'swim') out['log_swim_yards'] = f.yards;
  return out;
};
/** Every input a markup holds, by id, with the value it was written with. */
function inputsOf(html: string): Record<string, string> {
  const o: Record<string, string> = {};
  for (const m of html.matchAll(/<input\b[^>]*>/g)) {
    const id = /\bid="([^"]+)"/.exec(m[0]), v = /\bvalue="([^"]*)"/.exec(m[0]);
    if (id) o[id[1]!] = v ? v[1]! : '';
  }
  return o;
}
/**
 * One day's sheet on today's page with its cardio card: what support/native-cardio-sheet.ts TwoCards drives through
 * its PageCard. Each tap is today's own handler, then the page's queued timers; it hands back the toasts raised.
 */
export class PageCards extends PageSheets {
  /** The page's wheels, and the fields on show. */
  private pageWheels: Record<string, PageWheel> = {};
  private pageFields!: CardioFields;

  constructor(P: Phone, week: number, dayKey: string) {
    super(P, week, dayKey);
    const ctx = P.IA.ctx as Record<string, unknown>;
    if (!ctx['Event']) ctx['Event'] = function Event(this: { type: string }, type: string) { this.type = type; };
  }
  private get nodes(): Map<string, Node> { return this.els as unknown as Map<string, Node>; }
  private bridge() { const f = <T>(name: string): T => this.P.ev(name) as T; return { call: <R>(name: string, ...args: unknown[]): R => f<(...a: unknown[]) => R>(name)(...args), global: f }; }
  /** The listener the Angular sheet wires onto every cardio field (day-detail.ts open(), session-log.ts swap()). */
  private readonly input = (): void => { this.page(`if(cardioLive(${J(this.dayKey)})) persistLogFields(${J(this.dayKey)}); updateDoseDerived();`); };

  // ── Drawing ────────────────────────────────────────────────────────────────────────────────────────────────────
  /** The page's fields placed with their listener, its wheels seeded by its own iaWheelInit, and the card's other elements. */
  private placeFields(f: CardioFields): void {
    const m = this.nodes;
    for (const id of [...m.keys()]) if (/^log_(run|bike|swim)_/.test(id)) m.delete(id);
    for (const [id, v] of Object.entries(nodesOfFields(f))) m.set(id, node(id, v, this.input));
    m.set('doseDerived', node('doseDerived'));
    if (f.kind === 'reps_dist' || f.kind === 'reps_time') { const n = node('doseRepVal'); n.textContent = f.stepper.shown; m.set('doseRepVal', n); } else m.delete('doseRepVal');
    this.pageFields = f;
    this.pageWheels = {};
    const stubs: unknown[] = [];
    for (const w of wheelsOf(f)) { const pw = pageWheel(w); this.pageWheels[w.hiddenId] = pw; stubs.push(pw.stub); }
    (this.P.IA.ctx as Record<string, unknown>)['__wheels'] = { querySelectorAll: (sel: string) => (sel === '.iaw' ? stubs : []) };
    this.page('iaWheelInit(__wheels);updateDoseDerived();');
    this.P.settle();
  }
  override draw(): void {
    super.draw();
    const log = logOf(this.pageView);
    if (!log.view.cardio) return;
    const m = this.nodes, c = log.view.cardio;
    const picker = node('cardioPicker'); picker.style['display'] = c.swapped ? 'block' : 'none'; m.set('cardioPicker', picker);
    const note = node('cardioSwapNote'); note.style['display'] = c.swapped ? 'block' : 'none'; note.textContent = c.note; m.set('cardioSwapNote', note);
    const wrap = m.get('cardioSwapWrap')!;
    wrap.querySelectorAll = () => [];
    // The legacy picker draws the new sport's fields as markup: its inputs replace the card's as they are written.
    const box = node('cardioFields');
    Object.defineProperty(box, 'innerHTML', { get: () => '', set: (html: string) => {
      for (const id of [...m.keys()]) if (/^log_(run|bike|swim)_/.test(id)) m.delete(id);
      for (const [id, v] of Object.entries(inputsOf(html))) m.set(id, node(id, v, this.input));
    } });
    m.set('cardioFields', box);
    this.placeFields(log.fields);
  }

  /**
   * What the page's cardio card shows, in the shape TwoCards.cardioShown builds the Expo app's. `button` is handed
   * back where the page's button holds no words (nothing to compare, as before the freeze).
   */
  cardio(button: string, wheels: string[]): unknown {
    const m = this.nodes, wrap = m.get('cardioSwapWrap')!;
    const btn = m.get('cardioLogBtn')!;
    const stand: Record<string, unknown> = {};
    for (const id of wheels) {
      const pw = this.pageWheels[id]!;
      stand[id] = { at: pw.cols.map((c) => c.scrollTop).join(' '), face: pw.stub['_iawSeedFace'], moved: !!pw.stub['_iawMoved'] };
    }
    return plain({
      live: wrap.dataset['logged'] === '1',
      button: btn.textContent !== '' ? btn.textContent : button,
      dose: plain(this.page('_curLogDose')) ?? null,
      fields: this.pageFields,
      picker: m.get('cardioPicker')!.style['display'] === 'block',
      note: m.get('cardioSwapNote')!.style['display'] === 'block' ? m.get('cardioSwapNote')!.textContent : '',
      reps: m.has('doseRepVal') ? String(m.get('doseRepVal')!.textContent) : null,
      readout: m.get('doseDerived')!.innerHTML,
      wheels: stand,
    });
  }

  // ── The taps ───────────────────────────────────────────────────────────────────────────────────────────────────
  /** One column of a wheel brought to rest on a row: the page's own settle. */
  roll(id: string, ci: number, row: number): string[] {
    const pw = this.pageWheels[id]!;
    return this.tap(() => {
      pw.cols[ci]!.scrollTop = row * WHEEL_ROW;
      pw.cols[ci]!._iawSettle!();
    });
  }
  yards(text: string): string[] { return this.tap(() => { this.nodes.get('log_swim_yards')!.value = text; this.input(); }); }
  step(delta: number): string[] { return this.tap(() => { this.page(`doseRep(${delta});`); }); }
  log(): string[] { return this.tap(() => { this.page('logCardio();'); }); }
  picker(): string[] { return this.tap(() => { this.page('toggleCardioPicker();'); }); }
  chip(sport: string): string[] {
    return this.tap(() => {
      this.page(`setCardioSwap(${J(sport)});`);
      // What the legacy markup left on the page is what the Angular template draws for the same sport, entry and dose.
      const b = this.bridge();
      const e = b.call<Record<string, Record<string, unknown>>>('getLogs')[b.call<string>('logKey', this.week, this.dayKey)] || {};
      const f = cardioFields(sport, e, b.global<Dose | null>('_curLogDose'), b.global<string>('_curLogSub'), fieldReads(b as never));
      const left: Record<string, string> = {};
      for (const [id, n] of this.nodes) if (/^log_(run|bike|swim)_/.test(id)) left[id] = String(n.value);
      assert.deepStrictEqual(left, nodesOfFields(f), this.what + ': the legacy picker\'s markup holds the Angular template\'s fields for ' + sport);
      this.placeFields(f);
    });
  }
  /** The Angular sheet's last step over the page's day and the page's sheet (D278 item 3). */
  frame(only: CardioOnly | null): unknown {
    const day = this.P.day(this.week, this.dayKey as never) as { sections?: { items?: unknown[] }[] };
    const v = this.pageView;
    return plain(cardioSheet(only, liftOnDay(day.sections || []), { over: v.over, title: v.title, tags: v.tags, counter: v.counter, body: v.body }, { chips: [], travel: false }));
  }
}

/** One day's sheet on the page of a test phone, with its cardio card (CardioSheetPage.pageCards). */
export function pageCards(P: Phone, week: number, dayKey: string): PageCards { return new PageCards(P, week, dayKey); }
