// Race plans: the shared readers of the race-plan measures (race-plans_review.mjs, race-plans_load.ts). It reads the four
// tables out of any copy of core/src/engine/nrc-race-bike-swim.ts and reads each session's text into segments: minutes,
// pace, and whether the next hard segment follows without a rest. It asks the engine nothing. `check` holds the reader
// itself against the work each headline states.
import { readFileSync } from 'node:fs';

export const PLANS = ['5K', '10K', 'HALF', 'MARATHON'];
const KM = 1.609344;
/** The chart row of an 8:00 mile, typed from PACE_CHART: seconds a mile. */
export const ROW8 = { mile: 480, fiveK: 520, tenK: 540, tempo: 565, half: 570, marathon: 585, recovery: 630 };
/** The race's own pace column. */
export const RACE = { '5K': 'fiveK', '10K': 'tenK', HALF: 'half', MARATHON: 'marathon' };

export function readTables(file) {
  const s = readFileSync(file, 'utf8'), out = {};
  for (const t of PLANS) {
    const body = s.split(`NRC_${t}_TABLE: NrcWeek[] = [`)[1].split('\n];')[0];
    out[t] = body.split(/\{long:/).slice(1).map((w) => {
      const long = w.slice(0, w.indexOf('speed:['));
      const block = long.match(/block:\{mi:([\d.]+),pace:'(\w+)'\}/);
      return {
        val: +w.match(/val:([\d.]+)/)[1], unit: w.match(/unit:'(\w+)'/)[1],
        flags: ['cutback', 'peak', 'taper', 'race', 'hold', 'rehearsal'].filter((f) => long.includes(f + ':true')),
        block: block ? { mi: +block[1], pace: block[2] } : null,
        speed: [...w.matchAll(/type:'(\w+)',\s*detail:'((?:[^'\\]|\\.)*)'/g)].map((m) => ({ type: m[1], detail: m[2].replace(/\\n/g, '\n').replace(/\\u00a0/g, ' ') })),
        rec: [...w.match(/recovery:\[(.*)\]\}/)[1].matchAll(/\{mi:([\d.]+)[^}]*\}|(\d+)/g)].map((m) => (m[1] ? { mi: +m[1] } : +m[2])),
      };
    });
  }
  return out;
}
export const head = (s) => s.detail.split('\n')[0];
const PACES = [[/Half Marathon Pace/, 'half'], [/Marathon Pace/, 'marathon'], [/Mile (Pace|Effort)/, 'mile'], [/10K (Pace|Effort)/, 'tenK'], [/5K (Pace|Effort)/, 'fiveK'], [/Tempo Pace/, 'tempo'], [/(Best|Fast) (Pace|Effort)/, 'best'], [/Recovery Pace/, 'recovery']];
const paceOf = (t) => { const p = PACES.find(([re]) => re.test(t)); return p ? p[1] : null; };
const M = (a, b) => +a + +b / 60;

/** The session as an ordered list of efforts: { min, pace, joined } (joined: no rest before the next one). */
export function efforts(sp, row = ROW8) {
  const L = sp.detail.split('\n'), h = L[0], out = [];
  let m;
  if ((m = h.match(/^(\d+):(\d\d) fartlek — (\d+):(\d\d) hard, (\d+):(\d\d) easy/))) {
    const on = M(m[3], m[4]), off = M(m[5], m[6]), n = Math.round(M(m[1], m[2]) / (on + off));
    for (let i = 0; i < n; i++) out.push({ min: on, pace: 'feel' });
    return out;
  }
  const sets = /^\d+:\d\d fartlek/.test(h) ? L.map((x) => x.match(/^(\d+) × (\d+):(\d\d) hard, \d+:\d\d easy after each/)).filter(Boolean) : [];
  if (sets.length) return sets.flatMap((s) => Array.from({ length: +s[1] }, () => ({ min: M(s[2], s[3]), pace: 'feel' })));
  if (/^Out strong, back fast/.test(h)) return [{ min: 23, pace: 'tempo' }];
  const cont = L.some((x) => /as one continuous progression/.test(x));
  let rounds = 1, buf = [];
  const flush = () => { for (let i = 0; i < rounds; i++) out.push(...buf.map((x) => ({ ...x }))); buf = []; };
  for (const raw of L.slice(1)) {
    const line = raw.replace(/\([^)]*\)/g, '');
    if ((m = line.match(/^(\d+) rounds of/))) { flush(); rounds = +m[1]; continue; }
    if (/warm up|cool down|^Goal|Recovery grows|easy recovery (between|with)|^\d+:\d\d (easy )?recovery (after|between)|^\d+:\d\d easy between/.test(line) && !/ at /.test(line)) continue;
    if ((m = line.match(/^(\d+)K at (.*)/))) { const p = paceOf(m[2]); buf.push({ min: (+m[1] / KM) * row[p] / 60, pace: p }); continue; }
    const arrow = line.includes('→');
    const parts = line.split(/→/);
    let hit = false;
    parts.forEach((part, i) => {
      const e = part.match(/(?:(\d+) × )?(\d+):(\d\d)(?: \w+)? (?:uphill )?at (.*)/);
      if (!e) return;
      const p = paceOf(e[4].split('—')[0]); if (!p) throw new Error('no pace in: ' + part);
      hit = true;
      for (let k = 0; k < +(e[1] || 1); k++) buf.push({ min: M(e[2], e[3]), pace: p, joined: arrow && i < parts.length - 1, hill: /uphill/.test(part) });
    });
    if (!hit && / at .*(Pace|Effort)/.test(line)) throw new Error('unread line: ' + line);
  }
  flush();
  if (cont) out.forEach((x, i) => { x.joined = i < out.length - 1; });
  return out;
}
const HARD = new Set(['mile', 'fiveK', 'tenK', 'tempo', 'half', 'marathon', 'best', 'feel']);
export const hard = (sp, row) => efforts(sp, row).filter((e) => HARD.has(e.pace));
export const minutesAt = (sp, paces, row) => hard(sp, row).filter((e) => paces.includes(e.pace)).reduce((a, e) => a + e.min, 0);
export const workMin = (sp, row) => hard(sp, row).reduce((a, e) => a + e.min, 0);
export function longest(sp, row) { let best = 0, run = 0; for (const e of hard(sp, row)) { run += e.min; best = Math.max(best, run); if (!e.joined) run = 0; } return best; }

/** The work a headline states, as D252's reader reads it (typed again here, never the engine's). */
export function stated(sp, row = ROW8) {
  const h = head(sp);
  const m = h.match(/(\d+):(\d\d) of work/) || h.match(/(\d+):(\d\d) fartlek/) || h.match(/(\d+):(\d\d) (?:progression )?tempo/);
  if (m) return M(m[1], m[2]);
  const k = h.match(/^(\d+)K tempo/); if (k) return (+k[1] / KM) * row.tempo / 60;
  return efforts(sp, row).filter((e) => e.hill).reduce((a, e) => a + e.min, 0);
}
/** The session a one-speed layout prints. Today's rule: the longer (D252), a tie to the Tempo. `authored`: the row's first. */
export function printed(week, authored) {
  if (authored || week.speed.length < 2) return week.speed[0];
  const w = week.speed.map((s) => stated(s)), b = Math.max(...w), tied = w.map((v, i) => i).filter((i) => Math.abs(w[i] - b) < 1e-9);
  return week.speed[tied.find((i) => week.speed[i].type === 'Tempo') ?? tied[0]];
}
export const longMin = (w, row = ROW8) => (w.unit === 'min' ? w.val : (w.block ? ((w.val - w.block.mi) * row.recovery + w.block.mi * row[w.block.pace]) / 60 : w.val * row.recovery / 60));
/** The easy runs a layout prints: the longest n, or in race week the last n (V186 F5). */
export function easyRuns(w, n, row = ROW8) {
  const min = w.rec.map((r) => (typeof r === 'number' ? r : r.mi * row.recovery / 60));
  const kept = w.flags.includes('race') ? min.slice(Math.max(0, min.length - n)) : [...min].sort((a, b) => b - a).slice(0, n);
  while (kept.length < n) kept.push(kept[kept.length - 1 - (kept.length % Math.max(1, kept.length))] ?? 30);
  return kept;
}
/** The rest inside the source's uneven sessions, in minutes, added up by hand from each text (the rest after the last effort is not counted). */
const REST = {
  'Fartlek, recovery equals the effort': 9.25, '3 rounds of 5K, Mile and two Best': 10, '3 rounds of 5K, Mile and two Fast': 10, '5 × 4:00 at 5K Pace': 9, 'Mile reps growing': 3.5, 'Hill workout — 5 rounds': 9.25,
  '10K bookends around': 7.5, '10 × 2:00 at 5K Pace': 11, 'Mile to 10K, then 7:00 easy': 4.5, 'Descending ladder 10K': 9, '5K reps around a 10:00 tempo': 7,
  'Hill workout — 3 rounds': 12.5, '5K reps with a Mile-pace kicker': 7, 'Descending ladder of Mile and 5K': 13.5, 'Four blocks': 4.5, 'Power pyramid': 8.5, 'Pyramid from 10K to Best': 8.5, 'Pyramid from 10K to Fast': 8.5,
  '3 rounds of 5K → 10K → Mile': 12, '3 rounds of 10K → 5K → Mile': 19, '3 rounds of a 5K rep and four': 17, '2 rounds of 10K → 5K → Mile': 6,
  '10:00 at 10K Pace, 5K Pace either side': 8.5, '10:00 tempo between': 7.25, 'Countdown from': 8,
};
/** Every segment of a speed day, warm up and rests in, for time on feet: the stated work plus the rest read off the text. */
export function sessionMin(sp, row = ROW8) {
  const e = efforts(sp, row), work = e.reduce((a, x) => a + x.min, 0), t = sp.detail;
  const wu = t.match(/(\d+):(\d\d) (?:easy )?warm up/); let extra = wu ? M(wu[1], wu[2]) : 0;
  if (/2K warm up/.test(t)) extra += (4 / KM) * row.recovery / 60;
  const r = t.match(/(\d+):(\d\d) (?:easy )?(?:recovery )?(?:between|after)/) || t.match(/between efforts, about (\d+):(\d\d)/); const gaps = Math.max(0, e.filter((x) => !x.joined).length - 1);
  const cd = t.match(/(\d+):(\d\d) (?:easy )?cool down/); if (cd) extra += M(cd[1], cd[2]);
  const f = head(sp).match(/^(\d+):(\d\d) fartlek/); if (f) return M(f[1], f[2]) + extra;
  const typed = / easy between efforts/.test(t) ? undefined : Object.entries(REST).find(([k]) => head(sp).startsWith(k))?.[1];
  if (typed === undefined && !r) { if (gaps) throw new Error('no rest read: ' + head(sp)); return work + extra; }
  return work + extra + (typed ?? gaps * M(r[1], r[2]));
}
export function check(tables) {
  const bad = []; let n = 0; const seen = new Set();
  for (const t of PLANS) for (const w of tables[t]) for (const s of w.speed) {
    if (seen.has(head(s))) continue; seen.add(head(s)); n++;
    const f = /^\d+:\d\d fartlek/.test(head(s)); const a = stated(s), b = efforts(s).reduce((x, e) => x + e.min, 0), hrd = workMin(s);
    if (!f && Math.min(Math.abs(a - b), Math.abs(a - hrd)) > 0.02) bad.push(`${head(s)}: states ${a}, read ${b} (hard ${hrd})`);
  }
  return { n, bad };
}
