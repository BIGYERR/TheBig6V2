// The page's half of the Expo app's Hurt? and Traveling? walk (tests/integration/native-change-sheet.test.ts and the
// sweep of that name; MIGRATION.md phase 3, row 5, its third session): the sheet, the chips, This Week's two dates
// and the copy button on today's page, each tap made by today's own call.
//
// THE PAGE WRITES MARKUP. The page under the harness has no Angular screen: overlays.ts writes the sheet's body and
// the chips as strings, which are handed back as they are (the Expo app's views are printed as those strings by
// support/native-change-sheet.ts changeMarkup and chipMarkup). No Angular screen provides a function this walk calls
// on the page bar popFire, which is the Angular PopUp's in the app (support/native-pop-ups-page.ts makes it as that
// component does). The page's clock is pinned for a launch, so two changes stored in one launch share an id (ov_ and
// the instant); a walk that stores two launches again between them, as a phone's clock moves between two taps.
//
// It goes with the old page (the walkers' freeze, MIGRATION.md section 6, decision 28). The Expo app's taps and the
// frozen walk are in support/native-change-sheet.ts, which calls this through its ChangeSheetPage only under
// UPDATE_WALKS=page, and compares what PageChanges hands back on its tape.
import assert from 'node:assert/strict';
import { iso } from './native-deck-swap.ts';
import { type Raised, pops } from './native-pop-ups-page.ts';
import { launchNow, pageShown, pageView } from './native-this-week-page.ts';
import { Phone, at as atDay, firstWeek as firstWeekOf } from './stored-state.ts';

export { during, lifeLaunch, lifePhone, lifePlan, markDayDone, pressReminder, seedPage } from './native-pop-ups-page.ts';

const J = JSON.stringify;
const plain = <T>(x: T): T => JSON.parse(J(x)) as T;

/** A phone holding another's keys, launched at a local date and time. */
export function phoneOn(P: Phone, when: string): Phone {
  const Q = new Phone();
  for (const [k, v] of Object.entries(P.dump())) Q.damage(k, v);
  Q.launch(when);
  Q.settle();
  return Q;
}
/** A phone holding another's keys, launched `days` and `minutes` after it. */
export function phoneAfter(P: Phone, days: number, minutes = 0): Phone {
  P.settle();
  return phoneOn(P, iso(new Date(launchNow(P).getTime() + days * 86400000 + minutes * 60000)));
}

/** What one tap did on the page: its toasts, the pop-ups it raised, and whether it drew the sheet (true), closed it (false) or neither (null). */
export interface PageTap { toasts: string[]; raised: Raised[]; open: boolean | null }

/**
 * Hurt?, Traveling?, the chips, the two dates and the copy button on today's page: what
 * support/native-change-sheet.ts TwoChanges drives through its PageChange. `P` is a phone just launched.
 */
export class PageChanges {
  private readonly P: Phone;
  private readonly list: Raised[];

  constructor(P: Phone) {
    this.P = P;
    P.settle();
    this.list = pops(P);
    // The page's own calls the walk reads: the sheet drawn and the sheet closed.
    (P.IA.ctx as Record<string, unknown>)['__cs'] = { drawn: 0, closed: 0 };
    P.ev('renderOverlaySheet=(function(o){return function(){__cs.drawn++;return o.apply(this,arguments);};})(renderOverlaySheet);');
    P.ev('closeOverlaySheet=(function(o){return function(){__cs.closed++;return o.apply(this,arguments);};})(closeOverlaySheet);');
  }

  private calls(): { drawn: number; closed: number } { return JSON.parse(this.P.ev('JSON.stringify(__cs)')); }
  private chips(): { cls: string; html: string }[] {
    return JSON.parse(this.P.ev("(function(){var w=document.getElementById('changeActiveWrap');w.children.length=0;w.childNodes.length=0;renderOverlayChip();return JSON.stringify(w.children.map(function(c){return {cls:c.className,html:c.innerHTML};}));})()"));
  }
  /** One tap: today's call, then the page's queued timers. */
  private tap(code: string): PageTap {
    const P = this.P;
    P.settle();
    const t0 = P.toasts.length, p0 = this.list.length, c0 = this.calls();
    P.ev(code); P.settle();
    const c1 = this.calls();
    return { toasts: P.toasts.slice(t0), raised: this.list.slice(p0), open: c1.closed > c0.closed ? false : c1.drawn > c0.drawn ? true : null };
  }

  /** The program the page holds, as its JSON text. */
  program(): string { return this.P.ev('JSON.stringify(activeProg)') as string; }
  /** The week the page has in hand (currentWeek). */
  currentWeek(): number { return this.P.ev('currentWeek') as number; }
  /**
   * Everything that stands after a tap: the draft, the sheet's markup where the walk holds it open (drawn again
   * first, as the page draws it), the chips' markup, and the program in hand as its JSON text.
   */
  shown(open: boolean, what: string): { draft: unknown; sheet: string | null; chips: { cls: string; html: string }[]; program: string } {
    const draft = plain(this.P.ev('_ovDraft'));
    let sheet: string | null = null;
    if (open) {
      this.P.ev('renderOverlaySheet()');
      sheet = String(this.P.ev("document.getElementById('changeBody').innerHTML"));
      assert.ok(sheet.length > 300 && sheet.startsWith('<div class="ov-kicker">'), what + ': the page\'s sheet was read');
    }
    return { draft, sheet, chips: this.chips(), program: this.program() };
  }

  // ── The sheet ──
  hurt(): PageTap { return this.tap('openInjurySheet()'); }
  travel(): PageTap { return this.tap('openOverlaySheet()'); }
  set(k: string, v: string): PageTap { return this.tap('_ovSet(' + J(k) + ',' + J(v) + ')'); }
  apply(which: 'travel' | 'injury'): PageTap { return this.tap(which === 'travel' ? 'applyOverlayDraft()' : 'applyInjuryDraft()'); }
  close(): PageTap { return this.tap('closeOverlaySheet()'); }
  // ── The chips ──
  remove(id: string): PageTap { return this.tap('removeOverlay(' + J(id) + ')'); }
  imBack(id: string): PageTap { return this.tap('imBackFromInjury(' + J(id) + ')'); }
  answer(id: string, ans: string): PageTap { return this.tap('injReassess(' + J(id) + ',' + J(ans) + ')'); }
  snooze(id: string): PageTap { return this.tap('injSnooze(' + J(id) + ')'); }
  // ── This Week's two dates ──
  date(which: 'race' | 'start', value: string): PageTap { return this.tap((which === 'race' ? 'setProgRace(' : 'setProgStart(') + J(value) + ')'); }

  /** The copy button by the seed: the text handed to the clipboard, and the toasts once the clipboard answers. */
  async copy(what: string): Promise<{ clip: string[]; toasts: string[] }> {
    const ctx = this.P.IA.ctx as Record<string, unknown>;
    ctx['__clip'] = [];
    this.P.ev('Object.defineProperty(navigator,"clipboard",{value:{writeText:function(t){__clip.push(String(t));return Promise.resolve();}},configurable:true});');
    const t0 = this.P.toasts.length;
    this.P.ev('copyProgSel(activeProgId)');
    assert.deepStrictEqual(this.P.toasts.slice(t0), [], what + ': the page says nothing before the clipboard answers');
    await new Promise((r) => setImmediate(r));
    return { clip: [...(ctx['__clip'] as string[])], toasts: this.P.toasts.slice(t0) };
  }

  /** This Week with the title holding today and one column picked. */
  weekView(col: number | null): unknown { return pageView(this.P, pageShown(this.P), col, true); }
}

/** The change sheet's walk on the page of a test phone just launched (ChangeSheetPage.pageChanges). */
export function pageChanges(P: Phone): PageChanges { return new PageChanges(P); }

const dayOf = (now: number, days: number): string => iso(new Date(now + days * 86400000)).slice(0, 10);

/**
 * Changes no tap of today's app stores, laid in the stored program of a phone's keys: the kinds of chip the page can
 * draw from them (Less time, Suspended, a kind and a gear it has no name for, a trip with no end, an injury in a
 * region it has no name for and its check in, each gear's name), and the ones it hides (ended, outside the program,
 * no start). Hands back a maker of phones launched on those keys at the first one's instant.
 */
export function strangePhones(P: Phone): () => Phone {
  P.settle();
  const at = launchNow(P), now = at.getTime(), day = 86400000;
  const keys = P.dump();
  const id: string = P.ev('activeProgId');
  const progs = JSON.parse(keys['ia_programs']!) as { id: string; overlays?: unknown[] }[];
  const p = progs.find((x) => x.id === id)!;
  const ov = (oid: string, type: string, from: number | null, to: number | null, patch: unknown, created = now): unknown =>
    ({ id: oid, type, from: from === null ? null : dayOf(now, from), to: to === null ? null : dayOf(now, to), patch, note: '', created });
  p.overlays = (p.overlays || []).concat([
    ov('s_reduce', 'reduce', 0, 2, {}), ov('s_suspend', 'suspend', 1, null, {}), ov('s_open', 'substitute', 0, null, { equipment: 'crossfit' }),
    ov('s_kind', 'pause', 1, 2, { equipment: 'kettlebells' }), ov('s_neck', 'injury', -20, null, { injury: { region: 'neck', tier: 'protect' } }, now - 20 * day),
    ov('s_ended', 'substitute', -9, -1, { equipment: 'bodyweight' }), ov('s_far', 'substitute', 4000, 4002, { equipment: 'bodyweight' }), ov('s_nofrom', 'substitute', null, 3, { equipment: 'home_full' }),
    ov('s_full', 'substitute', 2, 3, { equipment: 'home_full' }), ov('s_min', 'substitute', 3, 4, { equipment: 'minimal' }), ov('s_gym', 'substitute', 4, 5, { equipment: 'commercial' }),
  ]);
  return (): Phone => {
    const Q = new Phone();
    for (const [k, v] of Object.entries(keys)) Q.damage(k, k === 'ia_programs' ? J(progs) : v);
    Q.launch(iso(at));
    Q.settle();
    return Q;
  };
}

/** A phone on another's keys with the active program's start date taken out of the stored program, which no tap of today's app leaves. */
export function noStartPhone(P: Phone): Phone {
  P.settle();
  const at = launchNow(P);
  const keys = P.dump();
  const id: string = P.ev('activeProgId');
  const progs = JSON.parse(keys['ia_programs']!) as { id: string; startDate?: string }[];
  delete progs.find((x) => x.id === id)!.startDate;
  const Q = new Phone();
  for (const [k, v] of Object.entries(keys)) Q.damage(k, k === 'ia_programs' ? J(progs) : v);
  Q.launch(iso(at));
  Q.settle();
  return Q;
}

/** A phone with one program made the wizard's way at `createdAt`, launched on the Wednesday of its first whole week (or left at `createdAt`). */
export function madePhone(cfg: unknown, createdAt: string, wednesday = true): Phone {
  const P = new Phone().launch(createdAt);
  P.generate(cfg as never);
  if (!wednesday) return P;
  const { first, start } = firstWeekOf(P, createdAt);
  return P.launch(atDay(start, 7 * (first - 1) + 2, '07:30'));
}
