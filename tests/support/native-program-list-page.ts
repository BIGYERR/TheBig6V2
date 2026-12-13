// The page's half of the Expo app's Programs tab walk (tests/integration/native-program-list.test.ts and the sweep of
// that name; MIGRATION.md phase 3, row 5): the list, the goal sheet and the mile pencil on today's page, drawn through
// the Angular screens' own models handed the page's readers, as program-list.ts, goal-sheet.ts and mile-sheet.ts
// hand them, each tap made by today's own call.
//
// In the app three page functions this walk calls are an Angular screen's (CLAUDE.md, Engineering invariants):
// toggleProgCard is the list's own toggle, which the walk makes as that component does (the open set, then a draw);
// openMileSheet is the mile sheet's own open, made here as that component makes it (the lock judged by the model,
// else the draft set and the stored mile in the two fields); startRename ends in a focus the harness's field does not
// have, so the walk makes its first two steps.
//
// It goes with the old page (the walkers' freeze, MIGRATION.md section 6, decision 28). The Expo app's taps and the
// frozen walk are in support/native-program-list.ts, which calls this through its ProgramListPage only under
// UPDATE_WALKS=page, and compares what PageLists hands back on its tape. A walk not yet frozen takes twinAt from here.
import assert from 'node:assert/strict';
import { type GoalDraft, type GoalSheetView, goalSheetView } from '../../frontends/app/src/app/screens/goal-sheet/goal-sheet-model.ts';
import { mileField, mileLockFacts, mileLocked } from '../../frontends/app/src/app/screens/mile-sheet/mile-sheet-model.ts';
import { programDetail } from '../../frontends/app/src/app/screens/program-list/program-detail-model.ts';
import { programList } from '../../frontends/app/src/app/screens/program-list/program-list-model.ts';
import { iso } from './native-deck-swap.ts';
import { launchNow } from './native-this-week-page.ts';
import { Phone, at, life } from './stored-state.ts';

const J = JSON.stringify;
const plain = <T>(x: T): T => JSON.parse(J(x)) as T;

// ── The phones a walk is made on ─────────────────────────────────────────────────────────────────────────────────
/** A phone holding another's keys, launched at the same instant, or `days` later. */
export function twinAt(P: Phone, days = 0): Phone {
  const Q = new Phone();
  for (const [k, v] of Object.entries(P.dump())) Q.damage(k, v);
  return Q.launch(iso(new Date(launchNow(P).getTime() + days * 86400000)));
}
/** A phone holding another's keys, launched at a local date and time. */
export function twinOn(P: Phone, when: string): Phone {
  const Q = new Phone();
  for (const [k, v] of Object.entries(P.dump())) Q.damage(k, v);
  return Q.launch(when);
}
/** A phone with one program made the wizard's way at `createdAt`, its stored program edited by `edit` where given, then launched on the Wednesday of the week after. */
export function madePhone(cfg: unknown, createdAt: string, edit = ''): Phone {
  const P = new Phone().launch(createdAt);
  P.generate(cfg as never);
  if (edit) P.ev(`(function(){var ps=getPrograms();var p=ps[0];${edit};savePrograms(ps);})()`);
  return twinOn(P, at('2026-08-31', 9, '08:00'));
}
/** A phone at the end of the standard history of a program (support/stored-state.ts life). */
export function lifePhoneAtEnd(cfg: unknown, createdAt: string): Phone { return life(cfg as never, createdAt).phone; }
/** A second program beside a phone's own, made the wizard's way a day later (it is left active): the phone, and the two programs' ids. */
export function secondProgram(P: Phone, second: unknown, what: string): { phone: Phone; first: string; other: string } {
  const Q = twinAt(P, 1);
  const first: string = Q.ev('activeProgId');
  Q.generate(second as never);
  const other: string = Q.ev('activeProgId');
  assert.notEqual(other, first, what + ': a second program was made');
  return { phone: Q, first, other };
}
/** Two programs, the first an older one (its seed beside its config, not in it), the second active: the phone, the ids and that seed. */
export function olderProgram(firstCfg: unknown, secondCfg: unknown, createdAt: string): { phone: Phone; first: string; second: string; seed: number } {
  const Q = twinAt(madePhone(firstCfg, createdAt), 1);
  const first: string = Q.ev('activeProgId');
  const second = Q.generate(secondCfg as never) as unknown as string;
  const seed: number = Q.ev(`(function(){var ps=getPrograms();var p=ps[0];var s=p.cfg.seed;p.seed=s;delete p.cfg.seed;savePrograms(ps);return s;})()`);
  return { phone: twinAt(Q), first, second, seed };
}
/** The active program of a phone and the sports its config trains. */
export function activeSports(P: Phone): { id: string; sports: string[] } {
  return { id: P.ev('activeProgId') as string, sports: JSON.parse(P.ev('JSON.stringify((activeProg.cfg&&activeProg.cfg.cardioTypes)||[])')) as string[] };
}
/** The page's sentence and chips for an anchor, as its builders read one. */
export function anchorWords(P: Phone, a: unknown): { sentence: string; chips: unknown } {
  return { sentence: (P.ev('runAnchorSentence') as (x: unknown) => string)(a), chips: plain((P.ev('runAnchorChips') as (x: unknown) => unknown)(a)) };
}

// ── The Programs tab ─────────────────────────────────────────────────────────────────────────────────────────────
/** The list as the Angular ProgramList reads it from the page. */
function pageList(P: Phone): unknown {
  const call = (name: string, ...a: unknown[]): any => (P.ev(name) as (...x: unknown[]) => unknown)(...a);
  const all = call('getPrograms') as any[];
  const v = programList(all, { activeId: call('getActiveProgId'), openIds: P.ev('openProgIds'), editId: P.ev('editProgId'), confirmId: P.ev('confirmProgId'), confirmTier: P.ev('confirmTier') }, (k, s) => call('asyIcon', k, s));
  return plain({
    empty: v.empty,
    cards: v.cards.map((c) => {
      const p = all.find((x) => x.id === c.id);
      const s = call('progSelData', p);
      const paces = s.runAnchor ? { chips: call('runAnchorChips', s.runAnchor), sentence: call('runAnchorSentence', s.runAnchor) } : null;
      return { ...c, detail: programDetail(p.id, s, { dayNames: P.ev('_DAYF'), goalLabels: P.ev('_GOAL_LABELS') }, paces) };
    }),
  });
}
/** The goal sheet as the Angular GoalSheet draws it from the page's draft, and whether its switch takes a tap. */
function pageGoal(P: Phone): { view: GoalSheetView; ok: boolean } | null {
  const draft = plain(P.ev('_goalDraft')) as GoalDraft;
  const p = (P.ev('getPrograms()') as any[]).find((x) => x.id === draft.progId);
  if (!p) return null;
  const sport = draft.sport || '';
  const week: number = (P.ev('_goalCurWeek') as (x: unknown) => number)(p);
  const view = goalSheetView({
    draft, sportLabel: (P.ev('_CARDIO_LABELS') as Record<string, string>)[sport] || sport, current: (p.cfg && p.cfg.cardioGoals && p.cfg.cardioGoals[sport]) || null,
    path: p.cfg && p.cfg.primaryPath, choices: P.ev('CARDIO_GOALS_BY_TYPE')[sport] || [], excluded: P.ev('HYBRID_EXCLUDED_GOALS'), rank: P.ev('_GOAL_RANK'), needsInputs: P.ev('_GOAL_REQ_INPUTS'),
    started: !!p.startDate && week > 1, week,
  });
  return plain({ view, ok: !!P.ev('_goalInputsValid()') });
}

/** The Programs tab on today's page: what support/native-program-list.ts TwoLists drives through its PageList. `P` is a phone just launched. */
export class PageLists {
  private readonly P: Phone;
  constructor(P: Phone) {
    this.P = P;
    // What the launch queued (the day-after reminder, 600 ms on) is the launch's own, in both apps: it runs first.
    P.settle();
  }
  /** One tap: today's call, then the page's queued timers. The toasts it raised. */
  private tap(code: string): string[] {
    const P = this.P;
    P.settle();
    const t0 = P.toasts.length;
    P.ev(code); P.settle();
    return P.toasts.slice(t0);
  }
  /**
   * What stands after a tap: the list, what the page keeps between draws, the active program; the program in hand
   * where the walk asks for it (its id and its grid's JSON text, or none); the goal sheet where the walk holds it open.
   */
  shown(hand: boolean, goal: boolean): unknown {
    const P = this.P;
    const out: Record<string, unknown> = {
      list: pageList(P),
      kept: [[...(P.ev('openProgIds') as Set<string>)].sort(), P.ev('editProgId'), P.ev('confirmProgId'), P.ev('confirmTier')],
      active: P.ev('activeProgId'),
    };
    if (hand) { const live = P.prog; out['hand'] = { id: live ? live.id : null, weeks: live ? J(live.weeks) : null }; }
    if (goal) out['goal'] = pageGoal(P);
    return plain(out);
  }

  tab(screen: string): string[] { return this.tap(`tabGo(${J(screen)})`); }
  toggle(id: string): string[] { return this.tap(`(function(){var o=openProgIds;if(o.has(${J(id)}))o.delete(${J(id)});else o.add(${J(id)});renderProgList();})()`); }
  pencil(id: string): string[] { return this.tap(`_setEditProgId(${J(id)});renderProgList();`); }
  cancelRename(): string[] { return this.tap('cancelRename()'); }
  rename(id: string, typed: string): string[] { this.P.type('renameInput_' + id, typed); return this.tap(`commitRename(${J(id)})`); }
  askArchive(id: string): string[] { return this.tap(`askArchive(${J(id)})`); }
  askPurge(id: string): string[] { return this.tap(`askPurge(${J(id)})`); }
  cancel(): string[] { return this.tap('cancelConfirm()'); }
  setActive(id: string): string[] { return this.tap(`setActive(${J(id)})`); }
  archive(id: string): string[] { return this.tap(`archiveProg(${J(id)})`); }
  deleteForever(id: string): string[] { return this.tap(`deleteProg(${J(id)})`); }
  openGoal(progId: string, sport: string): string[] { return this.tap(`openGoalSheet(${J(progId)},${J(sport)})`); }
  pickGoal(id: string): string[] { return this.tap(`selectGoalOpt(${J(id)})`); }
  typeGoal(key: string, value: string): string[] { return this.tap(`_goalSetInput(${J(key)},${J(value)})`); }
  commitGoal(): string[] { return this.tap('commitGoalChange()'); }
  closeGoal(): string[] { return this.tap('closeGoalSheet()'); }
  /** A tap that calls nothing on the page (the mile pencil's, which is the Angular sheet's own open). */
  idle(): string[] { return this.tap('void 0'); }
  /** The mile pencil's tap as the Angular MileSheet makes it on the page: the lock's facts, or the draft set and the stored mile. */
  openMile(progId: string): unknown {
    const P = this.P;
    const p = (P.ev('getPrograms()') as any[]).find((x) => x.id === progId);
    if (!p) return null;
    const tw = p.totalWeeks || 6;
    const week: number = (P.ev('_goalCurWeek') as (x: unknown) => number)(p);
    if (mileLocked(week, tw)) {
      return plain({ kind: 'lock', facts: mileLockFacts(p.cfg?.raceDate, week, tw, {
        countdown: (i) => (P.ev('raceCountdown') as (x: string) => any)(i), words: (cd) => (P.ev('raceCountdownWords') as (x: unknown) => any)(cd), day: (i) => (P.ev('_fmtStartDay') as (x: string, y: boolean) => string)(i, true),
      }) });
    }
    const g = p.cfg?.cardioGoals?.run || {};
    P.IA.ctx['__mileDraft'] = { progId };
    P.ev('_mileDraft=__mileDraft');
    return { kind: 'edit', progId, mins: mileField(g.mileBestMins), secs: mileField(g.mileBestSecs) };
  }
  commitMile(mins: string, secs: string): string[] { this.P.type('mileSheetMins', mins); this.P.type('mileSheetSecs', secs); return this.tap('commitMileChange()'); }
  closeMile(): string[] { return this.tap('closeMileSheet()'); }
}
/** The Programs tab on the page of a test phone just launched (ProgramListPage.pageLists). */
export function pageLists(P: Phone): PageLists { return new PageLists(P); }
