// The page's half of the swipe deck's walk (tests/integration/native-deck.test.ts and the sweep of that name): today's
// deck for one day of one launch of a test phone (support/stored-state.ts).
//
//   pageDay    today's: the Angular deck's own models (frontends/app/src/app/screens/deck/deck-model.ts over
//              day-detail/session-sections-model.ts) fed by the legacy page's own functions through sectionReads, with
//              the page's state set as deck.ts open() sets it before it draws, and put back afterwards.
//
// It goes with the old page (the walkers' freeze, MIGRATION.md section 6, decision 28). The Expo app's draw and the
// frozen walk are in support/native-deck.ts, which calls this through its DeckPage only under UPDATE_WALKS=page; a
// walk not yet frozen takes pageDay, nativeDay and DAYS7 from here, as before.
import { type DeckCard, deckCards, deckOpens } from '../../frontends/app/src/app/screens/deck/deck-model.ts';
import { type ExSection, sectionsView } from '../../frontends/app/src/app/screens/day-detail/session-sections-model.ts';
import { sectionReads } from '../../frontends/app/src/app/screens/day-detail/session-sections-reads.ts';
import type { DeckView } from '../../frontends/native/src/deck/deck-screen.ts';
import { DAYS7, type Went, nativeDay } from './native-deck.ts';
import type { Phone } from './stored-state.ts';

export { DAYS7, type Went, nativeDay };

/** One day, drawn by the page: its cards, and the deck Start opens, or null where it opens none. */
export interface DayDeck { cards: DeckCard[]; view: DeckView | null }

const plain = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/** Every training day of every week the page's program holds, in the order the walk draws them. */
export function deckDays(P: Phone): [number, string][] {
  const out: [number, string][] = [];
  for (const w of Object.keys(P.prog.weeks).map(Number).sort((a, b) => a - b)) for (const d of DAYS7) {
    const day = P.prog.weeks[w][d];
    if (day && !day.rest) out.push([w, d]);
  }
  return out;
}

/**
 * Today's deck for a day, made on the page itself: deck.ts open() and build(), each bridge call made on the page.
 * The page's own state (the week and day in hand, the stale warning, the unit, the prescription cache) is put back,
 * so a history walks on as if the deck had never been opened.
 */
export function pageDay(P: Phone, week: number, dayKey: string, went?: Went): DayDeck {
  const f = <T>(name: string): T => P.ev(name) as T;
  const call = <R>(name: string, ...args: unknown[]): R => f<(...a: unknown[]) => R>(name)(...args);
  const prog = P.prog;
  const day = (prog && prog.weeks && prog.weeks[week] && prog.weeks[week][dayKey]) || null;
  if (!day || day.rest) return { cards: [], view: null };
  const win = P.IA.window as Record<string, unknown>;
  const was = { week: f<number>('currentWeek'), day: f<string | null>('currentDayKey'), shown: f<boolean>('_staleWarnShown'), src: f<string>('_staleWarnSrc'), unit: win['_unitLabel'] };
  const cache = f<Record<string, unknown>>('_rxCache'), cached = JSON.stringify(cache);
  try {
    // What open() sets before it draws: the stale warning once per open, the unit, the active day; and the week in
    // view, which This Week has set by the time Start is tapped.
    call('_setStaleWarnShown', false);
    call('_setStaleWarnSrc', '');
    win['_unitLabel'] = prog.cfg && prog.cfg.unit === 'kg' ? 'kg' : 'lbs';
    call('_setCurrentWeek', week);
    call('_setCurrentDayKey', dayKey);
    const reads = sectionReads({ call, global: f });
    if (went) {
      const draft = reads.readDraft, cross = reads.crossLast, speak = reads.speakWarn;
      reads.readDraft = (k) => { const x = draft(k); if (x) went.drafts++; return x; };
      reads.crossLast = (k) => { const x = cross(k); if (x) went.cross++; return x; };
      reads.speakWarn = (s) => { went.warned++; speak(s); };
    }
    const secs = (day.sections || []) as ExSection[];
    const cards = plain(deckCards(secs, sectionsView(secs, 0, reads), (s) => call<number | null>('_secRounds', s)));
    if (!deckOpens(cards)) return { cards, view: null };
    const entry = (call<Record<string, { rpe?: unknown; notes?: unknown } | undefined>>('getLogs'))[call<string>('logKey', week, dayKey)] || null;
    const stored = entry && entry.rpe != null && entry.rpe !== '' ? +(entry.rpe as string) : NaN;
    const first = cards.findIndex((c) => c.kind !== 'finish' && !c.skipped && !c.logged);
    return {
      cards,
      view: {
        week, dayKey, title: day.title || 'Training', cards, first: first < 0 ? cards.length - 1 : first,
        rpe: stored >= 1 && stored <= 10 ? stored : 7,
        notes: entry && typeof entry.notes === 'string' ? entry.notes : '',
        dayDone: call('statusOf', week, dayKey) === 'complete',
      },
    };
  } finally {
    call('_setCurrentWeek', was.week);
    call('_setCurrentDayKey', was.day);
    call('_setStaleWarnShown', was.shown);
    call('_setStaleWarnSrc', was.src);
    win['_unitLabel'] = was.unit;
    for (const k of Object.keys(cache)) delete cache[k];
    Object.assign(cache, JSON.parse(cached));
  }
}
