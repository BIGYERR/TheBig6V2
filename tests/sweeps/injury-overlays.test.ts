// Injury and travel overlays, the slow half: the lattices behind tests/integration/injury-overlays.test.js and
// tests/integration/injury-plan-lens.test.js. CI runs them; the 60-second check does not.
//   the D154 renamer lattice (2,160 builds); the D193 filter-lens census over L432, home_basic, the D177 lite lattice and
//   the travel overlay; the D194 sheets on the lite lattice's 288 injured configs; the D194 part 2 single hops on the
//   seven D190 configs; every Main and Power swap pair of the lite lattice against the hand hold (D193 (k) and (l));
//   the post-sweep re-filter population (D197); and the late-plan presentations (D194 Amendment 5).
// Counts the rulings printed are typed beside their assertion. Oracles as in the integration files: hand tables, the
// judge, typed toasts; the engine's _pattern only names a pattern.
import assert from 'node:assert/strict';
import { test } from 'vitest';
import { loadCore } from '../support/core-engine.ts';
import * as I from '../support/injury-overlays.ts';
import type { Cfg, Equipment, Item, Section } from '@ia/core';

const { clean, E } = I;
const W5 = '2026-09-24';

// ── D154: the renamer lattice ───────────────────────────────────────────────────────────────────────────────────────
const OWNS: Record<string, Record<string, number>> = {
  commercial: { BARBELL: 1, DUMBBELL: 1, CABLE: 1, MACHINE: 1, GHD: 1, KETTLEBELL: 1 },
  crossfit: { BARBELL: 1, DUMBBELL: 1, CABLE: 0, MACHINE: 0, GHD: 1, KETTLEBELL: 1 },
  home_full: { BARBELL: 1, DUMBBELL: 1, CABLE: 0, MACHINE: 0, GHD: 0, KETTLEBELL: 1 },
  home_basic: { BARBELL: 0, DUMBBELL: 1, CABLE: 0, MACHINE: 0, GHD: 0, KETTLEBELL: 1 },
  bodyweight: { BARBELL: 0, DUMBBELL: 0, CABLE: 0, MACHINE: 0, GHD: 0, KETTLEBELL: 0 },
};
function implementsOf(name: any): Set<string> {
  const N = String(name).toLowerCase();
  const c = new Set<string>();
  if (/glute[- ]ham|\bghr\b|\bghd\b|45° back extension|roman chair/.test(N)) c.add('GHD');
  if (/\bbarbell\b|^back squat|^front squat|^bench press|close-grip bench|trap bar|power clean|hang clean|rack pull|landmine|\bez[- ]?bar|^good mornings?\b|^deadlift|^pendlay|^hip thrust$/.test(N)) c.add('BARBELL');
  if (/dumbbell|\bdb\b/.test(N) || (/goblet/.test(N) && !/kettlebell|\bkb\b/.test(N))) c.add('DUMBBELL');
  if (/cable|face pull|pull-?down|rope tricep|tricep rope/.test(N) && !/band/.test(N)) c.add('CABLE');
  if (/machine|leg press|leg extension|lying leg curl|seated leg curl|hack squat|smith|pec deck|preacher/.test(N)) c.add('MACHINE');
  if (/kettlebell|\bkb\b/.test(N)) c.add('KETTLEBELL');
  return c;
}
const gearLegal = (t: any, n: any) => [...implementsOf(n)].every((c) => OWNS[t][c] !== 0);

test('the renamer lattice: elbow and shoulder workaround programs print only what the tier owns, and the elbow swap lands', () => {
  const GOALS: [string, Record<string, string>][] = [['run_5k', {}], ['run_half', {}], ['run_pace_goal', { targetDist: '1.5', targetMins: '10', targetSecs: '0' }], ['run_base', {}], ['run_10k', {}], ['run_marathon', {}]];
  const FOC = ['hypertrophy', 'strength', 'fatloss', 'balanced', 'support_strength', 'support_athletic', 'support_prevention'];
  const EXPS = ['beginner', 'intermediate', 'advanced'];
  const AGES = ['18-35', '36-54', '55+'];
  const SEEDS = [76308, 1234, 4242, 9001, 31337, 555, 8086, 20260];
  const mk = (eq: string, focus: string, exp: string, age: string, si: number, inj: { region: string; tier: string }): Record<string, unknown> => {
    const [g, x] = GOALS[(si + FOC.indexOf(focus)) % GOALS.length];
    return { name: 'M', primaryPath: /^support_/.test(focus) ? 'event' : 'goal', cardioTypes: ['run'],
      cardioGoals: { run: Object.assign({ id: g, label: g, mileBestMins: '8', mileBestSecs: '30', baselineDist: '3', baseline: '3mi' }, x) },
      eventTargeted: false, liftingFocus: focus, experience: exp, ageBracket: age, equipment: eq, unit: 'lbs',
      restDays: [['sun', 'wed'], ['sat', 'sun']][si % 2].slice(), days: I.DAYS.slice(), bench: 135, squat: 155, deadlift: 185, seed: SEEDS[si], injury: inj };
  };
  const CELLS: { eq: string; plan: string; cfg: Record<string, unknown> }[] = [];
  for (const eq of Object.keys(OWNS)) for (let si = 0; si < SEEDS.length; si++) for (const r of ['shoulder', 'elbow', 'lowback', 'hip', 'knee', 'ankle']) for (const ti of ['workaround', 'protect'])
    CELLS.push({ eq, plan: r + '/' + ti, cfg: mk(eq, 'hypertrophy', EXPS[si % 3], AGES[si % 3], si, { region: r, tier: ti }) });
  for (const eq of Object.keys(OWNS)) for (let si = 0; si < SEEDS.length; si++) for (const f of FOC) for (const e of EXPS) for (const r of ['elbow', 'shoulder'])
    CELLS.push({ eq, plan: r + '/workaround', cfg: mk(eq, f, e, AGES[(si + EXPS.indexOf(e)) % 3], si, { region: r, tier: 'workaround' }) });
  assert.equal(CELLS.length, 2160);
  const IA = loadCore();
  const DEN: Record<string, number> = {};
  const CGP: Record<string, number> = {};
  const SKULL: Record<string, number> = {};
  const CPC: Record<string, number> = {};
  const DUP: string[] = [];
  for (const c of CELLS) {
    const p = IA.buildProgram(I.clone(c.cfg));
    if (c.plan !== 'elbow/workaround' && c.plan !== 'shoulder/workaround') continue;
    for (const w of Object.keys(p.weeks)) for (const d of I.DAYS) {
      const y = p.weeks[w][d];
      if (!y) continue;
      const nm = ([] as string[]).concat(...(y.sections || []).map((s: Section) => (s.items || []).map((i: Item) => clean(i.name))));
      nm.forEach((n) => { if (!gearLegal(c.eq, n)) DEN[c.eq] = (DEN[c.eq] || 0) + 1; });
      if (nm.filter((n) => n === 'Close-grip pushups').length > 1) DUP.push(`${c.eq} W${w} ${d}`);
      if (c.plan === 'elbow/workaround') nm.forEach((n) => {
        if (n === 'Close-grip pushups') CGP[c.eq] = (CGP[c.eq] || 0) + 1;
        if (n === 'Dumbbell skullcrushers') SKULL[c.eq] = (SKULL[c.eq] || 0) + 1;
        if (n === 'Cable pushdown') CPC[c.eq] = (CPC[c.eq] || 0) + 1;
      });
    }
  }
  for (const t of ['crossfit', 'home_full', 'home_basic', 'bodyweight']) assert.equal(DEN[t] || 0, 0, `${t}: items the tier does not own`);
  for (const t of ['crossfit', 'home_full', 'home_basic']) {
    assert.ok((CGP[t] || 0) > 0, `${t}: the elbow swap lands as Close-grip pushups`);
    assert.equal((SKULL[t] || 0) + (CPC[t] || 0), 0, `${t}: no skullcrusher, no cable pushdown`);
  }
  assert.ok((CPC.commercial || 0) > 0, 'commercial still prints Cable pushdown');
  assert.deepEqual(DUP.slice(0, 3), [], 'no day prints Close-grip pushups twice');
});

// ── D193 build half: the filter-lens census ─────────────────────────────────────────────────────────────────────────
function lensCensus(cfgs: Cfg[]) {
  const X = I.lensApp();
  const pat = I.patternOf(I.appAt(W5));
  const r = { builds: 0, U: 0, hi: [] as string[], forbid: [] as string[], loadHead: 0, power: 0, powerCued: [] as string[], r7: 0, test: 0, r7Uncapped: [] as string[], testCapped: [] as string[], numOnly: [] as string[], preHold: 0 };
  for (const c of cfgs) {
    r.builds++;
    const cap = I.capOf(c);
    X.ctx.__C = I.clone(c);
    const b = E(X, 'globalThis.__BUILD=(globalThis.__BUILD||0)+1');
    const prog = E(X, 'buildProgram(__C)');
    if (/"_preHold"/.test(JSON.stringify(prog, (k, v) => (k === '__pre' ? undefined : v)))) r.preHold++;
    for (const k of I.cardsOf(prog, b)) {
      const inU = cap.includes(pat(k.pre));
      const where = `${c.injury ? c.injury.region + '/' + c.injury.tier : 'healthy'} ${c.equipment} ${c.experience} ${c.liftingFocus} W${k.w} ${k.d} ${k.n} :: ${k.det}`;
      if (inU) {
        r.U++;
        if (I.rpeMax(k.det)! > 7) r.hi.push(where);
        if (I.FORBID.some((f) => k.det.includes(f))) r.forbid.push(where);
        if (k.det.startsWith('3 sets of 8 to 12 — RPE 7 (leave ~3 in reserve)')) r.loadHead++;
      }
      if (I.POWER.test(k.det) || /^Power/.test(k.label)) { r.power++; if (I.CUE_RE.test(k.det)) r.powerCued.push(where); }
      if (k.det === I.R7_T) { r.r7++; if (!inU) r.r7Uncapped.push(where); }
      if (I.TEST_SHAPE.test(k.det)) { r.test++; if (inU) r.testCapped.push(where); }
      if (/at RPE 7\..*new baseline\./.test(k.det)) r.numOnly.push(where);
    }
  }
  return r;
}

test('L432 and home_basic: no card on a capped pattern prints above RPE 7 or keeps a pre-hold gloss, and no power card is cued', () => {
  for (const [tag, eqs] of [['L432', I.L432_EQ], ['home_basic', ['home_basic']]] satisfies [string, Equipment[]][]) {
    const cells = I.grid(eqs);
    assert.equal(cells.length, tag === 'L432' ? 432 : 108);
    const r = lensCensus(cells.map((x) => x.c));
    assert.ok(r.U > 0, `${tag}: cards in U`);
    assert.deepEqual(r.hi.slice(0, 3), [], `${tag}: capped above RPE 7`);
    assert.deepEqual(r.forbid.slice(0, 3), [], `${tag}: a pre-hold gloss on a capped card`);
    assert.ok(r.power > 0);
    assert.deepEqual(r.powerCued.slice(0, 3), [], `${tag}: a cued power card`);
  }
});

test('the travel overlay lattice: capped cards hold, and the load-limited hold prints', () => {
  const TL: Cfg[] = [];
  I.grid(['home_basic']).forEach((x) => { for (const eq of ['home_basic', 'minimal'] as const) TL.push({ ...Object.assign(I.clone(x.c), { equipment: 'commercial' }), equipment: eq, _travel: true }); });
  assert.equal(TL.length, 216);
  const r = lensCensus(TL);
  assert.deepEqual(r.hi.slice(0, 3), []);
  assert.deepEqual(r.forbid.slice(0, 3), []);
  assert.ok(r.loadHead > 0);
});

test('the lite lattice: 30 held test cards read R7\'s text, 102 unheld ones the test, none number-only; uninjured builds keep no pre-hold dose', () => {
  const lite = I.liteLattice();
  assert.equal(lite.length, 384);
  const r = lensCensus(lite.map((x) => x.c));
  assert.equal(r.r7, 30, 'held test cards');
  assert.equal(r.test, 102, 'unheld test cards');
  assert.deepEqual(r.r7Uncapped.slice(0, 3), []);
  assert.deepEqual(r.testCapped.slice(0, 3), []);
  assert.deepEqual(r.numOnly.slice(0, 3), []);
  assert.deepEqual(r.hi.slice(0, 3), []);
  const healthy = lite.filter((x) => !x.c.injury).map((x) => x.c);
  const un37 = [I.withInj(null)];
  for (const eq of I.L432_EQ) for (const ex of ['beginner', 'intermediate', 'advanced']) for (const fo of ['support_strength', 'support_athletic', 'support_prevention'])
    un37.push(Object.assign(I.withInj(null), { equipment: eq, experience: ex, liftingFocus: fo }));
  const u = lensCensus(healthy.concat(un37));
  assert.equal(u.builds, 133);
  assert.equal(u.preHold, 0, 'uninjured builds carrying _preHold');
  assert.equal(u.r7, 0, 'R7 text on an uninjured build');
});

// ── D194 part 2 and D193's live rows: swap chains through a held lift (a sample of the D190 chain lattice) ──────────
// A chain starts on a W3, W5 or W7 card of one of the seven D190 configs (up to eight a day); hop 1 lands on a capped
// target whose swap detail the clamp changes (so the hold fires), hop 2 takes the first other name that target's sheet
// offers. Each chain runs three
// ways, on the overlay written from W1 and on the fixture: straight (hops, boot, undo by chip, boot again), with a
// reboot before the last hop, and undoing onto the held card then hopping again (with the direct swap beside it). The
// fixture is the expected answer for every field; the hold is asserted by the kept dose, the ph field and the toast.
/** A swap chain: where it starts and its two hops. */
type Chain = I.SlotAt & { id: string; hops: string[] };
/** What one way of running a chain read back (slots, toasts, days); the overlay's and the fixture's are compared whole. */
type ChainRead = Record<string, any>;
