// The watch import's guided setup in the Expo app, rule by rule (MIGRATION.md phase 4; D292 Amendment 3 with its
// corrections of 2026-11-29 and "COROS alone for the first build", docs/decisions/watch-import.md): every word the
// athlete reads, the check's three answers, the Checklist's rows, the Your watch block's line and button, when the
// card stands on This Week, what the check asks Health, and the wiring. Every expected value is typed by hand from
// the ruling; the window's first day is counted on the calendar (thirty days before December 5 is November 5).
// tests/integration/native-watch-setup.test.ts walks the card and the setup's calls on a test phone's keys.
//
// It reads the Expo app's sources and its config, never its packages.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, test } from 'vitest';
import type { WatchRun } from '@ia/core';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import { type HealthBridge, type HealthCalls, healthOver } from '../../frontends/native/src/watch-import/health-bridge.ts';
import { checkFrom, checkWatch } from '../../frontends/native/src/watch-import/watch-check.ts';
import { APP_NAME, SETUP_COPY, SETUP_WATCH, answerOf, checklist, inviteShows, runsWord, setUp, stepOf } from '../../frontends/native/src/watch-import/watch-setup-model.ts';
import { WATCH_INVITE_KEY, WATCH_KEY, type WatchRecord, type WatchState, hideInvite, inviteHidden } from '../../frontends/native/src/watch-import/watch-store.ts';
import { WATCH_COPY, watchBlock } from '../../frontends/native/src/watch-import/your-watch-model.ts';

process.env['TZ'] = 'America/New_York';
const HERE = dirname(fileURLToPath(import.meta.url));
const NATIVE = join(HERE, '..', '..', 'frontends', 'native');
const src = (...p: string[]): string => readFileSync(join(NATIVE, 'src', ...p), 'utf8');
const require = createRequire(import.meta.url);

/** The way back to Health's own switch, as Mario's phone showed it on 2026-11-29, the app named as Health lists the beta. */
const ACCESS_OFF = 'Turned access off? Open Health. Tap your picture. Under Privacy, tap Apps, then The Asylum. Turn on Workouts.';

describe('native watch setup: the words (D292 Amendment 3, its corrections, COROS alone)', () => {
  test('every word the setup holds, as the ruling types them', () => {
    // The two lines that carry a count are functions, read below; JSON leaves them out.
    assert.deepStrictEqual(JSON.parse(JSON.stringify(SETUP_COPY)), {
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
        line: 'This part happens in the COROS app.',
        rows: ['Open the COROS app', 'Profile', 'Settings', '3rd Party Apps', 'Data Sync', 'Apple Health'],
        on: 'Turn on',
        chips: ['Workouts', 'Walking + Running Distance'],
        hint: 'Then tap Allow. Come back here when you are done.',
        go: 'I did it',
      },
      found: { title: "You're set.", more: 'Your next run fills its run card by itself.', done: 'Done' },
      almost: {
        title: 'Almost there.',
        line: 'Health is open to us. Nothing from COROS is in it yet.',
        more: 'Sync your watch in the COROS app. Your next run shows up after that.',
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
        send: { title: 'COROS sends runs to Health', no: 'Not yet. It takes a minute in the COROS app.', how: 'How', hide: 'Hide' },
        fill: { title: 'Runs fill their cards', ok: 'Your next run lands on its run card.', no: 'Once the two above are done.' },
        checked: 'Checked just now. We check each time you open the app.',
        start: 'Start with the first one.',
        done: 'Done',
      },
    });
  });

  test('a count of runs: one run, else runs', () => {
    assert.equal(runsWord(1), '1 run');
    assert.equal(runsWord(6), '6 runs');
    assert.equal(runsWord(2), '2 runs');
    assert.equal(runsWord(0), '0 runs');
    assert.equal(SETUP_COPY.found.line(6), 'Found 6 runs from COROS in the last 30 days.');
    assert.equal(SETUP_COPY.found.line(1), 'Found 1 run from COROS in the last 30 days.');
    assert.equal(SETUP_COPY.list.send.ok(6), '6 runs found in the last 30 days.');
    assert.equal(SETUP_COPY.list.send.ok(1), '1 run found in the last 30 days.');
    assert.equal(WATCH_COPY.found(6), ' 6 runs found. Checked just now.');
    assert.equal(WATCH_COPY.found(1), ' 1 run found. Checked just now.');
  });

  test('the step over its bars', () => {
    assert.equal(stepOf(1), 'Step 1 of 3');
    assert.equal(stepOf(2), 'Step 2 of 3');
    assert.equal(stepOf(3), 'Step 3 of 3');
  });

  test('the watch is COROS alone, read under its app\'s name in Health', () => {
    assert.deepStrictEqual(SETUP_WATCH, { name: 'COROS', source: 'COROS', via: 'Through Apple Health' });
  });

  // Health lists the app under its own name, The Asylum from the cutover (D347): the tap path names the row that is there.
  test('the tap path names the app as Health lists it, which is the config\'s name', () => {
    const config = (require(join(NATIVE, 'app.config.js')) as () => { name: string })();
    assert.equal(APP_NAME, 'The Asylum');
    assert.equal(config.name, APP_NAME);
    assert.match(src('watch-import', 'watch-setup-model.ts'), /const ACCESS_OFF = 'Turned access off\? Open Health\. Tap your picture\. Under Privacy, tap Apps, then ' \+ APP_NAME \+ '\. Turn on Workouts\.';/);
  });

  // The Copy rule: no dash stands between words in anything the athlete reads.
  test('no line of the setup holds a dash between words', () => {
    const lines: string[] = [];
    const walk = (v: unknown): void => {
      if (typeof v === 'string') lines.push(v);
      else if (typeof v === 'function') lines.push(String((v as (n: number) => string)(6)));
      else if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === 'object') Object.values(v).forEach(walk);
    };
    walk(SETUP_COPY);
    // Counted on the typed object above: 5 on the card, Back, 4 on the pick, 7 and 13 on the first two steps, 4, 3
    // and 3 on the answers, 3 shared, and 21 on the Checklist.
    assert.equal(lines.length, 61);
    for (const l of lines) assert.doesNotMatch(l, / [-–—] |—|–/, l);
  });
});

describe('native watch setup: the check\'s three answers (Amendment 3 item 2, step 3)', () => {
  test('runs from the watch\'s app: set', () => {
    assert.deepStrictEqual(answerOf({ found: 6, any: true }), {
      kind: 'found', mark: 'ok', title: "You're set.", line: 'Found 6 runs from COROS in the last 30 days.',
      more: 'Your next run fills its run card by itself.', hint: null, again: null, done: 'Done',
    });
    assert.equal(answerOf({ found: 1, any: true }).line, 'Found 1 run from COROS in the last 30 days.');
    assert.equal(answerOf({ found: 1, any: true }).kind, 'found');
    // Found is found whatever the second word says.
    assert.equal(answerOf({ found: 2, any: false }).kind, 'found');
  });

  test('Health open to us and nothing from the watch\'s app: almost there', () => {
    assert.deepStrictEqual(answerOf({ found: 0, any: true }), {
      kind: 'almost', mark: 'wait', title: 'Almost there.', line: 'Health is open to us. Nothing from COROS is in it yet.',
      more: 'Sync your watch in the COROS app. Your next run shows up after that.',
      hint: 'We check again each time you open the app.', again: 'Check again', done: 'Done for now',
    });
  });

  test('nothing at all, and a check not yet made: no runs yet, with the way back', () => {
    const nothing = {
      kind: 'nothing', mark: 'wait', title: 'No runs in Health yet.', line: 'Run once with your watch and let it sync. Then check again.',
      more: ACCESS_OFF, hint: 'We check again each time you open the app.', again: 'Check again', done: 'Done for now',
    };
    assert.deepStrictEqual(answerOf({ found: 0, any: false }), nothing);
    assert.deepStrictEqual(answerOf(null), nothing);
  });
});

describe('native watch setup: the Checklist (Amendment 3 item 3)', () => {
  const READ = 'The Asylum can read Health', SEND = 'COROS sends runs to Health', FILL = 'Runs fill their cards';
  const NOT_YET = { id: 'send', state: 'no', title: SEND, line: 'Not yet. It takes a minute in the COROS app.', pill: 'how' };
  const WAITS = { id: 'fill', state: 'no', title: FILL, line: 'Once the two above are done.', pill: null };

  test('before iOS has asked: Allow on the first row, and no Check again', () => {
    const l = checklist(false, null);
    assert.deepStrictEqual(l, {
      title: 'Your watch', line: 'Three things, once. Each one ticks itself.',
      rows: [{ id: 'read', state: 'no', title: READ, line: 'iOS asks you once.', pill: 'allow' }, NOT_YET, WAITS],
      foot: 'Start with the first one.', again: null, done: 'Done',
    });
    // Nothing counts as found before iOS has asked, whatever a check held from before.
    assert.deepStrictEqual(checklist(false, { found: 6, any: true }), l);
  });

  test('asked, and nothing at all: a warning with the way back', () => {
    const l = checklist(true, { found: 0, any: false });
    assert.deepStrictEqual(l, {
      title: 'Your watch', line: 'Three things, once. Each one ticks itself.',
      rows: [{ id: 'read', state: 'warn', title: READ, line: 'We asked. We see no runs at all. ' + ACCESS_OFF, pill: null }, NOT_YET, WAITS],
      foot: 'Checked just now. We check each time you open the app.', again: 'Check again', done: 'Done',
    });
    assert.deepStrictEqual(checklist(true, null), l, 'a check not yet made reads as nothing at all');
  });

  test('asked, Health open and nothing from the watch\'s app: the first row ticks, How on the second', () => {
    assert.deepStrictEqual(checklist(true, { found: 0, any: true }), {
      title: 'Your watch', line: 'Three things, once. Each one ticks itself.',
      rows: [{ id: 'read', state: 'ok', title: READ, line: 'Runs from your phone and your watch.', pill: null }, NOT_YET, WAITS],
      foot: 'Checked just now. We check each time you open the app.', again: 'Check again', done: 'Done',
    });
  });

  test('runs found: every row ticks, and Check again goes', () => {
    assert.deepStrictEqual(checklist(true, { found: 6, any: true }), {
      title: 'Your watch', line: 'Three things, once. Each one ticks itself.',
      rows: [
        { id: 'read', state: 'ok', title: READ, line: 'Runs from your phone and your watch.', pill: null },
        { id: 'send', state: 'ok', title: SEND, line: '6 runs found in the last 30 days.', pill: null },
        { id: 'fill', state: 'ok', title: FILL, line: 'Your next run lands on its run card.', pill: null },
      ],
      foot: 'Checked just now. We check each time you open the app.', again: null, done: 'Done',
    });
    assert.equal(checklist(true, { found: 1, any: true }).rows[1].line, '1 run found in the last 30 days.');
    // Runs found say Health is open, whatever the second word says.
    assert.equal(checklist(true, { found: 1, any: false }).rows[0].state, 'ok');
  });
});

describe('native watch setup: the Your watch block\'s line and button (Amendment 3 item 1)', () => {
  const rec = (over: Partial<WatchRecord> = {}): WatchRecord => ({ ids: ['a'], date: '2026-11-20', seconds: 2700, metres: 7500, prog: 'p1', week: 11, key: 'fri', to: 'card', wrote: { run_dist: '4.66', run_mins: '45.00', run_pace: '9:39/mi' }, at: 1, told: false, ...over });
  const state = (over: Partial<WatchState> = {}): WatchState => ({ since: '2026-11-01', source: 'COROS', last: null, ids: [], runs: [], ...over });
  const OFF = { note: 'Not set up. Runs from your watch can fill your run cards by themselves.', button: 'Set it up', runs: [] };
  const LISTED = [{ id: 'a', head: 'Fri, Nov 20 · 4.66 mi · 45:00', where: 'On your run card.' }];

  test('never connected: not set up, Set it up, whatever a check holds', () => {
    assert.deepStrictEqual(watchBlock(state({ since: null }), true, null), OFF);
    assert.deepStrictEqual(watchBlock(state({ since: null }), true, { found: 6, any: true }), OFF);
  });

  test('connected, and iOS has not asked on this phone: not set up', () => {
    assert.deepStrictEqual(watchBlock(state({ runs: [rec()] }), false, { found: 6, any: true }), OFF);
  });

  test('set up with nothing read and nothing found: waiting for a first run, Open', () => {
    const waiting = { note: 'COROS through Apple Health. Waiting for your first run.', button: 'Open', runs: [] };
    assert.deepStrictEqual(watchBlock(state(), true, null), waiting);
    assert.deepStrictEqual(watchBlock(state(), true, { found: 0, any: true }), waiting);
    assert.deepStrictEqual(watchBlock(state(), true, { found: 0, any: false }), waiting);
  });

  test('a check that found runs counts them on the line, runs listed or not', () => {
    assert.deepStrictEqual(watchBlock(state({ runs: [rec()] }), true, { found: 6, any: true }), { note: 'COROS through Apple Health. 6 runs found. Checked just now.', button: 'Open', runs: LISTED });
    assert.deepStrictEqual(watchBlock(state({ runs: [rec()] }), true, { found: 1, any: true }), { note: 'COROS through Apple Health. 1 run found. Checked just now.', button: 'Open', runs: LISTED });
    assert.equal(watchBlock(state(), true, { found: 6, any: true }).note, 'COROS through Apple Health. 6 runs found. Checked just now.');
  });

  test('a check that found none, with runs listed: the line stops at Health', () => {
    assert.deepStrictEqual(watchBlock(state({ runs: [rec()] }), true, { found: 0, any: true }), { note: 'COROS through Apple Health.', button: 'Open', runs: LISTED });
    assert.deepStrictEqual(watchBlock(state({ runs: [rec()] }), true, null), { note: 'COROS through Apple Health.', button: 'Open', runs: LISTED });
  });
});

describe('native watch setup: the card on This Week and its hide (Amendment 3 item 1)', () => {
  test('set up is a day connected and iOS\'s word, both', () => {
    assert.equal(setUp('2026-12-05', true), true);
    assert.equal(setUp('2026-12-05', false), false);
    assert.equal(setUp(null, true), false);
    assert.equal(setUp(null, false), false);
  });

  test('the card stands where the build holds Health, the watch is not set up and the athlete has not sent it away', () => {
    assert.equal(inviteShows(true, null, true, false), true, 'never connected');
    assert.equal(inviteShows(true, null, false, false), true);
    assert.equal(inviteShows(true, '2026-12-05', false, false), true, 'a backup\'s day connected, on a phone iOS has not asked');
    assert.equal(inviteShows(false, null, true, false), false, 'no Health on this build');
    assert.equal(inviteShows(true, '2026-12-05', true, false), false, 'set up');
    assert.equal(inviteShows(true, null, true, true), false, 'Not now');
    assert.equal(inviteShows(true, '2026-12-05', false, true), false);
  });

  test('Not now writes one key of its own, and no other', () => {
    assert.equal(WATCH_INVITE_KEY, 'ia_watch_invite');
    const store = memoryStore();
    store.set('ia_active', 'p1');
    assert.equal(inviteHidden(store), false);
    hideInvite(store);
    assert.deepStrictEqual(store.keys().sort(), ['ia_active', 'ia_watch_invite']);
    assert.equal(store.get('ia_watch_invite'), '1');
    assert.equal(store.get('ia_active'), 'p1');
    assert.equal(store.get(WATCH_KEY), null, 'the import\'s own key is not touched');
    assert.equal(inviteHidden(store), true);
    // Only its own mark hides the card.
    store.set('ia_watch_invite', '0');
    assert.equal(inviteHidden(store), false);
    store.set('ia_watch_invite', '');
    assert.equal(inviteHidden(store), false);
  });
});

describe('native watch setup: the check (Amendment 3, what the app can check)', () => {
  const NOW = new Date(2026, 11, 5, 14, 0).getTime();
  const run = (id: string, source: string, startMs = NOW - 3 * 86400000): WatchRun => ({ id, source, startMs, seconds: 2700, metres: 7500, indoor: false });
  type Asks = { runs: [Date, Date][]; moved: [Date, Date][] };
  function health(runs: WatchRun[] | null, moved: boolean, asks: Asks = { runs: [], moved: [] }): { h: Pick<HealthBridge, 'runs' | 'moved'>; asks: Asks } {
    return { asks, h: { runs: async (from, to) => { asks.runs.push([from, to]); return runs; }, moved: async (from, to) => { asks.moved.push([from, to]); return moved; } } };
  }

  test('it asks from the phone\'s midnight thirty days back to now', async () => {
    // Thirty days before December 5 is November 5; the window is not cut at the day connected.
    assert.equal(checkFrom(NOW).getTime(), new Date(2026, 10, 5).getTime());
    assert.equal(checkFrom(new Date(2026, 11, 5, 0, 0).getTime()).getTime(), new Date(2026, 10, 5).getTime());
    assert.equal(checkFrom(new Date(2026, 11, 5, 23, 59, 59, 999).getTime()).getTime(), new Date(2026, 10, 5).getTime());
    // Across the clocks going back (November 1, 2026 in New York), midnight is still midnight.
    assert.equal(checkFrom(new Date(2026, 10, 20, 9, 0).getTime()).getTime(), new Date(2026, 9, 21).getTime());
    const { h, asks } = health([], false);
    await checkWatch(h, 'COROS', NOW);
    assert.equal(asks.runs.length, 1);
    assert.equal(asks.runs[0]![0].getTime(), new Date(2026, 10, 5).getTime());
    assert.equal(asks.runs[0]![1].getTime(), NOW);
  });

  test('a run is the watch\'s by its app\'s name, case and spaces aside, whatever its date', async () => {
    const mixed = [run('a', 'coros '), run('b', 'Health'), run('c', 'COROS', new Date(2026, 10, 5, 6, 0).getTime()), run('d', 'Garmin Connect'), run('e', ' Coros')];
    assert.deepStrictEqual(await checkWatch(health(mixed, false).h, 'COROS', NOW), { found: 3, any: true });
    assert.deepStrictEqual(await checkWatch(health(mixed, false).h, 'Health', NOW), { found: 1, any: true });
    assert.deepStrictEqual(await checkWatch(health([run('a', 'coros ')], false).h, 'COROS', NOW), { found: 1, any: true });
    assert.deepStrictEqual(await checkWatch(health([run('b', 'Health')], false).h, 'COROS', NOW), { found: 0, any: true });
  });

  test('the distance entries are asked only when no run came back, in the same window', async () => {
    const some = health([run('b', 'Health')], false);
    assert.deepStrictEqual(await checkWatch(some.h, 'COROS', NOW), { found: 0, any: true });
    assert.equal(some.asks.moved.length, 0, 'a run of any app says Health is open');
    const none = health([], true);
    assert.deepStrictEqual(await checkWatch(none.h, 'COROS', NOW), { found: 0, any: true });
    assert.equal(none.asks.moved.length, 1);
    assert.equal(none.asks.moved[0]![0].getTime(), new Date(2026, 10, 5).getTime());
    assert.equal(none.asks.moved[0]![1].getTime(), NOW);
    const bare = health([], false);
    assert.deepStrictEqual(await checkWatch(bare.h, 'COROS', NOW), { found: 0, any: false });
    assert.equal(bare.asks.moved.length, 1);
  });

  test('a read Health does not answer is nothing at all, and the entries are not asked', async () => {
    const locked = health(null, true);
    assert.deepStrictEqual(await checkWatch(locked.h, 'COROS', NOW), { found: 0, any: false });
    assert.equal(locked.asks.moved.length, 0);
  });

  test('the check is handed no store: it writes nothing', () => {
    assert.equal(checkWatch.length, 3);
    const code = src('watch-import', 'watch-check.ts').replace(/^\/\/.*$/gm, '');
    assert.doesNotMatch(code, /store|StateStore|writeWatch|connectWatch|\.set\(/i);
  });

  function calls(amounts: (type: string, o: unknown) => Promise<readonly { quantity: number }[]>): HealthCalls {
    return {
      isHealthDataAvailable: () => true,
      getRequestStatusForAuthorization: async () => 2,
      requestAuthorization: async () => true,
      queryWorkoutSamples: async () => [],
      queryQuantitySamples: amounts,
      configureBackgroundTypes: async () => true,
      subscribeToChanges: () => ({ remove: () => {} }),
    };
  }

  test('moved asks Health for one walking and running distance entry in the window', async () => {
    const asked: unknown[] = [];
    const from = new Date(2026, 10, 5), to = new Date(NOW);
    const one = healthOver(calls(async (type, o) => { asked.push([type, o]); return [{ quantity: 12 }]; }))!;
    assert.equal(await one.moved(from, to), true);
    assert.deepStrictEqual(asked, [['HKQuantityTypeIdentifierDistanceWalkingRunning', { filter: { date: { startDate: from, endDate: to } }, unit: 'm', limit: 1 }]]);
    assert.equal(await healthOver(calls(async () => []))!.moved(from, to), false, 'none handed back');
    assert.equal(await healthOver(calls(async () => { throw new Error('locked'); }))!.moved(from, to), false, 'a throw is not an entry');
  });
});

describe('native watch setup: the wiring (Amendment 3)', () => {
  const app = src('App.tsx');
  const cover = src('watch-import', 'WatchSetup.tsx');
  const card = src('watch-import', 'WatchInvite.tsx');

  test('the shell provides the setup to every screen, around its root', () => {
    assert.match(app, /return \(\s*<SetupContext\.Provider value=\{setupShell\}>\s*<LiveContext\.Provider value=\{shell\}>/);
    assert.match(app, /<\/LiveContext\.Provider>\s*<\/SetupContext\.Provider>\s*\);/);
    assert.match(app, /const setupShell = useMemo<SetupShell>\(\(\) => \(\{\s*open: setSetup,\s*check: watchCheck,\s*hidden: inviteOff,\s*hide: \(\) => \{ hideInvite\(phoneStore\); setInviteOff\(true\); \},\s*health: !!HEALTH,\s*asked: healthAsked !== false,\s*\}\), \[watchCheck, inviteOff, healthAsked\]\);/);
    assert.match(app, /const \[inviteOff, setInviteOff\] = useState\(\(\) => inviteHidden\(phoneStore\)\);/);
    // With no provider nothing opens and no card stands.
    assert.match(src('watch-import', 'setup-context.ts'), /createContext<SetupShell>\(\{ open: \(\) => \{\}, check: null, hidden: true, hide: \(\) => \{\}, health: false, asked: false \}\)/);
  });

  test('the check runs beside each read, as the shell is built and on each return to the front, and is kept in memory', () => {
    assert.match(app, /const \[watchCheck, setWatchCheck\] = useState<WatchCheck \| null>\(null\);/);
    assert.match(app, /const checkHealth = useCallback\(\(\): Promise<void> => \(HEALTH\s*\? checkWatch\(HEALTH, readWatch\(phoneStore\)\.source, Date\.now\(\)\)\.then\(setWatchCheck, \(\) => \{[^}]*\}\)\s*: Promise\.resolve\(\)\), \[\]\);/);
    assert.match(app, /useEffect\(\(\) => \{\s*if \(!HEALTH \|\| !watchOn \|\| healthAsked !== true\) return;\s*checkHealth\(\);\s*const front = AppState\.addEventListener\('change', \(s\) => \{ if \(s === 'active'\) checkHealth\(\); \}\);\s*return \(\) => front\.remove\(\);\s*\}, \[checkHealth, watchOn, healthAsked\]\);/);
  });

  test('the cover stands beside the wizard\'s, taken down as it closes, under the toast', () => {
    assert.match(app, /const \[setup, setSetup\] = useState<SetupFrom \| null>\(null\);/);
    assert.match(app, /\{setup && \(\s*<WatchSetup palette=\{p\} store=\{phoneStore\} from=\{setup\} asked=\{healthAsked !== false\} check=\{watchCheck\}\s*onAllow=\{allowHealth\} onCheck=\{checkHealth\} say=\{say\} onClose=\{\(\) => setSetup\(null\)\} \/>\s*\)\}/);
    assert.ok(app.indexOf('<Wizard key=') < app.indexOf('<WatchSetup palette='), 'after the wizard');
    assert.ok(app.indexOf('<WatchSetup palette=') < app.indexOf('{toast && <Toast'), 'under the toast, so a refusal is read');
  });

  test('the cover is over the whole screen, and opens on Steps until the watch is set up', () => {
    assert.match(cover, /<View testID=\{'watch-setup-' \+ from\} accessibilityViewIsModal style=\{\[StyleSheet\.absoluteFill, \{ backgroundColor: p\.bg \}\]\}>/);
    assert.match(cover, /useState<Screen>\(\(\) => \(setUp\(readWatch\(store\)\.since, asked\) \? 'list' : 'pick'\)\);/);
  });

  test('the steps go in order, and Back goes one back', () => {
    assert.match(cover, /\{top\(onClose, 0\)\}\s*\{title\(C\.pick\.title\)\}/);
    assert.match(cover, /foot = button\('watch-setup-next', C\.pick\.next, true, \(\) => setScreen\(1\)\);/);
    assert.match(cover, /\{top\(\(\) => setScreen\('pick'\), 1\)\}\s*\{title\(C\.allow\.title\)\}/);
    assert.match(cover, /\{top\(\(\) => setScreen\(1\), 2\)\}\s*\{title\(C\.send\.title\)\}/);
    assert.match(cover, /\{top\(\(\) => setScreen\(2\), 3\)\}/);
    assert.match(cover, /\{top\(onClose, 0\)\}\s*\{title\(l\.title\)\}/);
    // The step's bars: its own and those before it filled.
    assert.match(cover, /\{\[1, 2, 3\]\.map\(\(i\) => <View key=\{i\} testID=\{'watch-setup-bar-' \+ i\} style=\{\[s\.barOne, \{ backgroundColor: i <= step \? p\.accent : p\.border2 \}\]\} \/>\)\}/);
    assert.match(cover, /\{step !== 0 && <Text testID="watch-setup-step" style=\{\[s\.stepOf, \{ color: p\.muted \}\]\}>\{stepOf\(step\)\}<\/Text>\}/);
  });

  test('Allow is one ask at a time; refused, it says so and stays', () => {
    assert.match(cover, /const allow = \(then: \(\) => void\): void => \{\s*if \(busy\) return;\s*setBusy\(true\);\s*onAllow\(\)\.then\(\(ok\) => \{\s*setBusy\(false\);\s*if \(ok\) then\(\); else say\(WATCH_COPY\.refused\);\s*\}, \(\) => setBusy\(false\)\);\s*\};/);
    assert.equal(WATCH_COPY.refused, 'Health did not open. Try again.');
    assert.match(cover, /foot = button\('watch-setup-allow', C\.allow\.go, true, \(\) => allow\(\(\) => setScreen\(2\)\)\);/);
    assert.match(cover, /<Pressable testID="watch-setup-pill-allow" accessibilityRole="button" accessibilityState=\{\{ disabled: busy \}\} disabled=\{busy\} onPress=\{\(\) => allow\(\(\) => \{\}\)\}/);
  });

  test('I did it runs the check, then shows what it found; Check again runs it in place; Done closes', () => {
    assert.match(cover, /const recheck = \(then: \(\) => void\): void => \{\s*if \(busy\) return;\s*setBusy\(true\);\s*onCheck\(\)\.then\(\(\) => \{ setBusy\(false\); then\(\); \}, \(\) => setBusy\(false\)\);\s*\};/);
    assert.match(cover, /foot = button\('watch-setup-did', C\.send\.go, true, \(\) => recheck\(\(\) => setScreen\(3\)\)\);/);
    assert.match(cover, /const a = answerOf\(check\);/);
    assert.match(cover, /const l = checklist\(asked, check\);/);
    const foot = /foot = \(\s*<>\s*\{(a|l)\.again !== null && button\('watch-setup-again', \1\.again, false, \(\) => recheck\(\(\) => \{\}\)\)\}\s*\{button\('watch-setup-done', \1\.done, true, onClose\)\}\s*<\/>\s*\);/g;
    assert.deepStrictEqual([...cover.matchAll(foot)].map((m) => m[1]), ['a', 'l'], 'Step 3 and the Checklist');
    assert.match(cover, /disabled=\{busy\} onPress=\{onPress\}/, 'a button waits while an ask is out');
  });

  test('Step 3 draws the answer: its mark, its lines, and the hint where there is one', () => {
    assert.match(cover, /<View testID=\{'watch-setup-mark-' \+ a\.mark\} style=\{\[s\.mark, \{ backgroundColor: a\.mark === 'ok' \? OK_TINT : p\.surface2 \}\]\}>\s*<Mark kind=\{a\.mark\} size=\{28\} color=\{a\.mark === 'ok' \? p\.run : p\.muted\} \/>\s*<\/View>\s*\{title\(a\.title\)\}\s*\{line\(a\.line\)\}\s*\{quiet\(a\.more\)\}\s*\{a\.hint !== null && hint\(a\.hint\)\}/);
  });

  test('the Checklist draws each row\'s state, its words and its own button; How shows Step 2\'s taps and reads Hide', () => {
    assert.match(cover, /<View testID="watch-setup-list" style=\{\[s\.list, \{ backgroundColor: p\.surface \}\]\}>\{l\.rows\.map\(row\)\}<\/View>\s*<Text testID="watch-setup-foot" style=\{\[s\.foot, \{ color: p\.muted \}\]\}>\{l\.foot\}<\/Text>/);
    assert.match(cover, /backgroundColor: r\.state === 'ok' \? p\.run : r\.state === 'warn' \? 'rgba\(' \+ p\.signalRgb \+ ',0\.16\)' : p\.surface2/);
    assert.match(cover, /<Mark kind=\{r\.state === 'ok' \? 'ok' : r\.state === 'warn' \? 'warn' : 'dot'\} size=\{15\} color=\{r\.state === 'ok' \? '#fff' : r\.state === 'warn' \? p\.signal : p\.muted\} \/>/);
    assert.match(cover, /<Text style=\{\[s\.itemTitle, \{ color: p\.text \}\]\}>\{r\.title\}<\/Text>\s*<Text style=\{\[s\.itemLine, \{ color: p\.muted \}\]\}>\{r\.line\}<\/Text>\s*\{r\.pill === 'how' && how && <View style=\{s\.more\}>\{taps\(p\.surface2, p\.surface\)\}<\/View>\}/);
    assert.match(cover, /\{r\.pill === 'allow' && \(\s*<Pressable testID="watch-setup-pill-allow"/);
    assert.match(cover, /\{r\.pill === 'how' && \(\s*<Pressable testID="watch-setup-pill-how" accessibilityRole="button" accessibilityState=\{\{ expanded: how \}\} onPress=\{\(\) => setHow\(\(on\) => !on\)\}[^\n]*>\s*<Text style=\{\[s\.pillText, \{ color: p\.text \}\]\}>\{how \? C\.list\.send\.hide : C\.list\.send\.how\}<\/Text>/);
    assert.match(cover, /const \[how, setHow\] = useState\(false\);/);
  });

  test('Step 2 draws the taps in order, numbered from one, then what to turn on', () => {
    assert.match(cover, /\{C\.send\.rows\.map\(\(row, i\) => \(\s*<View key=\{row\} style=\{s\.pathRow\}>\s*<View style=\{\[s\.num, \{ backgroundColor: inner \}\]\}><Text style=\{\[s\.numText, \{ color: p\.text \}\]\}>\{i \+ 1\}<\/Text><\/View>\s*<Text style=\{\[s\.pathText, i === 0 \? \{ color: p\.muted, fontWeight: '500' \} : \{ color: p\.text \}\]\}>\{row\}<\/Text>/);
    assert.match(cover, /<Text style=\{\[s\.label, \{ color: p\.muted \}\]\}>\{C\.send\.on\}<\/Text>\s*\{chips\(C\.send\.chips, inner\)\}\s*\{hint\(C\.send\.hint\)\}/);
    assert.match(cover, /\{line\(C\.send\.line\)\}\s*\{taps\(p\.surface, p\.surface2\)\}/);
    assert.match(cover, /\{chips\(C\.allow\.chips, p\.surface2\)\}\s*\{hint\(C\.allow\.hint\)\}/);
  });

  test('each screen draws its title, then its line', () => {
    assert.match(cover, /\{title\(C\.pick\.title\)\}\s*\{line\(C\.pick\.line\)\}\s*<Text style=\{\[s\.label, \{ color: p\.muted \}\]\}>\{C\.pick\.which\}<\/Text>\s*<View style=\{s\.pick\}>/);
    assert.match(cover, /\{title\(C\.allow\.title\)\}\s*\{line\(C\.allow\.line\)\}\s*<View style=\{\[s\.card, \{ backgroundColor: p\.surface \}\]\}>/);
    assert.match(cover, /\{title\(C\.send\.title\)\}\s*\{line\(C\.send\.line\)\}/);
    assert.match(cover, /\{title\(l\.title\)\}\s*\{quiet\(l\.line\)\}\s*<View testID="watch-setup-list"/);
    // The words themselves: a title, a line, a quiet line and a hint each draw what they are handed, a button its label, Back its word.
    assert.match(cover, /const title = \(text: string\): ReactNode => <Text testID="watch-setup-title" accessibilityRole="header" lineBreakStrategyIOS="push-out" style=\{\[s\.title, \{ color: p\.text \}\]\}>\{text\}<\/Text>;/);
    assert.match(cover, /const line = \(text: string\): ReactNode => <Text style=\{\[s\.line, \{ color: p\.text \}\]\}>\{text\}<\/Text>;/);
    assert.match(cover, /const quiet = \(text: string\): ReactNode => <Text style=\{\[s\.quiet, \{ color: p\.muted \}\]\}>\{text\}<\/Text>;/);
    assert.match(cover, /const hint = \(text: string\): ReactNode => <Text style=\{\[s\.hint, \{ color: p\.muted \}\]\}>\{text\}<\/Text>;/);
    assert.match(cover, /<Text style=\{\[s\.btnText, \{ color: ink \? p\.onInk : p\.text \}\]\}>\{label\}<\/Text>/);
    assert.match(cover, /<Pressable testID="watch-setup-back" accessibilityRole="button" onPress=\{back\}[^\n]*>\s*<Text style=\{\[s\.backText, \{ color: p\.text \}\]\}>\{C\.back\}<\/Text>/);
    assert.match(cover, /\{words\.map\(\(w\) => <View key=\{w\} style=\{\[s\.chip, \{ backgroundColor: ground \}\]\}><Text style=\{\[s\.chipText, \{ color: p\.text \}\]\}>\{w\}<\/Text><\/View>\)\}/);
    assert.match(cover, /style=\{\(\{ pressed \}\) => \[s\.btn, \{ backgroundColor: ink \? p\.accent : p\.surface \}, pressed && s\.sunk\]\}/);
  });

  test('the pick holds COROS alone, already picked', () => {
    assert.match(cover, /<View testID="watch-setup-watch" accessibilityRole="button" accessibilityState=\{\{ selected: true \}\}[^\n]*>\s*<Text style=\{\[s\.tileName, \{ color: p\.onInk \}\]\}>\{SETUP_WATCH\.name\}<\/Text>\s*<Text style=\{\[s\.tileVia, \{ color: p\.onInk \}\]\}>\{SETUP_WATCH\.via\}<\/Text>/);
    assert.equal((cover.match(/testID="watch-setup-watch"/g) || []).length, 1);
    assert.doesNotMatch(cover, /Garmin|Apple Watch|Another watch|Linking/);
  });

  test('the card stands on This Week above the day\'s cards, and is the model\'s to show', () => {
    const week = src('this-week', 'ThisWeek.tsx');
    assert.match(week, /<WatchInvite palette=\{p\} store=\{store\} \/>\s*<CardContext\.Provider value=\{cardShell\}>/);
    assert.match(card, /const setup = useContext\(SetupContext\);\s*if \(!inviteShows\(setup\.health, readWatch\(store\)\.since, setup\.asked, setup\.hidden\)\) return null;/);
    assert.match(card, /<Text style=\{\[s\.over, \{ color: p\.muted \}\]\}>\{C\.over\}<\/Text>\s*<Text accessibilityRole="header" style=\{\[s\.title, \{ color: p\.text \}\]\}>\{C\.title\}<\/Text>\s*<Text style=\{\[s\.line, \{ color: p\.muted \}\]\}>\{C\.line\}<\/Text>/);
    assert.match(card, /<Pressable testID="watch-invite-go" accessibilityRole="button" onPress=\{\(\) => setup\.open\('week'\)\}[^\n]*>\s*<Text style=\{\[s\.goText, \{ color: p\.onInk \}\]\}>\{C\.go\}<\/Text>/);
    assert.match(card, /<Pressable testID="watch-invite-no" accessibilityRole="button" onPress=\{setup\.hide\}[^\n]*>\s*<Text style=\{\[s\.noText, \{ color: p\.muted \}\]\}>\{C\.no\}<\/Text>/);
  });

  test('no file of the setup opens another app or names a watch that is not checked', () => {
    for (const f of ['watch-setup-model.ts', 'watch-check.ts', 'setup-context.ts', 'WatchInvite.tsx', 'WatchSetup.tsx']) {
      assert.doesNotMatch(src('watch-import', f), /Linking|openURL|x-apple-health|Garmin Connect/, f);
    }
  });
});
