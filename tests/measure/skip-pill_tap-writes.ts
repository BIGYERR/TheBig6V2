// skip-pill: what does today's page write when This Week's Skip pill is tapped, and tapped again?
// Read-only (measure). The Expo app draws the pill (D284) but its tap does nothing; the fix is parity with the page's
// skipPart (frontends/app/src/legacy/src/js/day-status.ts), which the Angular screen calls on a tap (week-view.ts skip()).
// This prints every stored key a tap and an untap change, with its bytes, on HALF_MANNY (seed pinned by the fixture),
// for a two part day (week 11 Tuesday: a run and a lift), a one part day (Thursday: lift work only), both parts in turn,
// and a day skipped the old way (a whole day status) with one part put back.
//
// Usage: cd tests && node --no-warnings measure/skip-pill_tap-writes.ts > <scratch>/skip-pill_tap-writes.out
process.env['TZ'] = 'America/New_York';
import { fixtures, loadApp, progDigest } from '../support/app.ts';

const PID = 'skippill';
const Q = loadApp({ dom: true });
const LS = Q.localStorage;
const cl = <T>(x: T): T => JSON.parse(JSON.stringify(x));
const PROG = Q.buildProgram(cl(fixtures.HALF_MANNY));
if (progDigest(Q.buildProgram(cl(fixtures.HALF_MANNY))) !== progDigest(PROG)) throw new Error('HALF_MANNY is not the same built twice');

function dump(): Map<string, string> {
  const m = new Map<string, string>();
  for (let i = 0; i < LS.length; i++) { const k = LS.key(i)!; m.set(k, LS.getItem(k)!); }
  return m;
}
function diff(a: Map<string, string>, b: Map<string, string>): string[] {
  const out: string[] = [];
  for (const k of new Set([...a.keys(), ...b.keys()])) {
    const x = a.get(k), y = b.get(k);
    if (x === y) continue;
    const show = (v: string | undefined) => v === undefined ? '(none)' : v.length > 160 ? v.slice(0, 160) + '… (' + v.length + ' bytes)' : v;
    out.push('  ' + k + ': ' + show(x) + '  ->  ' + show(y));
  }
  return out.length ? out : ['  (nothing)'];
}
function install(): void {
  LS.clear();
  Q.eval(`activeProgId='${PID}'`);
  Q.eval('activeProg=' + JSON.stringify(PROG));
  Q.eval('_setCurrentWeek(11)');
}
const tap = (d: string, p: string): string[] => {
  const before = dump();
  Q.eval(`skipPart(11,'${d}','${p}')`);
  return diff(before, dump());
};

const say = (s: string) => console.log(s);
say('HALF_MANNY, program id ' + PID + ', week 11. Parts: tue ' + Q.eval("JSON.stringify(dayPartsOf(11,'tue'))") + ', thu ' + Q.eval("JSON.stringify(dayPartsOf(11,'thu'))"));
install();
say('\n1. tue: tap the lift pill'); tap('tue', 'lift').forEach(say);
say('2. tue: tap the run pill (both parts now skipped)'); tap('tue', 'run').forEach(say);
say('3. tue: tap the run pill again (put back)'); tap('tue', 'run').forEach(say);
say('4. tue: tap the lift pill again (put back)'); tap('tue', 'lift').forEach(say);
install();
say('\n5. thu (one part): tap the lift pill'); tap('thu', 'lift').forEach(say);
say('6. thu: tap it again'); tap('thu', 'lift').forEach(say);
install();
LS.setItem('ia_comp_' + PID, JSON.stringify({ w11_tue: { title: 'Strength Support', ts: 1, status: 'skipped' } }));
say('\n7. tue skipped the old way: tap the run pill'); tap('tue', 'run').forEach(say);
install();
say('\n8. wed (no parts): tap a run pill'); tap('wed', 'run').forEach(say);
