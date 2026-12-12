/**
 * Every press shows (D266 P-LIQUIDTAB item 3, carried unchanged into the Expo app: docs/decisions/tab-bar.md). A
 * control that scales on a press sinks over 100 ms on cubic-bezier(.2,0,.2,1) and springs back over 340 ms on
 * cubic-bezier(.34,1.56,.64,1); a tab's icon sinks to 0.84 the same way. A press that only tints shows at its own
 * timing, at once, as before. With Reduce Motion the scale is set at once.
 *
 * The press styles carried from today's (`:active` in frontends/app/src/legacy/src/css, measured in
 * tests/measure/native-tab-bar_presses.md) for the Expo controls that showed nothing on a press.
 */

/** A transform list as a style holds it. */
type Transform = ReadonlyArray<Record<string, unknown>> | undefined;

export const PRESS = {
  sinkMs: 100,
  sinkEase: [0.2, 0, 0.2, 1] as const,
  backMs: 340,
  backEase: [0.34, 1.56, 0.64, 1] as const,
  tabIcon: 0.84,
} as const;

/** Today's press styles for the controls that showed none: the scale each sinks to. */
export const SINK = {
  /** `.log-nudge-btn`: the session sheet's Mark done. */
  markDone: 0.97,
  /** `.ex-swapbtn`, `.ex-skipbtn`: an exercise's swap and skip, in the sheet and on the deck. */
  exercise: 0.94,
  /** `.ss-minus`: a superset's skip. */
  superset: 0.94,
  /** `.ex-logbtn`: an exercise's or a run's Log. */
  log: 0.97,
  /** `.tw-btn`: a This Week card's button. */
  card: 0.97,
  /** `.prog-action-btn`: a program card's actions. */
  action: 0.97,
} as const;

/** How far a pressed `.ex-logbtn` darkens: brightness(0.92). */
export const DIM = 0.92;

/** The scale a transform list holds, 1 when it holds none. */
export function scaleOf(t: Transform): number {
  if (!t) return 1;
  let s = 1;
  for (const e of t) if (typeof e['scale'] === 'number') s *= e['scale'] as number;
  return s;
}

/** A transform list with its scale taken out, the rest kept in order. */
export function withoutScale(t: Transform): Array<Record<string, unknown>> {
  return (t || []).filter((e) => !('scale' in e));
}

/** How a press moves the scale: to `to`, over its time and curve, or at once with Reduce Motion. */
export function pressMove(down: boolean, to: number, calm: boolean): { to: number; ms: number; ease: readonly [number, number, number, number] } {
  if (calm) return { to, ms: 0, ease: down ? PRESS.sinkEase : PRESS.backEase };
  return down ? { to, ms: PRESS.sinkMs, ease: PRESS.sinkEase } : { to, ms: PRESS.backMs, ease: PRESS.backEase };
}

/** `--signal-press` (base.css): a pressed signal ground, by day and at night. */
export const SIGNAL_PRESS: Readonly<Record<string, string>> = { '#CF4E1A': '#AE3F12', '#E2622B': '#C4501E' };

/** The pressed ground of a signal button (`.day-done`, `.e1rm-save`): today's `--signal-press` for the palette. */
export function signalPress(p: { signal: string }): string {
  return SIGNAL_PRESS[p.signal] ?? dimmed(p.signal);
}

/** A colour of the form #rrggbb darkened by brightness `k` (each channel times k, rounded). */
export function dimmed(hex: string, k: number = DIM): string {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) return hex;
  return '#' + [m[1], m[2], m[3]].map((h) => Math.round(parseInt(h!, 16) * k).toString(16).padStart(2, '0')).join('');
}
