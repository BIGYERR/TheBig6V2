// The Skip pill's motion in the Expo app (D284 P-SKIPPILL, docs/decisions/this-week.md): the numbers Mario picked on
// the Skip the Day board, as today's app carries them (frontends/app/src/app/screens/week-view/skip-motion.ts). The
// pill presses at its own speed (Pop); the card goes dark in slow motion (Fade at 350 ms, three times as slow, Dim at
// 50%); the lift card's dumbbell snaps in half (Snap). Undo is the same pill, each motion played backwards. The beta's
// motion is not held to today's frame for frame (MIGRATION.md section 6, decision 14); the numbers a ruling set are
// carried, since they cost nothing.

/** The press: 70% over 150 ms, back out over 320 ms through 112% at 55% of the way. */
export const POP = { inMs: 150, to: 0.7, outMs: 320, peak: 1.12, at: 0.55 } as const;
/** The card's fade at normal speed, and Mario's slow motion. */
export const FADE_MS = 350;
export const SLOW = 3;
/** The card going dark, and back: 1,050 ms. */
export const CARD_MS = FADE_MS * SLOW;
/** What everything on a skipped card but the pill fades to. */
export const DIM = 0.5;
/** The dumbbell's break, and its mend. */
export const BREAK_MS = 520;
/** A tap while the pill still presses is ignored (D284 as built, decision 5): its in, its out and 150 ms more. */
export const BUSY_MS = POP.inMs + POP.outMs + 150;

/** A cubic Bézier as its four numbers. */
export type Curve = readonly [number, number, number, number];
/** The pill's shrink: it gathers speed into the press. */
export const SHRINK: Curve = [0.5, 0, 0.75, 0];
/** The pill's pop back out, and its settle from the peak. */
export const POP_OUT: Curve = [0.2, 0.8, 0.3, 1];
export const POP_SETTLE: Curve = [0.3, 0, 0.5, 1];
/** The card's and the dumbbell's curve, the web's `ease-out`; an undo plays it backwards. */
export const EASE_OUT: Curve = [0, 0, 0.58, 1];
/** The buttons' moves (the sink, the height) and their colours, today's MOVE and EASE (week-view.css .skipping). */
export const MOVE: Curve = [0.2, 0.8, 0.2, 1];
export const EASE: Curve = [0.25, 0.1, 0.25, 1];
/**
 * How long after a skip's write a button whose look changed still plays its change: the redraw the write asks for
 * comes at once, and a look that changes later (another day picked) changes as it stands.
 */
export const BUTTON_WINDOW_MS = 300;

/** One step of a dumbbell half: how far it moves out and down (in the icon's 24 unit box) and how far it turns. */
export interface HalfStep { x: number; y: number; deg: number; at: number }
/** The break: a crack to 7 degrees, back to 2, past 30 and down, resting at 22 in a V, 2 units apart. */
export const BREAK: readonly HalfStep[] = [
  { x: 0, y: 0, deg: 0, at: 0 },
  { x: 0, y: 0, deg: 7, at: 0.16 },
  { x: 0, y: 0, deg: 2, at: 0.28 },
  { x: 2.8, y: 1.8, deg: 30, at: 0.68 },
  { x: 2, y: 1.2, deg: 22, at: 1 },
];

/** The point of a cubic Bézier curve at time t (0 to 1): the eased progress, as the web's timing functions give it. */
export function eased(b: Curve, t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const [x1, y1, x2, y2] = b;
  const at = (a: number, c: number, s: number): number => 3 * a * (1 - s) * (1 - s) * s + 3 * c * (1 - s) * s * s + s * s * s;
  let lo = 0, hi = 1, s = t;
  for (let i = 0; i < 40; i++) {
    s = (lo + hi) / 2;
    if (at(x1, x2, s) < t) lo = s; else hi = s;
  }
  return at(y1, y2, s);
}

/** A card button's look: the day's lead (orange, glowing), sunk (its part skipped), or plain. */
export type Look = 'glow' | 'sunk' | 'plain';
/** A look's height: the lead is 56, the others 48 (week-view.css .tw-btn, .tw-btn.glow). */
export const lookHeight = (l: Look): number => (l === 'glow' ? 56 : 48);
/** A button's change in hand: the look it shows at rest, and while it moves, the look it left and the look it goes to. */
export interface ButtonMove { look: Look | null; from: Look | null; to: Look | null }
/**
 * A button's look as drawn now, against the change in hand. `played`: a skip was just written on this card's own day
 * (BUTTON_WINDOW_MS), the phone's reduce motion is off, and the card is the one it was. Returns the change now in hand,
 * and where it plays: to 1 (toward `to`, from 0 when `fresh`), to 0 (back to `from`), or null (nothing moves).
 * A look that changes back while it moves plays back from where it stands, and forward again likewise; a look a
 * skip did not change (another day picked, a reload) stands at once.
 */
export function buttonTurn(m: ButtonMove, look: Look | null, played: boolean): { m: ButtonMove; go: 0 | 1 | null; fresh: boolean } {
  if (m.look === look) return { m, go: null, fresh: false };
  if (!played || !m.look || !look) return { m: { look, from: null, to: null }, go: null, fresh: false };
  if (m.from && m.to && look === m.from) return { m: { look, from: m.from, to: m.to }, go: 0, fresh: false };
  if (m.from && m.to && look === m.to) return { m: { look, from: m.from, to: m.to }, go: 1, fresh: false };
  return { m: { look, from: m.look, to: look }, go: 1, fresh: true };
}

/**
 * A curve as the points an interpolation draws it through: time 0 to 1 in `steps` even steps, and the eased progress
 * at each. The native driver runs an interpolation and no easing of its own, so a motion that runs there on linear
 * time is eased through these, and a motion turned round part way plays its own curve back.
 */
export function sampled(b: Curve, steps = 32): { inputRange: number[]; outputRange: number[] } {
  const inputRange: number[] = [], outputRange: number[] = [];
  for (let i = 0; i <= steps; i++) {
    inputRange.push(i / steps);
    outputRange.push(eased(b, i / steps));
  }
  return { inputRange, outputRange };
}

/** A half's place along the break at eased progress p (0 whole, 1 broken), between the steps either side of it. */
export function halfAt(p: number): { x: number; y: number; deg: number } {
  const q = Math.min(1, Math.max(0, p));
  let i = 1;
  while (i < BREAK.length - 1 && BREAK[i]!.at < q) i++;
  const a = BREAK[i - 1]!, b = BREAK[i]!;
  const f = b.at === a.at ? 1 : (q - a.at) / (b.at - a.at);
  const mix = (u: number, v: number) => u + (v - u) * f;
  return { x: mix(a.x, b.x), y: mix(a.y, b.y), deg: mix(a.deg, b.deg) };
}

const num = (v: number): string => String(+v.toFixed(3));
/**
 * The two halves' SVG transforms at eased progress p: the left half turns clockwise about its inner plate (6, 12) and
 * moves out to the left, the right half the mirror about (18, 12). At 0 the whole pose, at 1 the broken one the card
 * draws at rest (marks.tsx Dumbbell).
 */
export function dumbbellPose(p: number): { left: string; right: string } {
  const h = halfAt(p);
  return {
    left: 'translate(' + num(-h.x) + ' ' + num(h.y) + ') rotate(' + num(h.deg) + ' 6 12)',
    right: 'translate(' + num(h.x) + ' ' + num(h.y) + ') rotate(' + num(-h.deg) + ' 18 12)',
  };
}
