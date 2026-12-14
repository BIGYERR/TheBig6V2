// The numbers check's reading and comparing (MIGRATION.md section 3.3, decision 23), apart from the simulator so
// tests/unit/maestro-numbers.test.ts can hold it. A screen is read from Maestro's hierarchy (`maestro hierarchy`, the
// iOS accessibility tree as JSON): the old app's in the simulator's Safari, the Expo app's in the app, each at the top
// and scrolled to its end (Maestro leaves out what is off the screen). Both are read the same way, so what differs is
// the screens, not the instruments.

/** `[l,t][r,b]` as numbers. */
export function bounds(s) {
  const m = /^\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]$/.exec(s || '');
  return m ? { l: +m[1], t: +m[2], r: +m[3], b: +m[4] } : null;
}

/** One space for any run of white space, no zero width marks, trimmed. */
export function clean(s) {
  return String(s).replace(/[\u200B-\u200D\uFEFF]/g, '').replace(/\s+/g, ' ').trim();
}

/** A scroll bar's node (iOS names it and gives its place as a percent): the instrument's, not the screen's. */
const SCROLL_BAR = /^(Vertical|Horizontal) scroll bar\b/;

/**
 * Every string a screen's tree carries, from both fields of every node (its text and its label: the Expo app folds
 * the text of a tappable group into the group's label, the old app in Safari carries both), each once, for nodes on
 * the screen (`area`), scroll bars left out. Several trees of one screen (read at the top and scrolled down) give one set.
 */
export function screenStrings(trees, area) {
  const out = new Set();
  const walk = (n) => {
    const a = n.attributes || {};
    if (SCROLL_BAR.test(a.accessibilityText || '')) return;
    const b = bounds(a.bounds);
    const on = b && b.b > b.t && b.r > b.l && b.t >= area.t && b.b <= area.b && b.l >= area.l && b.r <= area.r;
    if (on) for (const f of [a.text, a.accessibilityText]) { const t = clean(f || ''); if (t) out.add(t); }
    for (const k of n.children || []) walk(k);
  };
  for (const t of trees) walk(t);
  return out;
}

/**
 * The numbers of a set of strings: each number with its unit or clock form (135×12, 10:00/mi, 1.5 mi), each
 * counted once however many strings carry it, sorted. A date's day and year are numbers like any other.
 */
export function numbers(strings) {
  const re = /\d+(?:[.:,]\d+)*(?:[×x]\d+)?(?:\s?(?:\/mi|\/km|mi|km|lbs|lb|kg|min|sec|wks?|%))?/g;
  const out = new Set();
  for (const s of strings) for (const m of s.matchAll(re)) out.add(clean(m[0]));
  return [...out].sort();
}

/** What only the old screen has and what only the new one has, of two sets. */
export function setDifference(old, now) {
  const a = new Set(old), b = new Set(now);
  return { onlyOld: [...a].filter((x) => !b.has(x)).sort(), onlyNew: [...b].filter((x) => !a.has(x)).sort(), same: [...a].filter((x) => b.has(x)).length };
}
