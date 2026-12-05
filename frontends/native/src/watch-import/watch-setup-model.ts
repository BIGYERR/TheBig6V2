// The watch import's guided setup, its words and what each screen draws (MIGRATION.md phase 4; D292 Amendment 3 with
// its corrections of 2026-11-29 and "COROS alone for the first build", docs/decisions/watch-import.md): the card on
// This Week, the pick of the watch, the three steps, the check's three answers and the Checklist's three rows.
// Nothing here asks Health or the store anything: it is handed what the check found (watch-check.ts) and whether iOS
// has shown its sheet, and says what to draw. The preview is docs/design/watch-setup.html; where the two differ the
// words here are the ruling's.
import { WATCH_SOURCE } from '@ia/core';

import { WATCH_WINDOW_DAYS } from './watch-read';

/**
 * The app as Health lists it under Privacy, Apps: this build's own name (app.config.js), which a test holds equal
 * to the config's. Every other line says The Asylum, the product's voice; the tap path has to name the row that is
 * there.
 */
export const APP_NAME = 'IA Next';

/** The watch the setup is built for: COROS alone, until another is checked on a phone. `source` is its app's name in Health. */
export const SETUP_WATCH = { name: 'COROS', source: WATCH_SOURCE, via: 'Through Apple Health' } as const;

/** What the check found: the watch app's runs in the window, and whether Health handed back anything at all. */
export interface WatchCheck { found: number; any: boolean }

/** A count of runs as the app says it: "1 run", "6 runs". */
export const runsWord = (n: number): string => (n === 1 ? '1 run' : n + ' runs');

const ACCESS_OFF = 'Turned access off? Open Health. Tap your picture. Under Privacy, tap Apps, then ' + APP_NAME + '. Turn on Workouts.';

/** Every word of the setup. */
export const SETUP_COPY = {
  card: {
    over: 'Your watch',
    title: 'Run with your watch',
    line: 'Your runs can fill in here by themselves. Set it up once. It takes two minutes.',
    go: 'Set it up',
    no: 'Not now',
  },
  back: 'Back',
  pick: {
    title: 'Run with your watch.',
    line: 'Record the run on your watch. It fills its run card here by itself.',
    which: 'Which watch?',
    next: 'Next',
  },
  allow: {
    title: 'Let The Asylum read your runs.',
    line: 'iOS asks you once. Turn on all three, then tap Allow.',
    chips: ['Workouts', 'Walking + Running Distance', 'Workout Routes'],
    hint: 'We read runs only. Nothing is written to Health.',
    go: 'Allow',
  },
  send: {
    title: 'Send your runs to Health.',
    line: 'This part happens in the ' + SETUP_WATCH.name + ' app.',
    rows: ['Open the ' + SETUP_WATCH.name + ' app', 'Profile', 'Settings', '3rd Party Apps', 'Data Sync', 'Apple Health'],
    on: 'Turn on',
    chips: ['Workouts', 'Walking + Running Distance'],
    hint: 'Then tap Allow. Come back here when you are done.',
    go: 'I did it',
  },
  found: {
    title: "You're set.",
    line: (n: number): string => 'Found ' + runsWord(n) + ' from ' + SETUP_WATCH.name + ' in the last ' + WATCH_WINDOW_DAYS + ' days.',
    more: 'Your next run fills its run card by itself.',
    done: 'Done',
  },
  almost: {
    title: 'Almost there.',
    line: 'Health is open to us. Nothing from ' + SETUP_WATCH.name + ' is in it yet.',
    more: 'Sync your watch in the ' + SETUP_WATCH.name + ' app. Your next run shows up after that.',
  },
  nothing: {
    title: 'No runs in Health yet.',
    line: 'Run once with your watch and let it sync. Then check again.',
    more: ACCESS_OFF,
  },
  hint: 'We check again each time you open the app.',
  again: 'Check again',
  later: 'Done for now',
  list: {
    title: 'Your watch',
    line: 'Three things, once. Each one ticks itself.',
    read: {
      title: 'The Asylum can read Health',
      ask: 'iOS asks you once.',
      allow: 'Allow',
      off: 'We asked. We see no runs at all. ' + ACCESS_OFF,
      ok: 'Runs from your phone and your watch.',
    },
    send: {
      title: SETUP_WATCH.name + ' sends runs to Health',
      ok: (n: number): string => runsWord(n) + ' found in the last ' + WATCH_WINDOW_DAYS + ' days.',
      no: 'Not yet. It takes a minute in the ' + SETUP_WATCH.name + ' app.',
      how: 'How',
      hide: 'Hide',
    },
    fill: {
      title: 'Runs fill their cards',
      ok: 'Your next run lands on its run card.',
      no: 'Once the two above are done.',
    },
    checked: 'Checked just now. We check each time you open the app.',
    start: 'Start with the first one.',
    done: 'Done',
  },
} as const;

/** "Step 2 of 3", over a step's bars. */
export const stepOf = (n: 1 | 2 | 3): string => 'Step ' + n + ' of 3';

/** The setup is done once the athlete has a day connected and iOS has shown its sheet to this app on this phone. */
export const setUp = (since: string | null, asked: boolean): boolean => !!since && asked;

/** Step 3: what the check says. */
export interface Answer {
  kind: 'found' | 'almost' | 'nothing';
  /** The mark over the title: a tick, or a clock. */
  mark: 'ok' | 'wait';
  title: string;
  line: string;
  /** The quieter line under it. */
  more: string;
  /** "We check again each time you open the app.", where the athlete is not yet set. */
  hint: string | null;
  /** Check again stands over the last button. */
  again: string | null;
  done: string;
}

/**
 * The check's answer. Runs from the watch's app: set. None, but Health handed something back: almost there. Nothing
 * at all, or a check Health did not answer: no runs yet, with the way back to Health's own switch.
 */
export function answerOf(check: WatchCheck | null): Answer {
  const C = SETUP_COPY;
  if (check && check.found > 0) return { kind: 'found', mark: 'ok', title: C.found.title, line: C.found.line(check.found), more: C.found.more, hint: null, again: null, done: C.found.done };
  const wait = { mark: 'wait', hint: C.hint, again: C.again, done: C.later } as const;
  if (check && check.any) return { kind: 'almost', ...wait, title: C.almost.title, line: C.almost.line, more: C.almost.more };
  return { kind: 'nothing', ...wait, title: C.nothing.title, line: C.nothing.line, more: C.nothing.more };
}

/** One row of the Checklist. */
export interface CheckRow {
  id: 'read' | 'send' | 'fill';
  /** Ticked, not yet, or a warning with the way back. */
  state: 'ok' | 'no' | 'warn';
  title: string;
  line: string;
  /** The row's own button: Allow until iOS has asked, How while the watch's app has sent nothing. */
  pill: 'allow' | 'how' | null;
}

/** The Checklist: three rows that tick themselves, the line under them, and whether Check again stands. */
export interface Checklist {
  title: string;
  line: string;
  rows: [CheckRow, CheckRow, CheckRow];
  foot: string;
  again: string | null;
  done: string;
}

/** The Checklist from iOS's word and what the check found. Nothing counts as found before iOS has asked. */
export function checklist(asked: boolean, check: WatchCheck | null): Checklist {
  const L = SETUP_COPY.list;
  const n = asked && check ? check.found : 0, found = n > 0, any = found || (asked && !!check && check.any);
  const read: CheckRow = !asked ? { id: 'read', state: 'no', title: L.read.title, line: L.read.ask, pill: 'allow' }
    : !any ? { id: 'read', state: 'warn', title: L.read.title, line: L.read.off, pill: null }
      : { id: 'read', state: 'ok', title: L.read.title, line: L.read.ok, pill: null };
  const send: CheckRow = found ? { id: 'send', state: 'ok', title: L.send.title, line: L.send.ok(n), pill: null }
    : { id: 'send', state: 'no', title: L.send.title, line: L.send.no, pill: 'how' };
  const fill: CheckRow = found ? { id: 'fill', state: 'ok', title: L.fill.title, line: L.fill.ok, pill: null }
    : { id: 'fill', state: 'no', title: L.fill.title, line: L.fill.no, pill: null };
  return { title: L.title, line: L.line, rows: [read, send, fill], foot: asked ? L.checked : L.start, again: asked && !found ? SETUP_COPY.again : null, done: L.done };
}

/**
 * Whether the card stands on This Week: a build that holds Health, a watch not yet set up, and a card the athlete
 * has not sent away. Not now hides it for good; Your watch on Bugs is the way in after.
 */
export function inviteShows(health: boolean, since: string | null, asked: boolean, hidden: boolean): boolean {
  return health && !setUp(since, asked) && !hidden;
}
