// day-edits: does a move the athlete added keep a swap and a skip across the next launch? Read-only (measure), for the
// ruling of handoff section 12's "an added move cannot be removed on the deck" (Post-v0.263.0). Mario asked that every
// move can be swapped or skipped, an added one too, so both taps are measured on an added move.
//
// On today's page, in the VM harness (tests/support/stored-state.ts), HALF_MANNY's first training day: a move added,
// then swapped (the swap sheet's first offer) or skipped, then the app launched the next morning. The launch is core's
// (state-refresh.ts), so the beta does the same.
//
// Usage: node tests/measure/day-edits_added-move.ts   (writes tests/measure/day-edits_added-move.md)
process.env['TZ'] = 'America/New_York';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { REPO, fixtures } from '../support/app.ts';
import { Phone, at, firstWeek, training } from '../support/stored-state.ts';

const CREATED = '2026-08-29T09:00:00';
const D7 = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const out: string[] = [];
out.push('# Day edits: an added move, swapped or skipped, and the next launch');
out.push('');
out.push('Written by `node tests/measure/day-edits_added-move.ts` (read-only). Today\'s page in the VM harness, HALF_MANNY, its first training day.');
out.push('');
out.push('| The tap on the added move | In the session | The next morning | `ia_swaps_` / `ia_edits_` after |');
out.push('|---|---|---|---|');
for (const tap of ['none', 'skip', 'swap'] as const) {
  const P = new Phone().launch(CREATED);
  const id = P.generate(fixtures.HALF_MANNY);
  const { first, start } = firstWeek(P, CREATED);
  const a = training(P.launch(at(start, 7 * (first - 1), '06:30')), first)[0]!;
  P.launch(at(start, 7 * (first - 1) + D7.indexOf(a)));
  P.open(first, a as never);
  const add: string = P.ev(`(function(){var c=addCandidates(activeProg.weeks[${first}][${JSON.stringify(a)}],${first},activeProg);return (c.more||[])[0]||(c.gap||[])[0]||null;})()`);
  P.ev(`applyAddChoice(${JSON.stringify(add)});`);
  let to: string | null = null;
  if (tap === 'skip') P.ev(`skipExercise(${JSON.stringify(add)});`);
  if (tap === 'swap') {
    const pos = JSON.parse(P.ev(`(function(){var d=activeProg.weeks[${first}][${JSON.stringify(a)}];for(var si=0;si<d.sections.length;si++){var s=d.sections[si];if(!s._added)continue;for(var ii=0;ii<s.items.length;ii++)if(s.items[ii].name===${JSON.stringify(add)})return JSON.stringify({si:si,ii:ii,detail:s.items[ii].detail});}return 'null';})()`));
    P.IA.ctx['__c'] = { secIdx: pos.si, itemIdx: pos.ii, name: add, detail: pos.detail };
    to = P.ev(`(function(){var day=activeProg.weeks[${first}][${JSON.stringify(a)}];var r=swapCandidates(__c.name,day,${first},activeProg);var l=[].concat(r.tier1||[],r.tier2||[]);var x=l[0];return x?(x.name||x):null;})()`);
    if (to) { P.ev(`_swapCtx=__c;applySwapChoice(${JSON.stringify(to)});`); P.settle(); }
  }
  const look = (): string => {
    const items = (P.day(first, a as never).sections as any[]).flatMap((s) => s._added ? s.items : []);
    const mine = items.find((i: any) => i.name === add), theirs = to ? items.find((i: any) => i.name === to) : null;
    if (tap === 'swap') return theirs ? to + ' in its place' : mine ? '**' + add + ' back, not swapped**' : '**gone**';
    if (!mine) return '**gone**';
    return mine._skipped ? 'skipped' : tap === 'skip' ? '**there, not skipped**' : 'there';
  };
  const during = look();
  P.launch(at(start, 7 * (first - 1) + D7.indexOf(a) + 1, '07:00'));
  const d = P.dump();
  out.push('| ' + (tap === 'none' ? 'none (' + add + ' added)' : tap === 'skip' ? 'skip' : 'swap to ' + to) + ' | ' + during + ' | ' + look() + ' | ' + (d['ia_swaps_' + id] || '{}').length + ' bytes / ' + (d['ia_edits_' + id] || '{}').length + ' bytes |');
}
out.push('');
out.push('- Order at launch (`state-refresh.ts` 331 to 344): swaps are laid on first, then the edits add the added block, so a swap of an added move finds nothing to swap. `applyDayEdits` never marks an added block skipped (`if(sec._added) return;`).');
out.push('- Not ruled.');
writeFileSync(join(REPO, 'tests/measure/day-edits_added-move.md'), out.join('\n') + '\n');
console.log(out.join('\n'));
