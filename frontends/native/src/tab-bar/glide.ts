/**
 * The tab bar's pill (D266 P-LIQUIDTAB, carried unchanged into the Expo app: docs/decisions/tab-bar.md), as plain
 * functions: the screen (TabGlide.tsx) only measures the tabs, keeps the time and draws what these hand back.
 *
 * One pill glides from tab to tab. Its two edges are separate springs of unit mass: the edge on the side it travels
 * toward leads at stiffness 260 and damping 23, the other trails at 140 and 21, so the pill stretches toward the new
 * tab and its tail catches up. While it stretches it thins: its height scales by 1/√(width ÷ tab width), held between
 * 0.84 and 1.04. Each tab's colour is signal by its share of the pill: the overlap over three quarters of the tab's
 * width, capped at 1.
 *
 * A finger that moves more than 8 along the bar grabs the pill. Held, it follows the finger on springs 2.6 times
 * stiffer, the damping scaled by √2.6 to keep the same ratio, and stands 8% taller. Past the first or last tab's
 * centre it rubber bands, 26·(1 − e^(−d/90)) for a finger d past it. On release it opens the tab nearest the finger's
 * position plus 0.12 s of its velocity, measured over the last 80 ms, held within the end tabs.
 */

/** A tab's box along the bar: its left and right edges, its centre and its width, in the bar's own points. */
export interface TabBox { l: number; r: number; c: number; w: number }

/** One edge of the pill: where it is, how fast it moves and where it is going. */
export interface Edge { x: number; v: number; t: number }

/** The pill: its two edges and the way it last travelled (1 right, −1 left). */
export interface Pill { L: Edge; R: Edge; dir: 1 | -1 }

export const GLIDE = {
  lead: [260, 23] as const,
  trail: [140, 21] as const,
  held: 2.6,
  lift: 1.08,
  thin: [0.84, 1.04] as const,
  share: 0.75,
  grab: 8,
  band: 26,
  bandD: 90,
  flick: 0.12,
  window: 80,
  step: 1 / 240,
  maxDt: 0.05,
  rest: { x: 0.2, v: 2 },
} as const;

/** A tab's box from where it was laid out. */
export function boxOf(x: number, width: number): TabBox {
  return { l: x, r: x + width, c: x + width / 2, w: width };
}

/** A pill at rest on a box. */
export function pillOn(b: TabBox): Pill {
  return { L: { x: b.l, v: 0, t: b.l }, R: { x: b.r, v: 0, t: b.r }, dir: 1 };
}

/** One step of an edge's spring (unit mass) over dt seconds. */
export function springStep(e: Edge, k: number, c: number, dt: number): void {
  const a = -k * (e.x - e.t) - c * e.v;
  e.v += a * dt;
  e.x += e.v * dt;
}

/** The two springs of each edge, as [stiffness, damping]: the leading one toward the travel, held or not. */
export function springsOf(dir: 1 | -1, held: boolean): { left: readonly [number, number]; right: readonly [number, number] } {
  const m = held ? GLIDE.held : 1, q = Math.sqrt(m);
  const lead = [GLIDE.lead[0] * m, GLIDE.lead[1] * q] as const, trail = [GLIDE.trail[0] * m, GLIDE.trail[1] * q] as const;
  return dir > 0 ? { left: trail, right: lead } : { left: lead, right: trail };
}

/** The pill sent to [l, r]: it travels toward the side the new centre stands on (unchanged under half a point). */
export function aimAt(p: Pill, l: number, r: number): void {
  const to = (l + r) / 2, now = (p.L.x + p.R.x) / 2;
  if (Math.abs(to - now) > 0.5) p.dir = to > now ? 1 : -1;
  p.L.t = l;
  p.R.t = r;
}

/** The pill put on its target at once, still (Reduce Motion, and the first placing). */
export function settle(p: Pill): void {
  p.L.x = p.L.t; p.R.x = p.R.t; p.L.v = 0; p.R.v = 0;
}

/** Whether both edges have come to rest on their targets. */
export function atRest(p: Pill): boolean {
  return Math.abs(p.L.x - p.L.t) < GLIDE.rest.x && Math.abs(p.R.x - p.R.t) < GLIDE.rest.x && Math.abs(p.L.v) < GLIDE.rest.v && Math.abs(p.R.v) < GLIDE.rest.v;
}

/**
 * Moves the pill on by `dt` seconds of a frame (at most 0.05, in steps of 1/240 s). It hands back true while it still
 * moves; at rest it is settled on its target and hands back false. A held pill never rests: it follows the finger.
 */
export function advance(p: Pill, dt: number, held: boolean): boolean {
  let left = Math.min(GLIDE.maxDt, Math.max(0, dt));
  const s = springsOf(p.dir, held);
  while (left > 1e-6) {
    const h = Math.min(GLIDE.step, left);
    springStep(p.L, s.left[0], s.left[1], h);
    springStep(p.R, s.right[0], s.right[1], h);
    left -= h;
  }
  if (!held && atRest(p)) { settle(p); return false; }
  return true;
}

/** The pill's width (never under 8) and its height's scale: thinned as it stretches, lifted 8% while held. */
export function pillShape(p: Pill, tabW: number, held: boolean): { x: number; w: number; sy: number } {
  const w = Math.max(8, p.R.x - p.L.x);
  let sy = Math.min(GLIDE.thin[1], Math.max(GLIDE.thin[0], 1 / Math.sqrt(w / tabW)));
  if (held) sy *= GLIDE.lift;
  return { x: p.L.x, w, sy };
}

/** Each tab's share of the pill: the overlap over three quarters of the tab's width, capped at 1. */
export function sharesOf(p: Pill, boxes: readonly TabBox[]): number[] {
  return boxes.map((b) => Math.min(1, Math.max(0, Math.min(p.R.x, b.r) - Math.max(p.L.x, b.l)) / (b.w * GLIDE.share)));
}

/** Where the pill's centre stands for a finger at x: on the finger between the end tabs' centres, banded past them. */
export function bandedCentre(x: number, boxes: readonly TabBox[]): number {
  const lo = boxes[0]!.c, hi = boxes[boxes.length - 1]!.c;
  if (x < lo) return lo - GLIDE.band * (1 - Math.exp(-(lo - x) / GLIDE.bandD));
  if (x > hi) return hi + GLIDE.band * (1 - Math.exp(-(x - hi) / GLIDE.bandD));
  return x;
}

/** The pill sent under a finger at x: one tab wide, centred where the band puts it. */
export function follow(p: Pill, x: number, boxes: readonly TabBox[]): void {
  const c = bandedCentre(x, boxes), hw = boxes[0]!.w / 2;
  aimAt(p, c - hw, c + hw);
}

/** Whether a finger has moved far enough along the bar to grab the pill: more than 8. */
export function grabs(dx: number): boolean {
  return Math.abs(dx) > GLIDE.grab;
}

/** A finger's samples, [ms, x], with those older than 80 ms before the newest taken out. */
export function keepRecent(samples: Array<[number, number]>, t: number, x: number): void {
  samples.push([t, x]);
  while (samples.length > 1 && t - samples[0]![0] > GLIDE.window) samples.shift();
}

/** A finger's velocity in points a second over its kept samples, 0 when they span no time. */
export function velocityOf(samples: ReadonlyArray<readonly [number, number]>): number {
  const a = samples[0], b = samples[samples.length - 1];
  if (!a || !b || b[0] <= a[0]) return 0;
  return (b[1] - a[1]) / ((b[0] - a[0]) / 1000);
}

/** The tab a release opens: nearest the finger plus 0.12 s of its velocity, held within the end tabs. */
export function releaseTab(x: number, v: number, boxes: readonly TabBox[]): number {
  const lo = boxes[0]!.c, hi = boxes[boxes.length - 1]!.c;
  const at = Math.max(lo, Math.min(hi, x + v * GLIDE.flick));
  let best = 0, bd = Infinity;
  boxes.forEach((b, i) => { const d = Math.abs(b.c - at); if (d < bd) { bd = d; best = i; } });
  return best;
}
