// Send to watch on real programs (P-SENDTOWATCH, docs/decisions/send-to-watch.md): every run card the engine writes
// read as steps, and a program put on COROS, kept in step and let go.
//
// The COROS here is a stand-in that keeps COROS's own limits (its tools' words, 2026-12-25) and refuses what COROS
// refuses: 4 to 16 weeks, a start within 14 days, a workout in the last week, no set in a set, a day replaced whole, no
// way to end a plan. Its answers are worded as COROS worded them. Whether the real one takes a write from the app's
// own sign in is seen on the phone, never here.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { describe, test } from 'vitest';
import { type CorosCourse, type CorosSection, flatSteps, runWorkout } from '@ia/core';
import { skipDayPart } from '@ia/core/engine/state-day-status.ts';
import { type StateStore, memoryStore } from '@ia/core/engine/state-store.ts';

import { COROS_ITEM, type CorosDeps } from '../../frontends/native/src/watch-import/coros-account.ts';
import { SEND_KEY, type SendProgram, readSend, runsAhead, sendDue, sendView, syncSend } from '../../frontends/native/src/watch-import/coros-send.ts';
import { fixtures, loadCore } from '../support/core-engine.ts';

type Card = { type?: string; subtype?: string; detail?: string; note?: string };
type Built = { id: string; name: string; startDate: string | null; totalWeeks: number; weeks: Record<string, Record<string, { rest?: boolean; cardio?: Card | null }>> };
const IA = loadCore() as unknown as { buildProgram(c: unknown): Built };
const GOALS = ['run_5k', 'run_10k', 'run_half', 'run_marathon', 'run_pace_goal', 'run_dist', 'run_base'];

function build(goal: string, over: { experience?: string; mile?: number; race?: boolean; injury?: object } = {}): Built {
  const cfg = JSON.parse(JSON.stringify(fixtures.HALF_MANNY));
  cfg.experience = over.experience || 'intermediate';
  cfg.cardioGoals.run.id = goal; cfg.cardioGoals.run.label = goal;
  cfg.cardioGoals.run.mileBestMins = String((over.mile || 480) / 60); cfg.cardioGoals.run.mileBestSecs = '0';
  if (over.race) cfg.raceDate = '2027-06-20'; else { delete cfg.raceDate; cfg.eventTargeted = false; }
  if (over.injury) cfg.injury = over.injury;
  return IA.buildProgram(cfg);
}
const cards = (p: Built): Card[] => Object.values(p.weeks).flatMap((w) => Object.values(w)).map((d) => d.cardio).filter((c): c is Card => !!c && c.type === 'run');

describe('Send to watch: every run card the engine writes is read', () => {
  test('seven run goals, three levels, three miles, with and without a race: none unread, and each speed run adds to its card\'s own total', () => {
    let runs = 0, totals = 0;
    for (const goal of GOALS) for (const experience of ['beginner', 'intermediate', 'advanced']) for (const mile of [360, 480, 720]) for (const race of [false, true]) {
      if (race && !/5k|10k|half|marathon/.test(goal)) continue;
      for (const c of cards(build(goal, { experience, mile, race }))) {
        const w = runWorkout(c)!; runs++;
        assert.equal(w.read, true, c.detail!);
        assert.ok(w.name.length <= 40, w.name);
        const whole = /Whole run about (\d+):00/.exec(c.detail!);
        if (!whole) continue;
        totals++;
        const steps = flatSteps(w.parts), all = steps.reduce((a, s) => a + s.secs!, 0), before = steps[steps.length - 2]!;
        // The card's total leaves out a rest that runs on into the cool down.
        const less = before.kind === 'rest' ? all - before.secs! : all;
        assert.ok([all, less].some((s) => Math.round(s / 60) === Number(whole[1])), c.detail + '\n' + all / 60);
      }
    }
    assert.ok(runs > 3500 && totals > 900, runs + ' runs, ' + totals + ' totals');
  });
  test('every run an injury leaves is read too, the second week back among them', () => {
    const unread = new Set<string>();
    for (const goal of GOALS) for (const injury of [{ region: 'knee', tier: 'workaround' }, { region: 'knee', tier: 'protect' }, { region: 'ankle', tier: 'workaround' }, { region: 'knee', tier: 'workaround', halfstep: true }]) {
      for (const experience of ['beginner', 'advanced']) for (const c of cards(build(goal, { injury, experience }))) if (!runWorkout(c)!.read) unread.add(c.subtype!);
    }
    // P-HURTRUNS (v1.16.0): a race plan runs its own first speed day that week, whole, so the cut fartlek no word could read is gone.
    assert.deepStrictEqual([...unread], []);
  });
});

// ── The stand-in ─────────────────────────────────────────────────────────────────────────────────────────────────
const DAY = 86400000;
const num = (iso: string): number => Date.parse(iso + 'T00:00:00Z') / DAY, iso = (n: number): string => new Date(n * DAY).toISOString().slice(0, 10);
const dashed = (n: number): string => String(n).replace(/^(\d{4})(\d\d)(\d\d)$/, '$1-$2-$3');
const endOf = (start: string, weeks: number): string => { const n = num(start), dow = (new Date(n * DAY).getUTCDay() + 6) % 7; return iso(n - dow + weeks * 7 - 1); };
interface Held { id: string; name: string; start: string; weeks: number; days: Map<string, CorosCourse>; running: boolean; editable: boolean }
type PlanArgs = { planInfo: { planId?: string; planName?: string; planOverview?: string; planStartDate?: number; totalWeeks?: number }; phaseInfo?: { periodization: { startDate: number; endDate: number; durationWeeks: number }[] }; courseList?: (CorosCourse & { dayNo: number })[] };

class FakeCoros {
  plans: Held[] = [];
  calls: { name: string; args: PlanArgs }[] = [];
  today = '2027-01-04';
  down = false;
  deaf = false;
  private n = 100;
  writes(): string[] { return this.calls.filter((c) => c.name !== 'queryTrainingPlanLibrary').map((c) => c.name); }
  days(date: string): string[] { return this.plans.filter((p) => p.running).flatMap((p) => { const c = p.days.get(date); return c ? [c.courseName] : []; }); }
  private bad(s: CorosSection, inner = false): string | null {
    if (s.intervalGroup) {
      if (inner) return 'interval groups cannot nest';
      if (!s.repeats || s.repeats < 1 || s.repeats > 20 || s.targetType || s.intensityType) return 'bad group';
      return s.sets!.map((x) => this.bad(x, true)).find(Boolean) || null;
    }
    if (inner && s.sectionType !== 2 && s.sectionType !== 3) return 'only 2 and 3 inside sets';
    if (s.targetType === 4 ? s.targetValue !== undefined : !(Number.isInteger(s.targetValue) && s.targetValue! > 0)) return 'bad target';
    if (s.intensityType === 2 && !(s.intensityValueStart! >= 120 && s.intensityValueEnd! <= 1499)) return 'bad pace';
    return null;
  }
  private put(p: Held, list: PlanArgs['courseList'] = []): string | null {
    for (const c of list) {
      const date = iso(num(p.start) + c.dayNo);
      if (c.dayNo < 0 || date > endOf(p.start, p.weeks)) return 'dayNo out of range';
      if (!c.courseName || !c.courseDescription) return 'texts required';
      if (c.sportType === 4) { p.days.delete(date); continue; }
      const bad = c.sections.map((s) => this.bad(s)).find(Boolean);
      if (bad || !c.sections.length) return bad || 'no sections';
      const { dayNo: _, ...course } = c; p.days.set(date, course);
    }
    for (const d of [...p.days.keys()]) if (d > endOf(p.start, p.weeks)) p.days.delete(d);
    return [...p.days.keys()].some((d) => d > endOf(p.start, p.weeks - 1)) ? null : 'the final week must contain a workout';
  }
  private phase(a: PlanArgs, start: string, weeks: number): boolean {
    const x = a.phaseInfo?.periodization[0];
    return !!x && dashed(x.startDate) === start && dashed(x.endDate) === endOf(start, weeks) && x.durationWeeks === weeks;
  }
  tool(name: string, args: PlanArgs): string {
    this.calls.push({ name, args });
    if (name === 'queryTrainingPlanLibrary') {
      const run = this.plans.filter((p) => p.running);
      if (!run.length) return 'No in-progress training plans found (statusList omitted, server default [1]).';
      return 'Training Plan Library\n====\nPlans on this page: ' + run.length + '\n\n' + run.map((p, i) => `${i + 1}. ${p.name} [In progress] [mcp]\n   Plan ID: ${p.id}\n   Record role: execution\n   Editable via MCP: ${p.editable ? 'yes' : 'no'}\n   Dates: ${p.start} to ${endOf(p.start, p.weeks)}\n   Weeks: ${p.weeks}`).join('\n\n');
    }
    const i = args.planInfo;
    if (name === 'createTrainingPlan') {
      const start = dashed(i.planStartDate!), weeks = i.totalWeeks!;
      if (weeks < 4 || weeks > 16 || start < this.today || num(start) - num(this.today) > 14 || !i.planName || i.planName.length > 90 || !i.planOverview || !this.phase(args, start, weeks)) return 'refused: plan';
      const p: Held = { id: String(++this.n), name: i.planName, start, weeks, days: new Map(), running: true, editable: true };
      const bad = this.put(p, args.courseList);
      if (bad) return 'refused: ' + bad;
      this.plans.push(p);
      return 'Training plan saved and running.\nPlan ID: ' + p.id + '\nStart Day: ' + start + '\nWeeks: ' + weeks;
    }
    if (name === 'updateTrainingPlan') {
      const p = this.plans.find((x) => x.id === i.planId && x.running && x.editable);
      if (!p) return 'refused: not editable';
      const next: Held = { ...p, weeks: i.totalWeeks ?? p.weeks, name: i.planName ?? p.name, days: new Map(p.days) };
      if (next.weeks < 4 || next.weeks > 16 || endOf(p.start, next.weeks) < this.today || (next.weeks !== p.weeks && !this.phase(args, p.start, next.weeks))) return 'refused: length';
      const bad = this.put(next, args.courseList);
      if (bad) return 'refused: ' + bad;
      Object.assign(p, next);
      return 'Training plan updated successfully.\nUpdated days (dayNo): 1';
    }
    return 'Unknown tool';
  }
  deps(): CorosDeps {
    const kept = new Map([[COROS_ITEM, JSON.stringify({ access: 'A', refresh: 'R', until: 9e15 })]]);
    return {
      keys: { get: async (k) => kept.get(k) ?? null, set: async (k, v) => { kept.set(k, v); }, del: async (k) => { kept.delete(k); } },
      fetch: async (_url, init) => {
        if (this.down) throw new Error('offline');
        const m = JSON.parse(init!.body!) as { method: string; id: number; params: { name: string; arguments: PlanArgs } };
        const answer = m.method === 'tools/call' ? { content: [{ type: 'text', text: JSON.stringify(this.tool(m.params.name, m.params.arguments)) }] } : {};
        if (this.deaf && m.method === 'tools/call' && m.params.name === 'createTrainingPlan') throw new Error('cut off');
        return { status: 200, headers: { get: () => null }, text: async () => JSON.stringify({ jsonrpc: '2.0', id: m.id, result: answer }) };
      },
      open: async () => null, random: (n) => new Uint8Array(n), sha256: async () => '', now: () => 0,
    };
  }
}

/** A phone with a program that opens on Monday January 4, 2027, and a COROS beside it. */
function phone(goal: string, over: { race?: boolean; start?: string } = {}) {
  const store: StateStore = memoryStore(), coros = new FakeCoros(), d = coros.deps();
  const p = build(goal, over) as Built & SendProgram;
  p.id = 'prog_' + goal; p.name = goal.toUpperCase(); p.startDate = over.start || '2027-01-04';
  store.set('ia_active', p.id);
  let today = '2027-01-04';
  const at = (): number => new Date(today + 'T09:00:00').getTime();
  return {
    store, coros, prog: p, at,
    on: (day: string) => { today = day; coros.today = day; },
    sync: (turnOn = false, anyway = false, prog: SendProgram = p) => syncSend(d, store, prog, at(), turnOn, anyway),
    view: (prog: SendProgram = p) => sendView(store, prog, today),
    /** Every run ahead is on COROS on its own day, and nothing else is. */
    same: (prog: SendProgram = p) => {
      const want = new Map(runsAhead(store, prog, today).map((r) => [r.date, [r.course.courseName]]));
      for (let n = num(today); n < num(today) + 200; n++) assert.deepStrictEqual(coros.days(iso(n)), want.get(iso(n)) || [], iso(n));
      return want.size;
    },
  };
}

describe('Send to watch: a program put on COROS and kept in step', () => {
  test('nothing goes before the athlete\'s tap; then one plan holds every run on its day, and a second look sends nothing', async () => {
    const a = phone('run_half');
    assert.deepStrictEqual(a.view(), { kind: 'offer' });
    assert.deepStrictEqual(await a.sync(), { kind: 'ok' });
    assert.deepStrictEqual([a.coros.calls.length, a.store.get(SEND_KEY)], [0, null]);
    assert.deepStrictEqual(await a.sync(true), { kind: 'ok' });
    assert.deepStrictEqual([a.view(), a.coros.plans.length, a.coros.plans[0]!.name], [{ kind: 'on' }, 1, 'The Asylum · RUN_HALF']);
    assert.ok(a.same() > 40);
    await a.sync();
    assert.deepStrictEqual(a.coros.writes(), ['createTrainingPlan']);
    assert.equal(sendDue(a.store, a.prog, a.at()), false);
    assert.equal(/"A"|token|easy warm up/.test(a.store.get(SEND_KEY)!), false, 'no token and no card in what is kept');
  });
  test('a run moved to a rest day: those two days go, and no other', async () => {
    const a = phone('run_half');
    await a.sync(true);
    const wk = a.prog.weeks['2'] as Built['weeks'][string], from = Object.keys(wk).find((k) => wk[k]!.cardio && !wk[k]!.rest)!, to = Object.keys(wk).find((k) => wk[k]!.rest)!;
    wk[to] = { ...wk[from]! }; wk[from] = { rest: true };
    assert.equal(sendDue(a.store, a.prog, a.at()), true);
    await a.sync();
    assert.equal(a.coros.calls.filter((c) => c.name === 'updateTrainingPlan').map((c) => c.args.courseList!.length).join(), '2');
    a.same();
  });
  test('a run skipped is cleared, and put back when the skip is taken off', async () => {
    const a = phone('run_half');
    await a.sync(true);
    const wk = a.prog.weeks['1'] as Built['weeks'][string], key = Object.keys(wk).find((k) => wk[k]!.cardio?.type === 'run')!, n = a.same();
    const skip = (): void => skipDayPart(a.store, a.prog.id, 1, key, wk[key] as never, 'run', a.at());
    skip();
    await a.sync();
    assert.equal(a.same(), n - 1);
    skip();
    await a.sync();
    assert.equal(a.same(), n);
  });
  test('a skip taken back while COROS is being told of it (guards behaviour that must not change): the next look finds it, and COROS ends on the last tap', async () => {
    const a = phone('run_half');
    await a.sync(true);
    const wk = a.prog.weeks['1'] as Built['weeks'][string], key = Object.keys(wk).find((k) => wk[k]!.cardio?.type === 'run')!, n = a.same();
    const skip = (): void => skipDayPart(a.store, a.prog.id, 1, key, wk[key] as never, 'run', a.at());
    skip();
    const tool = a.coros.tool.bind(a.coros);
    a.coros.tool = (name, args) => { if (name === 'updateTrainingPlan') { a.coros.tool = tool; skip(); } return tool(name, args); };
    await a.sync();
    assert.equal(sendDue(a.store, a.prog, a.at()), true);
    await a.sync();
    assert.equal(a.same(), n);
    assert.equal(sendDue(a.store, a.prog, a.at()), false);
  });
  /** Every run of week 1 skipped, or brought back. */
  const skipWeek = (a: ReturnType<typeof phone>): void => {
    const wk = a.prog.weeks['1'] as Built['weeks'][string];
    for (const k of Object.keys(wk)) if (wk[k]!.cardio?.type === 'run') skipDayPart(a.store, a.prog.id, 1, k, wk[k] as never, 'run', a.at());
  };
  test('sent while the rest of this week is skipped: a run brought back lands on its day', async () => {
    const a = phone('run_half');
    a.on('2027-01-07');
    skipWeek(a);
    await a.sync(true);
    assert.equal(a.coros.plans[0]!.start, '2027-01-07');
    const n = a.same();
    skipWeek(a);
    assert.equal(sendDue(a.store, a.prog, a.at()), true);
    await a.sync();
    assert.ok(a.same() > n);
  });
  test('sent before the program starts with week 1 skipped: a run brought back lands on its day', async () => {
    const a = phone('run_half', { start: '2027-01-11' });
    skipWeek(a);
    await a.sync(true);
    const n = a.same();
    skipWeek(a);
    await a.sync();
    assert.ok(a.same() > n);
  });
  test('a run due before the running plan opens is not passed over in silence: the row asks for the plan to be exited, and the next one starts today', async () => {
    const a = phone('run_half');
    await a.sync(true);
    // As 1.9.1 left it: the same plan, opened on the Monday after.
    const s = readSend(a.store), late = '2027-01-11', p = a.coros.plans[0]!;
    p.start = late; for (const d of [...p.days.keys()]) if (d < late) p.days.delete(d);
    p.weeks--;
    a.store.set(SEND_KEY, JSON.stringify({ ...s, plans: [{ ...s.plans[0]!, start: late, weeks: p.weeks, sent: Object.fromEntries(Object.entries(s.plans[0]!.sent).filter(([d]) => d >= late)) }] }));
    await a.sync();
    assert.deepStrictEqual([a.view(), a.coros.writes()], [{ kind: 'blocked' }, ['createTrainingPlan']]);
    p.running = false; await a.sync();
    assert.deepStrictEqual(a.view(), { kind: 'offer' });
    await a.sync(true);
    a.same();
  });
  test('an injury that empties every week ahead is sent once, and then there is nothing more to send', async () => {
    const a = phone('run_half');
    await a.sync(true);
    for (const w of Object.values(a.prog.weeks as Built['weeks'])) for (const d of Object.values(w)) if (d.cardio?.type === 'run') d.cardio = null;
    await a.sync();
    const n = a.coros.writes().length;
    assert.equal(sendDue(a.store, a.prog, a.at()), false);
    await a.sync();
    assert.deepStrictEqual([a.coros.writes().length, a.view()], [n, { kind: 'on' }]);
  });
  test('COROS down on a change: nothing is lost, and the next look sends it', async () => {
    const a = phone('run_half');
    await a.sync(true);
    const wk = a.prog.weeks['3'] as Built['weeks'][string], key = Object.keys(wk).find((k) => wk[k]!.cardio?.type === 'run')!;
    wk[key]!.cardio = null; a.coros.down = true;
    assert.deepStrictEqual(await a.sync(), { kind: 'silent' });
    a.coros.down = false;
    await a.sync();
    a.same();
  });
  test('the plan made and its answer lost: the next tap takes it up, and never makes a second', async () => {
    const a = phone('run_half');
    a.coros.deaf = true;
    assert.deepStrictEqual(await a.sync(true), { kind: 'silent' });
    a.coros.deaf = false;
    assert.deepStrictEqual(a.view(), { kind: 'offer' });
    await a.sync(true);
    assert.equal(a.coros.plans.length, 1);
    a.same();
  });
  test('exited in COROS: the row goes back, and nothing is sent again until the athlete taps', async () => {
    const a = phone('run_half');
    await a.sync(true);
    a.coros.plans[0]!.running = false;
    await a.sync(); await a.sync();
    assert.deepStrictEqual([a.view(), readSend(a.store).on, a.coros.writes()], [{ kind: 'offer' }, false, ['createTrainingPlan']]);
    await a.sync(true);
    assert.equal(a.coros.plans.filter((p) => p.running).length, 1);
    a.same();
  });
  test('the marathon to a race, 18 weeks: 14 go now and 4 once their Monday is 14 days off', async () => {
    const a = phone('run_marathon', { race: true });
    assert.equal(a.prog.totalWeeks, 18);
    await a.sync(true);
    assert.deepStrictEqual(a.coros.plans.map((p) => [p.start, p.weeks]), [['2027-01-04', 14]]);
    assert.equal(sendDue(a.store, a.prog, a.at()), false);
    // The second opens Monday April 12: 14 days before is March 29.
    a.on('2027-03-28'); await a.sync();
    assert.equal(a.coros.plans.length, 1);
    a.on('2027-03-29'); await a.sync();
    assert.deepStrictEqual(a.coros.plans.map((p) => [p.start, p.weeks]), [['2027-01-04', 14], ['2027-04-12', 4]]);
    a.same();
    a.on('2027-04-14'); await a.sync();
    assert.deepStrictEqual(a.view(), { kind: 'on' });
    a.same();
  });
  test('a day moved in the marathon\'s first plan is seen at once, before the second plan exists', async () => {
    const a = phone('run_marathon', { race: true });
    await a.sync(true);
    const wk = a.prog.weeks['2'] as Built['weeks'][string], key = Object.keys(wk).find((k) => wk[k]!.cardio?.type === 'run')!;
    wk[key]!.cardio = null;
    assert.equal(sendDue(a.store, a.prog, a.at()), true);
    await a.sync();
    assert.deepStrictEqual(a.coros.writes(), ['createTrainingPlan', 'updateTrainingPlan']);
  });
  test('a program three weeks off waits, then goes by itself on the day the row named', async () => {
    const a = phone('run_10k', { start: '2027-01-25' });
    await a.sync(true);
    assert.deepStrictEqual([a.view(), a.coros.writes()], [{ kind: 'later', on: '2027-01-11' }, []]);
    a.on('2027-01-11'); await a.sync();
    assert.deepStrictEqual(a.view(), { kind: 'on' });
    a.same();
  });
  test('three weeks left: no button', () => {
    const a = phone('run_10k');
    a.on('2027-02-15');
    assert.deepStrictEqual(a.view(), { kind: 'none' });
  });
  test('another program that fits takes the same plan over, under its own name', async () => {
    const a = phone('run_half');
    await a.sync(true);
    a.on('2027-01-18');
    const b = build('run_10k') as Built & SendProgram;
    b.id = 'prog_b'; b.name = 'NEXT'; b.startDate = '2027-01-18'; a.store.set('ia_active', b.id);
    assert.equal(sendDue(a.store, b, a.at()), true);
    await a.sync(false, false, b);
    assert.deepStrictEqual([a.coros.plans.length, a.coros.plans[0]!.name, readSend(a.store).prog], [1, 'The Asylum · NEXT', 'prog_b']);
    a.same(b);
  });
  test('another program that does not fit asks for the old plan to be exited, and writes nothing', async () => {
    const a = phone('run_half');
    await a.sync(true);
    a.on('2027-02-15');
    const b = build('run_marathon', { race: true }) as Built & SendProgram;
    b.id = 'prog_b'; b.name = 'NEXT'; b.startDate = '2027-02-15'; a.store.set('ia_active', b.id);
    await a.sync(false, false, b);
    assert.deepStrictEqual([a.view(b), a.coros.writes()], [{ kind: 'blocked' }, ['createTrainingPlan']]);
    a.coros.plans[0]!.running = false;
    await a.sync(false, false, b);
    assert.deepStrictEqual(a.view(b), { kind: 'offer' });
  });
  test('a plan that is not ours over the same days is named, and sent beside only on the athlete\'s word', async () => {
    const a = phone('run_half');
    a.coros.plans.push({ id: '1', name: 'A Coach Plan', start: '2027-01-04', weeks: 8, days: new Map(), running: true, editable: false });
    assert.deepStrictEqual(await a.sync(true), { kind: 'other', name: 'A Coach Plan' });
    assert.deepStrictEqual([a.coros.writes(), a.view()], [[], { kind: 'offer' }]);
    assert.deepStrictEqual(await a.sync(true, true), { kind: 'ok' });
    assert.deepStrictEqual(a.view(), { kind: 'on' });
  });
});
