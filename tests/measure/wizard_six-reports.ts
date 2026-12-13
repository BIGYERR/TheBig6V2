// wizard: the six wizard reports of handoff section 12, measured again against the code as it stands (Post-v0.263.0,
// chat/wizard-rulings). Read-only (measure): no ruling, no fix. tests/measure/native-wizard_today.md and
// tests/measure/native-wizard_cardio-goals.md are the first measures; both were run again on this tree first and wrote
// their files the same to the byte, so their numbers stand and are not measured twice here. This adds what they did
// not count: every run goal of each path with the race date left as the step draws it, what a built program then
// carries into the screens that read its race date, the after picture of the same walks with no race date, what the
// stored config keeps of the seed and who reads it, the count and the bar on each path, and every date field of both
// apps and how its value is set.
//
// Usage: cd tests && node --no-warnings --import ./measure/native-deck-popups_resolve.mjs measure/wizard_six-reports.ts
//        (writes tests/measure/wizard_six-reports.md)
process.env['TZ'] = 'America/New_York';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { REPO } from '../support/app.ts';
import { PROGRAMS } from '../support/programs.ts';
import { Phone } from '../support/stored-state.ts';
import { runsLife } from '../support/native-progress-page.ts';

const out: string[] = [];
const NOW = '2026-08-29T09:00:00';   // a Saturday, the day the first measures walked on
const TODAY = NOW.slice(0, 10);
const say = (s = ''): void => { out.push(s); };
const J = JSON.stringify;
type Tally = Record<string, number>;
const bump = (T: Tally, k: string, n = 1): void => { T[k] = (T[k] || 0) + n; };
const table = (T: Tally, head: string, of = 'Count'): void => {
  say('| ' + head + ' | ' + of + ' |'); say('|---|---|');
  for (const k of Object.keys(T).sort()) say('| ' + k + ' | ' + T[k] + ' |');
  say();
};
const txt = (h: unknown): string => String(h || '').replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const src = (rel: string): string => readFileSync(join(REPO, rel), 'utf8');

// ── The walker (the cardio goals measure's, cut to what this one taps) ──────────
const IN_BODY = ['raceDateInput', 'raceDateFeedback', 'paceFeasLine', 'paceDisplayLine', 'progLenLine', 'swimPaceLine', 'mileAdvisory', 'swimAdvisory', 'startResolve', 'sumStartDate', 'wizStartDate'];
class Wiz {
  readonly P: Phone;
  overlays: { innerHTML: string }[] = [];
  private base: (id: string) => any;
  constructor(P: Phone) {
    this.P = P;
    const doc = P.IA.window['document'];
    const base = this.base = doc.getElementById;
    P.IA.ctx['__renders'] = 0;
    P.ev('renderWizardStep=(function(o){return function(){__renders++;return o.apply(this,arguments);};})(renderWizardStep)');
    let seen = -1;
    doc.getElementById = (id: string) => {
      if (!IN_BODY.includes(id)) return base(id);
      const body = String(base('wizardBody').innerHTML || '');
      const n: number = P.ev('__renders');
      if (n !== seen) {
        seen = n;
        for (const x of IN_BODY) {
          const m = new RegExp('<(\\w+)[^>]*\\bid="' + x + '"[^>]*>').exec(body);
          if (!m) continue;
          const el = base(x), tag = m[0];
          const val = /\bvalue="([^"]*)"/.exec(tag); if (val) el.value = val[1];
          const disp = /display:\s*(\w+)/.exec(tag); el.style.display = disp ? disp[1] : '';
          if (m[1] !== 'input') {
            const rest = body.slice(m.index + tag.length), inner = rest.slice(0, rest.indexOf('</' + m[1] + '>'));
            el.innerHTML = inner; el.textContent = inner.replace(/<[^>]+>/g, '');
          }
        }
      }
      return new RegExp('\\bid="' + id + '"').test(body) ? base(id) : null;
    };
    const add = doc.body.appendChild;
    doc.body.appendChild = (x: { innerHTML: string }) => { this.overlays.push(x); return add.call(doc.body, x); };
  }
  get body(): string { return String(this.base('wizardBody').innerHTML || ''); }
  get draft(): any { return JSON.parse(this.P.ev('JSON.stringify(WD)')); }
  get step(): string { return ['primary', 'profile', 'equipment', 'cardio_goal', 'lifting_focus', 'days', 'name'][this.P.ev('wizardStep') as number]!; }
  handlers(attr: string): string[] { return [...this.body.matchAll(new RegExp('\\b' + attr + '="([^"]*)"', 'g'))].map((m) => m[1]!); }
  tap(part: string): void {
    const hits = this.handlers('onclick').filter((h) => h.includes(part));
    if (hits.length !== 1) throw new Error('tap "' + part + '": ' + hits.length + ' controls on ' + this.step);
    this.P.ev(hits[0]!);
  }
  can(part: string): boolean { return this.handlers('onclick').some((h) => h.includes(part)); }
  type(sport: string, key: string, v: string): void {
    const f = [...this.body.matchAll(/<input type="number"[^>]*>/g)].map((m) => m[0]).filter((t) => t.includes("cardioGoals['" + sport + "']." + key + '=this.value'));
    if (f.length !== 1) throw new Error('field ' + sport + '.' + key + ': ' + f.length + ' on the step');
    this.P.IA.ctx['__v'] = v;
    this.P.ev('(function(){' + (/\boninput="([^"]*)"/.exec(f[0]!) || [])[1] + '}).call({value:__v})');
  }
  next(): void { this.P.ev('wizardNext()'); }
  goals(sport: string): { id: string; label: string }[] {
    return [...this.body.matchAll(/onclick="setCardioGoal\('(\w+)','(\w+)'\)">\s*<div class="goal-option-label">([^<]*)</g)].filter((m) => m[1] === sport).map((m) => ({ id: m[2]!, label: m[3]! }));
  }
  static open(path: string, P?: Phone): Wiz {
    const w = new Wiz(P || fresh());
    w.P.ev('startWizard()');
    w.tap("WD.primaryPath='" + path + "'");
    w.next(); w.next(); w.next();
    if (path !== 'body' && w.step !== 'cardio_goal') throw new Error('not on the cardio goals: ' + w.step);
    return w;
  }
  /** Continue to the name step, Generate, and Build on the pop-up when one is raised. Returns the refusal, or ''. */
  generate(): string {
    while (this.step !== 'name') this.next();
    const t0 = this.P.toasts.length, o0 = this.overlays.length;
    this.next();
    if (this.overlays.length > o0) this.P.ev("document.getElementById('confirmGenBtn').onclick()");
    if (this.P.toasts.length > t0) return this.P.toasts[t0]!;
    this.P.settle();
    return '';
  }
}
const fresh = (at = NOW): Phone => { const P = new Phone().launch(at); P.settle(); return P; };
const PACE_FILL: [string, string][] = [['targetDist', '1.5'], ['targetMins', '10'], ['targetSecs', '30'], ['baselineDist', '2'], ['mileBestMins', '9'], ['mileBestSecs', '0']];

say('# The wizard\'s six reports, measured again (measure, before the rulings)');
say();
say('Written by `cd tests && node --no-warnings --import ./measure/native-deck-popups_resolve.mjs measure/wizard_six-reports.ts` (read-only). Zone America/New_York; the phone\'s day is Saturday ' + TODAY + '. The first measures, `tests/measure/native-wizard_today.md` and `tests/measure/native-wizard_cardio-goals.md`, were run again on this tree before this one and wrote their files the same to the byte: every number in them stands against the code as it is now. Every walk here is by the page\'s own handlers, read out of the markup it wrote, on a phone of its own.');
say();

// ── 1 and 2. A race date of today, by taps ─────────────────────────────────────
say('## 1 and 2. A race date of today: every run goal of each path, the race date left as the step draws it');
say();
const R: string[] = [];
const C1: Tally = {};
let walks1 = 0;
for (const path of ['event', 'both']) {
  const probe = Wiz.open(path); probe.tap("toggleCardioTypeSport('run')");
  const goals = probe.goals('run');
  for (const g of goals) for (const variant of ['as drawn', 'no race date']) {
    const w = Wiz.open(path);
    w.tap("toggleCardioTypeSport('run')"); w.tap("setCardioGoal('run','" + g.id + "')");
    if (g.id === 'run_pace_goal') for (const [k, v] of PACE_FILL) w.type('run', k, v);
    const d0 = w.draft;
    const control = /id="raceDateInput"/.test(w.body);
    const lenLine = txt((/id="progLenLine">([\s\S]*?)<\/span>/.exec(w.body) || [])[1] || '');
    if (variant === 'no race date') {
      if (path === 'event') w.tap('WD.eventTargeted=false');
      else w.P.ev("WD.eventTargeted=false;WD.raceDate='';WD.raceDateWeeks=null;");   // no control draws this on the hybrid path: set as the race path's button sets it
    }
    const refused = w.generate(); walks1++;
    if (refused) { R.push('| ' + (path === 'event' ? 'Race / Event' : 'Hybrid') + ' | ' + g.label + ' | ' + variant + ' | refused: ' + refused + ' | | | | | |'); continue; }
    const prog = w.P.prog, cfg = prog.cfg || {};
    const weeks = Object.keys(prog.weeks || {}).length;
    const al = w.P.ev('JSON.stringify(progAlignment(activeProg))');
    const sel = w.P.ev('JSON.stringify(progSelData(activeProg))');
    const s = JSON.parse(sel || '{}');
    const open = al && al !== 'null' ? JSON.parse(al).openWeek : null;
    const taper = Object.values(prog.weeks || {}).filter((wk) => /taper/i.test(J(wk))).length;
    const today = variant === 'as drawn' && d0.raceDate === TODAY && d0.eventTargeted;
    if (variant === 'as drawn') bump(C1, (path === 'event' ? 'race path' : 'hybrid path') + ': ' + (today ? 'built from a race date of today' : 'built with no race date'));
    R.push('| ' + (path === 'event' ? 'Race / Event' : 'Hybrid') + ' | ' + g.label + ' | ' + variant + ' | ' + (variant === 'as drawn' ? (d0.raceDate || 'none') + ', `eventTargeted` ' + d0.eventTargeted + (control ? ', field on the step' : ', no field on the step') : 'none') +
      ' | ' + lenLine.replace(/^Program length: /, '') + ' | ' + weeks + ' from ' + prog.startDate + (open ? ', opens in week ' + open : '') + (cfg._testWeek ? ', `_testWeek` ' + cfg._testWeek : '') +
      ' | ' + taper + ' | ' + (cfg.raceDate || 'none') + ' | ' + (al && al !== 'null' ? 'shown' : 'not shown') + ' | ' + (s.raceStr ? s.raceStr + (s.raceOut ? ', ' + J(s.raceOut) : '') : 'none') + ' |');
  }
}
say(walks1 + ' walks: each run goal each path offers, each picked alone (Hit a Pace / Time Goal with its six fields typed), once with the race date as the step draws it and once with none. On the race path "none" is its own button (Just building fitness); the hybrid path draws no such control, so there it is set in the draft as that button sets it (`eventTargeted` false, no date): the after picture, reached by no tap today.');
say();
say('| Path | Goal | Race date | The draft at the cardio goals | The length line | Built: weeks, start, open week, test week | Weeks whose text names a taper | Stored `cfg.raceDate` | This Week\'s race date control (`progAlignment`) | The program card\'s race (`progSelData`) |');
say('|---|---|---|---|---|---|---|---|---|---|');
for (const r of R) say(r);
say();
table(C1, 'Run goals with the race date left as drawn', 'Goals');
say('- The draft opens with `eventTargeted` true on every path (`startWizard`; the beta\'s `freshDraft`), and the cardio goals step writes today into a blank race date whenever `eventTargeted` is on (`renderWizardStep`; the beta\'s `prepareCardioDraft`). The hybrid card on the first step says "no race-day taper".');
say();
// The readers of the draft's race date and its switch, by file, comments stripped.
const strip = (s: string): string => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/.*$/gm, '$1');
const READERS = ['frontends/app/src/legacy/src/js/wizard.ts', 'frontends/app/src/legacy/src/js/wizard-generate.ts', 'frontends/app/src/legacy/src/js/programs.ts', 'frontends/app/src/legacy/src/js/week-view-sections.ts', 'frontends/app/src/legacy/src/js/overlays.ts',
  'core/src/engine/state-refresh.ts', 'core/src/engine/engine-a-b-calendar.ts', 'core/src/engine/cardio-progression.ts', 'core/src/engine/nsw-cardio.ts', 'core/src/engine/budget-engine-d.ts',
  'frontends/app/src/app/screens/wizard/wizard.ts', 'frontends/app/src/app/screens/wizard/cardio-goal-model.ts', 'frontends/app/src/app/screens/wizard/wizard-model.ts', 'frontends/app/src/app/screens/program-list/program-detail-model.ts',
  'frontends/native/src/wizard/wizard-readers.ts', 'frontends/native/src/wizard/wizard-writes.ts', 'frontends/native/src/wizard/wizard-screen.ts', 'frontends/native/src/wizard/cardio-goal-model.ts', 'frontends/native/src/this-week/week-readers.ts', 'frontends/native/src/program-list/list-readers.ts', 'frontends/native/src/program-list/program-detail-model.ts', 'frontends/native/src/week-dates/week-dates.ts'];
say('Every line that names the race date or its switch, comments stripped (the root cause and its other readers):');
say();
say('| File | Lines naming `raceDate` | Lines naming `eventTargeted` | Of those, lines that also name `primaryPath` |');
say('|---|---|---|---|');
for (const f of READERS) {
  const L = strip(src(f)).split('\n');
  const rd = L.filter((l) => /\braceDate\b/.test(l)), et = L.filter((l) => /eventTargeted/.test(l));
  const both = L.filter((l) => (/\braceDate\b/.test(l) || /eventTargeted/.test(l)) && /primaryPath/.test(l));
  say('| `' + f + '` | ' + rd.length + ' | ' + et.length + ' | ' + both.length + ' |');
}
say();

// ── 3. The seed reader's answer in the stored config ──────────────────────────
say('## 3. The seed reader\'s answer, kept in the stored config');
say();
{
  const life = runsLife(PROGRAMS['half-manny' as keyof typeof PROGRAMS] || Object.values(PROGRAMS)[0], NOW);
  const AT = '2026-09-23T09:00:00';
  const S: Tally = {}; const keysOf: Tally = {};
  let built = 0, walks = 0;
  for (const path of ['event', 'both']) for (const act of ['Use this data', 'Start fresh', 'neither']) {
    const probe = Wiz.open(path, fresh(AT)); probe.tap("toggleCardioTypeSport('run')");
    for (const g of probe.goals('run')) {
      const P = new Phone(); for (const [k, v] of Object.entries(life.phone.dump())) P.damage(k, v); P.launch(AT); P.settle();
      const w = Wiz.open(path, P);
      w.tap("toggleCardioTypeSport('run')"); w.tap("setCardioGoal('run','" + g.id + "')");
      if (g.id === 'run_pace_goal') for (const [k, v] of PACE_FILL) w.type('run', k, v);
      if (act === 'Use this data' && w.can('applySeedData()')) w.tap('applySeedData()');
      if (act === 'Start fresh' && w.can('dismissSeedData()')) w.tap('dismissSeedData()');
      if (path === 'event') w.tap('WD.eventTargeted=false');
      walks++;
      if (w.generate()) continue;
      built++;
      const cfg = JSON.parse(w.P.dump()['ia_programs']!).slice(-1)[0].cfg;
      const held = ['_seed', '_seedApplied', '_seedDismissed'].filter((k) => k in cfg);
      bump(S, act + ': the stored config holds ' + (held.map((k) => '`' + k + '`').join(', ') || 'none of the three'));
      if (cfg._seed) for (const k of Object.keys(cfg._seed).sort()) bump(keysOf, '`_seed.' + k + '`');
      if (cfg._seed && cfg._seed.progName) bump(S, act + ': `_seed` names the earlier program');
    }
  }
  say(walks + ' walks on a phone with one program and three weeks of runs logged with a pace (the first measure\'s phone, `runsLife` on half-manny), its day ' + AT.slice(0, 10) + ': each run goal each path offers, each with Use this data, with Start fresh and with neither, the race path on Just building fitness; ' + built + ' built.');
  say();
  table(S, 'What the stored config keeps', 'Programs');
  table(keysOf, 'The keys `_seed` holds (names only)', 'Programs');
  const BUILD = ['core/src/engine/budget-engine-d.ts', 'core/src/engine/engine-a-b-calendar.ts', 'core/src/engine/cardio-progression.ts', 'core/src/engine/nsw-cardio.ts', 'core/src/engine/state-refresh.ts', 'core/src/engine/engine-check.ts'];
  const APP = ['frontends/app/src/legacy/src/js', 'frontends/native/src', 'frontends/app/src/app'];
  say('Who reads `_seed`, `_seedApplied` or `_seedDismissed` (comments stripped):');
  say();
  say('| Where | Files that name one of the three |');
  say('|---|---|');
  say('| the engine (' + BUILD.length + ' files that build or refresh a program) | ' + BUILD.filter((f) => /_seed(Applied|Dismissed)?\b/.test(strip(src(f)))).length + ' |');
  const { readdirSync, statSync } = await import('node:fs');
  const walk = (d: string): string[] => readdirSync(join(REPO, d)).flatMap((n) => { const p = d + '/' + n; return statSync(join(REPO, p)).isDirectory() ? walk(p) : /\.(ts|tsx)$/.test(n) && !/\.test\./.test(n) ? [p] : []; });
  for (const a of APP) {
    const hits = walk(a).filter((f) => /\b_seed(Applied|Dismissed)?\b/.test(strip(src(f))));
    say('| `' + a + '` | ' + (hits.map((f) => '`' + f.replace(a + '/', '') + '`').join(', ') || 'none') + ' |');
  }
  say();
  say('- CLAUDE.md, Architecture invariants: "Anything computed for one build (`cfg._racePin`) is deleted before the cfg is stored." `doGenerate` deletes `cfg.startDate` (`_applyWizardStart`) and nothing else of the draft; `buildProgram` copies the whole draft into `prog.cfg`.');
  const goldens = walk('tests/snapshots').filter((f) => /_seed/.test(src(f))).length;
  say('- Golden files under `tests/snapshots/` that hold `_seed`: ' + goldens + '.');
  say();
}

// ── 4. The count on the strength path ─────────────────────────────────────────
say('## 4. The count and the bar, step by step');
say();
say('| Path | The count each step shows | The bar\'s fill |');
say('|---|---|---|');
for (const path of ['event', 'body', 'both']) {
  const w = new Wiz(fresh()); w.P.ev('startWizard()'); w.tap("WD.primaryPath='" + path + "'");
  const lab: string[] = [], fill: string[] = [];
  for (let i = 0; i < 9; i++) {
    lab.push(String(w.P.IA.window['document'].getElementById('wizardStepLabel').textContent));
    fill.push(Math.round(parseFloat(String(w.P.IA.window['document'].getElementById('wizardFill').style.width))) + '%');
    if (w.step === 'name') break;
    w.next();
  }
  say('| ' + ({ event: 'Race / Event', body: 'Strength / Physique', both: 'Hybrid' } as Record<string, string>)[path] + ' | ' + lab.join(' ') + ' | ' + fill.join(' ') + ' |');
}
say();
const shellLine = (f: string): string => (strip(src(f)).split('\n').find((l) => /displayStep *=/.test(l)) || '').trim();
say('The line that makes the number, in each copy:');
say();
for (const f of ['frontends/app/src/legacy/src/js/wizard.ts', 'frontends/app/src/app/screens/wizard/wizard-model.ts', 'frontends/native/src/wizard/wizard-model.ts']) say('- `' + f + '`: `' + shellLine(f) + '`');
say();

// ── 5. Reset on a date field ──────────────────────────────────────────────────
say('## 5. Every date field of both apps, and how its value is set');
say();
say('WebKit\'s Reset (seen in the simulator\'s Safari on 2026-11-26, `tests/measure/native-wizard_cardio-goals.md` section J, and in the sessions that built the date box, `docs/decisions/injury-overlays.md`): on a field whose value is an **attribute** it goes back to that day and hands it on; on a field whose value is set as a **property** it hands on a blank and the calendar keeps a day circled.');
say();
say('| App | File | Field | The value is set as |');
say('|---|---|---|---|');
const FIELDS: [string, string][] = [
  ['the page (PWA)', 'frontends/app/src/legacy/src/js/wizard.ts'], ['the page (PWA)', 'frontends/app/src/legacy/src/js/overlays.ts'], ['the page (PWA)', 'frontends/app/src/legacy/src/html/screens.html'],
  ['today\'s app (Angular)', 'frontends/app/src/app/screens/wizard/wizard.ts'], ['today\'s app (Angular)', 'frontends/app/src/app/screens/change-sheet/change-sheet.ts'], ['today\'s app (Angular)', 'frontends/app/src/app/screens/week-view/week-view.ts'],
];
const FT: Tally = {};
for (const [app, f] of FIELDS) {
  for (const m of src(f).matchAll(/<input type="date"[^>]*>/g)) {
    const tag = m[0];
    const id = (/\bid="([^"]+)"/.exec(tag) || [])[1] || ((/_ovSet\(\\?'(\w+)/.exec(tag) || [])[1] ? 'change sheet, ' + (/_ovSet\(\\?'(\w+)/.exec(tag) || [])[1] : /date\(f\.key/.test(tag) ? 'change sheet, From and Through' : '?');
    const how = /\[attr\.value\]|\svalue="/.test(tag) ? 'attribute' : /\[value\]/.test(tag) ? 'property (`[value]`)' : 'property (written by script)';
    bump(FT, app + ': ' + how);
    say('| ' + app + ' | `' + f + '` | ' + id + ' | ' + how + ' |');
  }
}
say();
table(FT, 'Fields by how their value is set', 'Fields');
say('In the beta (`frontends/native`), the date box\'s Reset goes back to `reset` when the field\'s ask names one, else writes a blank (`resetWrites`, `date-box.ts`). Asks that name `reset`:');
say();
for (const f of ['frontends/native/src/wizard/Wizard.tsx', 'frontends/native/src/change-sheet/ChangeSheet.tsx', 'frontends/native/src/App.tsx', 'frontends/native/src/this-week/ThisWeek.tsx']) {
  let s = ''; try { s = strip(src(f)); } catch { continue; }
  const asks = [...s.matchAll(/onDate\(\{[^}]*\}/g)].map((m) => m[0]);
  say('- `' + f + '`: ' + asks.length + ' date asks, ' + asks.filter((a) => /\breset:/.test(a)).length + ' naming `reset`');
}
say();
{
  // What a blank start does, by taps: the name step's field handed a blank, then the Summary and the built start.
  const w = Wiz.open('body'); w.next(); w.next();
  const P = w.P;
  P.ev("WD.startDate='2026-09-02';renderWizardStep()");
  const before = txt((/id="sumStartDate"[^>]*>([\s\S]*?)<\/span>/.exec(w.body) || [])[1] || '');
  P.ev("(function(){var e=document.getElementById('wizStartDate');e.value='';e.onchange?e.onchange():0;WD.startDate='';updateStartResolve();})()");
  const after = String(P.IA.window['document'].getElementById('sumStartDate').textContent);
  say('- The start date at the name step, picked as Wed, Sep 2 and then handed a blank (what Reset hands on a property field): the Summary\'s start read "' + before + '" and then "' + txt(after) + '"; a blank start is today (`resolveStartDate`).');
  say();
}

// ── 6. The rest day step's advisory box ───────────────────────────────────────
say('## 6. The rest day step\'s advisory box');
say();
say('`tests/measure/native-wizard_today.md` section G, run again on this tree with the same result: over every set of goals a path offers, each lifting focus and each count of training days (18112 states), the advisories come back in 8648, the count is above the floor in 8392, and never both: 0 states draw the box.');
say();
const adv = strip(src('frontends/app/src/legacy/src/js/wizard.ts'));
const advBody = adv.slice(adv.indexOf('function getDayAdvisories'), adv.indexOf('function getMinTrainDays'));
say('- `getDayAdvisories` holds ' + (advBody.match(/out\.push\(/g) || []).length + ' advisories; ' + (advBody.match(/\u2014/g) || []).length + ' of their texts carry a mid-sentence em-dash (the copy rule).');
for (const f of ['frontends/app/src/legacy/src/js/wizard.ts', 'frontends/app/src/app/screens/wizard/wizard-model.ts', 'frontends/app/src/app/screens/wizard/wizard.ts', 'frontends/native/src/wizard/wizard-model.ts', 'frontends/native/src/wizard/wizard-readers.ts', 'frontends/native/src/wizard/Wizard.tsx']) {
  let s = ''; try { s = strip(src(f)); } catch { continue; }
  const n = (s.match(/getDayAdvisories|dayAdvisories|advisories/g) || []).length;
  if (n) say('- `' + f + '`: ' + n + ' lines naming the advisories');
}
say();

writeFileSync(join(REPO, 'tests/measure/wizard_six-reports.md'), out.join('\n') + '\n');
console.log('wrote tests/measure/wizard_six-reports.md (' + out.length + ' lines); walks ' + walks1);
