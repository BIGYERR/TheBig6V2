// The Expo app's Bugs tab, held to the old page's (tests/integration/native-bugs-tab.test.ts and the sweep of that
// name; MIGRATION.md phase 3, row 7, the second session; D261, D264, D289, D297 and D348, docs/decisions/data-backup.md
// and docs/decisions/night-mode.md). The walkers' freeze (MIGRATION.md section 6, decision 28): the tab on both apps
// over the same keys, then the same taps made on each, and what the page stored, drew and said after every tap is on
// the walk's tape (support/walk-tape.ts). This file makes the Expo app's taps alone.
//
//   the page   today's own handlers, run on the page of a test phone (support/native-bugs-tab-page.ts PageBugs).
//              Driven only under UPDATE_WALKS=page, where every comparison below is made live and recorded.
//   the beta   the Expo app's own reads and writes (frontends/native/src/bugs), the ones its screen calls, over its
//              own SQLite store.
//
// After every tap: the two stores hold each ia_ key equal, value for value, no family left out; the toasts raised
// are the same; the look drawn on is the same; the line under Your data and whether its question is up are the same;
// the bug report's line, its colour, its text and its button are the same.
//
// Where the two differ, by ruling, the walk says so and holds each side to it:
//   D348  from the cutover the file the app saves is today's file, byte for byte, name and kind included, and
//         each app reads the other's. A file IA Next saved before it (D297, the kind asylum-next-backup) is still
//         turned away by today's page, which keeps every key; the app reads it as today's page reads the same
//         file under today's kind.
//   The bug report's context names the app where today's names the browser (four of its eight lines); the other
//   four, and everything else the form is sent, are the same.
//
// THE VERSION IS THE RECORD'S. The backup file and the bug report name the app's version, and the page's was core's
// when the record was made (held equal then). The walk takes it from the tape, so the record repeats at every
// later release. Nothing here writes a key itself but to seed a look. The hand-typed values are in
// tests/unit/native-bugs-tab.test.ts.
import assert from 'node:assert/strict';
import { VERSION } from '@ia/core';
import type { StateStore } from '@ia/core/engine/state-store.ts';
import { BUG_STATUS } from '../../frontends/native/src/bugs/bug-report-model.ts';
import { BUGS_WORDS, type DataBlock, NEXT_KIND, betaContext, cancelLoad, choose, newDataBlock, readBackup, readLook } from '../../frontends/native/src/bugs/bugs-screen.ts';
import { BACKUP_TOASTS, type BugForm, firstScreen, loadIt, newBugForm, saveBackup, sendBug, setLook } from '../../frontends/native/src/bugs/bugs-writes.ts';
import type { DeckProgram } from '../../frontends/native/src/deck/deck-screen.ts';
import { currentWeek } from '../../frontends/native/src/this-week/week-readers.ts';
import { liveProgram, midnight } from '../../frontends/native/src/this-week/week-screen.ts';
import { held } from './native-pop-ups.ts';
import { sqliteTestStore } from './sqlite-kv.ts';
import type { PagePhone, Tape } from './walk-tape.ts';

const J = JSON.stringify;
const bump = (m: Record<string, number>, k: string, n = 1): void => { m[k] = (m[k] || 0) + n; };
const TODAYS_KIND = 'asylum-backup';
const TURNED_AWAY = 'That file is not an Asylum backup.';

/** What a walk compared, so a test can say each kind of tap was made and each kind of thing drawn. */
export interface BugsTally {
  looks: number; launches: number; saves: number; shareFails: number; picks: number; cancels: number; loads: number; refused: number; restarts: number;
  sends: number; crossed: number; checks: number;
  /** Each kind of thing the screen drew, counted where it was compared. */
  kinds: Record<string, number>;
  /** The keys a tap changed, by tap and family. */
  wrote: Record<string, number>;
}
export const bugsTally = (): BugsTally => ({
  looks: 0, launches: 0, saves: 0, shareFails: 0, picks: 0, cancels: 0, loads: 0, refused: 0, restarts: 0, sends: 0, crossed: 0, checks: 0, kinds: {}, wrote: {},
});

/** One answer of the form's stand-in: what the page's fetch and the beta's are handed back. */
export type FormAnswer = () => Promise<{ ok: boolean; json(): Promise<unknown> }>;
export const ANSWERS: Record<string, FormAnswer> = {
  sent: async () => ({ ok: true, json: async () => ({ success: true }) }),
  'no success': async () => ({ ok: true, json: async () => ({ success: false }) }),
  'not OK': async () => ({ ok: false, json: async () => ({ success: true }) }),
  'not JSON': async () => ({ ok: true, json: async () => { throw new Error('not JSON'); } }),
  'never arrives': async () => { throw new Error('offline'); },
};
/** A store that refuses its `n`th write from here on, once, as a full phone does. */
function refusing(store: StateStore, n: number): StateStore {
  let sets = 0;
  return { get: (k) => store.get(k), remove: (k) => store.remove(k), keys: () => store.keys(), set: (k, v) => { if (++sets === n) throw new Error('full'); store.set(k, v); } };
}
/** The kind a backup file's text names. */
const kindOf = (text: string): unknown => (JSON.parse(text) as { kind?: unknown }).kind;
/** The same file under the other kind, as text. */
const underKind = (text: string, kind: string): string => J({ ...(JSON.parse(text) as object), kind });

/** One request a Send made, as each side caught it at its stand-in for the form. */
interface Asked { url: string; init: { method: string; headers: Record<string, string> }; body: Record<string, string>; waiting: string }
/** What a Send left and asked, in the shape both sides are compared in. */
export interface SentShape {
  status: [string, string]; text: string; toasts: string[]; button: [string, boolean]; requests: number;
  /** The first request: the button and the line while it is out, where it is posted and how, its fields, the athlete's words, and of the context its lines by name with the two both apps share (the build and the program). */
  first: null | { waiting: string; url: string; how: string; fields: string[]; access_key: string | undefined; subject: string | undefined; from_name: string | undefined; words: string; lines: string[]; build: string | undefined; program: string | undefined };
}
/** What a Send left on one app, and the request it made, as the walk compares it. */
export function sentShape(status: [string, string], text: string, toasts: string[], button: [string, boolean], asked: Asked[]): SentShape {
  const a = asked[0];
  if (!a) return { status, text, toasts, button, requests: asked.length, first: null };
  const m = a.body['message'] || '', i = m.indexOf('\n\n— context —\n');
  const lines = m.slice(i + 2).split('\n');
  return {
    status, text, toasts, button, requests: asked.length,
    first: {
      waiting: a.waiting, url: a.url, how: J(a.init.method) + J(a.init.headers), fields: Object.keys(a.body), access_key: a.body['access_key'], subject: a.body['subject'], from_name: a.body['from_name'],
      // The same on both: the athlete's words, the lines by name, the build and the program. The beta's own, by design:
      // the time's stand-in aside, the three lines where today's names the browser, its window and the page's
      // address, and whether it is a browser's tab.
      words: m.slice(0, i), lines: lines.map((l) => l.split(':')[0]!), build: lines[1], program: lines[7],
    },
  };
}

/** The Bugs tab on the page of a test phone (support/native-bugs-tab-page.ts PageBugs). */
export interface PageBug {
  version(): string;
  block(): [string, boolean];
  look(): { mark: string; reads: unknown };
  setLook(to: string): void;
  launchLook(stored: string | null): void;
  save(): { how: string; toasts: string[]; shared: [string, string][] };
  saveFails(): string[];
  reads(text: string): string;
  pick(text: string | null): Promise<void>;
  pickKept(text: string | null): Promise<{ block: [string, boolean]; kept: boolean }>;
  cancel(): void;
  loadIt(refuseAt: number): { toasts: string[]; reloaded: boolean; sets: number };
  restart(): { phone: any; screen: string | undefined; progId: string | null };
  send(typed: string, answer: string): Promise<SentShape>;
}
/** The page's half, as these walks call it (support/native-bugs-tab-page.ts; null when the walk runs from its record). */
export interface BugsTabPage {
  pageBugs(P: any): PageBug;
  /** A phone on a set of keys, launched at an instant, its look read as a launch reads it. */
  phoneOn(keys: Record<string, string>, at: Date): any;
  /** Today's file of a phone's keys, as today's page saves it under a look. */
  todaysBackup(from: Keys, look: string): string;
  /** Each stretch of a program's standard history, as keys. */
  stretches(cfg: unknown, createdAt: string): Record<string, Keys>;
}
/** A walk's two sides: its tape and the page's half (null from the record). */
export interface Side { T: Tape; PAGE: BugsTabPage | null }
type Ph = PagePhone | null;

/** The Bugs tab, open on today's page (under UPDATE_WALKS=page) and in the Expo app, over the same keys. */
export class TwoBugs {
  /** The beta's side: the Your data block and the bug report as its screen holds them. */
  readonly block: DataBlock = newDataBlock();
  readonly form: BugForm = newBugForm();

  /** The page's phone: null from the record. */
  readonly P: Ph;
  readonly store: StateStore;
  /** The program the beta's launch handed back, or none. */
  readonly grid: DeckProgram | null;
  readonly T: BugsTally;
  readonly what: string;
  private readonly S: Side;
  private readonly tape: Tape;
  /** The tab on the page: null from the record. */
  private readonly PB: PageBug | null;
  private readonly now: Date;
  /** The version the page carried when the record was made, which the backup and the report name. */
  private readonly version: string;

  constructor(S: Side, P: Ph, store: StateStore, grid: DeckProgram | null, T: BugsTally, what: string) {
    this.S = S; this.P = P; this.store = store; this.grid = grid; this.T = T; this.what = what;
    this.tape = S.T;
    this.PB = S.PAGE ? S.PAGE.pageBugs(P) : null;
    this.now = new Date(this.tape.input('the instant', () => P!.ev('Date.now()') as number));
    this.version = this.tape.input('the version today\'s page carries', () => this.PB!.version());
    if (this.PB) assert.equal(this.version, VERSION, this.say('the page and core carry one version while the record is made'));
    this.same('as the tab opens');
    this.shows('as the tab opens', true, true);
  }

  private say(what: string): string { return this.what + ': ' + what; }

  /** Every ia_ key of the two stores, equal. */
  same(what: string): void {
    this.tape.sameStore(this.say(what) + ': the stores', held(this.store), () => this.P!.dump());
    this.T.checks++;
  }
  /**
   * What the tab shows, as one comparison: the line under Your data and whether its question is up; the look drawn
   * on (the page's mark on <html>, which the CSS draws from, against the beta's read of its store) and the look the
   * page reads.
   */
  private shows(what: string, block: boolean, look: boolean): void {
    const mine: Record<string, unknown> = {};
    const msg = this.block.message, ask = this.block.pending !== null, mark = readLook(this.store);
    if (block) mine['block'] = [msg, ask];
    if (look) mine['look'] = { mark, reads: mark };
    this.tape.same(this.say(what) + ': ' + [block ? 'the line under Your data and whether its question is up' : '', look ? 'the look drawn on and the look read' : ''].filter(Boolean).join(', '), mine,
      () => ({ ...(block ? { block: this.PB!.block() } : {}), ...(look ? { look: this.PB!.look() } : {}) }));
    // Counted once held equal.
    if (block) bump(this.T.kinds, 'block: ' + (msg === '' ? 'no line' : msg.replace(/^Backup from [A-Z][a-z]+ \d+\. /, 'Backup from a day. ').replace(/^\d+ programs?\./, 'N programs.').replace(/a day\. \d+ programs?\./, 'a day. N programs.')) + (ask ? ', asked' : ''));
    if (look) bump(this.T.kinds, 'look on: ' + mark);
  }
  /** What a tap stored, read from the Expo app's store, which the tap's check held equal to the page's. */
  private wrote(tap: string, pre: Record<string, string>): void {
    const post = held(this.store);
    const ids = Object.keys(post).concat(Object.keys(pre));
    const changed = [...new Set(ids)].filter((k) => (pre[k] ?? null) !== (post[k] ?? null)).map((k) => k.replace(/_prog_\d+$|_\d{6,}$/, '_<id>'));
    bump(this.T.wrote, tap + ' → ' + ([...new Set(changed)].sort().join(', ') || 'nothing'));
  }

  // ── Look ──────────────────────────────────────────────────────────────────────────────────────────────────
  /** A tap on a look's button (or any other value the page's setTheme might be handed). */
  look(to: string): void {
    const pre = held(this.store);
    if (this.PB) this.PB.setLook(to);
    setLook(this.store, to);
    this.same('look ' + to);
    this.shows('look ' + to, false, true);
    this.wrote('look ' + (to === 'day' || to === 'night' || to === 'auto' ? to : 'another word'), pre);
    this.T.looks++;
  }
  /** What a launch reads: the key as it might be stored, put on both, then the page's applyTheme against the beta's read. */
  launchLook(stored: string | null): void {
    if (this.PB) this.PB.launchLook(stored);
    if (stored === null) this.store.remove('ia_theme'); else this.store.set('ia_theme', stored);
    this.shows('a launch on a stored ' + J(stored), false, true);
    this.same('a launch on a stored ' + J(stored));
    this.T.launches++;
  }

  // ── Your data ────────────────────────────────────────────────────────────────────────────────────────────
  /**
   * Save a backup on both. Hands back the two files' texts, today's and the beta's, or null when the phone holds no
   * program and each says so. The app's file is today's, its name and every byte (D348), and each app is then
   * shown the other's file: each asks the same question of it.
   */
  save(): { page: string; beta: string } | null {
    const pre = held(this.store);
    const pg = this.PB ? this.PB.save() : null;
    const mine = saveBackup(this.store, this.version, this.now);
    this.same('Save a backup');
    assert.deepStrictEqual(held(this.store), pre, this.say('Save a backup stores nothing'));
    this.T.saves++;
    if (mine.how === 'empty') {
      // A save with no program: each says so, and no file is handed over.
      this.tape.same(this.say('a save with no program: how it ends, its toast, and no file handed over'), { how: 'empty', toasts: [mine.toast], shared: [] }, () => pg);
      bump(this.T.kinds, 'save: nothing to back up');
      return null;
    }
    assert.equal(mine.how, 'file', this.say('the beta\'s save makes a file'));
    // Today's save goes to the share sheet and is silent; the one file handed over is the app's, its name and every byte.
    this.tape.same(this.say('the save: to the share sheet, silent, and the file\'s name and text are today\'s, byte for byte'), { how: 'native', toasts: [], shared: [[mine.name, mine.text]] }, () => pg);
    assert.ok(mine.name.startsWith(TODAYS_KIND + '-'), this.say('and carries today\'s kind'));
    assert.equal((JSON.parse(mine.text) as Record<string, unknown>)['kind'], TODAYS_KIND, this.say('the app\'s file carries today\'s kind'));
    // Each app shown the other's file (D348): today's page asks its question of the app's file, in the app's words for it.
    const asked = newDataBlock();
    choose(asked, mine.text);
    assert.ok(asked.pending, this.say('the app asks about its own file'));
    assert.notEqual(asked.message, TURNED_AWAY);
    // A file IA Next saved before the cutover (D297): today's page still turns it away. The kind the page was shown
    // is compared with it, so the record holds which kind the page turned away.
    const next = underKind(mine.text, NEXT_KIND);
    this.tape.same(this.say('today\'s page reads the app\'s file as the app does, and turns the same file away under IA Next\'s kind'), { asked: asked.message, next: { kind: NEXT_KIND, says: TURNED_AWAY } },
      () => ({ asked: this.PB!.reads(mine.text), next: { kind: kindOf(next), says: this.PB!.reads(next) } }));
    assert.ok(readBackup(mine.text).ok, this.say('the app reads its own file, which is today\'s'));
    this.T.crossed++;
    bump(this.T.kinds, 'save: a file');
    return { page: mine.text, beta: mine.text };
  }
  /** The share sheet fails: today's toast, which is the beta's word for it. */
  saveFails(): void {
    this.tape.same(this.say('the toast of a share that failed'), [BACKUP_TOASTS.failed], () => this.PB!.saveFails());
    this.T.shareFails++;
  }

  /**
   * A file picked on both: its text, or null for one that cannot be read. `own` says the text is of IA Next's kind
   * (D297, still read after D348): today's page turns it away and changes nothing, and the beta reads it as the page reads the same file
   * under today's kind, which the page is then handed so its block stands where the beta's does.
   */
  async pick(text: string | null, what: string, own = false): Promise<void> {
    const pre = held(this.store);
    if (own) {
      const away = this.PB ? await this.PB.pickKept(text) : null;
      // The kind of the file the page was shown is compared with what it then did: the record holds which kind it turned away.
      this.tape.same(this.say(what) + ': today\'s page turns the beta\'s file away and keeps every key', { kind: kindOf(text!), block: [TURNED_AWAY, false], kept: true }, () => ({ kind: kindOf(text!), ...away! }));
      if (this.PB) await this.PB.pick(underKind(text!, TODAYS_KIND));
      bump(this.T.kinds, 'pick: the beta\'s own kind');
    } else if (this.PB) await this.PB.pick(text);
    choose(this.block, text);
    this.shows('picked, ' + what, true, false);
    this.same('picked, ' + what);
    assert.deepStrictEqual(held(this.store), pre, this.say('picked, ' + what + ': nothing is stored'));
    this.T.picks++;
  }
  cancel(): void {
    if (this.PB) this.PB.cancel();
    cancelLoad(this.block);
    this.shows('Cancel', true, false);
    this.same('Cancel');
    this.T.cancels++;
  }
  /**
   * Load it on both; `refuseAt` makes each phone refuse that write, once. Says whether the app starts afresh: the
   * page reloaded, the beta asked for its start. A refusal speaks the same toast on both and leaves every key.
   */
  loadIt(what: string, refuseAt = 0): boolean {
    const pre = held(this.store);
    const pg = this.PB ? this.PB.loadIt(refuseAt) : null;
    const r = loadIt(this.block, refuseAt ? refusing(this.store, refuseAt) : this.store);
    const msg = this.block.message, ask = this.block.pending !== null;
    this.tape.same(this.say(what) + ': whether the app starts afresh, the toast, the line under Your data and whether its question is up', { afresh: r.afresh, toasts: r.toast ? [r.toast] : [], block: [msg, ask] },
      () => ({ afresh: pg!.reloaded, toasts: pg!.toasts, block: this.PB!.block() }));
    bump(this.T.kinds, 'block: ' + (msg === '' ? 'no line' : msg.replace(/^Backup from [A-Z][a-z]+ \d+\. /, 'Backup from a day. ').replace(/^\d+ programs?\./, 'N programs.').replace(/a day\. \d+ programs?\./, 'a day. N programs.')) + (ask ? ', asked' : ''));
    this.same(what);
    if (refuseAt) {
      assert.deepStrictEqual(held(this.store), pre, this.say(what) + ': a refused load keeps every key');
      if (pg) assert.ok(pg.sets >= refuseAt, this.say(what) + ': the phone was asked for write ' + refuseAt);
      this.T.refused++;
    }
    this.wrote(r.afresh ? 'Load it' : refuseAt ? 'Load it, refused' : 'Load it, nothing waiting', pre);
    this.T.loads++;
    bump(this.T.kinds, 'load: ' + (r.afresh ? 'afresh' : r.toast ? 'refused' : 'nothing waiting'));
    return r.afresh;
  }
  /**
   * The start afresh: today's page launched again on the keys the load left, at the same instant, as its reload
   * launches it; the beta's start on its own store (the tab it opens on, then This Week's launch when it opens
   * there). The same first screen, the same look, the same keys after both launches. Hands back the two, open again.
   */
  restart(what: string): TwoBugs {
    const pg = this.PB ? this.PB.restart() : null;
    const tab = firstScreen(this.store, true);
    const grid = tab === 'week' ? liveProgram(this.store, this.now.getTime(), { overlay: () => {}, freeze: () => {}, rebuild: () => {} }) as unknown as DeckProgram : null;
    if (tab === 'week') assert.ok(grid, this.say(what) + ': This Week opens on a program');
    this.tape.same(this.say(what) + ': the first screen after the load, and the program This Week opens on', { tab, prog: grid ? grid.id : null },
      () => ({ tab: ({ screenWeek: 'week', screenHome: 'home' } as Record<string, string>)[pg!.screen || ''], prog: pg!.progId }));
    this.T.restarts++;
    bump(this.T.kinds, 'afresh: ' + tab);
    return new TwoBugs(this.S, pg ? pg.phone : null, this.store, grid, this.T, this.what + ', after ' + what);
  }

  // ── The bug report ────────────────────────────────────────────────────────────────────────────────────────
  /**
   * Send on both, the form stood in for by `answer` (none is asked when nothing is typed). The same line in the same
   * colour, the same text left in the field, the same toast, the same wait while it is out, and the same request but
   * for the four context lines that name the app.
   */
  async send(typed: string, answer: string): Promise<void> {
    const what = 'Send, ' + J(typed) + ', ' + answer;
    const reply = ANSWERS[answer]!;
    const pre = held(this.store);
    const theirs = this.PB ? await this.PB.send(typed, answer) : null;

    const mine: Asked[] = [];
    this.form.text = typed;
    const form = this.form, week = this.grid ? currentWeek(this.grid as never, midnight(this.now)) : 1;
    const toast = await sendBug(form,
      () => betaContext({ version: this.version, time: 'T', os: '26.0', engine: 'Hermes', swift: 'Swift answers.', width: 402, height: 874, program: this.grid as { name?: string; goal?: string; id?: string } | null, week }),
      (url, init) => {
        mine.push({ url, init, body: JSON.parse(init.body) as Record<string, string>, waiting: J([form.sending ? BUGS_WORDS.sending : BUGS_WORDS.send, form.sending, form.sending ? '0.6' : '1', form.status.text, form.status.color]) });
        return reply();
      }, () => {});

    const shape = sentShape([form.status.text, form.status.color], form.text, toast ? [toast] : [], [form.sending ? BUGS_WORDS.sending : BUGS_WORDS.send, form.sending], mine);
    this.tape.same(this.say(what) + ': the line and its colour, the text left in the field, the toast, the button, and the request', shape, () => theirs);
    if (shape.first) bump(this.T.kinds, 'report: ' + (String(shape.first.program).startsWith('program: none') ? 'no program' : 'a program'));
    const s = Object.entries(BUG_STATUS).find(([, v]) => v.text === form.status.text && v.color === form.status.color);
    bump(this.T.kinds, 'status: ' + (s ? s[0] : 'unknown') + (mine.length ? '' : ', nothing sent'));
    this.same(what);
    assert.deepStrictEqual(held(this.store), pre, this.say(what) + ': a report stores nothing');
    this.T.sends++;
  }
}

/** A phone as a walk is handed one: its keys, and the instant it is launched at. */
export interface Keys { keys: Record<string, string>; at: Date }
/** A phone's keys and instant, as the walk starts from them: the page's (`from`, under the page), whole on the tape. */
export function keysOn(T: Tape, label: string, from: () => Keys): Keys {
  return { keys: T.inputStore('the keys of ' + label, () => from().keys), at: new Date(T.input('the instant of ' + label, () => from().at.getTime())) };
}

/** Both apps on one set of keys, the beta launched as its app launches when a program opens, or with none. */
export function twoBugs(S: Side, from: Keys, T: BugsTally, what: string): TwoBugs {
  const pre = from.keys;
  const Q: Ph = S.PAGE ? S.PAGE.phoneOn(pre, from.at) : null;
  const store = sqliteTestStore();
  for (const [k, v] of Object.entries(pre)) store.set(k, v);
  const now = S.T.input('the instant both launch at', () => Q!.ev('Date.now()') as number);
  const grid = liveProgram(store, now, { overlay: () => {}, freeze: () => {}, rebuild: () => {} }) as unknown as DeckProgram | null;
  return new TwoBugs(S, Q, store, grid, T, what);
}

/** A backup file's text with its data changed. */
export function withData(text: string, change: (data: Record<string, string>) => Record<string, unknown>): string {
  const f = JSON.parse(text) as { data: Record<string, string> };
  return J({ ...f, data: change({ ...f.data }) });
}

/**
 * The whole tab worked through on both apps, from a phone that holds a program: every look, each way a report ends,
 * a save, every file the reader turns away, the question with Cancel and with a refused write, then four loads, each
 * followed by its start afresh: another phone's backup (`other`, today's file), the beta's own file of it, a file
 * whose programs are all archived, and a file with no program at all.
 */
export async function walkBugs(S: Side, from: Keys, other: string, T: BugsTally, what: string): Promise<void> {
  let B = twoBugs(S, from, T, what);
  for (const to of ['night', 'day', 'auto', 'night', 'night', 'dusk', 'day']) B.look(to);
  for (const stored of [null, 'day', 'night', 'dusk', '']) B.launchLook(stored);
  B.look('night');

  await B.send('', 'sent');
  await B.send('   \n ', 'sent');
  for (const answer of Object.keys(ANSWERS)) await B.send('  It broke.\nTwice.  ', answer);

  const saved = B.save();
  assert.ok(saved, what + ': a phone with a program saves a file');
  B.saveFails();

  const bad: [string, string | null][] = [
    ['not JSON', 'nope'], ['another app\'s JSON', '{}'], ['a list', '[]'], ['another kind', underKind(other, 'asylum')],
    ['a newer format', J({ ...(JSON.parse(other) as object), format: 2 })], ['an older format', J({ ...(JSON.parse(other) as object), format: 0 })],
    ['the beta\'s kind in a newer format', J({ ...(JSON.parse(other) as object), kind: NEXT_KIND, format: 2 })],
    ['a value that is not text', withData(other, (d) => ({ ...d, ia_active: 1 }))], ['a key that is not the app\'s', withData(other, (d) => ({ ...d, other: 'x' }))],
    ['no program list', withData(other, (d) => ({ ia_active: d['ia_active'] }))], ['a program list that is no list', withData(other, (d) => ({ ...d, ia_programs: '{}' }))],
    ['data that is a list', J({ ...(JSON.parse(other) as object), data: [] })], ['a file that cannot be read', null],
  ];
  for (const [name, text] of bad) {
    // The page of the "newer format under the beta's kind" is handed the same file under today's kind: the beta
    // reads its own kind through today's reader, so a newer file of its own is told apart as today's is.
    await B.pick(text, name, name.startsWith('the beta\'s kind'));
    assert.equal(B.loadIt('Load it after ' + name), false, what + ': nothing loads after ' + name);
  }

  await B.pick(other, 'another phone\'s backup');
  B.cancel();
  assert.equal(B.loadIt('Load it after Cancel'), false);
  await B.pick(other, 'another phone\'s backup, again');
  assert.equal(B.loadIt('Load it, the third write refused', 3), false);
  await B.pick(other, 'another phone\'s backup, a third time');
  await B.pick('nope', 'a bad file over a waiting one');
  assert.equal(B.loadIt('Load it after a bad file took the waiting one\'s place'), false);
  await B.pick(other, 'another phone\'s backup, a fourth time');
  assert.equal(B.loadIt('Load it'), true);
  B = B.restart('another phone\'s backup');

  // What the phone now holds, as a file IA Next saved before the cutover (D297's kind over the app's own save):
  // today's page turns it away, the app asks and loads.
  B.look('day');
  const own = B.save();
  assert.ok(own);
  B.look('night');
  await B.pick(underKind(own.beta, NEXT_KIND), 'the beta\'s own file', true);
  assert.equal(B.loadIt('Load it, the beta\'s own file'), true);
  B = B.restart('the beta\'s own file');
  await B.send('After a load.', 'sent');

  // A file whose every program is archived, its pointer still set: both open Programs, and both clear the pointer.
  const archived = withData(own.page, (d) => ({ ...d, ia_programs: J((JSON.parse(d['ia_programs']!) as object[]).map((p) => ({ ...p, archived: true }))) }));
  await B.pick(archived, 'a file whose programs are all archived');
  assert.equal(B.loadIt('Load it, all archived'), true);
  B = B.restart('a file whose programs are all archived');
  assert.equal(B.store.get('ia_active'), null, what + ': the pointer that led nowhere is gone');

  // A file with its programs and no pointer: both open Programs and write nothing.
  await B.pick(withData(own.page, (d) => { delete d['ia_active']; return d; }), 'a file with no pointer');
  assert.equal(B.loadIt('Load it, no pointer'), true);
  B = B.restart('a file with no pointer');

  // A file with an empty program list is a backup: one key left, Programs, nothing to save, a report with no program.
  await B.pick(J({ ...(JSON.parse(other) as object), data: { ia_programs: '[]' } }), 'a file with an empty program list');
  assert.equal(B.loadIt('Load it, an empty list'), true);
  B = B.restart('a file with an empty program list');
  assert.deepStrictEqual(Object.keys(held(B.store)), ['ia_programs']);
  assert.equal(B.save(), null);
  await B.send('Nothing here.', 'sent');
  B.look('night');
}

/**
 * Today's file of a phone, as today's page saves it with the look set to `look`: the file the walks load, which
 * they start from, so the tape holds it whole.
 */
export function todaysBackup(S: Side, from: Keys, look: string): string {
  return S.T.input('another phone\'s backup, as today\'s page saves it under the look ' + look, () => S.PAGE!.todaysBackup(from, look));
}

/**
 * A phone with nothing on it, on both apps: the looks, a report with no program, nothing to save, then another
 * phone's backup loaded, which opens This Week on its program under its look.
 */
export async function walkEmpty(S: Side, at: Date, other: string, T: BugsTally, what: string): Promise<void> {
  let B = twoBugs(S, { keys: {}, at }, T, what);
  for (const to of ['night', 'auto', 'day']) B.look(to);
  await B.send('Nothing on this phone yet.', 'sent');
  assert.equal(B.save(), null);
  await B.pick(other, 'a backup onto an empty phone');
  assert.equal(B.loadIt('Load it onto an empty phone'), true);
  B = B.restart('a backup onto an empty phone');
  await B.send('Loaded.', 'not OK');
}
