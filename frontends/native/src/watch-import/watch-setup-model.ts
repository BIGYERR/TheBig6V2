// The watch import's guided setup, its words and what each screen draws (MIGRATION.md phase 4; D292 Amendment 3 with
// its corrections of 2026-11-29 and "every watch on the pick", docs/decisions/watch-import.md): the card on
// This Week, the pick of the watch, the three steps, the check's three answers and the Checklist's three rows. The
// words that name the watch follow the one picked (setupCopy).
// Nothing here asks Health or the store anything: it is handed what the check found (watch-check.ts) and whether iOS
// has shown its sheet, and says what to draw. The preview is docs/design/watch-setup.html; where the two differ the
// words here are the ruling's.
import { WATCHES, type Watch } from '@ia/core';

import { WATCH_WINDOW_DAYS } from './watch-read';

/**
 * The app as Health lists it under Privacy, Apps: the app's own name (app.config.js), which a test holds equal
 * to the config's: The Asylum from the cutover (D347). The tap path has to name the row that is there.
 */
export const APP_NAME = 'The Asylum';

/** A watch the setup offers, and every word of the setup that names it. */
export interface SetupWatch {
  /** Its tile, and the value the import's key holds under `source` (core's watchMade reads it). */
  name: Watch;
  via: string;
  /** Who saved the runs, inside a line: "Found 6 runs from <from>". */
  from: string;
  /** The same at the head of a line: "<who> sends runs to Health". */
  who: string;
  /** Step 2: its title and line, the taps in the watch's app (none where there is nothing to do), its button. */
  send: { title: string; line: string; rows: readonly string[] | null; go: string };
  /** What to do while nothing from it is in Health: the check's Almost there, and the Checklist's Not yet. */
  sync: string;
  notYet: string;
}

const THROUGH = 'Through Apple Health';
const SEND = 'Send your runs to Health.';
/** The steps in a watch's own app: open it, then the taps in the order they are tapped. */
const inApp = (app: string, taps: string[]): SetupWatch['send'] => ({ title: SEND, line: 'This part happens in the ' + app + ' app.', rows: ['Open the ' + app + ' app', ...taps], go: 'I did it' });

/** The watches, in the pick's order (Amendment 3, every watch on the pick). */
export const SETUP_WATCHES: Readonly<Record<Watch, SetupWatch>> = {
  COROS: {
    name: 'COROS', via: THROUGH, from: 'COROS', who: 'COROS',
    send: inApp('COROS', ['Profile', 'Settings', '3rd Party Apps', 'Data Sync', 'Apple Health']),
    sync: 'Sync your watch in the COROS app.', notYet: 'Not yet. It takes a minute in the COROS app.',
  },
  Garmin: {
    name: 'Garmin', via: THROUGH, from: 'Garmin Connect', who: 'Garmin Connect',
    send: inApp('Garmin Connect', ['More', 'Settings', 'Connected Apps', 'Apple Health']),
    sync: 'Sync your watch in the Garmin Connect app.', notYet: 'Not yet. It takes a minute in the Garmin Connect app.',
  },
  'Apple Watch': {
    name: 'Apple Watch', via: THROUGH, from: 'your Apple Watch', who: 'Your Apple Watch',
    send: { title: 'Your watch is ready.', line: 'Nothing to do here. Your Apple Watch saves each run to Health by itself.', rows: null, go: 'Next' },
    sync: 'Record a run with the Workout app on your watch.', notYet: 'Not yet. Record a run with the Workout app on your watch.',
  },
};

/** The watches the pick draws, in order. */
export const PICK = WATCHES.map((w) => SETUP_WATCHES[w]);

/** The watch the import's key names, or null where it names none the pick offers. */
export const pickedWatch = (source: string): SetupWatch | null => PICK.find((w) => w.name.toLowerCase() === source.trim().toLowerCase()) || null;

/** The watch the setup's words name: the one the key holds, COROS where it holds another. */
export const setupWatch = (source: string): SetupWatch => pickedWatch(source) || SETUP_WATCHES.COROS;

/** The watch the setup opens on before any pick: COROS, the key's own (`source` of a fresh key). */
export const SETUP_WATCH = SETUP_WATCHES.COROS;

/** What the check found: the watch app's runs in the window, and whether Health handed back anything at all. */
export interface WatchCheck { found: number; any: boolean }

/** A count of runs as the app says it: "1 run", "6 runs". */
export const runsWord = (n: number): string => (n === 1 ? '1 run' : n + ' runs');

const ACCESS_OFF = 'Turned access off? Open Health. Tap your picture. Under Privacy, tap Apps, then ' + APP_NAME + '. Turn on Workouts.';

/** Every word of the setup, for one watch. */
export const setupCopy = (W: SetupWatch) => ({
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
    title: W.send.title,
    line: W.send.line,
    rows: W.send.rows,
    on: 'Turn on',
    chips: ['Workouts', 'Walking + Running Distance'],
    hint: 'Then tap Allow. Come back here when you are done.',
    go: W.send.go,
  },
  found: {
    title: "You're set.",
    line: (n: number): string => 'Found ' + runsWord(n) + ' from ' + W.from + ' in the last ' + WATCH_WINDOW_DAYS + ' days.',
    more: 'Your next run fills its run card by itself.',
    done: 'Done',
  },
  almost: {
    title: 'Almost there.',
    line: 'Health is open to us. Nothing from ' + W.from + ' is in it yet.',
    more: W.sync + ' Your next run shows up after that.',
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
      title: W.who + ' sends runs to Health',
      ok: (n: number): string => runsWord(n) + ' found in the last ' + WATCH_WINDOW_DAYS + ' days.',
      no: W.notYet,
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
});

/** Every word of the setup, as it reads for COROS. */
export const SETUP_COPY = setupCopy(SETUP_WATCH);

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
export function answerOf(check: WatchCheck | null, watch: SetupWatch = SETUP_WATCH): Answer {
  const C = setupCopy(watch);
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
export function checklist(asked: boolean, check: WatchCheck | null, watch: SetupWatch = SETUP_WATCH): Checklist {
  const C = setupCopy(watch), L = C.list;
  const n = asked && check ? check.found : 0, found = n > 0, any = found || (asked && !!check && check.any);
  const read: CheckRow = !asked ? { id: 'read', state: 'no', title: L.read.title, line: L.read.ask, pill: 'allow' }
    : !any ? { id: 'read', state: 'warn', title: L.read.title, line: L.read.off, pill: null }
      : { id: 'read', state: 'ok', title: L.read.title, line: L.read.ok, pill: null };
  const send: CheckRow = found ? { id: 'send', state: 'ok', title: L.send.title, line: L.send.ok(n), pill: null }
    : { id: 'send', state: 'no', title: L.send.title, line: L.send.no, pill: watch.send.rows ? 'how' : null };
  const fill: CheckRow = found ? { id: 'fill', state: 'ok', title: L.fill.title, line: L.fill.ok, pill: null }
    : { id: 'fill', state: 'no', title: L.fill.title, line: L.fill.no, pill: null };
  return { title: L.title, line: L.line, rows: [read, send, fill], foot: asked ? L.checked : L.start, again: asked && !found ? C.again : null, done: L.done };
}

/**
 * Whether the card stands on This Week: a build that holds Health, a watch not yet set up, and a card the athlete
 * has not sent away. Not now hides it for good; Your watch on Bugs is the way in after.
 */
export function inviteShows(health: boolean, since: string | null, asked: boolean, hidden: boolean): boolean {
  return health && !setUp(since, asked) && !hidden;
}
