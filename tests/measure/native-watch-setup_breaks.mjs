// native-watch-setup: when one rule of the Expo app's guided watch setup is broken, which test files go red?
// Read-only on this checkout (measure). Each break changes one rule in a copy of the tree: a rule of the words and
// what each screen draws (frontends/native/src/watch-import/watch-setup-model.ts), of the check (watch-check.ts), of
// what Health is asked for it (health-bridge.ts, moved), of the card's hide (watch-store.ts), of the block's counted
// line (your-watch-model.ts), of how the screens reach the cover (setup-context.ts), of the card (WatchInvite.tsx),
// of the cover (WatchSetup.tsx), or of the wiring (App.tsx, this-week/ThisWeek.tsx). The fast files are run on each;
// the files and tests that turn red are counted. A break no file turns red on is a rule no test holds. The setup has
// no sweep: it writes one key of its own and the import's key as Allow always wrote it.
// The block's own drawing and Bugs' line are the watch import's list (native-watch-import_breaks.mjs).
//
// Usage: node tools/tree-at.mjs --working <scratch>/tree     (a copy of this checkout, the tests' packages alone)
//        node tests/measure/native-watch-setup_breaks.mjs <scratch>/tree [--only <text in a break's name>] [--file <the end of a source file's path>]
//        (writes tests/measure/native-watch-setup_breaks.md here; each file of the copy is put back after its break)
// It runs in parts from its first run, each in a copy of its own, at once:
//        node tests/measure/native-watch-setup_breaks.mjs <scratch>/tree1 --part 0/4 --json <scratch>/part0.json
//        (and 1/4, 2/4, 3/4 on three more copies), then
//        node tests/measure/native-watch-setup_breaks.mjs --merge <scratch>/part0.json <scratch>/part1.json ...
// A break run again alone (--only <text> --json <file>) is merged after the parts and replaces its earlier row.
// Before a list written in an earlier session runs again, it is read against the code as it stands, with no copy:
//        node tests/measure/native-watch-setup_breaks.mjs --check
//        (names every break whose text is not in its file once; exit 1 when there is one)
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const arg = (name) => (process.argv.indexOf(name) > 0 ? process.argv[process.argv.indexOf(name) + 1] : null);
const merging = process.argv[2] === '--merge';
const checking = process.argv[2] === '--check';
const tree = !merging && !checking && process.argv[2] ? resolve(process.argv[2]) : null;
if (!tree && !merging && !checking) { console.error('usage: node tests/measure/native-watch-setup_breaks.mjs <a tools/tree-at.mjs --working copy> [--only <text>] [--part k/n --json <file>] | --merge <files> | --check'); process.exit(2); }
const only = arg('--only');
const onlyFile = arg('--file');
const part = arg('--part') ? arg('--part').split('/').map(Number) : null;
const TESTS = tree ? join(tree, 'tests') : '';
const FAST = ['unit/native-watch-setup.test.ts', 'integration/native-watch-setup.test.ts', 'unit/native-watch-import.test.ts', 'integration/native-watch-import.test.ts', 'unit/native-live-bar.test.ts'];
const N = 'frontends/native/src/';
const SM = N + 'watch-import/watch-setup-model.ts', WC = N + 'watch-import/watch-check.ts', HB = N + 'watch-import/health-bridge.ts';
const WS = N + 'watch-import/watch-store.ts', YM = N + 'watch-import/your-watch-model.ts', SC = N + 'watch-import/setup-context.ts';
const WI = N + 'watch-import/WatchInvite.tsx', CV = N + 'watch-import/WatchSetup.tsx';
const APP = N + 'App.tsx', WEEK = N + 'this-week/ThisWeek.tsx';

// ── Texts broken more than one way ──
const S_RUNS = "export const runsWord = (n: number): string => (n === 1 ? '1 run' : n + ' runs');";
const S_WATCH = "    name: 'COROS', via: THROUGH, from: 'COROS', who: 'COROS',";
const S_OFF = "const ACCESS_OFF = 'Turned access off? Open Health. Tap your picture. Under Privacy, tap Apps, then ' + APP_NAME + '. Turn on Workouts.';";
const S_STEP = "export const stepOf = (n: 1 | 2 | 3): string => 'Step ' + n + ' of 3';";
const S_SETUP = "export const setUp = (since: string | null, asked: boolean): boolean => !!since && asked;";
const S_FOUND = "  if (check && check.found > 0) return { kind: 'found', mark: 'ok', title: C.found.title, line: C.found.line(check.found), more: C.found.more, hint: null, again: null, done: C.found.done };";
const S_WAIT = "  const wait = { mark: 'wait', hint: C.hint, again: C.again, done: C.later } as const;";
const S_ALMOST = "  if (check && check.any) return { kind: 'almost', ...wait, title: C.almost.title, line: C.almost.line, more: C.almost.more };";
const S_NOTHING = "  return { kind: 'nothing', ...wait, title: C.nothing.title, line: C.nothing.line, more: C.nothing.more };";
const S_N = "  const n = asked && check ? check.found : 0, found = n > 0, any = found || (asked && !!check && check.any);";
const S_READ_ASK = "  const read: CheckRow = !asked ? { id: 'read', state: 'no', title: L.read.title, line: L.read.ask, pill: 'allow' }";
const S_READ_OFF = "    : !any ? { id: 'read', state: 'warn', title: L.read.title, line: L.read.off, pill: null }";
const S_READ_OK = "      : { id: 'read', state: 'ok', title: L.read.title, line: L.read.ok, pill: null };";
const S_SEND_OK = "  const send: CheckRow = found ? { id: 'send', state: 'ok', title: L.send.title, line: L.send.ok(n), pill: null }";
const S_SEND_NO = "    : { id: 'send', state: 'no', title: L.send.title, line: L.send.no, pill: watch.send.rows ? 'how' : null };";
const S_FILL_OK = "  const fill: CheckRow = found ? { id: 'fill', state: 'ok', title: L.fill.title, line: L.fill.ok, pill: null }";
const S_FILL_NO = "    : { id: 'fill', state: 'no', title: L.fill.title, line: L.fill.no, pill: null };";
const S_LIST = "  return { title: L.title, line: L.line, rows: [read, send, fill], again: asked && !found ? C.again : null, done: L.done };";
const S_SHOWS = "  return health && !setUp(since, asked) && !hidden;";

const C_FROM = "  from.setDate(from.getDate() - WATCH_WINDOW_DAYS);";
const C_NULL = "  if (!runs) return { found: 0, any: false };";
const C_COUNT = "  const found = runs.filter((r) => watchReads(r, source, '')).length;";
const C_ANY = "  return { found, any: runs.length > 0 || (await health.moved(from, to)) };";
const C_ASK = "  const runs = await health.runs(from, to);";
const C_WINDOW = "  const from = checkFrom(now), to = new Date(now);";

const H_MOVED = "        return (await calls.queryQuantitySamples(DISTANCE, { filter: { date: { startDate: from, endDate: to } }, unit: 'm', limit: 1 })).length > 0;";
const H_CATCH = "      } catch { return false; }\n    },\n    watch(on) {";

const W_KEY = "export const WATCH_INVITE_KEY = 'ia_watch_invite';";
const W_HIDE = "  store.set(WATCH_INVITE_KEY, '1');";
const W_HIDDEN = "  return store.get(WATCH_INVITE_KEY) === '1';";

const M_FOUND = "  const found = check && check.found > 0 ? WATCH_COPY.found(check.found) : runs.length ? '' : WATCH_COPY.waiting;";
const M_WORDS = "  found: (n: number): string => ' ' + runsWord(n) + ' found. Checked just now.',";

const X_DEFAULT = "export const SetupContext = createContext<SetupShell>({ open: () => {}, check: null, hidden: true, hide: () => {}, health: false, asked: false });";

const I_SHOWS = "  if (!inviteShows(setup.health, readWatch(store).since, setup.asked, setup.hidden)) return null;";
const I_GO = "        <Pressable testID=\"watch-invite-go\" accessibilityRole=\"button\" onPress={() => setup.open('week')} style={({ pressed }) => [s.go, { backgroundColor: p.accent }, pressed && s.sunk]}>";
const I_NO = "        <Pressable testID=\"watch-invite-no\" accessibilityRole=\"button\" onPress={setup.hide} hitSlop={6} style={s.no}>";

const V_OPENS = "  const [screen, setScreen] = useState<Screen>(() => (setUp(readWatch(store).since, asked) ? 'list' : 'pick'));";
const V_ALLOW = "    onAllow().then((ok) => {\n      setBusy(false);\n      if (ok) then(); else say(WATCH_COPY.refused);\n    }, () => setBusy(false));";
const V_ALLOW_BUSY = "  const allow = (then: () => void): void => {\n    if (busy) return;\n    setBusy(true);";
const V_CHECK = "    onCheck().then(() => { setBusy(false); then(); }, () => setBusy(false));";
const V_CHECK_BUSY = "  const recheck = (then: () => void): void => {\n    if (busy) return;\n    setBusy(true);";
const V_STEP = "      {step !== 0 && <Text testID=\"watch-setup-step\" style={[s.stepOf, { color: p.muted }]}>{stepOf(step)}</Text>}";
const V_BARS = "          {[1, 2, 3].map((i) => <View key={i} testID={'watch-setup-bar-' + i} style={[s.barOne, { backgroundColor: i <= step ? p.accent : p.border2 }]} />)}";
const V_BUTTON = "    <Pressable testID={id} accessibilityRole=\"button\" accessibilityState={{ disabled: busy || off }} disabled={busy || off} onPress={onPress}";
const V_NUM = "            <View style={[s.num, { backgroundColor: inner }]}><Text style={[s.numText, { color: p.text }]}>{i + 1}</Text></View>";
const V_NEXT = "    foot = button('watch-setup-next', C.pick.next, true, pick, !picked);";
const V_GO = "    foot = button('watch-setup-allow', C.allow.go, true, () => allow(() => setScreen(2)));";
const V_DID = "    foot = button('watch-setup-did', C.send.go, true, () => recheck(() => setScreen(3)));";
const V_ANSWER = "    const a = answerOf(check, W);";
const V_AGAIN_A = "        {a.again !== null && button('watch-setup-again', a.again, false, () => recheck(() => {}))}";
const V_DONE_A = "        {button('watch-setup-done', a.done, true, onClose)}";
const V_LIST = "    const l = checklist(asked, check, W);";
const V_AGAIN_L = "        {l.again !== null && button('watch-setup-again', l.again, false, () => recheck(() => {}))}";
const V_DONE_L = "        {button('watch-setup-done', l.done, true, onClose)}";
const V_STATE = "        <View testID={'watch-setup-state-' + r.state} style={[s.state, { backgroundColor: r.state === 'ok' ? p.run : r.state === 'warn' ? 'rgba(' + p.signalRgb + ',0.16)' : p.surface2 }]}>";
const V_STATE_MARK = "          <Mark kind={r.state === 'ok' ? 'ok' : r.state === 'warn' ? 'warn' : 'dot'} size={15} color={r.state === 'ok' ? '#fff' : r.state === 'warn' ? p.signal : p.muted} />";
const V_MORE = "          {r.pill === 'how' && how && <View style={s.more}>{taps(p.surface2, p.surface)}</View>}";
const V_PILL_ALLOW = "          <Pressable testID=\"watch-setup-pill-allow\" accessibilityRole=\"button\" accessibilityState={{ disabled: busy }} disabled={busy} onPress={() => allow(() => {})} hitSlop={6} style={[s.pill, { backgroundColor: p.accent }]}>";
const V_PILL_HOW = "          <Pressable testID=\"watch-setup-pill-how\" accessibilityRole=\"button\" accessibilityState={{ expanded: how }} onPress={() => setHow((on) => !on)} hitSlop={6} style={[s.pill, { backgroundColor: p.surface2 }]}>";
const V_HOW_WORD = "            <Text style={[s.pillText, { color: p.text }]}>{how ? C.list.send.hide : C.list.send.how}</Text>";
const V_MARK = "        <View testID={'watch-setup-mark-' + a.mark} style={[s.mark, { backgroundColor: a.mark === 'ok' ? OK_TINT : p.surface2 }]}>";
const V_ROOT = "    <View testID={'watch-setup-' + from} accessibilityViewIsModal style={[StyleSheet.absoluteFill, { backgroundColor: p.bg }]}>";
const V_TILE = "              <Pressable key={w.name} testID={'watch-setup-watch-' + w.name} accessibilityRole=\"button\" accessibilityState={{ selected: on }} onPress={() => setPicked(w)}";
// Every watch on the pick (Amendment 3, 2026-12-13).
const V_PICKED = "  const [picked, setPicked] = useState<SetupWatch | null>(() => (store.get(WATCH_KEY) !== null ? pickedWatch(readWatch(store).source) : null));";
const V_PICK = "    if (!picked) return;\n    pickWatch(store, picked.name);\n    if (!changing) { setScreen(1); return; }";
const V_CHANGE_NEXT = "    setChanging(false);\n    setHow(false);\n    recheck(() => setScreen('list'));";
const V_UNCHANGE = "    setChanging(false);\n    setPicked(pickedWatch(readWatch(store).source));\n    setScreen('list');";
const V_CHANGE_TAP = "onPress={() => { setChanging(true); setScreen('pick'); }}";
const V_ON = "            const on = !!picked && picked.name === w.name;";
const V_TILE_INK = "                style={({ pressed }) => [s.tile, { backgroundColor: on ? p.accent : p.surface, width: (width - 2 * PAD - 8) / 2 }, pressed && s.sunk]}>";
const V_W = "  const W = picked || SETUP_WATCH;\n  const C = setupCopy(W);";
const S_APPLE = "    send: { title: 'Your watch is ready.', line: 'Nothing to do here. Your Apple Watch saves each run to Health by itself.', rows: null, go: 'Next' },";
const S_APPLE_FROM = "    name: 'Apple Watch', via: THROUGH, from: 'your Apple Watch', who: 'Your Apple Watch',";
const S_APPLE_SYNC = "    sync: 'Record a run with the Workout app on your watch.', notYet: 'Not yet. Record a run with the Workout app on your watch.',";
const S_GARMIN = "    send: inApp('Garmin Connect', ['More', 'Settings', 'Connected Apps', 'Apple Health']),";
const S_GARMIN_FROM = "    name: 'Garmin', via: THROUGH, from: 'Garmin Connect', who: 'Garmin Connect',";
const S_PICKED = "export const pickedWatch = (source: string): SetupWatch | null => PICK.find((w) => w.name.toLowerCase() === source.trim().toLowerCase()) || null;";
const S_FALLBACK = "export const setupWatch = (source: string): SetupWatch => pickedWatch(source) || SETUP_WATCHES.COROS;";
const S_PICK = "export const PICK = WATCHES.map((w) => SETUP_WATCHES[w]);";
const W_PICK = "  if (state.source === watch) return false;\n  writeWatch(store, { ...state, source: watch });\n  return true;";

const A_CHECK = "    ? checkWatch(HEALTH, readWatch(phoneStore).source, Date.now()).then(setWatchCheck, () => { /* Health answered nothing: the next check asks again */ })";
const A_GUARD = "    if (!HEALTH || !watchOn || healthAsked !== true) return;\n    checkHealth();";
const A_FRONT = "    const front = AppState.addEventListener('change', (s) => { if (s === 'active') checkHealth(); });";
const A_HIDE = "    hide: () => { hideInvite(phoneStore); setInviteOff(true); },";
const A_COVER = "        <WatchSetup palette={p} store={phoneStore} from={setup} asked={healthAsked !== false} check={watchCheck}";
const A_COVER2 = "          onAllow={allowHealth} onCheck={checkHealth} say={say} onClose={() => setSetup(null)} />";
const A_SHELL_ASKED = "    asked: healthAsked !== false,\n  }), [watchCheck, inviteOff, healthAsked]);";
const K_CARD = "        <WatchInvite palette={p} store={store} />\n";

/** One line of the words, changed: the break's name, the line as it stands, the line broken. */
const word = (rule, from, to) => [SM, rule, from, to];

const BREAKS = [
  // ── the words (watch-setup-model.ts) ──
  [SM, 'the tap path names the beta, not the app Health lists (D347)', "export const APP_NAME = 'The Asylum';", "export const APP_NAME = 'IA Next';"],
  [SM, 'the tap path names a fixed app', S_OFF, S_OFF.replace("' + APP_NAME + '", "The Asylum")],
  [SM, 'the tap path skips Privacy', S_OFF, S_OFF.replace("Tap your picture. Under Privacy, tap Apps, then ", "Tap your picture, then Apps, then ")],
  [SM, 'the watch is named another', S_WATCH, S_WATCH.replace("name: 'COROS'", "name: 'Garmin'")],
  [CV, 'the watch is read under another app\'s name', V_PICK, V_PICK.replace("pickWatch(store, picked.name)", "pickWatch(store, picked.from)")],
  [SM, 'the tile says another route', "const THROUGH = 'Through Apple Health';", "const THROUGH = 'Saves to Health itself';"],
  [SM, 'one run reads as 1 runs', S_RUNS, S_RUNS.replace("(n === 1 ? '1 run' : n + ' runs')", "(n + ' runs')")],
  [SM, 'two runs read as one run', S_RUNS, S_RUNS.replace("n === 1 ?", "n <= 2 ?")],
  [SM, 'no runs read as one run', S_RUNS, S_RUNS.replace("n === 1 ?", "n <= 1 ?")],
  [SM, 'a count of runs says run', S_RUNS, S_RUNS.replace("n + ' runs'", "n + ' run'")],
  word('the card\'s overline is another', "    over: 'Your watch',", "    over: 'Watch',"),
  word('the card\'s title ends in a stop', "    title: 'Run with your watch',", "    title: 'Run with your watch.',"),
  word('the card says five minutes', "It takes two minutes.',", "It takes five minutes.',"),
  word('Not now reads Later', "    no: 'Not now',", "    no: 'Later',"),
  word('Back reads Close', "  back: 'Back',", "  back: 'Close',"),
  word('the pick asks another question', "    which: 'Which watch?',", "    which: 'Your watch?',"),
  word('the pick\'s button reads Continue', "    next: 'Next',", "    next: 'Continue',"),
  word('step 1 names the app, not the product', "    title: 'Let The Asylum read your runs.',", "    title: 'Let IA Next read your runs.',"),
  word('step 1 asks for two types', "    chips: ['Workouts', 'Walking + Running Distance', 'Workout Routes'],", "    chips: ['Workouts', 'Walking + Running Distance'],"),
  word('step 1 lists its types in another order', "    chips: ['Workouts', 'Walking + Running Distance', 'Workout Routes'],", "    chips: ['Walking + Running Distance', 'Workouts', 'Workout Routes'],"),
  word('step 1 does not say nothing is written', "    hint: 'We read runs only. Nothing is written to Health.',", "    hint: 'We read runs only.',"),
  word('step 2 says Setting, as the app once read', "'Profile', 'Settings', '3rd Party Apps'", "'Profile', 'Setting', '3rd Party Apps'"),
  word('step 2 gives two taps in the wrong order', "'3rd Party Apps', 'Data Sync', 'Apple Health']),", "'Data Sync', '3rd Party Apps', 'Apple Health']),"),
  word('step 2 drops a tap', "'3rd Party Apps', 'Data Sync', 'Apple Health']),", "'3rd Party Apps', 'Apple Health']),"),
  word('step 2 does not open the app first', "rows: ['Open the ' + app + ' app', ...taps]", "rows: [...taps]"),
  word('step 2 turns on routes too', "    on: 'Turn on',\n    chips: ['Workouts', 'Walking + Running Distance'],", "    on: 'Turn on',\n    chips: ['Workouts', 'Walking + Running Distance', 'Workout Routes'],"),
  word('step 2 does not say to come back', "    hint: 'Then tap Allow. Come back here when you are done.',", "    hint: 'Then tap Allow.',"),
  word('step 2\'s button reads Next', "go: 'I did it' });", "go: 'Next' });"),
  word('step 2 says it happens in the watch', "line: 'This part happens in the ' + app + ' app.',", "line: 'This part happens on your watch.',"),
  word('found says sixty days', "' in the last ' + WATCH_WINDOW_DAYS + ' days.',\n    more: 'Your next run fills", "' in the last ' + (2 * WATCH_WINDOW_DAYS) + ' days.',\n    more: 'Your next run fills"),
  word('found names no watch', "'Found ' + runsWord(n) + ' from ' + W.from + ' in the last '", "'Found ' + runsWord(n) + ' in the last '"),
  word('found says a fixed count', "    line: (n: number): string => 'Found ' + runsWord(n) + ' from '", "    line: (_n: number): string => 'Found ' + runsWord(6) + ' from '"),
  word('found\'s title is another', "    title: \"You're set.\",", "    title: 'You are set.',"),
  word('almost there says to sync on the watch', "    sync: 'Sync your watch in the COROS app.',", "    sync: 'Sync your watch.',"),
  word('nothing gives no way back', "    more: ACCESS_OFF,\n  },", "    more: '',\n  },"),
  word('the hint says each day', "  hint: 'We check again each time you open the app.',", "  hint: 'We check again each day.',"),
  word('Check again reads Retry', "  again: 'Check again',", "  again: 'Retry',"),
  word('Done for now reads Done', "  later: 'Done for now',", "  later: 'Done',"),
  word('the Checklist says two things', "    line: 'Three things, once. Each one ticks itself.',", "    line: 'Two things, once. Each one ticks itself.',"),
  word('the warning gives no way back', "      off: 'We asked. We see no runs at all. ' + ACCESS_OFF,", "      off: 'We asked. We see no runs at all.',"),
  word('the second row names no watch', "      title: W.who + ' sends runs to Health',", "      title: 'Your watch sends runs to Health',"),
  word('the second row counts another window', "      ok: (n: number): string => runsWord(n) + ' found in the last ' + WATCH_WINDOW_DAYS + ' days.',", "      ok: (n: number): string => runsWord(n) + ' found in the last 7 days.',"),
  word('How reads Show', "      how: 'How',", "      how: 'Show',"),
  word('Hide reads Close', "      hide: 'Hide',", "      hide: 'Close',"),
  word('the third row\'s tick says another line', "      ok: 'Your next run lands on its run card.',", "      ok: 'Your next run fills its run card by itself.',"),
  word('the Checklist says what it does', "    title: 'Your watch',", "    title: 'Your watch',\n    checked: 'Checked just now. We check each time you open the app.',"),
  word('the Checklist\'s Change watch reads Switch watch', "    change: 'Change watch',", "    change: 'Switch watch',"),
  [SM, 'a step is one of four', S_STEP, S_STEP.replace("' of 3'", "' of 4'")],
  [SM, 'a step is named one on', S_STEP, S_STEP.replace("'Step ' + n +", "'Step ' + (n + 1) +")],
  [SM, 'set up needs no word from iOS', S_SETUP, S_SETUP.replace("!!since && asked", "!!since")],
  [SM, 'set up needs no day connected', S_SETUP, S_SETUP.replace("!!since && asked", "asked")],
  [SM, 'set up is either of the two', S_SETUP, S_SETUP.replace("!!since && asked", "!!since || asked")],

  // ── the check's three answers (answerOf) ──
  [SM, 'no runs found reads as set', S_FOUND, S_FOUND.replace("check.found > 0", "check.found >= 0")],
  [SM, 'one run found is not yet set', S_FOUND, S_FOUND.replace("check.found > 0", "check.found > 1")],
  [SM, 'found waits on Health being open', S_FOUND, S_FOUND.replace("check && check.found > 0", "check && check.any && check.found > 0")],
  [SM, 'found draws the clock', S_FOUND, S_FOUND.replace("mark: 'ok'", "mark: 'wait'")],
  [SM, 'found counts one more', S_FOUND, S_FOUND.replace("C.found.line(check.found)", "C.found.line(check.found + 1)")],
  [SM, 'found says we check again', S_FOUND, S_FOUND.replace("hint: null", "hint: C.hint")],
  [SM, 'found offers Check again', S_FOUND, S_FOUND.replace("again: null", "again: C.again")],
  [SM, 'found closes with Done for now', S_FOUND, S_FOUND.replace("done: C.found.done", "done: C.later")],
  [SM, 'found says almost there\'s second line', S_FOUND, S_FOUND.replace("more: C.found.more", "more: C.almost.more")],
  [SM, 'found reads as another kind', S_FOUND, S_FOUND.replace("kind: 'found'", "kind: 'almost'")],
  [SM, 'waiting draws the tick', S_WAIT, S_WAIT.replace("mark: 'wait'", "mark: 'ok'")],
  [SM, 'waiting gives no hint', S_WAIT, S_WAIT.replace("hint: C.hint", "hint: null")],
  [SM, 'waiting offers no Check again', S_WAIT, S_WAIT.replace("again: C.again", "again: null")],
  [SM, 'waiting closes with Done', S_WAIT, S_WAIT.replace("done: C.later", "done: C.found.done")],
  [SM, 'nothing at all reads as almost there', S_ALMOST, S_ALMOST.replace("check && check.any", "check")],
  [SM, 'Health open reads as nothing at all', S_ALMOST, S_ALMOST.replace("check && check.any", "check && !check.any")],
  [SM, 'a check not yet made reads as almost there', S_ALMOST, S_ALMOST.replace("check && check.any", "!check || check.any")],
  [SM, 'almost there carries nothing\'s title', S_ALMOST, S_ALMOST.replace("title: C.almost.title", "title: C.nothing.title")],
  [SM, 'almost there carries nothing\'s line', S_ALMOST, S_ALMOST.replace("line: C.almost.line", "line: C.nothing.line")],
  [SM, 'almost there carries the way back', S_ALMOST, S_ALMOST.replace("more: C.almost.more", "more: C.nothing.more")],
  [SM, 'almost there reads as another kind', S_ALMOST, S_ALMOST.replace("kind: 'almost'", "kind: 'nothing'")],
  [SM, 'nothing carries almost there\'s title', S_NOTHING, S_NOTHING.replace("title: C.nothing.title", "title: C.almost.title")],
  [SM, 'nothing carries almost there\'s line', S_NOTHING, S_NOTHING.replace("line: C.nothing.line", "line: C.almost.line")],
  [SM, 'nothing says to sync', S_NOTHING, S_NOTHING.replace("more: C.nothing.more", "more: C.almost.more")],
  [SM, 'nothing reads as another kind', S_NOTHING, S_NOTHING.replace("kind: 'nothing'", "kind: 'almost'")],

  // ── the Checklist ──
  [SM, 'runs count as found before iOS has asked', S_N, S_N.replace("asked && check ? check.found : 0", "check ? check.found : 0")],
  [SM, 'the Checklist counts one more', S_N, S_N.replace("asked && check ? check.found : 0", "asked && check ? check.found + 1 : 0")],
  [SM, 'one run does not tick the Checklist', S_N, S_N.replace("found = n > 0", "found = n > 1")],
  [SM, 'runs found do not say Health is open', S_N, S_N.replace("any = found || (asked && !!check && check.any)", "any = asked && !!check && check.any")],
  [SM, 'only runs found say Health is open', S_N, S_N.replace("any = found || (asked && !!check && check.any)", "any = found")],
  [SM, 'Health reads as open whatever the check says', S_N, S_N.replace("(asked && !!check && check.any)", "asked")],
  [SM, 'the first row before iOS has asked reads as a warning', S_READ_ASK, S_READ_ASK.replace("state: 'no'", "state: 'warn'")],
  [SM, 'the first row before iOS has asked has no Allow', S_READ_ASK, S_READ_ASK.replace("pill: 'allow'", "pill: null")],
  [SM, 'the first row before iOS has asked says it can read', S_READ_ASK, S_READ_ASK.replace("line: L.read.ask", "line: L.read.ok")],
  [SM, 'the first row offers Allow once iOS has asked', S_READ_ASK, S_READ_ASK.replace("!asked ?", "asked ?")],
  [SM, 'the first row ticks with nothing at all', S_READ_OFF, S_READ_OFF.replace("state: 'warn'", "state: 'ok'")],
  [SM, 'the warning says it can read', S_READ_OFF, S_READ_OFF.replace("line: L.read.off", "line: L.read.ok")],
  [SM, 'the warning offers Allow', S_READ_OFF, S_READ_OFF.replace("pill: null", "pill: 'allow'")],
  [SM, 'the first row warns though Health is open', S_READ_OFF, S_READ_OFF.replace("!any ?", "any ?")],
  [SM, 'the first row open reads as not yet', S_READ_OK, S_READ_OK.replace("state: 'ok'", "state: 'no'")],
  [SM, 'the first row open gives the way back', S_READ_OK, S_READ_OK.replace("line: L.read.ok", "line: L.read.off")],
  [SM, 'the second row never ticks', S_SEND_OK, S_SEND_OK.replace("found ? {", "false ? {")],
  [SM, 'the second row found reads as not yet', S_SEND_OK, S_SEND_OK.replace("state: 'ok'", "state: 'no'")],
  [SM, 'the second row counts one more', S_SEND_OK, S_SEND_OK.replace("L.send.ok(n)", "L.send.ok(n + 1)")],
  [SM, 'the second row found still offers How', S_SEND_OK, S_SEND_OK.replace("pill: null", "pill: 'how'")],
  [SM, 'the second row not yet reads as ticked', S_SEND_NO, S_SEND_NO.replace("state: 'no'", "state: 'ok'")],
  [SM, 'the second row not yet offers no How', S_SEND_NO, S_SEND_NO.replace("pill: watch.send.rows ? 'how' : null", "pill: null")],
  [SM, 'the second row not yet offers Allow', S_SEND_NO, S_SEND_NO.replace("pill: watch.send.rows ? 'how' : null", "pill: 'allow'")],
  [SM, 'the second row not yet says another line', S_SEND_NO, S_SEND_NO.replace("line: L.send.no", "line: L.fill.no")],
  [SM, 'the third row never ticks', S_FILL_OK, S_FILL_OK.replace("found ? {", "false ? {")],
  [SM, 'the third row found reads as not yet', S_FILL_OK, S_FILL_OK.replace("state: 'ok'", "state: 'no'")],
  [SM, 'the third row found says it waits', S_FILL_OK, S_FILL_OK.replace("line: L.fill.ok", "line: L.fill.no")],
  [SM, 'the third row waiting reads as ticked', S_FILL_NO, S_FILL_NO.replace("state: 'no'", "state: 'ok'")],
  [SM, 'the third row waiting says it lands', S_FILL_NO, S_FILL_NO.replace("line: L.fill.no", "line: L.fill.ok")],
  [SM, 'the third row waiting offers How', S_FILL_NO, S_FILL_NO.replace("pill: null", "pill: 'how'")],
  [SM, 'the rows stand in another order', S_LIST, S_LIST.replace("rows: [read, send, fill]", "rows: [send, read, fill]")],
  [SM, 'the Checklist carries a line under its card', S_LIST, S_LIST.replace("rows: [read, send, fill],", "rows: [read, send, fill], foot: L.line,")],
  [SM, 'the Checklist\'s Done reads its title', S_LIST, S_LIST.replace("done: L.done", "done: L.title")],
  [SM, 'Check again stands before iOS has asked', S_LIST, S_LIST.replace("again: asked && !found ?", "again: !found ?")],
  [SM, 'Check again stands with runs found', S_LIST, S_LIST.replace("again: asked && !found ?", "again: asked ?")],
  [SM, 'Check again never stands', S_LIST, S_LIST.replace("again: asked && !found ? C.again : null", "again: null")],
  [SM, 'Check again reads Done for now', S_LIST, S_LIST.replace("? C.again : null", "? C.later : null")],
  [SM, 'the Checklist closes with Done for now', S_LIST, S_LIST.replace("done: L.done", "done: SETUP_COPY.later")],
  [SM, 'the Checklist\'s title is the card\'s', S_LIST, S_LIST.replace("title: L.title", "title: SETUP_COPY.card.title")],
  [SM, 'the Checklist has no line', S_LIST, S_LIST.replace("line: L.line", "line: ''")],

  // ── when the card stands (inviteShows) ──
  [SM, 'the card stands on a build with no Health', S_SHOWS, S_SHOWS.replace("health && ", "")],
  [SM, 'the card stands once the watch is set up', S_SHOWS, S_SHOWS.replace("!setUp(since, asked) && ", "")],
  [SM, 'the card stands after Not now', S_SHOWS, S_SHOWS.replace(" && !hidden", "")],
  [SM, 'the card stands only once set up', S_SHOWS, S_SHOWS.replace("!setUp(since, asked)", "setUp(since, asked)")],
  [SM, 'the card goes on a day connected though iOS has not asked', S_SHOWS, S_SHOWS.replace("!setUp(since, asked)", "!setUp(since, true)")],
  [SM, 'the card stands only after Not now', S_SHOWS, S_SHOWS.replace("!hidden", "hidden")],

  // ── the check (watch-check.ts) ──
  [WC, 'the window starts at this hour, not at midnight', "  from.setHours(0, 0, 0, 0);\n  from.setDate(", "  from.setDate("],
  [WC, 'the window is thirty one days', C_FROM, C_FROM.replace("- WATCH_WINDOW_DAYS", "- WATCH_WINDOW_DAYS - 1")],
  [WC, 'the window is twenty nine days', C_FROM, C_FROM.replace("- WATCH_WINDOW_DAYS", "- WATCH_WINDOW_DAYS + 1")],
  [WC, 'the window runs forward', C_FROM, C_FROM.replace("- WATCH_WINDOW_DAYS", "+ WATCH_WINDOW_DAYS")],
  [WC, 'the window is counted in hours', C_FROM, "  from.setTime(from.getTime() - WATCH_WINDOW_DAYS * 86400000);"],
  [WC, 'the window ends at midnight, not now', C_WINDOW, C_WINDOW.replace("to = new Date(now)", "to = new Date(new Date(now).setHours(0, 0, 0, 0))")],
  [WC, 'the window starts now', C_WINDOW, C_WINDOW.replace("from = checkFrom(now)", "from = new Date(now)")],
  [WC, 'the runs are asked for backwards', C_ASK, C_ASK.replace("health.runs(from, to)", "health.runs(to, from)")],
  [WC, 'a read Health does not answer says Health is open', C_NULL, C_NULL.replace("any: false", "any: true")],
  [WC, 'a read Health does not answer finds a run', C_NULL, C_NULL.replace("found: 0", "found: 1")],
  [WC, 'a read Health does not answer asks the entries', C_NULL, "  if (!runs) return { found: 0, any: await health.moved(from, to) };"],
  [WC, 'every app\'s runs count as the watch\'s', C_COUNT, C_COUNT.replace(".filter((r) => watchReads(r, source, ''))", "")],
  [WC, 'the check counts COROS whatever the store reads', C_COUNT, C_COUNT.replace("watchReads(r, source, '')", "watchReads(r, 'COROS', '')")],
  [WC, 'the check counts by the name letter for letter', C_COUNT, C_COUNT.replace("watchReads(r, source, '')", "r.source === source")],
  [WC, 'the check cuts the count at a day', C_COUNT, C_COUNT.replace("watchReads(r, source, '')", "watchReads(r, source, '2026-12-01')")],
  [WC, 'the check counts one more', C_COUNT, C_COUNT.replace(".length;", ".length + 1;")],
  [WC, 'the entries are asked though a run came back', C_ANY, C_ANY.replace("runs.length > 0 || (await health.moved(from, to))", "(await health.moved(from, to)) || runs.length > 0")],
  [WC, 'only the watch\'s runs say Health is open', C_ANY, C_ANY.replace("runs.length > 0 ||", "found > 0 ||")],
  [WC, 'the entries are never asked', C_ANY, C_ANY.replace(" || (await health.moved(from, to))", "")],
  [WC, 'Health reads as open whatever came back', C_ANY, C_ANY.replace("any: runs.length > 0 || (await health.moved(from, to))", "any: true")],
  [WC, 'the entries are asked for backwards', C_ANY, C_ANY.replace("health.moved(from, to)", "health.moved(to, from)")],
  [WC, 'no entry says Health is open', C_ANY, C_ANY.replace("(await health.moved(from, to))", "!(await health.moved(from, to))")],

  // ── what Health is asked for the check (health-bridge.ts) ──
  [HB, 'moved asks for workouts', H_MOVED, H_MOVED.replace("queryQuantitySamples(DISTANCE,", "queryQuantitySamples(WORKOUT,")],
  [HB, 'moved asks for every entry', H_MOVED, H_MOVED.replace("limit: 1", "limit: 0")],
  [HB, 'moved asks in miles', H_MOVED, H_MOVED.replace("unit: 'm'", "unit: 'mi'")],
  [HB, 'moved asks from the window\'s end', H_MOVED, H_MOVED.replace("startDate: from, endDate: to", "startDate: to, endDate: from")],
  [HB, 'moved asks with no window', H_MOVED, H_MOVED.replace("{ filter: { date: { startDate: from, endDate: to } }, unit: 'm', limit: 1 }", "{ unit: 'm', limit: 1 }")],
  [HB, 'moved says yes with none handed back', H_MOVED, H_MOVED.replace(".length > 0;", ".length >= 0;")],
  [HB, 'moved says no with one handed back', H_MOVED, H_MOVED.replace(".length > 0;", ".length > 1;")],
  [HB, 'a throw reads as an entry', H_CATCH, H_CATCH.replace("return false;", "return true;")],

  // ── the card's hide (watch-store.ts) ──
  [WS, 'the hide is kept under the import\'s key', W_KEY, W_KEY.replace("'ia_watch_invite'", "'ia_watch'")],
  [WS, 'the hide is kept under a key no backup carries', W_KEY, W_KEY.replace("'ia_watch_invite'", "'watch_invite'")],
  [WS, 'the hide writes another mark', W_HIDE, W_HIDE.replace("'1'", "'true'")],
  [WS, 'the hide writes the import\'s key', W_HIDE, W_HIDE.replace("WATCH_INVITE_KEY", "WATCH_KEY")],
  [WS, 'the hide writes nothing', W_HIDE, "  void store;"],
  [WS, 'any mark hides the card', W_HIDDEN, W_HIDDEN.replace("=== '1'", "!== null")],
  [WS, 'the card is never hidden', W_HIDDEN, "  return store.get(WATCH_INVITE_KEY) === '2';"],
  [WS, 'a connected watch reads as a hidden card', W_HIDDEN, W_HIDDEN.replace("store.get(WATCH_INVITE_KEY) === '1'", "store.get(WATCH_INVITE_KEY) === '1' || store.get(WATCH_KEY) !== null")],

  // ── the block's counted line (your-watch-model.ts) ──
  [YM, 'the counted line is said with none found', M_FOUND, M_FOUND.replace("check && check.found > 0 ?", "check ?")],
  [YM, 'one run found is not counted on the line', M_FOUND, M_FOUND.replace("check.found > 0", "check.found > 1")],
  [YM, 'the line counts one more', M_FOUND, M_FOUND.replace("WATCH_COPY.found(check.found)", "WATCH_COPY.found(check.found + 1)")],
  [YM, 'runs listed hide the count', M_FOUND, "  const found = runs.length ? '' : check && check.found > 0 ? WATCH_COPY.found(check.found) : WATCH_COPY.waiting;"],
  [YM, 'the count is never said', M_FOUND, "  const found = runs.length ? '' : WATCH_COPY.waiting;"],
  [YM, 'the counted line does not say when', M_WORDS, M_WORDS.replace(" found. Checked just now.'", " found.'")],
  [YM, 'the counted line says runs for one', M_WORDS, M_WORDS.replace("runsWord(n)", "(n + ' runs')")],
  [YM, 'the button after reads View', "  open: 'Open',", "  open: 'View',"],

  // ── how the screens reach the cover (setup-context.ts) ──
  [SC, 'with no shell the card is not hidden', X_DEFAULT, X_DEFAULT.replace("hidden: true", "hidden: false")],
  [SC, 'with no shell the build holds Health', X_DEFAULT, X_DEFAULT.replace("health: false", "health: true")],
  [SC, 'with no shell iOS has asked', X_DEFAULT, X_DEFAULT.replace("asked: false", "asked: true")],
  [SC, 'with no shell a check is in hand', X_DEFAULT, X_DEFAULT.replace("check: null", "check: { found: 1, any: true }")],

  // ── the card (WatchInvite.tsx) ──
  [WI, 'the card stands whatever the model says', I_SHOWS, "  if (false) return null;"],
  [WI, 'the card stands only when the model says no', I_SHOWS, I_SHOWS.replace("if (!inviteShows(", "if (inviteShows(")],
  [WI, 'the card is told the build holds Health', I_SHOWS, I_SHOWS.replace("setup.health", "true")],
  [WI, 'the card reads no day connected', I_SHOWS, I_SHOWS.replace("readWatch(store).since", "null")],
  [WI, 'the card is told iOS has asked', I_SHOWS, I_SHOWS.replace("setup.asked", "true")],
  [WI, 'the card does not hear it was sent away', I_SHOWS, I_SHOWS.replace("setup.hidden", "false")],
  [WI, 'Set it up opens the setup as Bugs does', I_GO, I_GO.replace("setup.open('week')", "setup.open('bugs')")],
  [WI, 'Set it up hides the card', I_GO, I_GO.replace("() => setup.open('week')", "setup.hide")],
  [WI, 'Set it up does nothing', I_GO, I_GO.replace("() => setup.open('week')", "() => {}")],
  [WI, 'Not now opens the setup', I_NO, I_NO.replace("onPress={setup.hide}", "onPress={() => setup.open('week')}")],
  [WI, 'Not now does nothing', I_NO, I_NO.replace("onPress={setup.hide}", "onPress={() => {}}")],
  [WI, 'the card\'s title is its overline', "      <Text accessibilityRole=\"header\" style={[s.title, { color: p.text }]}>{C.title}</Text>", "      <Text accessibilityRole=\"header\" style={[s.title, { color: p.text }]}>{C.over}</Text>"],
  [WI, 'the card draws no line', "      <Text style={[s.line, { color: p.muted }]}>{C.line}</Text>", "      <Text style={[s.line, { color: p.muted }]}>{''}</Text>"],
  [WI, 'the card\'s overline is its title', "      <Text style={[s.over, { color: p.muted }]}>{C.over}</Text>", "      <Text style={[s.over, { color: p.muted }]}>{C.title}</Text>"],
  [WI, 'Set it up reads Not now', "          <Text style={[s.goText, { color: p.onInk }]}>{C.go}</Text>", "          <Text style={[s.goText, { color: p.onInk }]}>{C.no}</Text>"],
  [WI, 'Not now reads Set it up', "          <Text style={[s.noText, { color: p.muted }]}>{C.no}</Text>", "          <Text style={[s.noText, { color: p.muted }]}>{C.go}</Text>"],

  // ── the cover (WatchSetup.tsx) ──
  [CV, 'the cover opens on the Checklist before the watch is set up', V_OPENS, V_OPENS.replace("? 'list' : 'pick'", "? 'pick' : 'list'")],
  [CV, 'the cover opens on Steps every time', V_OPENS, V_OPENS.replace("? 'list' : 'pick'", "? 'pick' : 'pick'")],
  [CV, 'the cover opens on the first step, past the pick', V_OPENS, V_OPENS.replace("? 'list' : 'pick'", "? 'list' : 1")],
  [CV, 'the cover takes a day connected as set up though iOS has not asked', V_OPENS, V_OPENS.replace("setUp(readWatch(store).since, asked)", "setUp(readWatch(store).since, true)")],
  [CV, 'the cover reads no day connected', V_OPENS, V_OPENS.replace("setUp(readWatch(store).since, asked)", "setUp(null, asked)")],
  [CV, 'a second Allow asks again while the first is out', V_ALLOW_BUSY, V_ALLOW_BUSY.replace("    if (busy) return;\n", "")],
  [CV, 'a refusal says nothing', V_ALLOW, V_ALLOW.replace("else say(WATCH_COPY.refused)", "")],
  [CV, 'a refusal goes on to the next step', V_ALLOW, V_ALLOW.replace("if (ok) then(); else say(WATCH_COPY.refused);", "then(); if (!ok) say(WATCH_COPY.refused);")],
  [CV, 'an answer says Health did not open', V_ALLOW, V_ALLOW.replace("if (ok) then(); else say(WATCH_COPY.refused);", "if (!ok) then(); else say(WATCH_COPY.refused);")],
  [CV, 'the buttons stay dimmed after Allow', V_ALLOW, V_ALLOW.replace("      setBusy(false);\n      if (ok)", "      if (ok)")],
  [CV, 'a refusal says another line', V_ALLOW, V_ALLOW.replace("say(WATCH_COPY.refused)", "say(WATCH_COPY.off)")],
  [CV, 'a second check asks while the first is out', V_CHECK_BUSY, V_CHECK_BUSY.replace("    if (busy) return;\n", "")],
  [CV, 'the next screen shows before the check is back', V_CHECK, "    then(); onCheck().then(() => { setBusy(false); }, () => setBusy(false));"],
  [CV, 'the buttons stay dimmed after a check', V_CHECK, V_CHECK.replace("{ setBusy(false); then(); }", "{ then(); }")],
  [CV, 'a check that is back shows nothing', V_CHECK, V_CHECK.replace("{ setBusy(false); then(); }", "{ setBusy(false); }")],
  [CV, 'the step is drawn on the pick and the Checklist too', V_STEP, V_STEP.replace("{step !== 0 && <Text", "{<Text")],
  [CV, 'every step reads Step 1', V_STEP, V_STEP.replace("stepOf(step)", "stepOf(1)")],
  [CV, 'only the step\'s own bar is filled', V_BARS, V_BARS.replace("i <= step", "i === step")],
  [CV, 'the step\'s own bar is not filled', V_BARS, V_BARS.replace("i <= step", "i < step")],
  [CV, 'the bars after the step are the filled ones', V_BARS, V_BARS.replace("i <= step", "i >= step")],
  [CV, 'a step has four bars', V_BARS, V_BARS.replace("[1, 2, 3].map", "[1, 2, 3, 4].map")],
  [CV, 'a button can be tapped while an ask is out', V_BUTTON, V_BUTTON.replace("disabled={busy || off} onPress={onPress}", "disabled={off} onPress={onPress}")],
  [CV, 'a button does nothing', V_BUTTON, V_BUTTON.replace("onPress={onPress}", "onPress={() => {}}")],
  [CV, 'the taps are numbered from nought', V_NUM, V_NUM.replace("{i + 1}", "{i}")],
  [CV, 'the taps are drawn in another order', "        {C.send.rows.map((row, i) => (", "        {[...C.send.rows].reverse().map((row, i) => ("],
  [CV, 'the taps card turns on step 1\'s types', "      {chips(C.send.chips, inner)}", "      {chips(C.allow.chips, inner)}"],
  [CV, 'the taps card does not say to come back', "      {hint(C.send.hint)}", "      {hint(C.allow.hint)}"],
  [CV, 'Back on the pick goes to step 1', "        {top(changing ? unchange : onClose, 0)}\n        {title(C.pick.title)}", "        {top(changing ? unchange : () => setScreen(1), 0)}\n        {title(C.pick.title)}"],
  [CV, 'Next skips step 1', V_PICK, V_PICK.replace("setScreen(1)", "setScreen(2)")],
  [CV, 'Next closes the cover', V_NEXT, V_NEXT.replace("true, pick,", "true, onClose,")],
  [CV, 'Next reads Allow', V_NEXT, V_NEXT.replace("C.pick.next", "C.allow.go")],
  [CV, 'the pick\'s watch is drawn as not picked', V_TILE, V_TILE.replace("selected: on", "selected: false")],
  [CV, 'the pick names the route in place of the watch', "{ color: on ? p.onInk : p.text }]}>{w.name}</Text>", "{ color: on ? p.onInk : p.text }]}>{w.via}</Text>"],
  [CV, 'the pick draws no question', "        <Text style={[s.label, { color: p.muted }]}>{C.pick.which}</Text>", "        <Text style={[s.label, { color: p.muted }]}>{''}</Text>"],
  [CV, 'Back on step 1 closes the cover', "        {top(() => setScreen('pick'), 1)}", "        {top(onClose, 1)}"],
  [CV, 'step 1 is drawn as step 2', "        {top(() => setScreen('pick'), 1)}", "        {top(() => setScreen('pick'), 2)}"],
  [CV, 'Allow goes on without asking iOS', V_GO, V_GO.replace("() => allow(() => setScreen(2))", "() => setScreen(2)")],
  [CV, 'Allow goes to the check, past the taps', V_GO, V_GO.replace("setScreen(2)", "setScreen(3)")],
  [CV, 'Allow stays on step 1 once answered', V_GO, V_GO.replace("allow(() => setScreen(2))", "allow(() => {})")],
  [CV, 'step 1 lists step 2\'s types', "          {chips(C.allow.chips, p.surface2)}", "          {chips(C.send.chips, p.surface2)}"],
  [CV, 'Back on step 2 goes to the pick', "        {top(() => setScreen(1), 2)}", "        {top(() => setScreen('pick'), 2)}"],
  [CV, 'step 2 is drawn as step 3', "        {top(() => setScreen(1), 2)}", "        {top(() => setScreen(1), 3)}"],
  [CV, 'I did it shows the answer without a check', V_DID, V_DID.replace("() => recheck(() => setScreen(3))", "() => setScreen(3)")],
  [CV, 'I did it checks and stays on the taps', V_DID, V_DID.replace("recheck(() => setScreen(3))", "recheck(() => {})")],
  [CV, 'I did it asks iOS again', V_DID, V_DID.replace("recheck(() => setScreen(3))", "allow(() => setScreen(3))")],
  [CV, 'I did it opens the Checklist', V_DID, V_DID.replace("setScreen(3)", "setScreen('list')")],
  [CV, 'Back on step 3 goes to step 1', "        {top(() => setScreen(2), 3)}", "        {top(() => setScreen(1), 3)}"],
  [CV, 'step 3 answers with no check in hand', V_ANSWER, V_ANSWER.replace("answerOf(check, W)", "answerOf(null, W)")],
  [CV, 'step 3 draws the tick whatever the answer', V_MARK, V_MARK.replace("'watch-setup-mark-' + a.mark", "'watch-setup-mark-ok'")],
  [CV, 'step 3 draws one mark whatever the answer', "          <Mark kind={a.mark} size={28} color={a.mark === 'ok' ? p.run : p.muted} />", "          <Mark kind=\"wait\" size={28} color={a.mark === 'ok' ? p.run : p.muted} />"],
  [CV, 'step 3 draws its second line as its first', "        {line(a.line)}\n        {quiet(a.more)}", "        {line(a.more)}\n        {quiet(a.line)}"],
  [CV, 'step 3 draws no hint', "        {a.hint !== null && hint(a.hint)}", "        {false && a.hint !== null && hint(a.hint)}"],
  [CV, 'step 3\'s Check again stands with runs found', V_AGAIN_A, V_AGAIN_A.replace("{a.again !== null && button('watch-setup-again', a.again,", "{button('watch-setup-again', a.again || '',")],
  [CV, 'step 3\'s Check again closes the cover', V_AGAIN_A, V_AGAIN_A.replace("() => recheck(() => {})", "onClose")],
  [CV, 'step 3\'s Check again is drawn in ink', V_AGAIN_A, V_AGAIN_A.replace("a.again, false,", "a.again, true,")],
  [CV, 'step 3\'s Done checks again', V_DONE_A, V_DONE_A.replace("onClose)", "() => recheck(() => {}))")],
  [CV, 'step 3\'s Done goes back to the taps', V_DONE_A, V_DONE_A.replace("onClose)", "() => setScreen(2))")],
  [CV, 'the Checklist is told iOS has asked', V_LIST, V_LIST.replace("checklist(asked, check, W)", "checklist(true, check, W)")],
  [CV, 'the Checklist is told no check', V_LIST, V_LIST.replace("checklist(asked, check, W)", "checklist(asked, null, W)")],
  [CV, 'Back on the Checklist goes to the pick', "        {top(onClose, 0)}\n        {title(l.title)}", "        {top(() => setScreen('pick'), 0)}\n        {title(l.title)}"],
  [CV, 'a line is drawn under the Checklist', "        <Pressable testID=\"watch-setup-change\"", "        <Text testID=\"watch-setup-foot\">{l.title}</Text>\n        <Pressable testID=\"watch-setup-change\""],
  [CV, 'the Checklist draws its first row three times', "{l.rows.map(row)}</View>", "{l.rows.map((_r, i) => row(l.rows[0], i))}</View>"],
  [CV, 'a row\'s line is drawn as its title', "          <Text style={[s.itemLine, { color: p.muted }]}>{r.line}</Text>", "          <Text style={[s.itemLine, { color: p.muted }]}>{r.title}</Text>"],
  [CV, 'a ticked row is drawn as a warning', V_STATE, V_STATE.replace("r.state === 'ok' ? p.run : r.state === 'warn' ?", "r.state === 'warn' ? p.run : r.state === 'ok' ?")],
  [CV, 'a warning is drawn as not yet', V_STATE_MARK, V_STATE_MARK.replace("r.state === 'warn' ? 'warn' : 'dot'", "'dot'")],
  [CV, 'a ticked row draws no tick', V_STATE_MARK, V_STATE_MARK.replace("kind={r.state === 'ok' ? 'ok' :", "kind={r.state === 'ok' ? 'dot' :")],
  [CV, 'the taps show before How is tapped', V_MORE, V_MORE.replace("r.pill === 'how' && how &&", "r.pill === 'how' &&")],
  [CV, 'the taps show under every row', V_MORE, V_MORE.replace("r.pill === 'how' && how &&", "how &&")],
  [CV, 'the taps never show', V_MORE, V_MORE.replace("r.pill === 'how' && how &&", "false &&")],
  [CV, 'the Checklist\'s Allow goes on without a second guard', V_PILL_ALLOW, V_PILL_ALLOW.replace("disabled={busy} onPress", "disabled={false} onPress")],
  [CV, 'the Checklist\'s Allow checks instead', V_PILL_ALLOW, V_PILL_ALLOW.replace("() => allow(() => {})", "() => recheck(() => {})")],
  [CV, 'the Checklist\'s Allow stands on every row with a button', "        {r.pill === 'allow' && (", "        {r.pill !== null && ("],
  [CV, 'How stands on every row', "        {r.pill === 'how' && (\n          <Pressable testID=\"watch-setup-pill-how\"", "        {(\n          <Pressable testID=\"watch-setup-pill-how\""],
  [CV, 'How opens and never closes', V_PILL_HOW, V_PILL_HOW.replace("setHow((on) => !on)", "setHow(() => true)")],
  [CV, 'How does nothing', V_PILL_HOW, V_PILL_HOW.replace("setHow((on) => !on)", "setHow((on) => on)")],
  [CV, 'How reads Hide while closed', V_HOW_WORD, V_HOW_WORD.replace("how ? C.list.send.hide : C.list.send.how", "how ? C.list.send.how : C.list.send.hide")],
  [CV, 'How is open as the Checklist opens', "  const [how, setHow] = useState(false);", "  const [how, setHow] = useState(true);"],
  [CV, 'the Checklist\'s Check again closes the cover', V_AGAIN_L, V_AGAIN_L.replace("() => recheck(() => {})", "onClose")],
  [CV, 'the Checklist\'s Check again stands with runs found', V_AGAIN_L, V_AGAIN_L.replace("{l.again !== null && button('watch-setup-again', l.again,", "{button('watch-setup-again', l.again || '',")],
  [CV, 'the Checklist\'s Done checks again', V_DONE_L, V_DONE_L.replace("onClose)", "() => recheck(() => {}))")],
  [CV, 'a title is drawn with no words', "style={[s.title, { color: p.text }]}>{text}</Text>;", "style={[s.title, { color: p.text }]}>{''}</Text>;"],
  [CV, 'a hint is drawn with no words', "<Text style={[s.hint, { color: p.muted }]}>{text}</Text>;", "<Text style={[s.hint, { color: p.muted }]}>{''}</Text>;"],
  [CV, 'a quiet line is drawn as loud as the line', "<Text style={[s.quiet, { color: p.muted }]}>{text}</Text>;", "<Text style={[s.quiet, { color: p.text }]}>{text}</Text>;"],
  [CV, 'a button draws no label', "      <Text style={[s.btnText, { color: ink ? p.onInk : p.text }]}>{label}</Text>", "      <Text style={[s.btnText, { color: ink ? p.onInk : p.text }]}>{''}</Text>"],
  [CV, 'the quiet button is drawn in ink', "[s.btn, { backgroundColor: ink ? p.accent : p.surface }, off && s.off, pressed && s.sunk]", "[s.btn, { backgroundColor: p.accent }, off && s.off, pressed && s.sunk]"],
  [CV, 'Back draws no word', "        <Text style={[s.backText, { color: p.text }]}>{C.back}</Text>", "        <Text style={[s.backText, { color: p.text }]}>{''}</Text>"],
  [CV, 'Back goes nowhere', "<Pressable testID=\"watch-setup-back\" accessibilityRole=\"button\" onPress={back}", "<Pressable testID=\"watch-setup-back\" accessibilityRole=\"button\" onPress={() => {}}"],
  [CV, 'a chip draws no word', "<Text style={[s.chipText, { color: p.text }]}>{w}</Text>", "<Text style={[s.chipText, { color: p.text }]}>{''}</Text>"],
  [CV, 'the pick draws no line', "        {line(C.pick.line)}\n", ""],
  [CV, 'step 1 draws no line', "        {line(C.allow.line)}\n", ""],
  [CV, 'the Checklist draws no line under its title', "        {quiet(l.line)}\n", ""],
  [CV, 'the cover is not the whole screen', V_ROOT, V_ROOT.replace("StyleSheet.absoluteFill, ", "")],
  [CV, 'what is under the cover can still be read out', V_ROOT, V_ROOT.replace(" accessibilityViewIsModal", "")],
  [CV, 'the cover does not name its door', V_ROOT, V_ROOT.replace("'watch-setup-' + from", "'watch-setup'")],

  // ── the wiring (App.tsx, this-week/ThisWeek.tsx) ──
  [APP, 'the screens are handed no setup', "    <SetupContext.Provider value={setupShell}>", "    <SetupContext.Provider value={{ open: () => {}, check: null, hidden: true, hide: () => {}, health: false, asked: false }}>"],
  [APP, 'the shell asks the check for COROS whatever the store reads', A_CHECK, A_CHECK.replace("readWatch(phoneStore).source", "'COROS'")],
  [APP, 'the check is not kept', A_CHECK, A_CHECK.replace(".then(setWatchCheck, ", ".then(() => {}, ")],
  [APP, 'the check reads a clock that stands still', A_CHECK, A_CHECK.replace("Date.now())", "0)")],
  [APP, 'the check runs before the athlete has connected', A_GUARD, A_GUARD.replace("!watchOn || ", "")],
  [APP, 'the check runs before iOS has asked', A_GUARD, A_GUARD.replace(" || healthAsked !== true", "")],
  [APP, 'the check does not run as the shell is built', A_GUARD, A_GUARD.replace("\n    checkHealth();", "")],
  [APP, 'the check does not run on a return to the front', A_FRONT, A_FRONT.replace("if (s === 'active') checkHealth();", "")],
  [APP, 'the check runs as the app leaves the front', A_FRONT, A_FRONT.replace("s === 'active'", "s === 'background'")],
  [APP, 'the check\'s listener is never let go', "    return () => front.remove();\n  }, [checkHealth, watchOn, healthAsked]);", "    return () => {};\n  }, [checkHealth, watchOn, healthAsked]);"],
  [APP, 'the check starts with one in hand', "  const [watchCheck, setWatchCheck] = useState<WatchCheck | null>(null);", "  const [watchCheck, setWatchCheck] = useState<WatchCheck | null>({ found: 1, any: true });"],
  [APP, 'Set it up opens nothing', "    open: setSetup,", "    open: () => {},"],
  [APP, 'the screens are told no check', "    check: watchCheck,\n    hidden: inviteOff,", "    check: null,\n    hidden: inviteOff,"],
  [APP, 'the card is never told it was sent away', "    hidden: inviteOff,", "    hidden: false,"],
  [APP, 'Not now is not kept past this launch', A_HIDE, A_HIDE.replace("hideInvite(phoneStore); ", "")],
  [APP, 'Not now leaves the card standing until the next launch', A_HIDE, A_HIDE.replace(" setInviteOff(true);", "")],
  [APP, 'the shell says the build holds Health whatever it holds', "    health: !!HEALTH,", "    health: true,"],
  [APP, 'the card waits for iOS to say it has asked', A_SHELL_ASKED, A_SHELL_ASKED.replace("asked: healthAsked !== false,", "asked: healthAsked === true,")],
  [APP, 'the screens are not told again when the check lands', A_SHELL_ASKED, A_SHELL_ASKED.replace("[watchCheck, inviteOff, healthAsked]", "[inviteOff, healthAsked]")],
  [APP, 'a hidden card is forgotten at launch', "  const [inviteOff, setInviteOff] = useState(() => inviteHidden(phoneStore));", "  const [inviteOff, setInviteOff] = useState(false);"],
  [APP, 'the cover is always open', "      {setup && (\n        <WatchSetup", "      {(setup || 'week') && (\n        <WatchSetup"],
  [APP, 'the cover is told iOS has asked', A_COVER, A_COVER.replace("asked={healthAsked !== false}", "asked={true}")],
  [APP, 'the cover is told no check', A_COVER, A_COVER.replace("check={watchCheck}", "check={null}")],
  [APP, 'the cover names one door whatever opened it', A_COVER, A_COVER.replace("from={setup}", "from={'week'}")],
  [APP, 'the cover reads another store', A_COVER, A_COVER.replace("store={phoneStore}", "store={null as never}")],
  [APP, 'the cover\'s Allow asks iOS nothing', A_COVER2, A_COVER2.replace("onAllow={allowHealth}", "onAllow={async () => true}")],
  [APP, 'the cover\'s check checks nothing', A_COVER2, A_COVER2.replace("onCheck={checkHealth}", "onCheck={async () => {}}")],
  [APP, 'Done does not close the cover', A_COVER2, A_COVER2.replace("onClose={() => setSetup(null)}", "onClose={() => {}}")],
  [APP, 'a refusal in the cover is not said', A_COVER2, A_COVER2.replace("say={say}", "say={() => {}}")],
  [WEEK, 'This Week draws no card', K_CARD, ""],
  [WEEK, 'the card stands under the day\'s cards', K_CARD + "        <CardContext.Provider value={cardShell}>", "        <CardContext.Provider value={cardShell}>\n" + K_CARD],
  [WEEK, 'the card reads no store', K_CARD, K_CARD.replace("store={store}", "store={null as never}")],

  // ── every watch on the pick (Amendment 3, 2026-12-13) ──
  [SM, 'the pick offers no Garmin', S_PICK, "export const PICK = WATCHES.filter((w) => w !== 'Garmin').map((w) => SETUP_WATCHES[w]);"],
  [SM, 'the pick offers COROS alone', S_PICK, "export const PICK = [SETUP_WATCHES.COROS];"],
  [SM, 'the key\'s watch is matched by its case', S_PICKED, S_PICKED.replace("w.name.toLowerCase() === source.trim().toLowerCase()", "w.name === source.trim()")],
  [SM, 'the key\'s watch is matched with its spaces', S_PICKED, S_PICKED.replace("source.trim().toLowerCase()", "source.toLowerCase()")],
  [SM, 'another value names COROS', S_PICKED, S_PICKED.replace("|| null;", "|| SETUP_WATCHES.COROS;")],
  [SM, 'the words fall back to Garmin', S_FALLBACK, S_FALLBACK.replace("SETUP_WATCHES.COROS", "SETUP_WATCHES.Garmin")],
  [SM, 'the words are COROS\'s whatever the key names', S_FALLBACK, "export const setupWatch = (source: string): SetupWatch => SETUP_WATCHES.COROS;"],
  word('Garmin\'s taps drop Connected Apps', S_GARMIN, S_GARMIN.replace("'Connected Apps', ", "")),
  word('Garmin\'s taps are in another order', S_GARMIN, S_GARMIN.replace("'More', 'Settings'", "'Settings', 'More'")),
  word('Garmin\'s step 2 names another app', S_GARMIN, S_GARMIN.replace("inApp('Garmin Connect'", "inApp('Garmin'")),
  word('Garmin\'s lines name Garmin alone', S_GARMIN_FROM, S_GARMIN_FROM.replace("from: 'Garmin Connect'", "from: 'Garmin'")),
  word('Garmin\'s row names Garmin alone', S_GARMIN_FROM, S_GARMIN_FROM.replace("who: 'Garmin Connect'", "who: 'Garmin'")),
  word('an Apple Watch gets taps', S_APPLE, S_APPLE.replace("rows: null", "rows: ['Open the Watch app']")),
  word('an Apple Watch\'s step 2 reads I did it', S_APPLE, S_APPLE.replace("go: 'Next'", "go: 'I did it'")),
  word('an Apple Watch\'s step 2 has its title from the others', S_APPLE, S_APPLE.replace("title: 'Your watch is ready.'", "title: SEND")),
  word('an Apple Watch\'s step 2 has no line', S_APPLE, S_APPLE.replace("line: 'Nothing to do here. Your Apple Watch saves each run to Health by itself.'", "line: ''")),
  word('an Apple Watch\'s lines name the watch bare', S_APPLE_FROM, S_APPLE_FROM.replace("from: 'your Apple Watch'", "from: 'Apple Watch'")),
  word('an Apple Watch\'s row names it in lower case', S_APPLE_FROM, S_APPLE_FROM.replace("who: 'Your Apple Watch'", "who: 'your Apple Watch'")),
  word('an Apple Watch is told to sync in an app', S_APPLE_SYNC, S_APPLE_SYNC.replace("sync: 'Record a run with the Workout app on your watch.'", "sync: 'Sync your watch in the Watch app.'")),
  word('an Apple Watch\'s row says another not yet', S_APPLE_SYNC, S_APPLE_SYNC.replace("notYet: 'Not yet. Record a run with the Workout app on your watch.'", "notYet: 'Not yet. It takes a minute in the Watch app.'")),
  [SM, 'a watch with no taps offers How', S_SEND_NO, S_SEND_NO.replace("pill: watch.send.rows ? 'how' : null", "pill: 'how'")],
  [SM, 'the Checklist names COROS whatever the watch', "  const C = setupCopy(watch), L = C.list;", "  const C = setupCopy(SETUP_WATCH), L = C.list;"],
  [SM, 'the answers name COROS whatever the watch', "export function answerOf(check: WatchCheck | null, watch: SetupWatch = SETUP_WATCH): Answer {\n  const C = setupCopy(watch);", "export function answerOf(check: WatchCheck | null, watch: SetupWatch = SETUP_WATCH): Answer {\n  const C = setupCopy(SETUP_WATCH);"],
  [SM, 'step 2\'s line is its title', "    line: W.send.line,", "    line: W.send.title,"],
  [SM, 'step 2\'s button is the same for every watch', "    go: W.send.go,", "    go: 'I did it',"],
  [SM, 'step 2\'s taps are COROS\'s for every watch', "    rows: W.send.rows,", "    rows: SETUP_WATCHES.COROS.send.rows,"],
  [SM, 'almost there\'s line names COROS for every watch', "    line: 'Health is open to us. Nothing from ' + W.from + ' is in it yet.',", "    line: 'Health is open to us. Nothing from COROS is in it yet.',"],
  [SM, 'the second row\'s not yet is COROS\'s for every watch', "      no: W.notYet,", "      no: SETUP_WATCHES.COROS.notYet,"],
  [CV, 'a fresh phone opens with COROS picked', V_PICKED, V_PICKED.replace(" : null));", " : SETUP_WATCH));")],
  [CV, 'a kept key picks nothing', V_PICKED, V_PICKED.replace("? pickedWatch(readWatch(store).source) : null", "? null : null")],
  [CV, 'the words are COROS\'s whatever is picked', V_W, V_W.replace("setupCopy(W)", "setupCopy(SETUP_WATCH)")],
  [CV, 'Next keeps no pick', V_PICK, V_PICK.replace("    pickWatch(store, picked.name);\n", "")],
  [CV, 'Next goes on with nothing picked', V_PICK, V_PICK.replace("    if (!picked) return;\n    pickWatch(store, picked.name);", "    if (picked) pickWatch(store, picked.name);")],
  [CV, 'Next stands on before a pick', V_NEXT, V_NEXT.replace(", !picked);", ", false);")],
  [CV, 'an off button is drawn as on', "  off: { opacity: 0.4 },", "  off: {},"],
  [CV, 'a tap on a tile picks nothing', V_TILE, V_TILE.replace("onPress={() => setPicked(w)}", "onPress={() => {}}")],
  [CV, 'every tile reads as picked', V_ON, "            const on = !!picked;"],
  [CV, 'the picked tile is not in ink', V_TILE_INK, V_TILE_INK.replace("on ? p.accent : p.surface", "p.surface")],
  [CV, 'step 3 answers for COROS whatever is picked', V_ANSWER, V_ANSWER.replace("answerOf(check, W)", "answerOf(check)")],
  [CV, 'the Checklist names COROS whatever is picked', V_LIST, V_LIST.replace("checklist(asked, check, W)", "checklist(asked, check)")],
  [CV, 'step 2 draws an empty taps card where there are none', "  const taps = (ground: string, inner: string): ReactNode => C.send.rows && (", "  const taps = (ground: string, inner: string): ReactNode => ("],
  [WS, 'a pick equal to the one held writes', W_PICK, W_PICK.replace("  if (state.source === watch) return false;\n", "")],
  [WS, 'a pick writes nothing', W_PICK, W_PICK.replace("  writeWatch(store, { ...state, source: watch });\n", "")],
  [WS, 'a pick clears what was read', W_PICK, W_PICK.replace("{ ...state, source: watch }", "{ ...state, source: watch, ids: [], runs: [] }")],
  [WS, 'a pick clears the day connected', W_PICK, W_PICK.replace("{ ...state, source: watch }", "{ ...state, source: watch, since: null }")],
  [CV, 'Change watch opens the pick as a first setup', V_CHANGE_TAP, "onPress={() => { setScreen('pick'); }}"],
  [CV, 'Change watch opens step 1', V_CHANGE_TAP, "onPress={() => { setChanging(true); setScreen(1); }}"],
  [CV, 'Change watch does nothing', V_CHANGE_TAP, "onPress={() => {}}"],
  [CV, 'Change watch is not drawn', '        <Pressable testID="watch-setup-change"', '        {null}<Pressable testID="watch-setup-off"'],
  [CV, 'Change watch reads another word', "<Text style={[s.pillText, { color: p.text }]}>{C.list.change}</Text>", "<Text style={[s.pillText, { color: p.text }]}>{C.list.send.how}</Text>"],
  [CV, 'Change watch taps while a check runs', 'accessibilityState={{ disabled: busy }} disabled={busy} onPress={() => { setChanging(true)', 'accessibilityState={{ disabled: false }} disabled={false} onPress={() => { setChanging(true)'],
  [CV, 'Next from Change watch walks the steps again', V_PICK, V_PICK.replace("if (!changing) { setScreen(1); return; }", "{ setScreen(1); return; }")],
  [CV, 'Next from Change watch runs no check', V_CHANGE_NEXT, "    setChanging(false);\n    setHow(false);\n    setScreen('list');"],
  [CV, 'Next from Change watch stays on the pick', V_CHANGE_NEXT, "    setChanging(false);\n    setHow(false);\n    recheck(() => {});"],
  [CV, 'Next from Change watch keeps the pick in change', V_CHANGE_NEXT, "    setHow(false);\n    recheck(() => setScreen('list'));"],
  [CV, 'Next from Change watch keeps How open', V_CHANGE_NEXT, "    setChanging(false);\n    recheck(() => setScreen('list'));"],
  [CV, 'Back from Change watch closes the setup', V_UNCHANGE, "    onClose();"],
  [CV, 'Back from Change watch keeps the tile tapped', V_UNCHANGE, "    setChanging(false);\n    setScreen('list');"],
  [CV, 'Back from Change watch keeps the pick in change', V_UNCHANGE, "    setPicked(pickedWatch(readWatch(store).source));\n    setScreen('list');"],
  [CV, 'Back from Change watch goes to step 1', V_UNCHANGE, "    setChanging(false);\n    setPicked(pickedWatch(readWatch(store).source));\n    setScreen(1);"],
  [CV, 'the pick opens in change', "  const [changing, setChanging] = useState(false);", "  const [changing, setChanging] = useState(true);"],
  [SM, 'Change watch reads Change', "    change: 'Change watch',", "    change: 'Change',"],
];

/** The files run in the copy: per file, how many tests failed (a file that could not load counts as failed whole). */
function run(files) {
  const out = join(tree, 'break-run.json');
  try { execFileSync('npx', ['vitest', 'run', ...files, '--reporter=json', '--outputFile=' + out], { cwd: TESTS, stdio: 'ignore' }); } catch { /* red is the point */ }
  const r = JSON.parse(readFileSync(out, 'utf8'));
  if (r.testResults.length !== files.length) throw new Error('the copy ran ' + r.testResults.length + ' files of ' + files.length);
  const red = {};
  let tests = 0;
  for (const f of r.testResults) {
    const name = files.find((x) => f.name.endsWith(x));
    const failed = f.assertionResults.filter((t) => t.status !== 'passed' && t.status !== 'pending' && t.status !== 'skipped').length;
    const n = f.status !== 'passed' ? Math.max(failed, 1) : 0;
    tests += f.assertionResults.length;
    if (n) red[name] = n;
  }
  return { files: red, tests };
}

const line = (list) => list.map((f) => '`' + f + '`').join(', ');
/** The report from every break's row: [n, file, rule, {file: tests red}]. */
function report(rows, clean) {
  const say = [];
  say.push('# The Expo app\'s guided watch setup: a break per rule, and the test files each turns red');
  say.push('');
  say.push('Written by `node tests/measure/native-watch-setup_breaks.mjs` (read-only here; each break is made in a copy of the tree and put back).');
  say.push('');
  say.push('- The fast files, run on each break: ' + line(FAST) + '. Unbroken, they hold ' + clean.fast + ' tests and all pass.');
  say.push('- The setup has no sweep: it writes one key of its own (Not now) and the import\'s key as Allow always wrote it; the check writes nothing.');
  say.push('');
  say.push('| # | File | The rule broken | Files red | Tests red | Which |');
  say.push('|---|---|---|---|---|---|');
  let missed = 0;
  for (const [n, file, rule, files] of rows.sort((x, y) => x[0] - y[0])) {
    const names = Object.keys(files), tests = names.reduce((t, k) => t + files[k], 0);
    if (!names.length) missed++;
    say.push('| ' + n + ' | `' + file.split('/').pop() + '` | ' + rule + ' | **' + names.length + '** | ' + tests + ' | ' + (names.map((k) => k.replace('.test.ts', '') + ' ' + files[k]).join(', ') || '**none: let through**') + ' |');
  }
  say.push('');
  say.push('- Breaks made: **' + rows.length + '** of ' + BREAKS.length + '. Let through by every file: **' + missed + '**.');
  return say;
}

if (merging) {
  const parts = process.argv.slice(3).map((f) => JSON.parse(readFileSync(f, 'utf8')));
  // A break run again later replaces its earlier row (a part named after the others wins).
  const byN = new Map();
  for (const x of parts) for (const r of x.rows) byN.set(r[0], r);
  const rows = [...byN.values()];
  if (rows.length !== BREAKS.length) throw new Error('the parts hold ' + rows.length + ' breaks of ' + BREAKS.length);
  const say = report(rows, parts[0].clean);
  writeFileSync(join(HERE, 'native-watch-setup_breaks.md'), say.join('\n') + '\n');
  console.log(say.slice(-1)[0]);
  process.exit(0);
}

// --check: the whole list read against this checkout, every text that is not in its file once named, nothing run.
if (checking) {
  const root = resolve(HERE, '..', '..');
  let bad = 0;
  BREAKS.forEach(([file, rule, from, to], i) => {
    const text = readFileSync(join(root, file), 'utf8');
    const times = text.split(from).length - 1;
    if (times !== 1) { bad++; console.log('break ' + (i + 1) + ' (' + rule + '): its text is in ' + file + ' ' + times + ' times, not once'); }
    else if (from === to) { bad++; console.log('break ' + (i + 1) + ' (' + rule + '): its replacement is its own text'); }
  });
  const names = new Set(BREAKS.map((b) => b[1]));
  if (names.size !== BREAKS.length) { bad++; console.log('two breaks share a name'); }
  console.log(BREAKS.length + ' breaks read against this checkout, ' + bad + ' with a text not found once');
  process.exit(bad ? 1 : 0);
}

// Every break's text is in its file once, before anything is run.
BREAKS.forEach(([file, rule, from], i) => {
  const text = readFileSync(join(tree, file), 'utf8');
  if (text.split(from).length !== 2) throw new Error('break ' + (i + 1) + ' (' + rule + '): its text is in ' + file + ' ' + (text.split(from).length - 1) + ' times, not once');
});
const cleanFast = run(FAST);
if (Object.keys(cleanFast.files).length) throw new Error('the copy is red before any break: ' + JSON.stringify(cleanFast.files));
const clean = { fast: cleanFast.tests };
const rows = [];
let n = 0;
for (const [file, rule, from, to] of BREAKS) {
  n++;
  if (only && !rule.includes(only)) continue;
  if (onlyFile && !file.endsWith(onlyFile)) continue;
  if (part && (n - 1) % part[1] !== part[0]) continue;
  const path = join(tree, file), src = readFileSync(path, 'utf8');
  let r;
  try {
    writeFileSync(path, src.replace(from, () => to));
    r = run(FAST);
  } finally { writeFileSync(path, src); }
  rows.push([n, file, rule, r.files]);
  console.log(n + '/' + BREAKS.length + ' ' + rule + ': ' + Object.keys(r.files).length + ' files');
}
if (arg('--json')) writeFileSync(arg('--json'), JSON.stringify({ clean, rows }));
const say = report(rows, clean);
if (!only && !part && !onlyFile) writeFileSync(join(HERE, 'native-watch-setup_breaks.md'), say.join('\n') + '\n');
console.log(say.slice(-1)[0]);
