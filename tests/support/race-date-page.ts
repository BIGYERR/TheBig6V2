// The page half of support/race-date.ts: the helpers that boot the old page (the countdown's app, a boot from a store,
// the wizard's rows, the fixture written through the wizard's start) and the ones that stand on them. It goes with the
// page at the delete step; support/race-date.ts keeps what needs no page and is handed on whole from here, so a page
// test imports this file alone (the OPEN split, Post-v1.1.0).
import type { DayKey } from '@ia/core';
import { loadApp, pinClock } from './app.ts';
import type { App } from './app.ts';
import * as T from './test-week.ts';
import { registryDom } from './test-length.ts';
import { HM, HOOKS, LAT_JS, PIN, TODAY_ISO, dayISO, dump, handStart, render, storedP, weekHTML, wizard } from './race-date.ts';
import type { CountdownVM, LRow, LatRead, LatticeTally, StoredProgram, WRow, WizardRead } from './race-date.ts';
export * from './race-date.ts';

export function countdownVM(): CountdownVM {
  const IA = loadApp();
  const els = registryDom(IA);
  IA.eval('showToast = function(){}');
  return { IA, els, pin: (iso: string) => pinClock(IA, T.localAt(iso)) };
}
export function boot(store?: Record<string, string> | null): App {
  const IA = loadApp();
  pinClock(IA, PIN);
  IA.localStorage.clear();
  if (store) for (const [k, v] of Object.entries(store)) IA.localStorage.setItem(k, v);
  IA.eval(HOOKS); IA.eval('activeProgId=null;activeProg=null;'); IA.eval('init()'); IA.flushTimers(30);
  return IA;
}
export function lattice(rows: LRow[]): LatticeTally {
  const IA = boot(), R: LatticeTally = { aligned: 0, carry: 0, plain: 0, clean: 0, moves: {}, startOff: [], flips: [] };
  for (const r of rows) {
    const c = JSON.stringify(JSON.parse(JSON.stringify(r.cfg)));
    IA.eval('__P=buildProgram(' + c + ');_applyWizardStart(__P,' + c + ');__P.id="PX";__P.name="M";__R=refreshProgram(JSON.parse(JSON.stringify(__P)));');
    const o: LatRead = JSON.parse(IA.eval(LAT_JS));
    let exp = '';
    if (r.aligned) {
      R.aligned++;
      if (o.inBO === TODAY_ISO && o.outBO === TODAY_ISO && o.own && o.hasKey) R.carry++;
      if (o.inStart !== r.hStart) R.startOff.push(r.goal + ' ' + r.cfg.raceDate + ' start ' + o.inStart + ' want ' + r.hStart);
      exp = o.days.map(x => x.split(':')).filter(([w, d]) => { const x = dayISO(r.hStart!, +w, T.ISO7.indexOf(d as DayKey)); return x >= r.hStart! && x < TODAY_ISO; }).map(([w, d]) => 'W' + w + d).join(' ');
      if (exp) R.moves[r.goal] = (R.moves[r.goal] || 0) + 1;
    } else {
      R.plain++;
      if (o.inBO === 'absent' && !o.hasKey) R.clean++;
    }
    if (o.flips !== exp) R.flips.push(r.goal + ' ' + (r.cfg.raceDate || r.kind) + ' want [' + exp.slice(0, 40) + '] got [' + o.flips.slice(0, 40) + ']');
  }
  return R;
}
export function wizardRun(rows: WRow[]): WizardRead[] {
  const I0 = loadApp(); pinClock(I0, PIN);
  const p0 = I0.buildProgram(Object.assign({}, HM, { seed: 1000 })); p0.id = 'P0'; p0.name = 'Prog0'; p0.startDate = '2026-09-07';
  const P0JSON = JSON.stringify([p0]);
  return rows.map(r => {
    const IA = boot({ ia_programs: P0JSON, ia_active: 'P0' }); IA.eval('currentDayKey="tue";currentWeek=3;');
    const ctx = IA.ctx, ob = ctx.buildProgram; let cap = null as Record<string, unknown> | null; // set inside the wrapper below
    ctx.buildProgram = function (this: unknown, ...a: unknown[]) { const x = ob.apply(this, a); if (!cap) cap = x; return x; };
    const id = wizard(IA, r.cfg); ctx.buildProgram = ob;
    const cw = IA.eval('currentWeek'), landing = weekHTML(IA);
    const ap = IA.eval('activeProg') || {};
    const keysDiff = cap ? [...new Set([...Object.keys(ap), ...Object.keys(cap)])].filter(k => JSON.stringify(ap[k]) !== JSON.stringify(cap![k])).sort().join(',') : 'no capture';
    ctx.__cap = cap; IA.eval('globalThis.__ap=activeProg;activeProg=__cap;'); const capW1 = cap ? render(IA, 1) : ''; IA.eval('activeProg=__ap;');
    const stored = storedP(IA, id);
    const rbW1 = render(boot(dump(IA)), 1);
    const o: WizardRead = { row: r, cw, landing, keysDiff, capW1, stored, rbW1 };
    if (r.aligned) {
      const hs = handStart(r.goal!, r.cfg.raceDate!);
      o.hStart = hs;
      o.hPre = T.ISO7.filter((d, j) => { const x = dayISO(hs, 1, j); return x >= hs && x < TODAY_ISO; }).join(' ');
    }
    return o;
  });
}
/** HALF_MANNY through the wizard's start: race Sun 2026-12-06, so start Mon 2026-11-30 minus 13 weeks = 2026-08-31. */
export function fixtureStore(): { fix: StoredProgram; store: Record<string, string> } {
  const I = loadApp(); pinClock(I, PIN);
  I.eval('__F=buildProgram(' + JSON.stringify(HM) + ');_applyWizardStart(__F,' + JSON.stringify(HM) + ');__F.id="HM1";__F.name="THE HALF MANNY";');
  const fix = JSON.parse(JSON.stringify(I.eval('__F')));
  return { fix, store: { ia_programs: JSON.stringify([fix]), ia_active: 'HM1' } };
}
