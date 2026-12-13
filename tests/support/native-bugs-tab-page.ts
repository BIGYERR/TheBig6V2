// The page's half of the Expo app's Bugs tab walk (tests/integration/native-bugs-tab.test.ts and the sweep of that
// name; MIGRATION.md phase 3, row 7, the second session; D261, D264, D289, D297 and D348): the tab on today's page,
// each tap made by today's own handler.
//
//   the page   today's own handlers, run on the page of a test phone (support/stored-state.ts): setTheme and what a
//              launch reads of it, saveBackup with the iOS app's share sheet stood in for, backupFileChosen,
//              backupCancel and backupLoadIt with the page's own block watched, the reload counted, and submitBug
//              over a stand-in for the form (no report is ever sent). After a load the page is launched again on
//              the keys the load left, as its reload launches it.
//
// It goes with the old page (the walkers' freeze, MIGRATION.md section 6, decision 28). The Expo app's taps and the
// frozen walk are in support/native-bugs-tab.ts, which calls this through its BugsTabPage only under
// UPDATE_WALKS=page, and compares what PageBugs hands back on its tape. The tests of today's page itself
// (tests/integration/native-bugs-tab-page.test.ts) take a phone's keys and today's backup from here.
import { ANSWERS, type Keys, type SentShape, sentShape } from './native-bugs-tab.ts';
import { iso } from './native-deck-swap.ts';
import { launchNow } from './native-this-week-page.ts';
import { Phone, life } from './stored-state.ts';

const J = JSON.stringify;
const tick = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

/** An element of the page, as far as submitBug reads and changes one. */
interface PageEl { value: string; textContent: string; disabled: boolean; style: Record<string, string> }
const pageEl = (text = ''): PageEl => ({ value: '', textContent: text, disabled: false, style: {} });

/** The Bugs tab on today's page: what support/native-bugs-tab.ts TwoBugs drives through its PageBug. */
export class PageBugs {
  /** Each line its block showed, each reload, each file handed to the share sheet, its elements. */
  private readonly shown: [string, boolean][] = [];
  private readonly reloads: number[] = [];
  private readonly shared: [string, string][] = [];
  private shareFails = false;
  private readonly els: Record<string, PageEl> = { bugText: pageEl(), bugStatus: pageEl(), bugSubmit: pageEl('Send Bug Report') };
  private readonly P: Phone;

  constructor(P: Phone) {
    this.P = P;
    const ctx = P.IA.ctx as Record<string, unknown>;
    // Recorded by this file's own functions: an array made inside the page is the page's realm's, and never deeply
    // equal to one made here.
    ctx['__bugs'] = { show: (m: unknown, a: unknown) => { this.shown.push([String(m), !!a]); }, reload: () => { this.reloads.push(1); } };
    P.ev('_backupShow=(function(o){return function(m,a){__bugs.show(m,a);return o.apply(this,arguments);};})(_backupShow);');
    P.ev('location.reload=function(){__bugs.reload();};');
    // The iOS app's share sheet (window.iaIsland.share): the file it is handed, then its success or its failure.
    (P.IA.window as Record<string, unknown>)['iaIsland'] = {
      share: (name: string, text: string, ok: () => void, fail: () => void) => { this.shared.push([String(name), String(text)]); (this.shareFails ? fail : ok)(); },
    };
    const doc = (P.IA.window as { document: { getElementById(id: string): unknown } }).document, base = doc.getElementById;
    doc.getElementById = (id: string) => this.els[id] ?? base(id);
  }

  /** The version the page carries (its ia-version meta), which its backup and its bug report name. */
  version(): string { return String(this.P.ev('IA_VERSION')); }
  /** The line under Your data as last shown, and whether its question is up. */
  block(): [string, boolean] { return this.shown[this.shown.length - 1] || ['', false]; }
  /** The look drawn on (the page's mark on <html>, which the CSS draws from), and the look the page reads. */
  look(): { mark: string; reads: unknown } {
    return { mark: (this.P.ev("document.documentElement.getAttribute('data-theme')") as string | null) || 'auto', reads: this.P.ev('getTheme()') };
  }
  setLook(to: string): void { this.P.ev(`setTheme(${J(to)});`); }
  /** What a launch reads: the key as it might be stored, then the page's applyTheme. */
  launchLook(stored: string | null): void { this.P.damage('ia_theme', stored); this.P.ev('applyTheme();'); }

  // ── Your data ────────────────────────────────────────────────────────────────────────────────────────────
  /** Save a backup: how the page's save ended, its toasts, and each file it handed to the share sheet. */
  save(): { how: string; toasts: string[]; shared: [string, string][] } {
    const t0 = this.P.toasts.length, n0 = this.shared.length;
    this.shareFails = false;
    const how = this.P.ev('saveBackup()') as string;
    return { how, toasts: this.P.toasts.slice(t0), shared: this.shared.slice(n0) };
  }
  /** The share sheet fails: the toasts. */
  saveFails(): string[] {
    const t0 = this.P.toasts.length;
    this.shareFails = true;
    this.P.ev('saveBackup()');
    this.shareFails = false;
    return this.P.toasts.slice(t0);
  }
  /** The page's line for a file's text (backupMessage over its own reader). */
  reads(text: string): string { return this.P.ev(`backupMessage(readBackup(${J(text)}))`) as string; }
  /** A file picked: its text, or null for one that cannot be read. */
  async pick(text: string | null): Promise<void> {
    (this.P.IA.ctx as Record<string, unknown>)['__in'] = { files: [{ text: () => (text === null ? Promise.reject(new Error('unreadable')) : Promise.resolve(text)) }] };
    this.P.ev('backupFileChosen(__in)');
    await tick(); await tick();
  }
  /** A file picked that the page turns away: its block then, and whether every key was kept. */
  async pickKept(text: string | null): Promise<{ block: [string, boolean]; kept: boolean }> {
    const pre = J(this.P.dump());
    await this.pick(text);
    return { block: this.block(), kept: J(this.P.dump()) === pre };
  }
  cancel(): void { this.P.ev('backupCancel()'); }
  /** Load it; `refuseAt` makes the phone refuse that write, once. The toasts, whether the page reloaded, and how many writes it was asked for. */
  loadIt(refuseAt: number): { toasts: string[]; reloaded: boolean; sets: number } {
    const t0 = this.P.toasts.length, r0 = this.reloads.length;
    const ls = this.P.IA.localStorage, set = ls.setItem;
    let sets = 0;
    if (refuseAt) ls.setItem = (k: string, v: string) => { if (++sets === refuseAt) throw new Error('full'); set.call(ls, k, v); };
    this.P.ev('backupLoadIt()');
    ls.setItem = set;
    return { toasts: this.P.toasts.slice(t0), reloaded: this.reloads.length === r0 + 1, sets };
  }
  /**
   * The start afresh: today's page launched again on the keys the load left, at the same instant, as its reload
   * launches it. The phone, the first screen it showed, and the program it then holds.
   */
  restart(): { phone: Phone; screen: string | undefined; progId: string | null } {
    const now = launchNow(this.P);
    const Q = new Phone();
    for (const [k, v] of Object.entries(this.P.dump())) Q.damage(k, v);
    Q.launch(iso(now), { init: false });
    const seen: string[] = [];
    (Q.IA.ctx as Record<string, unknown>)['__seen'] = (id: unknown) => { seen.push(String(id)); };
    Q.ev('showScreen=(function(o){return function(id){__seen(id);return o.apply(this,arguments);};})(showScreen);');
    // The page's own start reads the look as it loads; here the keys arrive after the script has run.
    Q.ev('applyTheme();init();');
    return { phone: Q, screen: seen[seen.length - 1], progId: Q.prog ? (Q.prog as { id: string }).id : null };
  }

  // ── The bug report ────────────────────────────────────────────────────────────────────────────────────────
  /** Send, the form stood in for by `answer`: what the page showed afterwards, and the request it made, in the shape the walk compares. */
  async send(typed: string, answer: string): Promise<SentShape> {
    const reply = ANSWERS[answer]!;
    const t0 = this.P.toasts.length;
    const asked: { url: string; init: { method: string; headers: Record<string, string> }; body: Record<string, string>; waiting: string }[] = [];
    const el = this.els;
    el['bugText']!.value = typed;
    (this.P.IA.ctx as Record<string, unknown>)['fetch'] = (url: string, init: { method: string; headers: Record<string, string>; body: string }) => {
      asked.push({ url, init, body: JSON.parse(init.body) as Record<string, string>, waiting: J([el['bugSubmit']!.textContent, el['bugSubmit']!.disabled, el['bugSubmit']!.style['opacity'], el['bugStatus']!.textContent, el['bugStatus']!.style['color']]) });
      return reply();
    };
    await (this.P.ev('submitBug()') as Promise<void>);
    await tick();
    return sentShape([el['bugStatus']!.textContent, el['bugStatus']!.style['color']!], el['bugText']!.value, this.P.toasts.slice(t0), [el['bugSubmit']!.textContent, el['bugSubmit']!.disabled], asked);
  }
}
/** The Bugs tab on the page of a test phone (BugsTabPage.pageBugs). */
export function pageBugs(P: Phone): PageBugs { return new PageBugs(P); }

// ── The phones a walk is made on ─────────────────────────────────────────────────────────────────────────────────
/** A phone on a set of keys, launched at an instant, its look read as a launch reads it. */
export function phoneOn(keys: Record<string, string>, at: Date): Phone {
  const Q = new Phone();
  for (const [k, v] of Object.entries(keys)) Q.damage(k, v);
  Q.launch(iso(at));
  Q.ev('applyTheme();');
  return Q;
}
/** A phone as a walk is handed one: its keys, and the instant it is launched at. */
export const keysOf = (P: Phone): Keys => ({ keys: P.dump(), at: launchNow(P) });
/**
 * Today's file of a phone, as today's page saves it with the look set to `look`: the file the walks load. The keys
 * are a copy's, so the phone it is made from is left as it was.
 */
export function todaysBackup(from: Keys, look: string): string {
  const Q = new Phone();
  for (const [k, v] of Object.entries(from.keys)) Q.damage(k, v);
  Q.launch(iso(from.at));
  return Q.ev(`setTheme(${J(look)});JSON.stringify(backupSnapshot())`) as string;
}
const walked = new Map<string, Record<string, Keys>>();
/** Each stretch of a program's standard history, as keys a walk is handed. Each history is walked once for a file. */
export function stretches(cfg: unknown, createdAt: string): Record<string, Keys> {
  const id = J(cfg) + createdAt;
  let out = walked.get(id);
  if (!out) {
    const made: Record<string, Keys> = {};
    life(cfg as never, createdAt, undefined, (stage, P) => { made[stage] = keysOf(P); });
    walked.set(id, out = made);
  }
  return out;
}
