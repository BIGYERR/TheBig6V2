/**
 * COROS's own record of a run, read beside Health once the athlete has signed in to COROS (D354 P-COROSTIME,
 * docs/decisions/watch-import.md). COROS's `querySportRecords` answers in text, one block a workout; this reads each
 * block's start, end and workout time (the pause out), and finds the record that is a run Health holds.
 *
 * A block, as COROS wrote it (2026-12-19):
 *   1. Outdoor Run — 2026-12-05
 *      Time Window: startTimestamp=1796484187 | endTimestamp=1796485539
 *      Duration: 20:50 | Distance: 2.92 km
 * Duration is the workout time, m:ss or h:mm:ss. The window is seconds since 1970, start to end, pauses in.
 */

/** One workout as COROS records it. */
export interface CorosRecord { startMs: number; endMs: number; seconds: number }

/** A run whose start lies this near COROS's is the same run. */
export const COROS_START_MS = 2 * 60 * 1000;
/** Health's duration of a COROS run is its span; COROS's span must equal it this near, in seconds. */
export const COROS_SPAN_S = 2;

/** m:ss or h:mm:ss as seconds, or null. */
export function clockSeconds(s: string): number | null {
  const m = /^(?:(\d+):)?(\d{1,2}):(\d{2})$/.exec(s.trim());
  if (!m) return null;
  return (m[1] ? +m[1] * 3600 : 0) + +m[2]! * 60 + +m[3]!;
}

/** Every record in COROS's answer. A block missing its window or its time is left out. */
export function corosRecords(answer: string): CorosRecord[] {
  let text = answer;
  if (/^\s*"/.test(text)) { try { const t = JSON.parse(text); if (typeof t === 'string') text = t; } catch { /* as it came */ } }
  const out: CorosRecord[] = [];
  for (const block of text.split(/\n(?=\s*\d+\.\s)/)) {
    const w = /startTimestamp=(\d+)\s*\|\s*endTimestamp=(\d+)/.exec(block);
    const d = /Duration:\s*([\d:]+)/.exec(block);
    if (!w || !d) continue;
    const seconds = clockSeconds(d[1]!);
    const startMs = +w[1]! * 1000, endMs = +w[2]! * 1000;
    if (seconds === null || !(seconds > 0) || !(endMs > startMs)) continue;
    out.push({ startMs, endMs, seconds });
  }
  return out;
}

/**
 * COROS's workout time for a run Health holds: the record whose start lies within 2 minutes of the run's and whose
 * span equals the run's duration within 2 s, the nearest start first. Null with none. A workout time over the
 * span is not trusted.
 */
export function corosTimeOf(run: { startMs: number; seconds: number }, records: readonly CorosRecord[]): number | null {
  let best: CorosRecord | null = null;
  for (const r of records) {
    if (Math.abs(r.startMs - run.startMs) > COROS_START_MS) continue;
    if (Math.abs((r.endMs - r.startMs) / 1000 - run.seconds) > COROS_SPAN_S) continue;
    if (!best || Math.abs(r.startMs - run.startMs) < Math.abs(best.startMs - run.startMs)) best = r;
  }
  if (!best || best.seconds > (best.endMs - best.startMs) / 1000) return null;
  return best.seconds;
}

/** The dates COROS is asked over, YYYYMMDD, for runs starting at these instants: the phone's first and last date, a day out each side (COROS dates by its own clock). */
export function corosDates(startsMs: readonly number[]): { startDate: string; endDate: string } | null {
  if (!startsMs.length) return null;
  const day = (ms: number): string => { const d = new Date(ms); return '' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); };
  const lo = Math.min(...startsMs), hi = Math.max(...startsMs);
  return { startDate: day(lo - 86400000), endDate: day(hi + 86400000) };
}
