// The page's half of the Expo app's wizard walk (tests/integration/native-wizard.test.ts and the sweep of that name;
// MIGRATION.md phase 3, row 6, both sessions): the wizard on today's page, each tap made by today's own handler.
//
// THE PAGE WRITES MARKUP. The page under the harness has no Angular screen: renderWizardStep writes each step into
// #wizardBody as a string, which is handed back with the white space between its tags taken out (the Expo app's
// views are printed as those strings by support/native-wizard.ts stepMarkup). A tap of the cardio goals is made by
// the one handler of its kind the page's own markup holds, read out of that markup, never typed in.
//
// THE PAGE'S ELEMENTS. The harness hands the page an element for any id. The lines the wizard repaints in place are
// here only while the step's markup holds them, as on a real page, so a repaint of a line that is not drawn writes
// nothing (the race date's card would otherwise write the draft's week count on a step with no card). Each whole
// draw replaces them, as a real page does: their words, display, color and value are the markup's until the page
// writes to one in place.
//
// It goes with the old page (the walkers' freeze, MIGRATION.md section 6, decision 28). The Expo app's taps and the
// frozen walk are in support/native-wizard.ts, which calls this through its WizardPage only under UPDATE_WALKS=page,
// and compares what PageWizards hands back on its tape. What is asserted of the page alone (Back on the first step
// shows the Programs tab, Go Back and a refusal store nothing, Generate lands on week 1) is asserted here, while the
// record is made.
import assert from 'node:assert/strict';
import type { CardioPaint } from '../../frontends/native/src/wizard/wizard-readers.ts';
import { twinAt } from './native-program-list-page.ts';
import { runsLife } from './native-progress-page.ts';
import { pageShown, pageView } from './native-this-week-page.ts';
import { type PageShown, tight } from './native-wizard.ts';
import { Phone, life } from './stored-state.ts';

const J = JSON.stringify;

/** The lines the page repaints in place, and the fields it reads: on the page only while the step's markup holds them. */
const IN_BODY = ['raceDateInput', 'raceDateFeedback', 'paceFeasLine', 'paceDisplayLine', 'progLenLine', 'swimPaceLine', 'mileAdvisory', 'swimAdvisory', 'startResolve', 'sumStartDate', 'wizStartDate'];

/** The wizard on today's page: what support/native-wizard.ts TwoWizards drives through its PageWizard. */
export class PageWizards {
  private readonly P: Phone;
  /** Every pop-up overlay the page appended to its body, newest last. */
  private overlays: { innerHTML: string }[] = [];
  /** The store and the toasts as Generate found them. */
  private pre = '';
  private t0 = 0;

  constructor(P: Phone) {
    this.P = P;
    const doc = P.IA.window['document'];
    const base = doc.getElementById;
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
          el.style.display = (/display:\s*(\w+)/.exec(tag) || [])[1] || '';
          el.style.color = (/[;"]color:([^;"]+)/.exec(tag) || [])[1] || '';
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

  /** Today's call, and the toasts it said. */
  private run(code: string): string[] {
    const t0 = this.P.toasts.length;
    this.P.ev(code);
    return this.P.toasts.slice(t0);
  }
  /** The step's markup as the page last wrote it whole. */
  private body(): string { return String(this.P.ev("document.getElementById('wizardBody').innerHTML")); }
  /** The one handler of its kind on the page that holds `part`: read out of the markup the page wrote, never typed in. */
  private handler(attr: 'onclick' | 'oninput', part: string): string {
    const card = /\bid="raceDateFeedback"/.test(this.body()) ? String(this.P.ev("document.getElementById('raceDateFeedback').innerHTML")) : '';
    const hits = [...(this.body() + card).matchAll(new RegExp('\\b' + attr + '="([^"]*)"', 'g'))].map((m) => m[1]!).filter((h) => h.includes(part));
    assert.equal(hits.length, 1, 'one ' + attr + ' on the page holds "' + part + '", found ' + hits.length);
    return hits[0]!;
  }
  /** A line the page repaints in place, as it stands on the page: null when the step does not hold it, '' when hidden. */
  private pageLine(id: string, prop: 'innerHTML' | 'textContent'): string | null {
    if (!new RegExp('\\bid="' + id + '"').test(this.body())) return null;
    return String(this.P.ev(`(function(){var e=document.getElementById(${J(id)});return e.style.display==='none'?'':String(e.${prop});})()`));
  }
  private pageAdvisory(id: string): { text: string; color: string } | null {
    const text = this.pageLine(id, 'textContent');
    return text === null ? null : { text, color: String(this.P.ev(`document.getElementById(${J(id)}).style.color`)) };
  }
  /** The seven lines the page repaints in place and the race date's field, as they stand. */
  private paint(): CardioPaint {
    return {
      raceField: /\bid="raceDateInput"/.test(this.body()) ? String(this.P.ev("document.getElementById('raceDateInput').value")) : null,
      progLen: this.pageLine('progLenLine', 'innerHTML'), pace: this.pageLine('paceDisplayLine', 'innerHTML'), feas: this.pageLine('paceFeasLine', 'innerHTML'),
      card: this.pageLine('raceDateFeedback', 'innerHTML'), swimPace: this.pageLine('swimPaceLine', 'innerHTML'),
      mileAdvisory: this.pageAdvisory('mileAdvisory'), swimAdvisory: this.pageAdvisory('swimAdvisory'),
    };
  }

  /**
   * Everything that stands on the page's wizard: the step, the draft as its JSON text, the bar (its count, its last
   * button, its fill), the step's markup after a whole draw, and on the cardio goals the lines repainted in place.
   */
  shown(whole: boolean, paint: boolean): PageShown {
    const el = (id: string, prop: string): string => String(this.P.ev(`(function(){var v=document.getElementById(${J(id)}).${prop};return v==null?'':v;})()`));
    const step = this.P.ev('wizardStep') as number;
    const draft = this.draft();
    const label = el('wizardStepLabel', 'textContent'), next = el('wizardNext', 'textContent'), fill = el('wizardFill', 'style.width');
    const markup = whole ? tight(el('wizardBody', 'innerHTML')) : null;
    return { step, draft, label, next, fill, ...(markup !== null ? { markup } : {}), ...(paint ? { paint: this.paint() } : {}) };
  }
  /** The draft the page holds, as its JSON text. */
  draft(): string { return this.P.ev('JSON.stringify(WD)') as string; }
  /** Today, as the page reads its pinned clock. */
  today(): string { return this.P.ev('_isoToday()') as string; }

  // ── The steps' taps ──
  open(): void { this.P.ev('startWizard()'); }
  /** A draft set whole, on the step of that index, and drawn. */
  whole(draft: unknown, step: number): void {
    this.P.IA.ctx['__J'] = J(draft);
    this.P.ev('Object.keys(WD).forEach(function(k){delete WD[k];});Object.assign(WD,JSON.parse(__J));wizardStep=' + step + ';renderWizardStep();');
  }
  choose(key: string, id: string): string[] { return this.run('WD.' + key + '=' + J(id) + ';renderWizardStep()'); }
  unit(u: string): string[] { return this.run('setUnit(' + J(u) + ')'); }
  next(): string[] { return this.run('wizardNext()'); }
  back(): string[] { return this.run('wizardBack()'); }
  /** Back on the first step: the page shows the Programs tab. */
  leave(): void {
    this.P.ev('__screens=[];showScreen=(function(o){return function(id){__screens.push(id);return o.apply(this,arguments);};})(showScreen);wizardBack();');
    assert.deepEqual(JSON.parse(this.P.ev('JSON.stringify(__screens)') as string), ['screenHome'], 'Back on the first step: the page shows the Programs tab');
  }
  day(d: string): string[] { return this.run('toggleRestDay(' + J(d) + ')'); }
  sport(t: string): string[] { return this.run('toggleCardioTypeSport(' + J(t) + ')'); }
  liftOnly(): string[] { return this.run('WD.cardioTypes=[];WD.cardioGoals={};renderWizardStep()'); }
  /** The name typed: the page's field writes the draft and draws nothing; drawn again so it is read whole. */
  name(v: string): string[] { return this.run('WD.name=' + J(v) + ';renderWizardStep()'); }
  /** The start date picked (or blanked by Reset): the page repaints two lines in place. */
  start(v: string): void { this.P.ev('WD.startDate=' + J(v) + ';updateStartResolve()'); }
  /** Those two lines as the page left them: the copy under the field, and the summary's start row. */
  startLines(): { resolve: string; row: string } {
    return { resolve: String(this.P.ev("document.getElementById('startResolve').innerHTML")), row: String(this.P.ev("document.getElementById('sumStartDate').textContent")) };
  }
  /** The step drawn again. */
  redraw(): void { this.P.ev('renderWizardStep()'); }

  // ── The cardio goals' taps: each a handler read out of the page's own markup ──
  goal(sport: string, id: string): string[] { return this.run(this.handler('onclick', 'setCardioGoal(\'' + sport + '\',\'' + id + '\')')); }
  paceUnit(u: string): string[] { return this.run(this.handler('onclick', 'setPaceUnit(\'' + u + '\')')); }
  swimUnit(u: string): string[] { return this.run(this.handler('onclick', 'setSwimUnit(\'' + u + '\')')); }
  seedUse(): string[] { return this.run(this.handler('onclick', 'applySeedData()')); }
  seedFresh(): string[] { return this.run(this.handler('onclick', 'dismissSeedData()')); }
  targeted(on: boolean): string[] { return this.run(this.handler('onclick', 'WD.eventTargeted=' + on + ';')); }
  shorter(link: string): string[] { return this.run(this.handler('onclick', 'offerShorterPlan(\'' + link + '\')')); }
  /** A value handed back by one of the step's number fields: the field's own oninput with it. */
  type(sport: string, key: string, v: string): void {
    this.P.IA.ctx['__v'] = v;
    this.P.ev('(function(){' + this.handler('oninput', 'cardioGoals[\'' + sport + '\'].' + key + '=this.value') + '}).call({value:__v})');
  }
  /** A day handed back by the race date's field: the field's own oninput. */
  raceDay(v: string): void {
    this.P.IA.ctx['__v'] = v;
    this.P.ev('(function(){var e=document.getElementById("raceDateInput");e.value=__v;(function(){' + this.handler('oninput', 'WD.raceDate=this.value') + '}).call(e);})()');
  }
  /** The day the race date's field was drawn with (its value attribute), which WebKit's Reset goes back to. */
  raceAttr(): string | undefined { return (/<input type="date" id="raceDateInput" value="([^"]*)"/.exec(tight(this.body())) || [])[1]; }

  // ── The rest day step's readers ──
  dayReaders(): { advisories: string[]; floor: number } {
    return { advisories: JSON.parse(this.P.ev('JSON.stringify(getDayAdvisories())') as string) as string[], floor: this.P.ev('getMinTrainDays()') as number };
  }

  // ── Generate ──
  /** Before the last button: the generating screen's lines watched, the store and the toasts as they stand. */
  beforeGenerate(): void {
    this.P.ev("__lines=[];(function(){var e=document.getElementById('generateSub');if(e.__watched)return;e.__watched=true;var v=e.textContent;Object.defineProperty(e,'textContent',{configurable:true,get:function(){return v;},set:function(x){v=x;__lines.push(String(x));}});})()");
    this.pre = J(this.P.dump());
    this.t0 = this.P.toasts.length;
  }
  /** The last button. */
  generate(): void { this.P.ev('wizardNext()'); }
  /** The pop-up the page has up, as its markup; none is ''. */
  popUp(): string {
    const o = this.overlays[this.overlays.length - 1];
    return o && this.P.ev("!!document.getElementById('confirmGenBtn').onclick") ? tight(String(o.innerHTML)) : '';
  }
  private press(id: string): void { this.P.ev(`(function(){var b=document.getElementById(${J(id)});var f=b.onclick;document.getElementById('confirmGenBtn').onclick=null;document.getElementById('lengthWarnBack').onclick=null;f();})()`); }
  /** Go Back on the pop-up: nothing is stored. */
  goBack(): void {
    this.press('lengthWarnBack');
    assert.equal(J(this.P.dump()), this.pre, 'Generate, Go Back: nothing stored');
  }
  /** Build on the pop-up. */
  build(): void { this.press('confirmGenBtn'); }
  /** The toasts since the last button: the refusal's, or none. */
  said(): string[] { return this.P.toasts.slice(this.t0); }
  /** A refusal: the page refused inside doGenerate, before any timer, and stored nothing. */
  refused(): void { assert.equal(J(this.P.dump()), this.pre, 'Generate, refused: nothing stored'); }
  /** The page's queued timers run: the generating screen's lines, the build. */
  settle(): void { this.P.settle(); }
  /** The lines the generating screen showed. */
  lines(): string[] { return JSON.parse(this.P.ev('JSON.stringify(__lines)') as string) as string[]; }
  /** The program Generate left in hand: its id, and the whole of it as JSON text. The page lands on week 1. */
  activeId(): string { return this.P.ev('activeProgId') as string; }
  program(): string {
    assert.equal(this.P.ev('currentWeek'), 1, 'Generate: the page lands on week 1');
    return J(this.P.prog);
  }
  /** The week holding today, and This Week as the page then shows it: the title holding today when week 1 is today's week, else the first title. */
  weekHoldingToday(): number { return this.P.ev('calcCurrentWeek()') as number; }
  weekView(): unknown {
    const actual: number = this.P.ev('calcCurrentWeek()');
    return pageView(this.P, actual === 1 ? pageShown(this.P) : 1, null, true);
  }
}

/** The wizard's walk on the page of a test phone (WizardPage.pageWizards). */
export function pageWizards(P: Phone): PageWizards { return new PageWizards(P); }

// ── The phones a walk is made on ─────────────────────────────────────────────────────────────────────────────────────
/** A phone with nothing on it, launched at a local date and time. */
export function freshPhone(at: string): Phone { const P = new Phone().launch(at); P.settle(); return P; }
/** A phone with one program and three weeks of the standard history, as its life leaves it. */
export function walkedPhone(cfg: unknown, createdAt: string): Phone { return life(cfg as never, createdAt).phone; }
/** A phone holding another's keys, launched a day after it. */
export function dayLater(P: Phone): Phone { const Q = twinAt(P, 1); Q.settle(); return Q; }
/** A phone with three weeks of runs logged with a pace (support/native-progress-page.ts runsLife), launched at `when`. */
export function runsPhone(cfg: unknown, createdAt: string, when: string): Phone { const P = runsLife(cfg, createdAt).phone.launch(when); P.settle(); return P; }
