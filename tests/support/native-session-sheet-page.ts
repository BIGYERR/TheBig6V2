// The page's half of the Expo session sheet's walk. It goes with the old page (the walkers' freeze, MIGRATION.md
// section 6, decision 28). The frozen walk and the beta's taps are in support/native-session-sheet.ts, which calls
// PageSheets (at the foot of this file) through its SessionSheetPage only under UPDATE_WALKS=page. The walk as it ran
// before the freeze (TwoSheets, both apps tapped and compared live) stood here until the rest sheet's walk, the last
// to stand on it, was frozen at the freeze's third slice.
//
// The Expo session sheet against today's (tests/integration/native-session-sheet.test.ts and the sweep of that name;
// MIGRATION.md phase 3, the session sheet's first session; D289, docs/decisions/data-backup.md). One day's sheet
// opened on both apps over the same keys, then the same taps made on each:
//
//   the page   today's own handlers, run on the page of a test phone (support/stored-state.ts): updateRPEDisplay,
//              persistLogFields, handleDayStatus with the pop-up that follows a Done, skipExercise and
//              unskipExercise with the redraw they ask for, applyAddChoice and removeAddedExercise (the sheet's
//              second session), and the Angular 1RM card's save() made on the page's own getPrograms and
//              savePrograms. Its add sheet is the Angular add sheet's open() over the page, through today's own
//              add-sheet-model.ts. Its sheet is the Angular sheet's open() over the page
//              (day-detail.ts), each bridge call made on the page, through today's own models; its log's form is
//              placed as the Angular templates draw it (session-log.ts, cardio-fields.ts), and placed again after
//              a redraw, as the template draws the sheet anew.
//   the beta   the Expo app's own view and taps (frontends/native/src/day-detail/sheet-screen.ts and
//              sheet-writes.ts), the ones its screen calls, over its own SQLite store (support/sqlite-kv.ts) and
//              the grid its own launch handed back.
//
// After every tap: the two stores hold each ia_ key equal, value for value, no family left out; the toast raised is
// the same; a Done raises the same pop-up on both, whole. After every draw: the two sheets are the same sheet, whole
// (the header, the counter, every block of the body in order, the log, the foot), and the form each draw leaves
// holds the same value in every field.
//
// Nothing here writes a key itself, and the expected value of every comparison is today's page, on purpose: the page
// stays the reference until the cutover. The hand-typed values are in tests/unit/native-session-sheet.test.ts.
import assert from 'node:assert/strict';
import { type AddSheetView, addSheetView, workingSets } from '../../frontends/app/src/app/screens/add-sheet/add-sheet-model.ts';
import { cardioCard, type CardioRx } from '../../frontends/app/src/app/screens/day-detail/cardio-card-model.ts';
import { type CardioFields, type Dose, cardioFields } from '../../frontends/app/src/app/screens/day-detail/cardio-fields-model.ts';
import { fieldReads } from '../../frontends/app/src/app/screens/day-detail/cardio-fields-reads.ts';
import { alsoJog, detailBody, e1rmCard, epley, hasLogged, liftsFirst, logNudge, loggedCount, rangeNudge, statusFoot } from '../../frontends/app/src/app/screens/day-detail/day-detail-model.ts';
import { type SessionLogData, sessionLog } from '../../frontends/app/src/app/screens/day-detail/session-log-model.ts';
import { type ExSection, sectionsView } from '../../frontends/app/src/app/screens/day-detail/session-sections-model.ts';
import { sectionReads } from '../../frontends/app/src/app/screens/day-detail/session-sections-reads.ts';
import { benchNotes, modTags, wildcardSub } from '../../frontends/app/src/app/screens/day-detail/sheet-marks-model.ts';
import { type SheetView, logOf } from '../../frontends/native/src/day-detail/sheet-screen.ts';
import { DAYS7 } from './native-deck-page.ts';
import { type SheetTally, removable, sheetTally, skippable } from './native-session-sheet.ts';
import { pops } from './native-pop-ups-page.ts';
import type { Phone } from './stored-state.ts';

export { type SheetTally, removable, sheetTally, skippable };
export { during, launchAt, lifeLaunch, lifePhone, lifePlan, markDayDone, pageDeck, pressReminder, relaunch, secondPhone, seedPage, swapSheetOnPage, trainingDays, weekInView } from './native-deck-swap-page.ts';

const J = JSON.stringify;
const plain = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/** An element of the page, as far as today's handlers read and change one. */
export interface El {
  id: string; value: string; textContent: string; dataset: Record<string, string>; style: Record<string, string>;
  classList: { add(c: string): void; remove(c: string): void; contains(c: string): boolean; toggle(c: string, on?: boolean): boolean };
}
function el(id: string, value = '', cls = '', text = ''): El {
  const set = new Set(cls.split(' ').filter(Boolean));
  let v = String(value);
  return {
    id, textContent: text, dataset: {}, style: {},
    get value() { return v; }, set value(x: string) { v = String(x); },
    classList: {
      add: (c) => { set.add(c); }, remove: (c) => { set.delete(c); }, contains: (c) => set.has(c),
      toggle: (c, on) => { const want = on === undefined ? !set.has(c) : on; if (want) set.add(c); else set.delete(c); return want; },
    },
  };
}

/** The cardio nodes the Angular template puts on the page for a draw of the fields (cardio-fields.ts), by id. */
function pageNodes(f: CardioFields): Record<string, string> {
  const out: Record<string, string> = {};
  const wheel = (w: { hiddenId: string; value: string }): void => { out[w.hiddenId] = w.value; };
  switch (f.kind) {
    case 'time': case 'dist': wheel(f.first); wheel(f.second); break;
    case 'reps_dist': case 'reps_time': out['log_run_reps'] = f.stepper.stored; wheel(f.wheel); break;
    case 'run': wheel(f.dist); wheel(f.pace); break;
    case 'bike': wheel(f.wheel); break;
    case 'swim': out['log_swim_yards'] = f.yards; break;
    default: break;
  }
  return out;
}

/**
 * Today's sheet for a day, made on the page itself: the Angular sheet's open() (day-detail.ts), each bridge call
 * made on the page, through today's own models. What open() sets before it draws is set and left set, as a sheet
 * left open leaves it: the stale warning afresh, the unit, the week and the day in hand, the idle clock.
 */
export function pageSheet(P: Phone, week: number, dayKey: string): SheetView | null {
  const f = <T>(name: string): T => P.ev(name) as T;
  const call = <R>(name: string, ...args: unknown[]): R => f<(...a: unknown[]) => R>(name)(...args);
  const b = { call, global: f };
  const prog = P.prog;
  const day = (prog && prog.weeks && prog.weeks[week] && prog.weeks[week][dayKey]) || null;
  if (!day || day.rest) return null;
  const win = P.IA.window as Record<string, unknown>;
  call('_setCurrentWeek', week);
  call('_setStaleWarnShown', false);
  call('_setStaleWarnSrc', '');
  win['_unitLabel'] = prog.cfg && prog.cfg.unit === 'kg' ? 'kg' : 'lbs';
  call('_setCurrentDayKey', dayKey);
  const safe = <T>(read: () => T, fallback: T): T => { try { return read(); } catch { return fallback; } };
  const comp = call<Record<string, { status?: string; title?: string } | undefined>>('getCompleted')[call<string>('completedKey', week, dayKey)];
  const progress = call<{ done: number; total: number }>('sessionLogProgress', day);
  const tags = { chips: modTags(day.tags, f('MOD_PAL'), f('tagMeta')), travel: !!call('dayIsTravel', day) };
  call('ruResetIfIdle');

  const secs = (day.sections || []) as ExSection[];
  const status = comp ? comp.status || 'complete' : null;
  const le = call<Record<string, Record<string, unknown> | undefined>>('getLogs')[call<string>('logKey', week, dayKey)];
  const store = safe(() => call<Record<string, { entries?: unknown[] } | undefined>>('getExWeights'), {});
  const lastOf = (name: string | undefined): unknown => {
    const row = store[call<string>('exStoreKey', name)];
    return ((row && row.entries) || []).slice(-1)[0];
  };
  const mainName = safe(() => (secs[0] as { items: { name?: string }[] }).items[0]!.name, undefined);
  const unit = (win['_unitLabel'] as string) || 'lbs';
  const items = secs.flatMap((sec) => ((sec as { items?: { name?: string; detail?: string }[] }).items || []));
  // The legacy buildLogHTML's reads (day-detail.ts log()).
  const entry = call<Record<string, Record<string, unknown> | undefined>>('getLogs')[call<string>('logKey', week, dayKey)] || {};
  const log: SessionLogData = sessionLog(entry, day.cardio, {
    rpeLabels: f('RPE_LABELS'),
    dose: (c) => call('doseFromCardio', c),
    setDoseFull: (d) => call('_setCurLogDoseFull', d),
    setSub: (s) => call('_setCurLogSub', s),
    setDose: (d) => call('_setCurLogDose', d),
    fields: (sport, e, dose, sub) => cardioFields(sport, e, dose as Dose | null, sub, fieldReads(b)),
    live: (e, sport) => call('cardioEntryLive', e, sport),
    noteText: (active, planned, e) => call('cardioSwapNoteText', active, planned, e),
    logLabel: (live) => call('cardioLogLabel', live),
  });
  const body = detailBody({
    main: secs.length ? sectionsView([secs[0]!], 0, sectionReads(b)) : [],
    e1rm: day.testLift ? e1rmCard(String(day.testLift), unit, safe(() => lastOf(mainName) as never, undefined)) : null,
    rest: secs.length ? sectionsView(secs.slice(1), 1, sectionReads(b)) : [],
    cardio: cardioCard(day.cardio as CardioRx | undefined, day.cardio ? benchNotes(day.cardio, (wk) => call('_benchmarkEntryFor', wk), (s) => call('_clkMS', s)) : []),
    note: day.note,
    nudge: safe(() => rangeNudge(items, lastOf as never), null),
    wildcard: wildcardSub(call('wildcardOn', week, dayKey), safe(() => prog.weeks[week][dayKey] ?? null, null)),
    log,
    logNudge: !status && hasLogged(le) ? logNudge(dayKey, day.title) : null,
    also: safe(() => alsoJog((f<Record<string, string>>('DAY_FULL'))[dayKey] || dayKey, call<string[]>('restLogLines', call<Record<string, { restLog?: unknown } | undefined>>('getLogs')[call<string>('completedKey', week, dayKey)]?.restLog), week, dayKey), null),
  }, liftsFirst(secs.length > 0, prog.primaryPath, prog.liftingFocus), secs.length > 0);
  return plain({
    week, dayKey,
    over: 'Week ' + week + ' · ' + (f<Record<string, string>>('DAY_FULL'))[dayKey],
    title: (comp && comp.title) || day.title || 'Training',
    tags,
    counter: loggedCount(progress),
    body,
    foot: statusFoot(call<string | null>('statusOf', week, dayKey)),
    footTitle: day.title || '',
    dose: (f<Dose | null>('_curLogDose')) || null,
  }) as SheetView;
}

/**
 * Today's add sheet for a day, made on the page itself: the Angular add sheet's open() (add-sheet.ts), each bridge
 * call made on the page, through today's own add-sheet-model.ts. The day is the one in hand, as the sheet's add
 * button opens it. Null where today's says "Nothing to add to here".
 */
export function pageAddSheet(P: Phone, week: number, dayKey: string): AddSheetView | null {
  const f = <T>(name: string): T => P.ev(name) as T;
  const call = <R>(name: string, ...args: unknown[]): R => f<(...a: unknown[]) => R>(name)(...args);
  call('_setCurrentWeek', week);
  call('_setCurrentDayKey', dayKey);
  const day = call<{ title?: string; sections?: { items?: ({ name?: string; detail?: string; _skipped?: boolean } | null)[] }[] } | null>('_liveDay');
  const prog = f<unknown>('activeProg');
  if (!day || !prog) return null;
  const c = call<{ gap: string[]; more: string[]; off: string[]; region: string | null }>('addCandidates', day, week, prog);
  const parseRx = (detail: string, name: string): { sets: number; open?: boolean } | null => call('parseRx', detail, name);
  const PATTERN_REGION = f<Record<string, string | undefined>>('_PATTERN_REGION');
  return plain(addSheetView({
    title: day.title,
    week,
    setCount: workingSets(day.sections, parseRx),
    candidates: c,
    addedSets: (n) => parseRx(call<string>('addedDetailFor', day, n, week, prog), n)?.sets ?? null,
    regionOf: (n) => PATTERN_REGION[call<string>('_pattern', n)] ?? null,
  }));
}

/**
 * One day's sheet on today's page: what support/native-session-sheet.ts TwoSheets drives through its PageSheet. Each
 * tap is today's own handler, then the page's queued timers; it hands back the toasts the page raised.
 */
export class PageSheets {
  /** The page's sheet as drawn. */
  protected pageView!: SheetView;
  protected readonly P: Phone;
  protected readonly week: number;
  protected readonly dayKey: string;
  protected readonly what: string;

  constructor(P: Phone, week: number, dayKey: string) {
    this.P = P;
    this.week = week;
    this.dayKey = dayKey;
    this.what = 'week ' + week + ', ' + dayKey;
    // In the app openDetail is the Angular sheet's (LegacyBridge.provide): an edit's redraw lands there. Here it is
    // counted, and the walk draws the page's sheet again itself, as the component would.
    (P.IA.ctx as Record<string, unknown>)['__redraws'] = [];
    P.ev('openDetail=function(d){__redraws.push(d);};');
    // The pop-up shown stands where the toast would (handleDayStatus reads the overlay's class): the recorder that
    // stands in for popFire (support/native-pop-ups-page.ts) marks the overlay shown, as the app's pop-up does.
    pops(P);
    P.ev('popFire=(function(o){return function(t,x){document.getElementById("popOverlay").classList.add("show");return o(t,x);};})(popFire);');
  }

  protected get els(): Map<string, El> { return (this.P as unknown as { fields: Map<string, El> }).fields; }
  protected page(code: string): unknown { return this.P.ev(code); }
  private get redraws(): string[] { return (this.P.IA.ctx as Record<string, unknown>)['__redraws'] as string[]; }
  /** A tap on the page: the step, then the page's queued timers. The toasts it raised. */
  protected tap(step: () => void): string[] {
    const before = this.P.toasts.length;
    step();
    this.P.settle();
    return this.P.toasts.slice(before);
  }

  opens(): boolean {
    const day = this.P.day(this.week, this.dayKey as never);
    return !!day && !day.rest;
  }
  /** The page's sheet drawn afresh, and its log's form placed as the templates write it. */
  draw(): void {
    const v = pageSheet(this.P, this.week, this.dayKey);
    assert.ok(v, this.what + ': today\'s opens a sheet');
    this.pageView = v;
    const m = this.els;
    m.clear();
    const log = logOf(v);
    m.set('log_rpe', el('log_rpe', log.view.rpeValue));
    m.set('rpeDisplay', el('rpeDisplay', '', '', log.view.rpeText));
    m.set('log_notes', el('log_notes', log.view.notes));
    m.set('popOverlay', el('popOverlay'));
    if (log.view.cardio) {
      const c = log.view.cardio;
      const wrap = el('cardioSwapWrap');
      wrap.dataset['planned'] = c.planned; wrap.dataset['active'] = c.active; wrap.dataset['logged'] = c.logged ? '1' : '0';
      m.set('cardioSwapWrap', wrap);
      m.set('cardioLogBtn', el('cardioLogBtn', '', 'ex-logbtn' + (c.logged ? ' logged' : ''), c.logLabel));
      for (const [id, value] of Object.entries(pageNodes(log.fields))) m.set(id, el(id, value));
    }
  }
  view(): SheetView { return this.pageView; }
  /** The form on the page: each cardio node named, and the slider, its mark, the notes and the sport in hand. */
  form(ids: string[]): unknown {
    const m = this.els;
    const nodes: Record<string, string> = {};
    for (const id of ids) nodes[id] = m.has(id) ? String(m.get(id)!.value) : '(no such node)';
    return {
      nodes,
      form: {
        rpe: String(m.get('log_rpe')!.value), touched: m.get('log_rpe')!.dataset['touched'] === '1', notes: String(m.get('log_notes')!.value),
        wrap: m.has('cardioSwapWrap') ? { planned: m.get('cardioSwapWrap')!.dataset['planned'], active: m.get('cardioSwapWrap')!.dataset['active'] } : null,
      },
    };
  }

  // ── The taps ───────────────────────────────────────────────────────────────────────────────────────────────────
  slide(v: number): string[] {
    return this.tap(() => {
      this.els.get('log_rpe')!.value = String(v);
      this.page(`updateRPEDisplay(${J(String(v))});persistLogFields(${J(this.dayKey)});updateDoseDerived();`);
    });
  }
  notes(text: string): string[] {
    return this.tap(() => {
      this.els.get('log_notes')!.value = text;
      this.page(`persistLogFields(${J(this.dayKey)});updateDoseDerived();`);
    });
  }
  status(status: 'complete' | 'skipped', title: string): { toasts: string[]; raised: { tier: string; view: unknown }[] } {
    const list = pops(this.P), n0 = list.length;
    const toasts = this.tap(() => { this.page(`handleDayStatus(${J(this.dayKey)},${J(title)},${J(status)});`); });
    return { toasts, raised: list.slice(n0) };
  }
  dismissPop(): void { this.els.get('popOverlay')?.classList.remove('show'); }
  foot(): unknown { return plain(statusFoot(this.page(`statusOf(${this.week},${J(this.dayKey)})`) as string | null)); }
  /** An edit that asks the sheet to draw again, and the page's sheet drawn again as the component would. */
  private redrawing(what: string, code: string): string[] {
    const n0 = this.redraws.length;
    return this.tap(() => {
      this.page(code);
      assert.equal(this.redraws.length, n0 + 1, this.what + ': ' + what + ' asks the sheet to draw again');
      this.draw();
    });
  }
  edit(name: string, off: boolean): string[] { return this.redrawing('the edit', `${off ? 'skipExercise' : 'unskipExercise'}(${J(name)});`); }
  addSheet(): unknown {
    const before = this.P.dump();
    const page = pageAddSheet(this.P, this.week, this.dayKey);
    assert.ok(page, this.what + ': today\'s opens an add sheet');
    assert.deepStrictEqual(this.P.dump(), before, this.what + ': opening the add sheet wrote no key');
    return page;
  }
  add(name: string): string[] { return this.redrawing('the add', `applyAddChoice(${J(name)});`); }
  remove(name: string): string[] { return this.redrawing('the remove', `removeAddedExercise(${J(name)});`); }
  /**
   * The Angular 1RM card's save() (e1rm-card.ts), made here on the page's own getPrograms and savePrograms through
   * today's own epley: the line the card then shows, and the max the page's program in hand carries.
   */
  saveMax(lift: string, unit: string, weight: string, reps: string): { toasts: string[]; said: string | null; max: unknown } {
    const P = this.P;
    let said: string | null = null;
    const toasts = this.tap(() => {
      const v = epley(parseFloat(weight) || 0, parseInt(reps) || 1);
      if (!(v > 0)) return;
      const programs = (P.ev('getPrograms') as () => { id?: string; cfg?: Record<string, unknown> }[])();
      const id = P.ev('activeProgId') as string | null;
      const p = programs.filter((x) => x && x.id === id)[0];
      if (p && p.cfg) {
        p.cfg[lift] = v;
        const active = P.ev('activeProg') as { cfg?: Record<string, unknown> } | null;
        if (active && active.cfg) active.cfg[lift] = v;
        (P.ev('savePrograms') as (ps: unknown) => void)(programs);
      }
      said = 'Saved. Your next block anchors off ' + v + ' ' + unit + '.';
    });
    return { toasts, said, max: (P.ev('activeProg') as { cfg: Record<string, unknown> }).cfg[lift] };
  }
}

/** One day's sheet on the page of a test phone (SessionSheetPage.pageSheets). */
export function pageSheets(P: Phone, week: number, dayKey: string): PageSheets { return new PageSheets(P, week, dayKey); }

/** Every day of every week the page's grid holds, in order, and whether it rests. */
export function sheetDays(P: Phone): [number, string, boolean][] {
  const out: [number, string, boolean][] = [];
  for (const w of Object.keys(P.prog.weeks).map(Number).sort((a, b) => a - b)) for (const d of DAYS7) {
    const day = P.prog.weeks[w][d];
    if (day) out.push([w, d, !!day.rest]);
  }
  return out;
}
/**
 * Reading every sheet (everySheetDrawn): the page's own state (the week and day in hand, the stale warning, the unit,
 * the prescription cache) is kept and put back, and its keys are the same after.
 */
export function readingSheets<R>(P: Phone, read: () => R): R {
  const was = { week: P.ev('currentWeek') as number, day: P.ev('currentDayKey') as string | null, shown: P.ev('_staleWarnShown') as boolean, src: P.ev('_staleWarnSrc') as string, unit: (P.IA.window as Record<string, unknown>)['_unitLabel'] };
  const before = P.dump();
  const cache = P.ev('_rxCache') as Record<string, unknown>, cached = JSON.stringify(cache);
  const r = read();
  (P.IA.ctx as Record<string, unknown>)['__was'] = was;
  P.ev('_setCurrentWeek(__was.week);_setCurrentDayKey(__was.day);_setStaleWarnShown(__was.shown);_setStaleWarnSrc(__was.src);');
  (P.IA.window as Record<string, unknown>)['_unitLabel'] = was.unit;
  assert.deepStrictEqual(P.dump(), before, 'reading every sheet wrote no key on the page');
  for (const k of Object.keys(cache)) delete cache[k];
  Object.assign(cache, JSON.parse(cached));
  return r;
}
/** Today's sheet and add sheet for a day, with the cardio nodes its form holds; a rest day opens no sheet. */
export function sheetDrawn(P: Phone, week: number, dayKey: string): { sheet: unknown; nodes: unknown; add: unknown } {
  const sheet = pageSheet(P, week, dayKey);
  if (!sheet) return { sheet: null, nodes: null, add: null };
  const add = pageAddSheet(P, week, dayKey);
  assert.ok(add, 'week ' + week + ', ' + dayKey + ': today\'s opens an add sheet');
  return { sheet, nodes: pageNodes(logOf(sheet).fields), add };
}
