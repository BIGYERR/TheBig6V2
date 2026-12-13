// The page's half of the Expo app's Random Workout walk (tests/integration/native-random-workout.test.ts and the sweep
// of that name; MIGRATION.md phase 3, row 7): Random Workout on today's page, each tap made by today's own handler.
//
//   the page   today's own handlers, run on the page of a test phone (support/stored-state.ts): completeWildcard with
//              the pop-up that follows, saveWildcardDone, skipExercise, skipSuperset and their undos, applySwapChoice
//              and undoSwap, each with the source 'wild', and stepSet, autoSaveSets and saveExWeight on a Wildcard's
//              card. The sheet itself is the Angular screen's (random-workout.ts): its draw is made here step for
//              step through today's own random-workout-model.ts, from the page's own Math.random and pools; its
//              cards are today's sectionsView over the Angular sectionReads with the source 'wild', each bridge call
//              made on the page. The page's renderRand and updateRandCounter do nothing here, as in the app, where
//              the Angular screen provides both.
//
// It goes with the old page (the walkers' freeze, MIGRATION.md section 6, decision 28). The Expo app's taps and the
// frozen walk are in support/native-random-workout.ts, which calls this through its RandomWorkoutPage only under
// UPDATE_WALKS=page, and compares what PageRandoms hands back on its tape.
import assert from 'node:assert/strict';
import type { Cfg } from '@ia/core';
import { type ExSection, type SectionView, sectionsView } from '../../frontends/app/src/app/screens/day-detail/session-sections-model.ts';
import { sectionReads } from '../../frontends/app/src/app/screens/day-detail/session-sections-reads.ts';
import { type RandFilter, type RandView, type RandWorkout, dayKeyOf, randCount, randDraw, randPool, randView } from '../../frontends/app/src/app/screens/random-workout/random-workout-model.ts';
import { type SwapSheetView, swapSheetView } from '../../frontends/app/src/app/screens/swap-sheet/swap-sheet-model.ts';
import type { CardAct } from '../../frontends/native/src/deck/deck-model.ts';
import { wildMoves } from '../../frontends/native/src/random-workout/random-screen.ts';
import { type El, el } from './native-deck-logging-page.ts';
import { iso } from './native-deck-swap.ts';
import { type Raised, pops } from './native-pop-ups-page.ts';
import { pageSheet as pageDaySheet } from './native-session-sheet-page.ts';
import { launchNow, pageShown, pageView } from './native-this-week-page.ts';
import { Phone } from './stored-state.ts';

export { during, launchAt, lifeLaunch, lifePhone, lifePlan, markDayDone, pageDeck, pressReminder, relaunch, secondPhone, seedPage, swapSheetOnPage, trainingDays, weekInView } from './native-deck-swap-page.ts';

const J = JSON.stringify;
const plain = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/**
 * Random Workout on today's page: what support/native-random-workout.ts TwoRandoms drives through its PageRandom.
 * Each tap is today's own handler; it hands back the toasts the page raised.
 */
export class PageRandoms {
  /** The sheet as the Angular screen drew it. */
  private pageHead: RandView | null = null;
  private pageSecs: SectionView[] = [];
  private readonly list: Raised[];
  private popsBefore = 0;
  private readonly P: Phone;

  constructor(P: Phone) {
    this.P = P;
    this.list = pops(P);
    // In the app the Angular screen provides both (LegacyBridge.provide): the cards are drawn by its drawSections,
    // made here after each tap, and the counter by its updateCounter, read here at each check.
    P.ev('renderRand=function(){};updateRandCounter=function(){};');
    // The two lookups today's handlers make by selector: a move's load label and its unit.
    const doc = (P.IA.window as unknown as { document: { querySelector: (sel: string) => unknown } }).document;
    doc.querySelector = (sel: string) => this.els.get(sel) ?? null;
  }

  private get els(): Map<string, El> { return (this.P as unknown as { fields: Map<string, El> }).fields; }
  private page(code: string): unknown { return this.P.ev(code); }
  private get bridge() {
    const f = <T>(name: string): T => this.P.ev(name) as T;
    const call = <R>(name: string, ...args: unknown[]): R => f<(...a: unknown[]) => R>(name)(...args);
    return { call, global: f };
  }
  private get goal(): string { return ((this.P.prog || {}).goal as string) || 'balanced'; }
  /** A tap on the page: the toasts it raised. The page's queued timers are left to Complete's pop-up. */
  private tap(step: () => void): string[] {
    const before = this.P.toasts.length;
    step();
    return this.P.toasts.slice(before);
  }

  /** The week the page has in hand (currentWeek). */
  week(): number { return this.page('currentWeek') as number; }

  // ── Drawing ────────────────────────────────────────────────────────────────────────────────────────────────────
  /** The Angular drawSections(): the working day's cards through today's own reads, then every field as the template writes it. */
  private pageDraw(): void {
    const draw = this.page('_wildDraw') as { sections?: ExSection[] } | null;
    this.pageSecs = plain(sectionsView(draw ? draw.sections : [], undefined, sectionReads(this.bridge, 'wild')));
    const m = this.els;
    m.clear();
    for (const x of wildMoves(this.pageSecs as never)) {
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
  /** The sheet as the page last drew it: the head, the sections and their cards, the working day under it, the last draw. */
  drawn(): unknown {
    return { head: this.pageHead, sections: this.pageSecs, wild: plain(this.page('_wildDraw')), lastIdx: this.page('lastRandIdx') };
  }

  // ── The check, after every tap ─────────────────────────────────────────────────────────────────────────────────
  /** What a day's open left behind (the day, the unit, the stale warning's two marks), the week in hand, and the counter on This Week's button. */
  state(): unknown {
    const win = this.P.IA.window as Record<string, unknown>;
    return {
      hand: [this.page('currentDayKey'), (win['_unitLabel'] as string) || 'lbs', this.page('_staleWarnShown'), this.page('_staleWarnSrc')],
      week: this.page('currentWeek'),
      counter: randCount(this.page('getWildcardDone()') as { title: string }[], this.page('RAND_POOLS') as never, this.goal),
    };
  }
  /**
   * What the page's elements hold for every card as last drawn, in the shape TwoRandoms.shown builds the Expo app's:
   * every field, the set summary, the deltas, the load's label; and the pill's words of a move in `reuse` (the beta's
   * Log has restated them), where the card has a pill.
   */
  shown(reuse: string[]): unknown {
    const m = this.els;
    const pageMoves = wildMoves(this.pageSecs as never);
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
      if (reuse.includes(k) && m.has('exreusenum_' + k)) o['reuse'] = { text: m.get('exreusenum_' + k)!.textContent, rec: m.get('exrec_' + k)!.textContent };
      return o;
    });
    return plain({ moves: [...new Set(pageMoves.map((x) => x.exKey))].sort(), fields });
  }

  // ── A day opened before the Wildcard ───────────────────────────────────────────────────────────────────────────
  /** A day's session sheet as today's open() draws it (support/native-session-sheet-page.ts pageSheet); null where it opens none. */
  daySheet(week: number, dayKey: string): unknown { return pageDaySheet(this.P, week, dayKey); }

  // ── The sheet ──────────────────────────────────────────────────────────────────────────────────────────────────
  /** The Angular reroll() under a filter: made step for step, from the page's own Math.random and pools. */
  draw(filter: RandFilter): string[] {
    return this.tap(() => {
      const P = this.P, goal = this.goal;
      const pools = this.page('RAND_POOLS') as Record<string, RandWorkout[]>;
      const pool = randPool(pools, goal, filter);
      const idx = randDraw(pool.length, this.page('lastRandIdx') as number, this.page('Math.random') as () => number);
      (P.IA.ctx as Record<string, unknown>)['__w'] = pool[idx];
      this.page(`_setLastRandIdx(${idx});_setCurrentRandIdx(${idx});_setWildDraw(__w);_setCurrentRandDayKey(${J(dayKeyOf(new Date(launchNow(P).getTime())))});`);
      this.pageHead = plain(randView(pool[idx]!, this.page('getWildcardDone()') as { title: string }[], goal));
      this.pageDraw();
    });
  }
  /** One workout of See All shown without a draw: the page's own object, from its own pools. */
  show(i: number): void {
    const pools = this.page('RAND_POOLS') as Record<string, RandWorkout[]>;
    this.showWorkout(randPool(pools, this.goal, 'all')[i]!);
  }
  /** A workout handed to the page as the draw in hand. */
  showWorkout(w: unknown): void {
    (this.P.IA.ctx as Record<string, unknown>)['__w'] = w;
    this.page('_setWildDraw(__w);');
    this.pageHead = plain(randView(w as RandWorkout, this.page('getWildcardDone()') as { title: string }[], this.goal));
    this.pageDraw();
  }

  // ── A card's taps (the session sheet's own handlers, under the week in hand and the day last opened) ───────────
  step(exKey: string, row: number, by: number): string[] { return this.tap(() => { this.page(`stepSet(${J('exset_' + exKey + '_' + row)},${by});`); }); }
  /** A rep typed into a row, then the field left (the page's blur). */
  typeRep(exKey: string, row: number, text: string): string[] {
    const id = 'exset_' + exKey + '_' + row;
    return this.tap(() => { this.els.get(id)!.value = text; this.page(`setDelta(${J(id)});autoSaveSets(${J(exKey)});`); });
  }
  /** The load typed, then the field left. */
  typeLoad(exKey: string, text: string): string[] {
    return this.tap(() => { this.els.get('exw_' + exKey)!.value = text; this.page(`cascadeSetWeights(${J(exKey)});autoSaveSets(${J(exKey)});`); });
  }
  log(x: { exKey: string; name: string; rxDetail: string }): string[] {
    return this.tap(() => { this.page(`saveExWeight(${J(x.exKey)},${J(x.name)},${J(x.rxDetail)});`); });
  }
  /** A minus or its put back, on a card or a round: today's handlers with the source 'wild', each drawing the cards again. */
  edit(a: CardAct, off: boolean): string[] {
    return this.tap(() => {
      if (a.kind === 'exercise') this.page(`${off ? 'skipExercise' : 'unskipExercise'}(${J(a.name)},'wild');`);
      else if (a.kind === 'round') this.page(`${off ? 'skipSuperset' : 'unskipSuperset'}(${a.secIdx},'wild');`);
      this.pageDraw();
    });
  }

  // ── The swap sheet over the Wildcard (swap-sheet.ts with the source 'wild') ────────────────────────────────────
  /** Today's swap sheet for a lift of the working day, as the Angular sheet's open() builds it. Reads only. */
  swapSheet(secIdx: number, itemIdx: number): SwapSheetView | null {
    const ctx = this.P.IA.ctx as Record<string, unknown>;
    ctx['__sw'] = { secIdx, itemIdx };
    const raw = this.page(`(function(){var a=__sw;var day=_wildDraw;
      var sec=day&&day.sections&&day.sections[a.secIdx];var item=sec&&sec.items&&sec.items[a.itemIdx];
      if(!item||!item.name) return null;
      var c=swapCandidates(item.name,day,currentWeek,activeProg);var fam=!c.pattern?_auxFamily(item.name):null;
      if(fam){c.tier1=auxSwapCandidates(item.name,day,activeProg);c.tier2=[];}
      return JSON.stringify({name:item.name,detail:item.detail||'',sec:{label:sec.label,superset:sec.superset,type:sec.type,items:(sec.items||[]).map(function(x){return x?{name:x.name}:x;})},
        c:c,label:fam?(_AUX_FAMILY_LABEL[fam]==null?null:_AUX_FAMILY_LABEL[fam]):null,tier:_compoundTier(item.name)});})()`) as string | null;
    if (raw == null) return null;
    const r = JSON.parse(raw) as { name: string; detail: string; sec: { label?: string; superset?: boolean; type?: string; items?: { name: string }[] }; c: { tier1: string[]; tier2: string[]; pattern: string | null; region: string | null }; label: string | null; tier: number };
    const note = this.page('swapLoadNote') as (o: string, c: string) => string;
    return plain(swapSheetView({ name: r.name, detail: r.detail, itemIdx, section: r.sec, candidates: r.c, familyLabel: r.label, compoundTier: r.tier, loadNote: (o, c) => note(o, c) }));
  }
  /** A move picked in the sheet (applySwapChoice with the source 'wild'). */
  pick(ctx: unknown, to: string): string[] {
    return this.tap(() => {
      (this.P.IA.ctx as Record<string, unknown>)['__c'] = { ...(ctx as object), src: 'wild' };
      this.page(`_swapCtx=__c;applySwapChoice(${J(to)});`);
      this.pageDraw();
    });
  }
  unswap(from: string): string[] { return this.tap(() => { this.page(`undoSwap(${J(from)},'wild');`); this.pageDraw(); }); }

  // ── The counter's reset, and Complete ──────────────────────────────────────────────────────────────────────────
  /** The reset's second tap, as the Angular reset() makes it: the record emptied, the toast. */
  reset(): string[] { return this.tap(() => { this.page("saveWildcardDone([]);showToast('Wildcard counter reset ✓');"); }); }
  /** Complete on the workout in hand: the record, the toast, the sheet gone. */
  complete(title: string): string[] {
    this.popsBefore = this.list.length;
    return this.tap(() => { this.page(`completeWildcard(${J(title)});`); });
  }
  /** After Complete: today's has closed the sheet and raised nothing yet; then its pop-up, 380 ms on. */
  popAfterComplete(what: string): Raised[] {
    assert.equal(this.page('_wildDraw'), null, what + ': today\'s closes the sheet');
    assert.equal(this.list.length, this.popsBefore, what + ': no pop-up before its 380 ms');
    this.P.settle();
    const raised = this.list.slice(this.popsBefore);
    assert.equal(raised.length, 1, what + ': Complete raises one pop-up');
    this.pageHead = null;
    this.pageSecs = [];
    this.els.clear();
    return raised;
  }
  /** This Week under the sheet, drawn again with the title holding today. */
  weekView(): unknown { return pageView(this.P, pageShown(this.P), null, false); }
}

/** Random Workout on the page of a test phone (RandomWorkoutPage.pageRandom). */
export function pageRandom(P: Phone): PageRandoms { return new PageRandoms(P); }

/** The pools today's page boots with, as plain data. */
export function pagePools(P: Phone): unknown { return JSON.parse(P.ev('JSON.stringify(RAND_POOLS)') as string); }

/** A phone on another's keys, launched `days` on at noon. */
export function laterPhone(P: Phone, days: number): Phone {
  const Q = new Phone();
  for (const [k, v] of Object.entries(P.dump())) Q.damage(k, v);
  const d = new Date(launchNow(P).getTime() + days * 86400000);
  d.setHours(12, 0, 0, 0);
  return Q.launch(iso(d));
}
/** A phone with one program made the wizard's way at `createdAt`, then a second phone on its keys launched at `when`. */
export function madePhone(cfg: Cfg, createdAt: string, when: string): Phone {
  const P = new Phone().launch(createdAt);
  P.generate(cfg);
  const first = new Phone();
  for (const [k, v] of Object.entries(P.dump())) first.damage(k, v);
  return first.launch(when);
}
