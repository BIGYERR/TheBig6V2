// Progress, the Expo app's, held to the old page's (tests/integration/native-progress.test.ts and the sweep of that
// name; MIGRATION.md phase 3, row 4). The walkers' freeze (MIGRATION.md section 6, decision 28): the Expo app's
// progressView (frontends/native/src/progress/progress-screen.ts) over its own SQLite store, and what the page
// stored, drew and said after every tap on the walk's tape (support/walk-tape.ts). After every tap the two are held
// equal: every word and number of the screen (the chips and the bar, each chart and card, the Lift Ledger, the
// journal), the four values the page keeps between draws, each toast, and every ia_ key, value for value.
//
// The page's half is support/native-progress-page.ts (the Angular screen's own models handed the page's readers),
// driven only under UPDATE_WALKS=page, where every comparison below is made live and recorded. A walk starts from a
// phone of the page's just launched: what the Expo side starts from (the phone's keys as that launch left them, and
// its instant) is on the tape whole. What the program list does (archiving, a second program) is not Progress's: the
// walker makes it on the page and carries the keys over, and says so where it does (carry).
import assert from 'node:assert/strict';
import type { StateStore } from '@ia/core/engine/state-store.ts';
import { blockType, markupBlocks } from '../../frontends/native/src/progress/card-markup.ts';
import type { CardSpec } from '../../frontends/native/src/progress/charts/chart-card-model.ts';
import { paint, pictureBox, svgProps } from '../../frontends/native/src/progress/paint.ts';
import {
  type ProgressState, type ProgressView, afterDelete, askPurge, cancelConfirm, estimateLine, estimatorUnit, markupParts, newProgressState, openProgress,
  progressView, setCalcLift, showProgram,
} from '../../frontends/native/src/progress/progress-screen.ts';
import { deleteProgram, restoreProgram } from '../../frontends/native/src/progress/progress-writes.ts';
import { DAY, NIGHT } from '../../frontends/native/src/theme.ts';
import { held } from './native-pop-ups.ts';
import { sqliteTestStore } from './sqlite-kv.ts';
import type { PagePhone, Tape } from './walk-tape.ts';

const J = JSON.stringify;
const plain = <T>(x: T): T => JSON.parse(J(x)) as T;

/** Progress on the page of a test phone (support/native-progress-page.ts PageProgresses): each tap hands back the toasts the page raised. */
export interface PageProgress {
  /** What stands after a tap: the screen, and the four values the page keeps between draws. */
  shown(): unknown;
  open(): string[];
  chip(id: string): string[];
  trash(id: string): string[];
  cancel(): string[];
  restore(id: string): string[];
  deleteForever(id: string): string[];
  calcLift(lift: string): string[];
  /** The estimator's line for two typed numbers, as the page's own runCalc writes it. */
  estimate(weight: string, reps: string): string;
  /** The program list's Archive, made on the page. */
  archive(id: string): void;
}
/** The page's half, as these walks call it (support/native-progress-page.ts; null when the walk runs from its record). */
export interface ProgressPage {
  pageProgresses(P: any): PageProgress;
  /** A second phone on the first one's keys, launched at its instant. */
  twin(P: any): any;
  /** A second program beside the phone's own, its first day logged: the phone and the two ids. */
  secondLogged(P: any, second: unknown, what: string): { phone: any; first: string; other: string };
}
/** A walk's two sides: its tape and the page's half (null from the record). */
export interface Side { T: Tape; PAGE: ProgressPage | null }
type Ph = PagePhone | null;

/** What the walks compared so far. */
export interface ProgressTally {
  draws: number; empties: number; dots: number; cards: number; ledgers: number; mains: number; lines: number; ladder: number; other: number;
  journalWeeks: number; journalEntries: number; swaps: number; jogs: number; notes: number;
  chips: number; bars: number; confirms: number; warned: number; restores: number; deletes: number; removed: number; folds: number;
  estimates: number; estimatesEmpty: number; taps: number; keys: number; cardKinds: Record<string, number>;
  /** What the drawer read off the run cards (readCard): heads, bodies, footers, blocks, bold runs, pictures and their elements. */
  cardParts: Record<string, number>;
}
export const progressTally = (): ProgressTally => ({
  draws: 0, empties: 0, dots: 0, cards: 0, ledgers: 0, mains: 0, lines: 0, ladder: 0, other: 0, journalWeeks: 0, journalEntries: 0, swaps: 0, jogs: 0, notes: 0,
  chips: 0, bars: 0, confirms: 0, warned: 0, restores: 0, deletes: 0, removed: 0, folds: 0, estimates: 0, estimatesEmpty: 0, taps: 0, keys: 0, cardKinds: {}, cardParts: {},
});

/**
 * Which of today's eight run cards a spec is: its title, and where two builders share one, what tells them apart
 * (the easy bands' footer under the zone chart's title, the empty state's words under the easy effort chart's).
 */
export function cardKind(spec: { title: string; foot: string | null; body: string | null }): string {
  const title = spec.title.replace(/<svg[\s\S]*?<\/svg>/g, '').trim();
  if (/^The two bars should not touch/.test(spec.foot || '')) return title + ' (the easy bands)';
  if (/This chart holds effort constant/.test(spec.body || '')) return title + ' (its empty state)';
  return title;
}

/** A colour the run cards name, in a palette: typed here, not asked of the app's own reader. */
const TOKEN: Record<string, 'run' | 'red' | 'hip' | 'muted' | 'text'> = { 'var(--run)': 'run', 'var(--red)': 'red', 'var(--hip)': 'hip', 'var(--muted)': 'muted', 'var(--text)': 'text' };
/** The props react-native-svg's six elements take from a run card's picture. */
const SVG_PROPS = new Set(['x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'width', 'height', 'd', 'points', 'fill', 'stroke', 'strokeWidth', 'strokeDasharray', 'fontSize', 'fontWeight', 'textAnchor', 'fontFamily', 'opacity']);
const near = (a: number | undefined, b: number, what: string): void => assert.ok(a !== undefined && Math.abs(a - b) < 1e-9, what + ': ' + a + ' against ' + b);

/**
 * One run card as the Expo app's drawer reads it (RunCard, ChartCards.tsx), against this file's own reading of the
 * markup the page wrote: the title's icon and words; every word of the head, the body and the footer, in order;
 * each <b> as a bold run in the colour it names; each <div> as a block with the type its inline style names; every
 * element of the picture under react-native-svg's names, painted by day and by night, every text in the app's face;
 * the picture laid the full width with room past its edge. Counted into `T.cardParts`.
 */
export function readCard(spec: CardSpec, T: ProgressTally, what: string): void {
  const n = (k: string, by = 1): void => { T.cardParts[k] = (T.cardParts[k] || 0) + by; };
  const title = markupParts(spec.title);
  assert.ok(title.icon && /^<svg[\s\S]*<\/svg>$/.test(title.icon), what + ': the title opens with its icon');
  assert.equal(title.text, spec.title.replace(/<svg[\s\S]*?<\/svg>/, '').trim(), what + ': the title\'s words');
  assert.ok(title.text.length > 5 && !/[<>]/.test(title.text), what + ': the title is plain words');
  assert.ok(TOKEN[spec.color], what + ': the card\'s colour is one the cards name: ' + spec.color);
  n('card in ' + spec.color);
  for (const p of [DAY, NIGHT]) assert.equal(paint(spec.color, p), p[TOKEN[spec.color]!], what + ': the card\'s colour in the palette');
  for (const part of ['head', 'body', 'foot'] as const) {
    const html = spec[part];
    if (html === null) continue;
    n(part);
    const blocks = markupBlocks(html);
    assert.equal(blocks.map((b) => b.runs.map((r) => r.text).join('')).join(''), html.replace(/<[^>]*>/g, ''), what + ': every word of the ' + part + ', in order');
    const bolds = [...html.matchAll(/<b(?: style="color:([^";]+)")?>([^<]*)<\/b>/g)].map((m) => [m[2]!, m[1] ?? null]);
    assert.equal(bolds.length, (html.match(/<b[ >]/g) || []).length, what + ': this file read every <b> of the ' + part);
    assert.deepEqual(blocks.flatMap((b) => b.runs.filter((r) => r.bold).map((r) => [r.text, r.color])), bolds, what + ': the bold runs of the ' + part + ' and their colours');
    for (const [, c] of bolds) { n('bold'); if (c !== null) { n('bold in a colour'); assert.ok(TOKEN[c], what + ': a bold colour the cards name: ' + c); } }
    const divs = [...html.matchAll(/<div style="([^"]*)">/g)].map((m) => m[1]!);
    assert.equal(divs.length, (html.match(/<div[ >]/g) || []).length, what + ': this file read every <div> of the ' + part);
    const styled = blocks.filter((b) => b.style);
    assert.equal(styled.length, divs.length, what + ': a block for each <div> of the ' + part);
    // A footer is one run of words under the footer's own type; a head and a body hold no word outside a block.
    if (part === 'foot') assert.ok(blocks.length === 1 && blocks[0]!.style === null, what + ': the footer is one block of the footer\'s type');
    else assert.equal(blocks.length, styled.length, what + ': the ' + part + ' holds no word outside a block');
    styled.forEach((b, i) => {
      n('block');
      const css = divs[i]!, one = (re: RegExp): string | null => { const m = re.exec(css); return m ? m[1]! : null; };
      const size = one(/(?:^|;)font-size:([0-9.]+)px/), color = one(/(?:^|;)color:([^;]+)/), line = one(/(?:^|;)line-height:([0-9.]+)(?:;|$)/), gap = one(/(?:^|;)margin-bottom:([0-9.]+)px/),
        track = one(/(?:^|;)letter-spacing:(-?[0-9.]+)em/);
      assert.ok(size !== null && color !== null && TOKEN[color], what + ': a block names its size and a colour the cards name: ' + css);
      for (const p of [DAY, NIGHT]) {
        const t = blockType(b.style!, p);
        assert.equal(t.fontFamily, 'Helvetica Neue');
        assert.equal(t.fontSize, +size, what + ': the block\'s size');
        assert.equal(t.color, p[TOKEN[color]!], what + ': the block\'s colour in the palette');
        assert.equal(t.fontWeight, /(?:^|;)font-weight:700/.test(css) ? '700' : undefined, what + ': the block\'s weight');
        if (line === null) assert.equal(t.lineHeight, undefined); else near(t.lineHeight, +line * +size, what + ': the block\'s line height in points');
        if (track === null) assert.equal(t.letterSpacing, undefined); else near(t.letterSpacing, +track * +size, what + ': the block\'s tracking in points');
        assert.equal(t.marginBottom, gap === null ? undefined : +gap, what + ': the room under the block');
      }
      if (/(?:^|;)font-family:var\(--font-display\)/.test(css)) { n('display block'); assert.equal(b.style!.display, true); } else assert.equal(b.style!.display, false);
      if (line !== null) n('block with a line height');
      if (track !== null) n('block with a tracking');
      if (gap === null) n('block with no room under it');
    });
  }
  const g = spec.svg;
  if (!g) { n('card with no picture'); return; }
  n('picture');
  const box = pictureBox('0 0 ' + g.w + ' ' + g.h, 'width:100%;height:auto;overflow:visible');
  assert.deepEqual([box.viewBox, box.width, box.height], [[-6, -6, g.w + 12, g.h + 12].join(' '), null, null], what + ': the picture is laid the full width, six units kept past each edge');
  for (const e of g.els) {
    n(e.el);
    assert.ok(['line', 'rect', 'circle', 'path', 'polygon', 'text'].includes(e.el), what + ': an element the picture draws: ' + e.el);
    for (const p of [DAY, NIGHT]) {
      const a = svgProps(e, p, 'Helvetica Neue');
      for (const k of Object.keys(a)) {
        assert.ok(SVG_PROPS.has(k), what + ': a ' + e.el + '\'s ' + k + ' is no prop of react-native-svg');
        assert.ok(!/var\(/.test(a[k]!), what + ': a ' + e.el + '\'s ' + k + ' is painted: ' + a[k]);
      }
      assert.equal(Object.keys(a).length, Object.keys(e.a).length + (e.el === 'text' && !('font-family' in e.a) ? 1 : 0), what + ': every attribute of a ' + e.el + ' is carried');
      if (e.el === 'text') assert.equal(a['fontFamily'], 'Helvetica Neue', what + ': a text is in the app\'s face');
      else assert.equal(a['fontFamily'], undefined, what + ': only a text takes a face');
    }
    if (e.el === 'text' && !('font-family' in e.a)) n('text that names no face');
  }
}

/** Both apps on Progress over one stored state. */
export class TwoProgress {
  /** The page's phone: null from the record. */
  readonly P: Ph;
  readonly store: StateStore;
  readonly st: ProgressState = newProgressState();
  readonly T: ProgressTally;
  readonly what: string;
  view: ProgressView | null = null;
  /** The keys the last tap changed in the beta's store (the page's own are held equal to them). */
  wrote: string[] = [];
  private readonly now: number;
  private readonly tape: Tape;
  /** Progress on the page: null from the record. */
  private readonly PP: PageProgress | null;

  /** `P` is a phone of the page's just launched (null from the record); the beta's store takes its keys as that launch left them. */
  constructor(S: Side, P: Ph, T: ProgressTally, what: string) {
    this.P = P; this.T = T; this.what = what;
    this.tape = S.T;
    this.PP = S.PAGE ? S.PAGE.pageProgresses(P) : null;
    this.store = sqliteTestStore();
    this.carry();
    this.now = this.tape.input('the instant', () => P!.ev('Date.now()') as number);
  }

  /** The page's keys carried into the beta's store, whole: at the start, and for what Progress does not do (a program archived). */
  carry(): void {
    const keys = this.tape.inputStore('the page\'s keys, carried whole', () => this.P!.dump());
    for (const k of this.store.keys()) this.store.remove(k);
    for (const [k, v] of Object.entries(keys)) this.store.set(k, v);
  }
  /** The program list's Archive: not Progress's, so it is made on the page and its keys carried over. */
  archiveOnPage(id: string): void {
    if (this.PP) this.PP.archive(id);
    this.carry();
  }

  /**
   * One tap on both, then everything equal. `page` is today's call; `native` makes the same tap and hands back its
   * toast. After it, as one comparison: the toast, the screen, and what is kept between draws; then the stores.
   */
  private tap(name: string, page: (d: PageProgress) => string[], native: () => string | null): ProgressView | null {
    const what = this.what + ', ' + name;
    const pre = held(this.store);
    const raised = this.PP ? page(this.PP) : null;
    const toast = native();
    const mine = progressView(this.store, this.st, this.now);
    const view = mine ? plain(mine) : null;
    this.tape.same(what + ': the toast, the screen and what is kept between draws', { toasts: toast ? [toast] : [], view, kept: [this.st.viewId, this.st.confirmId, this.st.confirmTier, this.st.calcLift] },
      () => ({ toasts: raised, ...(this.PP!.shown() as object) }));
    const mineKeys = held(this.store);
    this.tape.sameStore(what + ': the store is not today\'s, key for key', mineKeys, () => this.P!.dump());
    this.wrote = [...new Set([...Object.keys(pre), ...Object.keys(mineKeys)])].filter((k) => pre[k] !== mineKeys[k]).sort();
    if (!toast && this.wrote.length) this.T.folds++;   // a draw that wrote: the lift log's cleanup
    this.T.taps++; this.T.keys += Object.keys(mineKeys).length;
    this.view = view;
    this.count(view);
    return view;
  }

  private count(v: ProgressView | null): void {
    const T = this.T;
    T.draws++;
    if (!v) return;
    if (v.empty) T.empties++;
    for (const c of v.charts) {
      if (c.kind === 'dot') T.dots++;
      else if (c.kind === 'card') { T.cards++; const k = cardKind(c.spec); T.cardKinds[k] = (T.cardKinds[k] || 0) + 1; readCard(c.spec, T, this.what + ', ' + k); }
      else {
        T.ledgers++;
        T.mains += c.view.mains ? c.view.mains.blocks.length : 0;
        T.lines += c.view.mains ? c.view.mains.blocks.filter((b) => b.chart).length : 0;
        T.ladder += c.view.ladder ? c.view.ladder.rows.length : 0;
        T.other += c.view.other ? c.view.other.rows.length : 0;
      }
    }
    for (const w of v.journal || []) {
      T.journalWeeks++;
      for (const e of w.entries) { T.journalEntries++; if (e.swap) T.swaps++; if (e.jogLines.length) T.jogs++; if (e.notes) T.notes++; }
    }
    if (v.chips.chips) T.chips += v.chips.chips.length;
    if (v.chips.bar) { T.bars++; if (v.chips.bar.kind === 'confirm') { T.confirms++; if (v.chips.bar.warn) T.warned++; } }
  }

  /** The Progress tab. */
  open(): ProgressView | null { return this.tap('the Progress tab', (d) => d.open(), () => { openProgress(this.st); return null; }); }
  chip(id: string): ProgressView | null { return this.tap('a chip', (d) => d.chip(id), () => { showProgram(this.st, id); return null; }); }
  trash(id: string): ProgressView | null { return this.tap('the trash', (d) => d.trash(id), () => { askPurge(this.st, id); return null; }); }
  cancel(): ProgressView | null { return this.tap('Cancel', (d) => d.cancel(), () => { cancelConfirm(this.st); return null; }); }
  restore(id: string): ProgressView | null {
    this.T.restores++;
    return this.tap('Restore', (d) => d.restore(id), () => restoreProgram(this.store, id));
  }
  deleteForever(id: string): ProgressView | null {
    const before = Object.keys(held(this.store)).length;
    const v = this.tap('Delete Forever', (d) => d.deleteForever(id), () => { const toast = deleteProgram(this.store, id); afterDelete(this.st, id); return toast; });
    this.T.deletes++; this.T.removed += before - Object.keys(held(this.store)).length;
    return v;
  }
  /** One lift of the estimator, then the line for two typed numbers, on both. */
  estimate(lift: string, weight: string, reps: string): string {
    this.tap('the estimator\'s ' + lift, (d) => d.calcLift(lift), () => { setCalcLift(this.st, lift); return null; });
    const line = estimateLine(this.st, weight, reps, estimatorUnit(this.store));
    const mine = line ? line.bold + line.rest : '';
    this.tape.same(this.what + ': the estimate for ' + weight + ' and ' + reps + ' on ' + lift + ' is not today\'s', mine, () => this.PP!.estimate(weight, reps));
    if (mine) this.T.estimates++; else this.T.estimatesEmpty++;
    return mine;
  }
}

/** The screen opened on both, and the estimator worked: three lifts, a single, a set of five, and no numbers. */
export function openBoth(S: Side, P: Ph, T: ProgressTally, what: string): TwoProgress {
  const two = new TwoProgress(S, S.PAGE ? S.PAGE.twin(P) : null, T, what);
  two.open();
  two.estimate('Squat', '185', '5');
  two.estimate('Bench', '225', '1');
  two.estimate('Deadlift', '', '5');
  two.estimate('Deadlift', '102.5', '3');
  return two;
}

/**
 * The chips and the archived bar, with a second program beside the phone's own: both chips, the first program
 * archived (the program list's tap, made on the page and carried over), its bar, the trash and Cancel, Restore,
 * archived again, then the trash and Delete Forever. `P` is a phone of the page's with one program and its history
 * (null from the record); `second` is the config of the program made beside it, a week after the phone's last launch.
 */
export function chipsWalk(S: Side, P: Ph, second: unknown, T: ProgressTally, what: string): TwoProgress {
  const made = S.PAGE ? S.PAGE.secondLogged(P, second, what) : null;
  const { first, other } = S.T.input('the two programs, the phone\'s own and the one made beside it', () => ({ first: made!.first, other: made!.other }));
  const two = new TwoProgress(S, made ? made.phone : null, T, what);
  let v = two.open();
  assert.equal(v && v.vid, other, what + ': Progress opens on the active program');
  assert.equal(v && v.chips.chips && v.chips.chips.length, 2, what + ': two chips');
  v = two.chip(first);
  assert.equal(v && v.vid, first);
  assert.equal(v && v.chips.bar, null, what + ': a live program has no bar');
  two.chip(other);
  // The program list's Archive: not built in the beta, so it is made on the page and its keys carried over.
  two.archiveOnPage(first);
  v = two.open();
  v = two.chip(first);
  assert.deepEqual(v && v.chips.bar, { kind: 'archived', id: first }, what + ': the archived program\'s bar');
  v = two.trash(first);
  assert.equal(v && v.chips.bar && v.chips.bar.kind, 'confirm', what + ': the trash arms the delete');
  v = two.cancel();
  assert.deepEqual(v && v.chips.bar, { kind: 'archived', id: first });
  v = two.restore(first);
  assert.equal(v && v.chips.bar, null, what + ': restored, it has no bar');
  two.archiveOnPage(first);
  two.open();
  two.chip(first);
  two.trash(first);
  v = two.deleteForever(first);
  assert.equal(v && v.vid, other, what + ': the deleted program is gone from view');
  assert.equal(v && v.chips.chips, null, what + ': one program left, no chips');
  assert.equal(two.store.keys().filter((k) => k.endsWith(first)).length, 0, what + ': no key of the deleted program is left');
  return two;
}
