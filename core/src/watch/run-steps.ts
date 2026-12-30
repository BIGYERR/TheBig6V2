// A run card read as a watch's steps (P-SENDTOWATCH, docs/decisions/send-to-watch.md): the warm up, the efforts, the
// rests and the cool down a card prescribes, for any watch. The card's words are the only record a speed run has of
// them (it carries no dose), so the words are read, line by line, and nothing else is.
//
// NOTHING IS GUESSED. A line this file does not know makes the whole card unread: the run goes as one step with no
// target and the card's words beside it. A card cut by hand of an injury's first week back is read as it stands, so
// its words win over the dose the build left on it.
// TARGETS (the ruling's table). An effort with a pace: that pace, 5 seconds a mile either side. Easy running, a warm up
// and a cool down: the athlete's own heart rate Zone 2. A rest, a hill, a fartlek, Fast and anything walked: time alone.
// A RANGE ON A CARD ("10 to 15 minutes", "3:58 to 4:57") takes its longer end: a watch's step is cut short by a press
// and cannot be made longer.

/** One step: how it ends (seconds, metres, or a press of the lap button), and what it holds the athlete to. */
export interface WatchStep {
  kind: 'warm' | 'work' | 'rest' | 'cool';
  /** Exactly one of the three says how the step ends. */
  secs?: number;
  metres?: number;
  open?: true;
  /** Heart rate Zone 2, the athlete's own. */
  zone?: 2;
  /** A pace band in seconds a mile, the faster end first. */
  pace?: [number, number];
}
/** Steps done `repeats` times over. A set never holds a set. */
export interface WatchSet { repeats: number; steps: WatchStep[] }
export type WatchPart = WatchStep | WatchSet;

/** A run as a watch takes it. */
export interface WatchWorkout {
  name: string;
  /** The card's words. */
  words: string;
  parts: WatchPart[];
  /** False where the card could not be read: one step, no target. */
  read: boolean;
}

/** What is read off a card. */
export interface RunCard { type?: string | undefined; subtype?: string | undefined; detail?: string | undefined; note?: string | undefined }

/** Seconds a mile either side of a pace (Mario, 2026-12-20; the log's own "on target"). */
export const PACE_BAND_S = 5;
/** The most repeats a set may hold. */
export const SET_MOST = 20;

export const isSet = (p: WatchPart): p is WatchSet => 'repeats' in p;

const METRES_A_MILE = 1609.344;
/** The distances a card names in miles that are a race's own, or a round number of metres. */
const EXACT: Record<string, number> = { '0.62': 1000, '3.1': 5000, '6.2': 10000, '13.1': 21098, '26.2': 42195 };
const metresOf = (mi: string): number => EXACT[mi] ?? Math.round(Number(mi) * METRES_A_MILE);
const secsOf = (clock: string): number => { const [m, s] = clock.split(':').map(Number); return m! * 60 + s!; };
const clockOf = (s: number): string => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const band = (pace: string): [number, number] => { const s = secsOf(pace); return [s - PACE_BAND_S, s + PACE_BAND_S]; };
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** Every step in the order it is run, the sets written out. */
export function flatSteps(parts: readonly WatchPart[]): WatchStep[] {
  return parts.flatMap((p) => (isSet(p) ? Array.from({ length: p.repeats }, () => p.steps).flat() : [p]));
}

/** The longest run of repeats starting at `i`, or null: the most steps covered, the shorter period on a tie. */
function repeatAt(steps: readonly WatchStep[], i: number): { period: number; repeats: number } | null {
  let best: { period: number; repeats: number } | null = null;
  for (let period = 2; i + period * 2 <= steps.length; period++) {
    const first = steps.slice(i, i + period);
    let repeats = 1;
    while (repeats < SET_MOST && same(steps.slice(i + repeats * period, i + (repeats + 1) * period), first)) repeats++;
    if (repeats > 1 && (!best || repeats * period > best.repeats * best.period)) best = { period, repeats };
  }
  return best;
}

/** Steps folded into sets where they repeat. */
function fold(steps: readonly WatchStep[]): WatchPart[] {
  const out: WatchPart[] = [];
  for (let i = 0; i < steps.length;) {
    const r = repeatAt(steps, i);
    if (r) { out.push({ repeats: r.repeats, steps: steps.slice(i, i + r.period) }); i += r.period * r.repeats; } else out.push(steps[i++]!);
  }
  return out;
}

/** One effort of a speed run as its lines give it: `rest` is its own, null where another line says it; `on` runs straight into the next. */
interface Effort { secs: number; pace?: [number, number]; zone?: 2; rest: number | null; on: boolean; round: number; hill: string }

const T = '(\\d+:\\d\\d)';
const PACE = '(?:at (10K|5K|Mile|Fast|Tempo|Recovery|Marathon|Half Marathon) (Pace|Effort)(?: \\((\\d+:\\d\\d)\\/mi\\))?(?:, just quicker than Mile Pace|, strong but not a sprint)?|hard)';
const EFFORT = new RegExp('^(?:(\\d+) × )?' + T + ' (?:uphill )?' + PACE + '(?: → ' + T + ' ' + PACE + ')?(?:(?: — | ?, )(.+))?$');

/** The words that say nothing a watch needs: the feel, and D357's ways to run a hill day. */
const SPOKEN = /^(Go by feel\.|No long hill\?|Treadmill:|Short hill:|Flat ground:|Whole run about |Run the next \d+:\d\d as one continuous progression:$|Continuous fartlek run — every hard interval is followed by easy running of the SAME length:$|Recovery grows \d+:\d\d after every pair$)/;

function target(name: string | undefined, word: string | undefined, pace: string | undefined): Pick<Effort, 'pace' | 'zone'> | null {
  if (!name || word === 'Effort' || name === 'Fast') return {};
  if (name === 'Recovery') return { zone: 2 };
  return pace ? { pace: band(pace) } : null;
}

/** A speed run's lines as steps, or null where a line is not known. */
function speedSteps(lines: readonly string[]): { parts: WatchPart[]; hills: string[] } | null {
  const efforts: Effort[] = [], hills: string[] = [];
  const nth: Record<number, number> = {};
  let warm: number | null = null, cool: number | null = null, between: number | null = null, betweenRounds: number | null = null;
  let warmWalk = false, coolWalk = false, continuous = false, rounds: { n: number; from: number } | null = null, headFartlek: number | null = null;
  const closeRounds = (): void => {
    if (!rounds) return;
    const one = efforts.splice(rounds.from);
    for (let r = 0; r < rounds.n; r++) efforts.push(...one.map((e) => ({ ...e, round: r + 1 })));
    rounds = null;
  };
  for (let i = 0; i < lines.length; i++) {
    const inner = /^\s/.test(lines[i]!), line = lines[i]!.trim();
    let m: RegExpExecArray | null;
    if (i === 0) { m = /^(\d+:\d\d) fartlek/.exec(line); headFartlek = m ? secsOf(m[1]!) : null; continue; }
    if (!inner) closeRounds();
    if ((m = /^(\d+:\d\d) (easy|walk to) warm up$/.exec(line))) { warm = secsOf(m[1]!); warmWalk = m[2] !== 'easy'; continue; }
    if ((m = /^(\d+:\d\d) (easy|walk to) cool down$/.exec(line))) { cool = secsOf(m[1]!); coolWalk = m[2] !== 'easy'; continue; }
    if (SPOKEN.test(line)) { if (/continuous progression:$/.test(line)) continuous = true; continue; }
    if ((m = /^(\d+) rounds of:$/.exec(line))) { rounds = { n: Number(m[1]), from: efforts.length }; continue; }
    if ((m = /^(\d+:\d\d) fartlek: alternate (\d+:\d\d) hard running and (\d+:\d\d) easy running for (\d+:\d\d)$/.exec(line))) {
      const all = secsOf(m[4]!), hard = secsOf(m[2]!), easy = secsOf(m[3]!), pairs = Math.floor(all / (hard + easy)), left = all - pairs * (hard + easy);
      // A first week back cuts the headline and not this line: the two disagree, and neither is taken.
      if (headFartlek !== all || (left !== 0 && left !== hard)) return null;
      for (let k = 0; k < pairs; k++) efforts.push({ secs: hard, rest: easy, on: false, round: 0, hill: '' });
      if (left) efforts.push({ secs: hard, rest: null, on: false, round: 0, hill: '' });
      continue;
    }
    if ((m = /^(\d+:\d\d)(?: easy)?(?: recovery)? between (?:every |every other )?(?:effort|efforts)(?: — (\d+:\d\d) after #(\d+) and #(\d+))?$/.exec(line))) {
      between = secsOf(m[1]!);
      if (m[2]) { nth[Number(m[3])] = secsOf(m[2]); nth[Number(m[4])] = secsOf(m[2]); }
      continue;
    }
    if ((m = /^(\d+:\d\d) easy recovery between rounds$/.exec(line))) { betweenRounds = secsOf(m[1]!); continue; }
    if ((m = /^(\d+:\d\d) recovery after the (\d+)(?:st|nd|rd|th) and (\d+)(?:st|nd|rd|th) efforts$/.exec(line))) {
      nth[Number(m[2])] = secsOf(m[1]!); nth[Number(m[3])] = secsOf(m[1]!); continue;
    }
    if (!(m = EFFORT.exec(line))) return null;
    const n = Number(m[1] || 1), aim = target(m[3], m[4], m[5]), tail = m[10] || '';
    if (!aim || n < 1) return null;
    let each: number | null = null, first = false, other: { at: number[]; pace: [number, number] } | null = null, t: RegExpExecArray | null;
    if (!tail) { /* its rest is another line's */ }
    else if ((t = /^(\d+:\d\d) (?:easy|recovery|walk)( after each| after the first)?$/.exec(tail))) {
      each = secsOf(t[1]!); first = t[2] === ' after the first';
    } else if ((t = /^run #(\d+) and #(\d+) at (?:10K|5K|Mile) Pace \((\d+:\d\d)\/mi\)$/.exec(tail))) other = { at: [Number(t[1]), Number(t[2])], pace: band(t[3]!) };
    else return null;
    const then = m[6] ? target(m[7], m[8], m[9]) : null;
    if (m[6] && !then) return null;
    const hill = /uphill/.test(line) ? m[2] + ' ' + m[3] : '';
    if (hill && !hills.includes(hill)) hills.push(hill);
    for (let k = 1; k <= n; k++) {
      const rest = first && k > 1 ? null : each;
      const e: Effort = { secs: secsOf(m[2]!), ...aim, rest: m[6] ? 0 : rest, on: !!m[6], round: 0, hill };
      if (other && other.at.includes(k)) e.pace = other.pace;
      efforts.push(e);
      if (m[6]) efforts.push({ secs: secsOf(m[6]), ...then, rest, on: false, round: 0, hill: '' });
    }
  }
  closeRounds();
  if (warm === null || cool === null || !efforts.length) return null;
  const steps: WatchStep[] = [];
  let last = 0;
  for (let k = 0; k < efforts.length; k++) {
    const e = efforts[k]!, next = efforts[k + 1];
    steps.push({ kind: 'work', secs: e.secs, ...(e.pace ? { pace: e.pace } : {}), ...(e.zone ? { zone: e.zone } : {}) });
    if (e.on) continue;
    const roundEnds = !!next && next.round !== e.round;
    const rest = nth[k + 1] ?? e.rest ?? (roundEnds && betweenRounds !== null ? betweenRounds : between);
    if (!next) { if (e.rest) { steps.push({ kind: 'rest', secs: e.rest }); last = 0; } else last = roundOf(efforts) && betweenRounds !== null ? betweenRounds : between ?? 0; break; }
    if (rest === null && !continuous) return null;
    if (rest) steps.push({ kind: 'rest', secs: rest });
  }
  // "Between efforts" leaves the last one with no rest. Where that alone keeps the run from being one even set, the
  // rest is kept: the watch then counts 1 of 8 to 8 of 8, and it runs on into the cool down.
  let main = fold(steps);
  if (last) { const even = fold([...steps, { kind: 'rest', secs: last }]); if (even.length === 1) main = even; }
  return { parts: [{ kind: 'warm', secs: warm, ...(warmWalk ? {} : { zone: 2 }) }, ...main, { kind: 'cool', secs: cool, ...(coolWalk ? {} : { zone: 2 }) }], hills };
}
const roundOf = (efforts: readonly Effort[]): boolean => efforts.some((e) => e.round > 0);

/** A speed run's name: a hill day's is its key (D357 A5: each effort has its own length), another's its kind and its shape. */
function speedName(kind: string, parts: readonly WatchPart[], hills: readonly string[], whole: string | null): string {
  if (hills.length === 2) return 'Hills: ' + hills.join(', ');
  if (hills.length > 2) return hills.join(', ');
  const main = parts.slice(1, -1), one = main.length === 1 ? main[0]! : null;
  if (one && !isSet(one) && one.secs) return kind + ' · ' + clockOf(one.secs);
  if (one && isSet(one) && one.steps.length === 2 && one.steps[0]!.secs) return kind + ' · ' + one.repeats + ' × ' + clockOf(one.steps[0]!.secs);
  return whole ? kind + ' · ' + whole + ' min' : kind;
}

/** A run of one kind of running, or the few cards written as a sentence. Null where the words are not known. */
function sentenceSteps(text: string, sub: string): { parts: WatchPart[]; name: string } | null {
  const easy = { kind: 'work', zone: 2 } as const;
  let m: RegExpExecArray | null;
  // The race pace long run: "6 miles easy, then the last 2 at Half Marathon Pace (9:30/mi)."
  if ((m = /^(.+?): ([\d.]+) miles easy, then the last ([\d.]+) at (?:Half )?Marathon Pace \((\d+:\d\d)\/mi\)/.exec(text))) {
    const all = +(Number(m[2]) + Number(m[3])).toFixed(2);
    return { parts: [{ ...easy, metres: metresOf(m[2]!) }, { kind: 'work', metres: metresOf(m[3]!), pace: band(m[4]!) }], name: (/Rehearsal/.test(m[1]!) ? 'Dress Rehearsal' : 'Long Run') + ' · ' + all + ' mi' };
  }
  if ((m = /^([\d.]+) miles\. (.+) race day\. Target pace (\d+:\d\d)\/mi\./.exec(text))) return { parts: [{ kind: 'work', metres: metresOf(m[1]!), pace: band(m[3]!) }], name: m[2] + ' race day' };
  if ((m = /^(\S+) time trial\. ([\d.]+) miles at race effort\. Target (\d+:\d\d)\/mi\. Warm up (\d+) minutes easy/.exec(text))) {
    return { parts: [{ kind: 'warm', secs: Number(m[4]) * 60, zone: 2 }, { kind: 'work', metres: metresOf(m[2]!), pace: band(m[3]!) }], name: m[1] + ' time trial' };
  }
  if ((m = /^[^:]+: ([\d.]+) mile run, run as a progression\./.exec(text))) return { parts: [{ ...easy, metres: metresOf(m[1]!) }], name: 'Long Run · ' + m[1] + ' mi' };
  if ((m = /^[^:]+: (\d+)-minute run, run as a progression\./.exec(text))) return { parts: [{ ...easy, secs: Number(m[1]) * 60 }], name: 'Long Run · ' + m[1] + ' min' };
  // A recovery run in today's words, and in the words a day kept from before them (P-EASYEFFORT).
  if ((m = /^(\d+) min recovery run(?: at Recovery Pace |\. Easy, )/.exec(text))) return { parts: [{ ...easy, secs: Number(m[1]) * 60 }], name: 'Recovery Run · ' + m[1] + ' min' };
  if ((m = /^\S+(?: Mile)? recovery run\. ([\d.]+) mi (?:at Recovery Pace |easy, )/.exec(text))) return { parts: [{ ...easy, metres: metresOf(m[1]!) }], name: 'Recovery Run · ' + m[1] + ' mi' };
  if ((m = /^([\d.]+) mi at Recovery Pace: \d+:\d\d\/mi \(Zone 2\)\./.exec(text))) return { parts: [{ ...easy, metres: metresOf(m[1]!) }], name: 'Easy Run · ' + m[1] + ' mi' };
  if ((m = /^(\d+) min easy and conversational /.exec(text))) {
    const parts: WatchPart[] = [{ ...easy, secs: Number(m[1]) * 60 }];
    const strides = /\nFinish with (\d+) x (\d+) sec strides\. .*walk back for full recovery/.exec(text);
    if (/\n/.test(text) && !strides) return null;
    // The walk back has no length on the card: the athlete ends it with the lap button.
    if (strides) parts.push({ repeats: Number(strides[1]), steps: [{ kind: 'work', secs: Number(strides[2]) }, { kind: 'rest', open: true }] });
    return { parts, name: (/Long/.test(sub) ? 'Long Run · ' : strides ? 'Easy Run + Strides · ' : 'Easy Run · ') + m[1] + ' min' };
  }
  // An injury's long run in miles (P-HURTRUNS), its easy run, and a swim turned into a run for a sore shoulder.
  if ((m = /^([\d.]+) mile run, easy and fully conversational\./.exec(text))) return { parts: [{ ...easy, metres: metresOf(m[1]!) }], name: 'Long Run · ' + m[1] + ' mi' };
  if ((m = /^Easy (\d+) minutes, (?:fully conversational|conversational effort)\./.exec(text))) return { parts: [{ ...easy, secs: Number(m[1]) * 60 }], name: (/^Long/.test(sub) ? 'Long Run · ' : 'Easy Run · ') + m[1] + ' min' };
  if ((m = /^Brisk incline walk, (\d+) minutes,/.exec(text))) return { parts: [{ kind: 'work', secs: Number(m[1]) * 60 }], name: 'Incline Walk · ' + m[1] + ' min' };
  if ((m = /^(\d+) min continuous at Tempo Pace: (\d+:\d\d)\/mi /.exec(text))) return { parts: [{ kind: 'work', secs: Number(m[1]) * 60, pace: band(m[2]!) }], name: 'Tempo · ' + m[1] + ' min' };
  if ((m = /^(\d+) min steady at (\d+:\d\d)\/mi /.exec(text))) return { parts: [{ kind: 'work', secs: Number(m[1]) * 60, pace: band(m[2]!) }], name: 'Steady Run · ' + m[1] + ' min' };
  if ((m = /^(\d+) min at a steady RPE \d+ out of 10\./.exec(text))) return { parts: [{ kind: 'work', secs: Number(m[1]) * 60 }], name: 'Benchmark Run · ' + m[1] + ' min' };
  if ((m = /^(\d+)x(\d+)m at (\d+:\d\d)\/mi\. .*Recovery: \d+:\d\d to (\d+:\d\d) of easy jogging or walking\. .*Warm up \d+ to (\d+) minutes\. .*Cool down until breathing is easy\./.exec(text))) {
    if (Number(m[1]) > SET_MOST) return null;
    return {
      parts: [{ kind: 'warm', secs: Number(m[5]) * 60, zone: 2 }, { repeats: Number(m[1]), steps: [{ kind: 'work', metres: Number(m[2]), pace: band(m[3]!) }, { kind: 'rest', secs: secsOf(m[4]!) }] }, { kind: 'cool', open: true, zone: 2 }],
      name: 'Intervals · ' + m[1] + ' × ' + m[2] + ' m',
    };
  }
  return null;
}

/** A run card as a workout, or null for a day with no run on it. */
export function runWorkout(card: RunCard | null | undefined): WatchWorkout | null {
  if (!card || card.type !== 'run' || !card.detail) return null;
  // The indented lines of a round hold no-break spaces.
  const text = card.detail.replace(/\u00a0/g, ' ').trim(), sub = String(card.subtype || 'Run');
  const back = /RE-ENTRY WEEK: [\s\S]*$/.exec(card.note || '');
  const words = (back ? back[0] + '\n\n' : '') + text;
  const speed = /^Speed Run — (\w+)/.exec(sub);
  const whole = /\nWhole run about (\d+):00/.exec(text);
  if (speed) {
    const got = speedSteps(card.detail.replace(/\u00a0/g, ' ').split('\n').filter((l) => l.trim()));
    if (got) return { name: speedName(speed[1]!, got.parts, got.hills, whole ? whole[1]! : null), words, parts: got.parts, read: true };
  } else {
    const got = sentenceSteps(text, sub);
    if (got) return { ...got, words, read: true };
  }
  const name = sub.replace(/ — /g, ' · ').replace(' (re-entry)', '');
  return { name, words, parts: [whole ? { kind: 'work', secs: Number(whole[1]) * 60 } : { kind: 'work', open: true }], read: false };
}
