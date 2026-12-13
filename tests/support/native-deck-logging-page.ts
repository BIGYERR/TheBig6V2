// The page's half of the Expo deck's logging walk (tests/integration/native-deck-logging.test.ts and the sweep of that
// name; D289, docs/decisions/data-backup.md): one day's deck on today's page, each tap made by today's own handler.
//
//   the page   today's own handlers, run on the page of a test phone (support/stored-state.ts): stepSet, setDelta,
//              onSetWeight, cascadeSetWeights, reuseWeight, fillAllSetWeights, autoSaveSets, saveExWeight,
//              skipExercise and its three siblings, applySwapChoice and undoSwap, the nudge's two answers
//              (dismissSwapNudge, acceptSwapNudge). Its fields are placed from today's own card model as the
//              session sheet's template draws them (session-sections.ts), and placed again after an edit, as the
//              template draws the cards afresh. Its swap sheet is the Angular sheet's open() over the page's own
//              swapCandidates, auxSwapCandidates and swapLoadNote, through today's swap-sheet-model.ts.
//
// It goes with the old page (the walkers' freeze, MIGRATION.md section 6, decision 28). The Expo app's taps and the
// frozen walk are in support/native-deck-logging.ts, which calls this through its DeckLoggingPage only under
// UPDATE_WALKS=page, and compares what PageDeck hands back on its tape. A walk not yet frozen takes held, el and the
// swap sheet from here, as before.
import type { StateStore } from '@ia/core/engine/state-store.ts';
import { type CardAct, type DeckCard, deckCards } from '../../frontends/app/src/app/screens/deck/deck-model.ts';
import { type ExSection, sectionsView } from '../../frontends/app/src/app/screens/day-detail/session-sections-model.ts';
import { sectionReads } from '../../frontends/app/src/app/screens/day-detail/session-sections-reads.ts';
import { type SwapSheetView, swapSheetView } from '../../frontends/app/src/app/screens/swap-sheet/swap-sheet-model.ts';
import { movesOf } from '../../frontends/native/src/deck/deck-screen.ts';
import { nudgeText } from '../../frontends/app/src/app/screens/swap-nudge/swap-nudge-model.ts';
import { pageDay } from './native-deck-page.ts';
import { POPUP_KEYS, type Tally, swapToastKind, tally } from './native-deck-logging.ts';
import type { Phone } from './stored-state.ts';

export { POPUP_KEYS, type Tally, swapToastKind, tally };
export { during, lifeLaunch, lifePhone, lifePlan, markDayDone, pressReminder, seedPage } from './native-pop-ups-page.ts';

const J = JSON.stringify;
const plain = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
export const held = (s: StateStore): Record<string, string> => Object.fromEntries(s.keys().filter((k) => k.startsWith('ia_')).sort().map((k) => [k, s.get(k)!]));

/** An element of the page, as far as today's handlers read and change one. */
export interface El {
  id: string; value: string; placeholder: string; textContent: string; dataset: Record<string, string>; style: Record<string, string>;
  classList: { add(c: string): void; remove(c: string): void; contains(c: string): boolean; toggle(c: string, on?: boolean): boolean };
  getAttribute(n: string): string | null;
}
export function el(id: string, value = '', placeholder = '', cls = '', rx: string | null = null, text = ''): El {
  const set = new Set(cls.split(' ').filter(Boolean));
  // An input holds text: whatever a handler assigns to its value or its placeholder is turned into a string, as the
  // browser turns it (reuseWeight assigns the pill's number).
  let v = String(value), ph = String(placeholder);
  return {
    id, textContent: text, dataset: {}, style: {},
    get value() { return v; }, set value(x: string) { v = String(x); },
    get placeholder() { return ph; }, set placeholder(x: string) { ph = String(x); },
    classList: {
      add: (c) => { set.add(c); }, remove: (c) => { set.delete(c); }, contains: (c) => set.has(c),
      toggle: (c, on) => { const want = on === undefined ? !set.has(c) : on; if (want) set.add(c); else set.delete(c); return want; },
    },
    getAttribute: (n) => (n === 'data-rx' ? rx : null),
  };
}

/**
 * Today's swap sheet for one lift of a day, as the Angular sheet's open() builds it (swap-sheet.ts): the page's own
 * swapCandidates (the aux family's list for a lift with no pattern), _compoundTier and swapLoadNote, through today's
 * swap-sheet-model.ts. Null where today's says "Nothing to swap here". Reads only.
 */
export function pageSheet(P: Phone, week: number, dayKey: string, secIdx: number, itemIdx: number): SwapSheetView | null {
  const ctx = P.IA.ctx as Record<string, unknown>;
  ctx['__sw'] = { week, dayKey, secIdx, itemIdx };
  const raw = P.ev(`(function(){var a=__sw;var day=activeProg&&activeProg.weeks&&activeProg.weeks[a.week]&&activeProg.weeks[a.week][a.dayKey];
    var sec=day&&day.sections&&day.sections[a.secIdx];var item=sec&&sec.items&&sec.items[a.itemIdx];
    if(!item||!item.name) return null;
    var c=swapCandidates(item.name,day,a.week,activeProg);var fam=!c.pattern?_auxFamily(item.name):null;
    if(fam){c.tier1=auxSwapCandidates(item.name,day,activeProg);c.tier2=[];}
    return JSON.stringify({name:item.name,detail:item.detail||'',sec:{label:sec.label,superset:sec.superset,type:sec.type,items:(sec.items||[]).map(function(x){return x?{name:x.name}:x;})},
      c:c,label:fam?(_AUX_FAMILY_LABEL[fam]==null?null:_AUX_FAMILY_LABEL[fam]):null,tier:_compoundTier(item.name)});})()`) as string | null;
  if (raw == null) return null;
  const r = JSON.parse(raw) as { name: string; detail: string; sec: { label?: string; superset?: boolean; type?: string; items?: { name: string }[] }; c: { tier1: string[]; tier2: string[]; pattern: string | null; region: string | null }; label: string | null; tier: number };
  const note = P.ev('swapLoadNote') as (o: string, c: string) => string;
  return plain(swapSheetView({ name: r.name, detail: r.detail, itemIdx, section: r.sec, candidates: r.c, familyLabel: r.label, compoundTier: r.tier, loadNote: (o, c) => note(o, c) }));
}
/**
 * One day's deck on today's page: what support/native-deck-logging.ts TwoDecks drives through its PageDeck. Each tap
 * is today's own handler, then the page's queued timers; it hands back the toasts the page raised.
 */
export class PageDeck {
  /** The page's cards as drawn. */
  private pageCards: DeckCard[] = [];
  private readonly P: Phone;
  private readonly week: number;
  private readonly dayKey: string;

  constructor(P: Phone, week: number, dayKey: string) {
    this.P = P;
    this.week = week;
    this.dayKey = dayKey;
  }

  private get els(): Map<string, El> { return (this.P as unknown as { fields: Map<string, El> }).fields; }
  private page(code: string): unknown { return this.P.ev(code); }
  /** A tap on the page: the step, then the page's queued timers. The toasts it raised. */
  private tap(step: () => void): string[] {
    const before = this.P.toasts.length;
    step();
    this.P.settle();
    return this.P.toasts.slice(before);
  }

  // ── Drawing ────────────────────────────────────────────────────────────────────────────────────────────────────
  /** The page's cards for the day (deck.ts build()), which leaves the prescription cache as the app does. */
  private pageBuild(): DeckCard[] {
    const f = <T>(name: string): T => this.P.ev(name) as T;
    const call = <R>(name: string, ...args: unknown[]): R => f<(...a: unknown[]) => R>(name)(...args);
    const secs = ((this.P.day(this.week, this.dayKey as never) || {}).sections || []) as ExSection[];
    return plain(deckCards(secs, sectionsView(secs, 0, sectionReads({ call, global: f })), (x) => call<number | null>('_secRounds', x)));
  }
  /** The page's cards drawn afresh: every field as the template writes it (session-sections.ts). */
  private pagePlace(): void {
    this.pageCards = this.pageBuild();
    const m = this.els;
    m.clear();
    for (const x of movesOf(this.pageCards as never)) {
      const k = x.exKey;
      m.set('excard_' + k, el('excard_' + k, '', '', 'exercise-item' + (x.logged ? ' logged' : '')));
      m.set('exbadge_' + k, el('exbadge_' + k, '', '', '', null, x.logged ? '✓' : ''));
      if (!x.log) continue;
      m.set('exlog_' + k, el('exlog_' + k, '', '', 'ex-log'));
      if (x.log.sets) {
        const st = x.log.sets;
        m.set('exsum_' + k, el('exsum_' + k, '', '', '', null, st.head));
        m.set('exsumsub_' + k, el('exsumsub_' + k, '', '', '', null, st.sub));
        const vary = el('exvary_' + k);
        vary.style['display'] = st.varied ? '' : 'none';
        m.set('exvary_' + k, vary);
        if (st.foot) { m.set('extoplbl_' + k, el('extoplbl_' + k, '', '', '', null, st.foot)); m.set('extop_' + k, el('extop_' + k, '', '', '', null, '—')); }
        for (const r of st.rows) {
          m.set(r.rowId, el(r.rowId, r.value, r.placeholder, r.cls, r.rx));
          m.set(r.rowId + '_d', el(r.rowId + '_d', '', '', r.deltaCls, null, r.deltaText));
          m.set('exsetrow_' + k + '_' + r.s, el('exsetrow_' + k + '_' + r.s, '', '', 'exset-row'));
          if (r.weight) m.set(r.weight.id, el(r.weight.id, r.weight.value, '', r.weight.cls));
        }
      }
      if (x.log.load) {
        const ld = x.log.load;
        m.set('exw_' + k, el('exw_' + k, ld.value, '', 'ex-winput'));
        m.set('#exlog_' + k + ' .ex-weight-lbl', el('', '', '', '', null, ld.label));
        m.set('#exlog_' + k + ' .ex-wunit', el('', '', '', '', null, ld.unit));
        if (ld.reuse) { m.set('exreusenum_' + k, el('exreusenum_' + k, '', '', '', null, ld.reuse.text)); m.set('exrec_' + k, el('exrec_' + k, '', '', '', null, ld.reuse.rec)); }
      }
    }
  }

  /** Start session: false where today's opens no deck. */
  open(): boolean {
    const P = this.P;
    const day = pageDay(P, this.week, this.dayKey);
    if (!day.view) return false;
    // deck.ts open(): the stale warning once per open, the unit, the day in hand, the idle clock.
    P.ev(`currentWeek=${this.week};_setStaleWarnShown(false);_setStaleWarnSrc('');window._unitLabel=(activeProg.cfg&&activeProg.cfg.unit==='kg')?'kg':'lbs';_setCurrentDayKey(${J(this.dayKey)});ruResetIfIdle();`);
    // The two lookups today's handlers make by selector: a move's load label and its unit.
    const doc = (P.IA.window as unknown as { document: { querySelector: (sel: string) => unknown } }).document;
    const els = (): Map<string, El> => this.els;
    doc.querySelector = (sel: string) => els().get(sel) ?? null;
    this.pagePlace();
    return true;
  }

  cards(): DeckCard[] { return this.pageCards; }
  keys(): string[] { return this.pageCards.map((c) => c.key); }

  /**
   * What the page's elements hold for every move as last drawn, in the shape TwoDecks.shown builds the Expo app's:
   * every field, the set summary, the deltas, the load's label; the foot and the top sets of a move in `topped` (a
   * tap has marked its top set since the cards were drawn); the pill's words of a move in `reuse` (the beta's Log
   * has restated them), where the card has a pill.
   */
  shown(topped: string[], reuse: string[]): unknown {
    const m = this.els;
    const pageMoves = movesOf(this.pageCards as never);
    const fields = pageMoves.map((x) => {
      const k = x.exKey;
      const reps: { value: string; placeholder: string }[] = [], loads: { value: string; placeholder: string; inherit: boolean }[] = [];
      for (let s = 0; m.has('exset_' + k + '_' + s); s++) { const e = m.get('exset_' + k + '_' + s)!; reps.push({ value: String(e.value), placeholder: e.placeholder }); }
      for (let s = 0; m.has('exsetw_' + k + '_' + s); s++) { const e = m.get('exsetw_' + k + '_' + s)!; loads.push({ value: String(e.value), placeholder: String(e.placeholder), inherit: e.classList.contains('exw-inherit') }); }
      const w = m.get('exw_' + k);
      const o: Record<string, unknown> = { k, reps, loads, load: w ? { value: String(w.value), placeholder: String(w.placeholder) } : null, logged: m.get('excard_' + k)!.classList.contains('logged') };
      if (!x.log) return o;
      if (x.log.sets) {
        o['summary'] = [m.get('exsum_' + k)!.textContent, m.get('exsumsub_' + k)!.textContent, m.get('exvary_' + k)!.style['display'] !== 'none'];
        o['deltas'] = reps.map((_r, s) => m.get('exset_' + k + '_' + s + '_d')!.textContent);
      }
      if (x.log.load) o['loadLabel'] = m.get('#exlog_' + k + ' .ex-weight-lbl')!.textContent;
      if (topped.includes(k) && m.has('extop_' + k)) {
        o['foot'] = [m.get('extoplbl_' + k)!.textContent, m.get('extop_' + k)!.textContent];
        o['top'] = loads.map((_c, s) => m.get('exsetrow_' + k + '_' + s)!.classList.contains('exset-top'));
      }
      if (reuse.includes(k) && m.has('exreusenum_' + k)) o['reuse'] = { text: m.get('exreusenum_' + k)!.textContent, rec: m.get('exrec_' + k)!.textContent };
      return o;
    });
    return plain({ moves: [...new Set(pageMoves.map((x) => x.exKey))].sort(), fields });
  }

  // ── The taps ───────────────────────────────────────────────────────────────────────────────────────────────────
  toggle(exKey: string): string[] { return this.tap(() => { this.page(`toggleSets(${J(exKey)});`); }); }
  step(exKey: string, row: number, by: number): string[] { return this.tap(() => { this.page(`stepSet(${J('exset_' + exKey + '_' + row)},${by});`); }); }
  typeRep(exKey: string, row: number, text: string): string[] {
    const id = 'exset_' + exKey + '_' + row;
    return this.tap(() => { this.els.get(id)!.value = text; this.page(`setDelta(${J(id)});`); });
  }
  typeSetLoad(exKey: string, row: number, text: string): string[] {
    return this.tap(() => { this.els.get('exsetw_' + exKey + '_' + row)!.value = text; this.page(`onSetWeight(${J(exKey)},${row});`); });
  }
  typeLoad(exKey: string, text: string): string[] {
    return this.tap(() => { this.els.get('exw_' + exKey)!.value = text; this.page(`cascadeSetWeights(${J(exKey)});`); });
  }
  leave(exKey: string): string[] { return this.tap(() => { this.page(`autoSaveSets(${J(exKey)});`); }); }
  reuse(exKey: string, value: number): string[] { return this.tap(() => { this.page(`reuseWeight(${J(exKey)},${value});`); }); }
  fill(exKey: string, value: number): string[] { return this.tap(() => { this.page(`fillAllSetWeights(${J(exKey)},${value});`); }); }
  log(x: { exKey: string; name: string; rxDetail: string }): string[] {
    return this.tap(() => { this.page(`saveExWeight(${J(x.exKey)},${J(x.name)},${J(x.rxDetail)});`); });
  }
  /** Done, next one on a card: today's deck logs, quietly, each of its moves the store holds no entry for today. */
  done(cardKey: string): string[] {
    const pageCard = this.pageCards.find((c) => c.key === cardKey)!;
    return this.tap(() => {
      for (const mv of pageCard.moves) {
        const today = this.page(`(function(){var r=getExWeights()[${J(mv.exKey)}];return ((r&&r.entries)||[]).some(function(e){return +e.week===+currentWeek&&entryDay(e)===currentDayKey;});})()`);
        if (!today) this.page(`saveExWeight(${J(mv.exKey)},${J(mv.name)},${J(mv.rxDetail)},true);`);
      }
    });
  }
  /** A skip or its undo (deck.ts act): today's handlers, each redrawing the cards. */
  edit(a: CardAct, off: boolean): string[] {
    return this.tap(() => {
      // The bare page redraws through the session sheet's draw, which spends the stale warning afresh; the app's
      // deck redraws and keeps it. The marks are put back, as around a swap (found by the cutover's rehearsal: a
      // pill that names another program lost the name on the page's side after a skip).
      this.redrawn(() => {
        if (a.kind === 'exercise') this.page(`${off ? 'skipExercise' : 'unskipExercise'}(${J(a.name)});`);
        else if (a.kind === 'round') this.page(`${off ? 'skipSuperset' : 'unskipSuperset'}(${a.secIdx});`);
        else for (const n of a.names) this.page(`${off ? 'skipExercise' : 'unskipExercise'}(${J(n)});`);
      });
      this.pagePlace();
    });
  }
  // ── The swap sheet (swap-sheet.ts) ─────────────────────────────────────────────────────────────────────────────
  /**
   * An edit whose redraw lands on the deck. In the app, openDetail with the deck open is the deck's redraw
   * (day-detail.ts open(), D275), which leaves the stale warning's once-per-open marks alone. On the bare page
   * openDetail is the session sheet's own draw, which sets them afresh and speaks the warning itself. So the marks
   * are put back as they stood, and the deck's cards are then drawn from them, as the app draws them: a lift swapped
   * in whose last load is stale speaks the warning if none has spoken in this open.
   */
  private redrawn(edit: () => void): void {
    const was = this.page('[_staleWarnShown,_staleWarnSrc]') as [boolean, string];
    edit();
    (this.P.IA.ctx as Record<string, unknown>)['__warn'] = was;
    this.page('_setStaleWarnShown(__warn[0]);_setStaleWarnSrc(__warn[1]);');
  }
  /** Today's sheet for one lift of the day. Reads only. */
  sheet(secIdx: number, itemIdx: number): SwapSheetView | null { return pageSheet(this.P, this.week, this.dayKey, secIdx, itemIdx); }
  /**
   * A pick: today's sheet writes the lift in hand as the Angular sheet does (LegacyBridge.set of _swapCtx), then
   * applySwapChoice, which draws the cards afresh. Whether the nudge came due is read, and the nudge left unraised.
   */
  swap(ctx: unknown, to: string): { toasts: string[]; due: boolean } {
    let due = false;
    const toasts = this.tap(() => {
      (this.P.IA.ctx as Record<string, unknown>)['__ctx'] = ctx;
      this.redrawn(() => { this.page(`_nudgeCtx=null;_swapCtx=__ctx;applySwapChoice(${J(to)});`); this.P.settle(); });
      due = !!this.page('_nudgeCtx');
      this.page('_nudgeCtx=null;');
      this.pagePlace();
    });
    return { toasts, due };
  }
  /** The nudge's words: the Angular SwapNudge's nudgeText over the page's _pattern. */
  nudgeText(from: string, to: string): unknown { return nudgeText(from, to, this.page(`_pattern(${J(from)})`) as string | null); }
  /**
   * The nudge's answer. Leave the plan alone marks the pair offered. Make the change writes the preference into the
   * program, marks the pair offered and rebuilds the program: the page redraws the day (acceptSwapNudge's openDetail,
   * the deck's own redraw in the app).
   */
  answerNudge(from: string, to: string, accept: boolean): string[] {
    (this.P.IA.ctx as Record<string, unknown>)['__n'] = { from, to };
    return this.tap(() => {
      if (!accept) { this.page('_nudgeCtx=__n;dismissSwapNudge();'); return; }
      this.redrawn(() => { this.page('_nudgeCtx=__n;acceptSwapNudge();'); this.P.settle(); });
      this.pagePlace();
    });
  }
  program(): unknown { return plain(this.P.prog); }
  /** Put it back: today's undoSwap, which draws the cards afresh. */
  unswap(from: string): string[] { return this.tap(() => { this.redrawn(() => { this.page(`undoSwap(${J(from)});`); }); this.pagePlace(); }); }
  /** The day drawn again by today's deck. */
  day(): unknown { return pageDay(this.P, this.week, this.dayKey); }
}

/** One day's deck on the page of a test phone (DeckLoggingPage.pageDeck). */
export function pageDeck(P: Phone, week: number, dayKey: string): PageDeck { return new PageDeck(P, week, dayKey); }
