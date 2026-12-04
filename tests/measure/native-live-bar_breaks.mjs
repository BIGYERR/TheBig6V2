// native-live-bar: when one rule of the Expo app's live bar is broken, which test files go red?
// Read-only on this checkout (measure). Each break changes one rule in a copy of the tree: a rule of the bar's own
// (frontends/native/src/run-recorder/live-run.ts: what it says, when it shows, where it stands, where the recorder
// opens and closes, how the app learns a run is going), of its drawing (LiveBar.tsx), of the recorder's opening out
// of it (BarOpening.tsx), of what the recording screen tells the app as it closes (RecordingScreen.tsx,
// recording-rules.ts), or of the wiring (App.tsx, this-week/ThisWeek.tsx, and the three other tabs' room). The fast
// files are run on each; the files and tests that turn red are counted. A break no file turns red on is a rule no
// test holds. The bar has no sweep: it stores nothing.
//
// Usage: node tools/tree-at.mjs --working <scratch>/tree     (a copy of this checkout, the tests' packages alone)
//        node tests/measure/native-live-bar_breaks.mjs <scratch>/tree [--only <text in a break's name>] [--file <the end of a source file's path>]
//        (writes tests/measure/native-live-bar_breaks.md here; each file of the copy is put back after its break)
// It runs in parts from its first run, each in a copy of its own, at once:
//        node tests/measure/native-live-bar_breaks.mjs <scratch>/tree1 --part 0/4 --json <scratch>/part0.json
//        (and 1/4, 2/4, 3/4 on three more copies), then
//        node tests/measure/native-live-bar_breaks.mjs --merge <scratch>/part0.json <scratch>/part1.json ...
// A break run again alone (--only <text> --json <file>) is merged after the parts and replaces its earlier row.
// Before a list written in an earlier session runs again, it is read against the code as it stands, with no copy:
//        node tests/measure/native-live-bar_breaks.mjs --check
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
if (!tree && !merging && !checking) { console.error('usage: node tests/measure/native-live-bar_breaks.mjs <a tools/tree-at.mjs --working copy> [--only <text>] [--part k/n --json <file>] | --merge <files> | --check'); process.exit(2); }
const only = arg('--only');
const onlyFile = arg('--file');
const part = arg('--part') ? arg('--part').split('/').map(Number) : null;
const TESTS = tree ? join(tree, 'tests') : '';
const FAST = ['unit/native-live-bar.test.ts', 'integration/native-live-bar.test.ts', 'unit/native-recording-screen.test.ts', 'unit/native-run-recorder.test.ts', 'unit/native-shell.test.ts'];
const N = 'frontends/native/src/';
const LR = N + 'run-recorder/live-run.ts', LB = N + 'run-recorder/LiveBar.tsx', BO = N + 'run-recorder/BarOpening.tsx';
const RS = N + 'run-recorder/RecordingScreen.tsx', RR = N + 'run-recorder/recording-rules.ts';
const APP = N + 'App.tsx', WEEK = N + 'this-week/ThisWeek.tsx';
const PROGRAMS = N + 'program-list/Programs.tsx', PROGRESS = N + 'progress/Progress.tsx', BUGS = N + 'bugs/Bugs.tsx';

// ── Texts broken more than one way ──
const L_BOX = "  height: 52, radius: 26, above: 12, side: 12, padLeft: 18, padRight: 14, between: 12,";
const L_PARTS = "  dot: 9, gap: 10, timeGap: 6,";
const L_IN = "  inMs: 240, inFrom: 8, inEase: [0.05, 0.7, 0.1, 1],";
const L_PULSE = "  pulseMs: 1200, pulseTo: 0.35, press: 0.98,";
const L_ROOM = "  return showing ? BAR_ROOM : 0;";
const L_COPY = "export const LIVE_COPY = { recording: 'Recording', paused: 'Paused', back: 'Back to your run' } as const;";
const L_MARKS = "  return lines.filter((l) => isGpsMark(l));";
const L_GOES = "  return state === 'recording' || state === 'paused';";
const L_CLOCK = "  if (run.state !== 'recording' && run.state !== 'paused') return null;";
const L_CLOCKED = "  return { paused: run.state === 'paused', movingS: run.movingS };";
const L_WORD = "  const word = c.paused ? LIVE_COPY.paused : LIVE_COPY.recording;";
const L_VIEW = "  return { word, paused: c.paused, name: live.name, time, label: LIVE_COPY.back + '. ' + word + ', ' + time + '.' };";
const L_BACK = "  return c ? LIVE_COPY.back + ' · ' + formatClock(c.movingS) : null;";
const L_ON = "  return live && prog !== null && live.run.prog === prog && live.run.week === week && live.run.key === key ? live.marks : null;";
const L_SHOWS = "  return !!live && !recorderOpen && !benchOpen;";
const L_FOOT = "  const foot = Math.max(12, insetBottom) + TAB_BAR_H + LIVE_BAR.above;";
const L_BOXED = "  return { t: vh - foot - LIVE_BAR.height, l: LIVE_BAR.side, w: vw - 2 * LIVE_BAR.side, h: LIVE_BAR.height };";
const L_BOTTOM = "  return Math.max(12, insetBottom) + TAB_BAR_H + LIVE_BAR.above;";
const L_UN = "  return { t: cy + (box.t - cy) / scale, l: cx + (box.l - cx) / scale, w: box.w / scale, h: box.h / scale };";
const L_SCREEN = "  return box.w > 0 && box.h > 0 && box.t < vh && box.t + box.h > 0 && box.l < vw && box.l + box.w > 0;";
const L_FRAMES = "  return { card: { ...f.card, r: LIVE_BAR.radius }, lifted: { ...f.lifted, r: LIVE_BAR.radius + 4 }, full: f.full };";
const L_ONCE = "  const once = (to: RecordPlace | null): void => { if (!answered) { answered = true; done(to); } };";
const L_ASKED = "    const box = from ? unshrunk(from.box, screen.vw, screen.vh, screen.scale) : null;\n    once(from && box && onScreen(box, screen.vw, screen.vh) ? { box, card: from.card } : null);";
const L_HAND = "  if (hand && hand.id === id) return hand as unknown as ScreenProgram;";
const L_STORED = "  const stored = (readPrograms(store) as unknown as (ScreenProgram | null)[]).find((p) => !!p && p.id === id);\n  return stored && stored.weeks ? stored : null;";
const L_NAME = "  return day && day.cardio ? runName(day) : '';";
const L_OF = "  return runGoes(marks) ? { run, name: liveRunName(store, hand, run), marks } : null;";
const L_READ = "    if (!s.recording || s.id !== kept.id) { done(null); return; }";
const L_READS = "    gps.read(kept.id, (text) => done(liveOf(store, hand(), parseRecording(text))), () => done(null));";
const L_TITLE = "  const title = col === 0 ? run.week + 1 : run.week;";
const L_DRAW = "  const days = drawWeek(store, prog, now, { shown: title, picked: col }, true).view.days;";
const L_CARD = "  const card = days ? days.cards.find((k) => k.kind === 'run' && k.week === run.week && k.key === run.key) : undefined;\n  return card ? { card, when: days!.cards[0]!.label } : null;";
const B_TICK = "    if (!beat) beat = setInterval(() => { const t = Date.now(); heard.forEach((hear) => hear(t)); }, 1000);";
const B_BAR = "        style={({ pressed }) => [s.bar, { backgroundColor: p.nav, borderColor: p.navEdge }, pressed && s.pressed]}>";
const B_MARK = "          {view.paused ? <PauseMark color={p.muted} /> : <Dot color={p.signal} calm={calm} />}";
const B_PRESS = "<Pressable testID=\"live-bar\" accessibilityRole=\"button\" accessibilityLabel={view.label} onPress={onOpen}";
const B_SHOWN = "  const shown = useRef(new Animated.Value(calm ? 1 : 0)).current;";
const B_IN = "    Animated.timing(shown, { toValue: 1, duration: LIVE_BAR.inMs, easing: Easing.bezier(...LIVE_BAR.inEase), useNativeDriver: true }).start();";
const B_WRAP = "style={[s.wrap, { bottom, opacity: shown, transform: [{ translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [LIVE_BAR.inFrom, 0] }) }] }]}>";
const B_HALF = "    const half = LIVE_BAR.pulseMs / 2, ease = Easing.inOut(Easing.ease);";
const B_STYLE = "    height: LIVE_BAR.height, borderRadius: LIVE_BAR.radius, borderWidth: 1, boxShadow: '0 10px 30px rgba(0,0,0,0.18)',";
const B_PAD = "    paddingLeft: LIVE_BAR.padLeft - 1, paddingRight: LIVE_BAR.padRight - 1,";
const B_SPACE = "  return room > 0 ? <View testID=\"bar-space\" style={{ height: room }} /> : null;";
const O_CLOSE = "    if (stageNow.current !== 'open' || leaving.current) return;\n    leaving.current = true;";
const O_INTO = "    into((to) => {\n      if (to) setPlace(to);\n      setStage('out');\n      run(growPlan().close, done);\n    });";
const O_BODY = "      onClose={() => way.current.close()}\n      onLeave={(after) => way.current.close(() => way.current.onAfter(after))}\n      onHandLog={() => way.current.close()} />";
const O_FILL = "    ? v.shut.interpolate({ inputRange: [0, 1], outputRange: [p.bg, ground] })\n    : v.frame.interpolate({ inputRange: [0, 1, 2], outputRange: [ground, p.surface2, p.bg] });";
const A_ON = "  const barOn = barShows(live, !!record || !!fromBar, bench);";
const A_READ = "  const readLive = useCallback((): void => { if (GPS) readLiveRun(phoneStore, GPS, () => hand.prog, setLive); }, [hand]);";
const A_BENCH = "  useEffect(() => { if (bench) setLive(null); else readLive(); }, [bench, readLive]);";
const A_FRONT = "    const front = AppState.addEventListener('change', (s) => { if (s === 'active') readLive(); });";
const A_SHELL = "    room: barRoom(barOn), live, places,\n    going: (lines) => setLive(lines ? liveOf(phoneStore, hand.prog, lines) : null),";
const A_AFTER = "    say(words);\n    if (day) logged(day.prog, day.week, day.key);";
const A_OPEN = "    if (live) setFromBar(recordFromBar(phoneStore, hand.prog, live.run, new Date(), () => {}));";
const A_BAR = "      {barOn && live && <LiveBar palette={p} live={live} calm={calm} bottom={barBottom(insets.bottom)} onOpen={openFromBar} />}\n";
const A_POP = "      {pop && <PopUp key={'pop' + pop.n} palette={p} view={pop.view} calm={calm} onAct={answer} onClose={() => setPop(null)} />}\n";
const A_OPENING = "        <BarOpening palette={p} gps={GPS} store={phoneStore} rec={fromBar} box={barBox(vw, vh, insets.bottom)} calm={calm} under={under} onClose={() => setFromBar(null)}";
const A_INTO = "          into={(done) => cardPlaceNow(tab === 'week' ? places.ask : null, { prog: fromBar.prog.id, week: fromBar.week, key: fromBar.key }, { vw, vh, scale: weekUnder() }, done)}";
const K_ASK = "    if (!at || progId !== run.prog || at.k.week !== run.week || at.k.key !== run.key) { done(null); return; }";
const K_SHELL = "  const cardShell: CardShell = { hold: runCard, going: (k) => (k.kind === 'run' ? goingOn(shell.live, progId, k.week, k.key) : null) };";
const K_HOLD = "  if (told.hold && !copy && k.kind === 'run') {";
const K_TEXT = "{going && bt.act === 'record' && starts ? <BackToRun marks={going} or={bt.text} /> : bt.text}";
const K_MEASURE = "        el.measureInWindow((x, y, w, h) => done(w > 0 && h > 0 ? { box: { t: y, l: x, w, h }, card: k } : null));\n      },";
const S_CLOSED = "      closed: () => { way.current.going(goingLines(st)); way.current.onClose(); },";
const S_LEFT = "      left: (after) => { way.current.going(null); way.current.onLeave(after); },";
const R_LINES = "  return st.live && st.runId ? st.lines : null;";
const SPACE = "        <BarSpace />\n";

// [file, the rule broken (its name), the text in the file, what it becomes]
const BREAKS = [
  // ── The bar's numbers (live-run.ts LIVE_BAR; Amendment 4, Size and Motion) ──
  [LR, 'the bar is 50 high', L_BOX, L_BOX.replace('height: 52', 'height: 50')],
  [LR, 'the bar\'s corners are 24', L_BOX, L_BOX.replace('radius: 26', 'radius: 24')],
  [LR, 'the bar stands 10 above the tab bar', L_BOX, L_BOX.replace('above: 12', 'above: 10')],
  [LR, 'the bar\'s sides are 16 from the edges', L_BOX, L_BOX.replace('side: 12', 'side: 16')],
  [LR, 'the bar is 14 inside on the left', L_BOX, L_BOX.replace('padLeft: 18', 'padLeft: 14')],
  [LR, 'the bar is 18 inside on the right', L_BOX, L_BOX.replace('padRight: 14', 'padRight: 18')],
  [LR, 'the bar\'s halves stand 8 apart', L_BOX, L_BOX.replace('between: 12', 'between: 8')],
  [LR, 'the dot is 8 across', L_PARTS, L_PARTS.replace('dot: 9', 'dot: 8')],
  [LR, 'the left half\'s parts stand 8 apart', L_PARTS, L_PARTS.replace('gap: 10', 'gap: 8')],
  [LR, 'the chevron stands 8 from the time', L_PARTS, L_PARTS.replace('timeGap: 6', 'timeGap: 8')],
  [LR, 'the bar comes in over 300 ms', L_IN, L_IN.replace('inMs: 240', 'inMs: 300')],
  [LR, 'the bar comes in from 16 below', L_IN, L_IN.replace('inFrom: 8', 'inFrom: 16')],
  [LR, 'the bar comes in on CSS ease', L_IN, L_IN.replace('[0.05, 0.7, 0.1, 1]', '[0.25, 0.1, 0.25, 1]')],
  [LR, 'the dot pulses every second', L_PULSE, L_PULSE.replace('pulseMs: 1200', 'pulseMs: 1000')],
  [LR, 'the dot pulses to half', L_PULSE, L_PULSE.replace('pulseTo: 0.35', 'pulseTo: 0.5')],
  [LR, 'a press scales the bar to 0.95', L_PULSE, L_PULSE.replace('press: 0.98', 'press: 0.95')],
  [LR, 'the tab bar is taken as 70 high', "export const TAB_BAR_H = 72;", "export const TAB_BAR_H = 70;"],
  [LR, 'the bar\'s room is its height alone', "export const BAR_ROOM = LIVE_BAR.height + LIVE_BAR.above;", "export const BAR_ROOM = LIVE_BAR.height;"],
  // ── The room under a tab ──
  [LR, 'a tab makes room with no bar', L_ROOM, "  return BAR_ROOM;"],
  [LR, 'a tab makes no room for the bar', L_ROOM, "  return 0;"],
  [LR, 'the room is made when the bar is gone', L_ROOM, "  return showing ? 0 : BAR_ROOM;"],
  // ── The words ──
  [LR, 'Recording reads Live', L_COPY, L_COPY.replace("'Recording'", "'Live'")],
  [LR, 'Paused reads On hold', L_COPY, L_COPY.replace("'Paused'", "'On hold'")],
  [LR, 'the label and the button open with other words', L_COPY, L_COPY.replace("'Back to your run'", "'Open your run'")],
  [LR, 'the marks keep every line', L_MARKS, "  return [...lines];"],
  [LR, 'the marks keep every line but the marks', L_MARKS, "  return lines.filter((l) => !isGpsMark(l));"],
  // ── Which runs are going ──
  [LR, 'a paused run is not going', L_GOES, "  return state === 'recording';"],
  [LR, 'a recording run is not going', L_GOES, "  return state === 'paused';"],
  [LR, 'a finished run is going', L_GOES, "  return state !== 'empty';"],
  [LR, 'a run before Start is going', L_GOES, "  return state !== 'finished';"],
  [LR, 'the bar shows for no paused run', L_CLOCK, "  if (run.state !== 'recording') return null;"],
  [LR, 'the bar shows for no recording run', L_CLOCK, "  if (run.state !== 'paused') return null;"],
  [LR, 'the bar shows for a finished run', L_CLOCK, "  if (run.state === 'empty') return null;"],
  [LR, 'the bar shows before Start', L_CLOCK, "  if (run.state === 'finished') return null;"],
  [LR, 'a recording run reads as paused', L_CLOCKED, "  return { paused: run.state !== 'paused', movingS: run.movingS };"],
  [LR, 'the time is the elapsed time, pauses and all', L_CLOCKED, "  return { paused: run.state === 'paused', movingS: run.elapsedS };"],
  [LR, 'the time takes no clock: it stands at the last mark', "  const run = gpsSummary(marks, now);", "  const run = gpsSummary(marks);"],
  // ── What the bar says ──
  [LR, 'the two state words are swapped', L_WORD, "  const word = c.paused ? LIVE_COPY.recording : LIVE_COPY.paused;"],
  [LR, 'the bar always says Recording', L_WORD, "  const word = LIVE_COPY.recording;"],
  [LR, 'the bar drops the run\'s name', L_VIEW, L_VIEW.replace('name: live.name', "name: ''")],
  [LR, 'the bar\'s view never says paused', L_VIEW, L_VIEW.replace('paused: c.paused', 'paused: false')],
  [LR, 'the label leaves the state out', L_VIEW, L_VIEW.replace("LIVE_COPY.back + '. ' + word + ', ' + time + '.'", "LIVE_COPY.back + '. ' + time + '.'")],
  [LR, 'the label leaves the time out', L_VIEW, L_VIEW.replace("LIVE_COPY.back + '. ' + word + ', ' + time + '.'", "LIVE_COPY.back + '. ' + word + '.'")],
  [LR, 'the label does not open with Back to your run', L_VIEW, L_VIEW.replace("LIVE_COPY.back + '. ' + word", "word")],
  [LR, 'the bar\'s time is in minutes alone', "  const time = formatClock(c.movingS);", "  const time = String(Math.floor(c.movingS / 60));"],
  // ── The card's button ──
  [LR, 'the button joins its words with a dash', L_BACK, L_BACK.replace("' · '", "' - '")],
  [LR, 'the button reads no time', L_BACK, "  return c ? LIVE_COPY.back : null;"],
  [LR, 'the button reads Back to your run on a run that is over', L_BACK, "  return LIVE_COPY.back + ' · ' + formatClock(c ? c.movingS : 0);"],
  [LR, 'every program\'s card reads Back to your run', L_ON, L_ON.replace(" && live.run.prog === prog", "")],
  [LR, 'every week\'s card reads Back to your run', L_ON, L_ON.replace(" && live.run.week === week", "")],
  [LR, 'every day\'s card reads Back to your run', L_ON, L_ON.replace(" && live.run.key === key", "")],
  [LR, 'no card reads Back to your run', L_ON, "  return null;"],
  // ── When the bar shows ──
  [LR, 'the bar shows over an open recorder', L_SHOWS, "  return !!live && !benchOpen;"],
  [LR, 'the bar shows under the test bench', L_SHOWS, "  return !!live && !recorderOpen;"],
  [LR, 'the bar shows with no run going', L_SHOWS, "  return !recorderOpen && !benchOpen;"],
  [LR, 'the bar never shows', L_SHOWS, "  return false;"],
  // ── Where the bar stands ──
  [LR, 'the bar\'s box ignores the home indicator', L_FOOT, "  const foot = 12 + TAB_BAR_H + LIVE_BAR.above;"],
  [LR, 'the bar\'s box stands on the indicator with no least room', L_FOOT, "  const foot = insetBottom + TAB_BAR_H + LIVE_BAR.above;"],
  [LR, 'the bar\'s box stands on the tab bar', L_FOOT, "  const foot = Math.max(12, insetBottom) + TAB_BAR_H;"],
  [LR, 'the bar\'s box hangs from its foot', L_BOXED, L_BOXED.replace("t: vh - foot - LIVE_BAR.height", "t: vh - foot")],
  [LR, 'the bar\'s box takes one side alone', L_BOXED, L_BOXED.replace("w: vw - 2 * LIVE_BAR.side", "w: vw - LIVE_BAR.side")],
  [LR, 'the bar\'s box starts at the screen\'s edge', L_BOXED, L_BOXED.replace("l: LIVE_BAR.side", "l: 0")],
  [LR, 'the bar\'s box has the room\'s height', L_BOXED, L_BOXED.replace("h: LIVE_BAR.height }", "h: BAR_ROOM }")],
  [LR, 'the bar ignores the home indicator', L_BOTTOM, "  return 12 + TAB_BAR_H + LIVE_BAR.above;"],
  [LR, 'the bar stands on the indicator with no least room', L_BOTTOM, "  return insetBottom + TAB_BAR_H + LIVE_BAR.above;"],
  [LR, 'the bar stands on the tab bar', L_BOTTOM, "  return Math.max(12, insetBottom) + TAB_BAR_H;"],
  // ── Where the recorder closes ──
  [LR, 'a shrunk box is shrunk again', L_UN, "  return { t: cy + (box.t - cy) * scale, l: cx + (box.l - cx) * scale, w: box.w * scale, h: box.h * scale };"],
  [LR, 'a shrunk box keeps its shrunk size', L_UN, "  return { t: cy + (box.t - cy) / scale, l: cx + (box.l - cx) / scale, w: box.w, h: box.h };"],
  [LR, 'a shrunk box keeps its shrunk place', L_UN, "  return { t: box.t, l: box.l, w: box.w / scale, h: box.h / scale };"],
  [LR, 'a shrunk box is put back about the screen\'s corner', "  const cx = vw / 2, cy = vh / 2;", "  const cx = 0, cy = 0;"],
  [LR, 'a box with no width is on the screen', L_SCREEN, L_SCREEN.replace("box.w > 0 && ", "")],
  [LR, 'a box with no height is on the screen', L_SCREEN, L_SCREEN.replace("box.h > 0 && ", "")],
  [LR, 'a box under the foot is on the screen', L_SCREEN, L_SCREEN.replace("box.t < vh && ", "")],
  [LR, 'a box over the top is on the screen', L_SCREEN, L_SCREEN.replace("box.t + box.h > 0 && ", "")],
  [LR, 'a box off to the right is on the screen', L_SCREEN, L_SCREEN.replace("box.l < vw && ", "")],
  [LR, 'a box off to the left is on the screen', L_SCREEN, L_SCREEN.replace(" && box.l + box.w > 0", "")],
  [LR, 'a box is on the screen only when all of it is', L_SCREEN, "  return box.w > 0 && box.h > 0 && box.t >= 0 && box.t + box.h <= vh && box.l >= 0 && box.l + box.w <= vw;"],
  [LR, 'a card\'s frame takes the bar\'s corners', "  if (place.card) return f;\n", ""],
  [LR, 'the bar\'s frame takes a card\'s corners', "  if (place.card) return f;", "  return f;"],
  [LR, 'the bar\'s frame lifts with the same corners', L_FRAMES, L_FRAMES.replace("LIVE_BAR.radius + 4", "LIVE_BAR.radius")],
  [LR, 'This Week\'s size under the recorder is read off the scrim', "  const step = growPlan().open.find((s) => s.part === 'week');", "  const step = growPlan().open.find((s) => s.part === 'scrim');"],
  [LR, 'the recorder waits a second and a half for the card', "export const PLACE_WAIT_MS = 150;", "export const PLACE_WAIT_MS = 1500;"],
  [LR, 'on another tab the close is never answered', "  if (!ask) { done(null); return; }", "  if (!ask) return;"],
  [LR, 'the close is answered more than once', L_ONCE, "  const once = (to: RecordPlace | null): void => { done(to); };"],
  [LR, 'the close waits on the card for ever', "  wait(() => once(null), PLACE_WAIT_MS);\n", ""],
  [LR, 'the close asks for another day\'s card', "  ask(run, (from) => {", "  ask({ ...run, key: '' }, (from) => {"],
  [LR, 'the card\'s place is taken shrunk', L_ASKED, L_ASKED.replace("unshrunk(from.box, screen.vw, screen.vh, screen.scale)", "from.box")],
  [LR, 'a card off the screen is closed into', L_ASKED, L_ASKED.replace("from && box && onScreen(box, screen.vw, screen.vh)", "from && box")],
  [LR, 'the close into a card draws no copy', L_ASKED, L_ASKED.replace("{ box, card: from.card }", "{ box, card: null }")],
  [LR, 'the card on the screen is never closed into', L_ASKED, L_ASKED.replace("? { box, card: from.card } : null", "? null : null")],
  // ── The run's program, name and day ──
  [LR, 'the program in hand is not read first', L_HAND + "\n", ""],
  [LR, 'whatever program is in hand names the run', L_HAND, "  if (hand) return hand as unknown as ScreenProgram;"],
  [LR, 'any stored program names the run', L_STORED, L_STORED.replace("!!p && p.id === id", "!!p")],
  [LR, 'a stored program with no grid names the run', L_STORED, L_STORED.replace("stored && stored.weeks ? stored : null", "stored || null")],
  [LR, 'a day with no run has a name', L_NAME, "  return day ? runName(day) : '';"],
  [LR, 'the run has no name', L_NAME, "  return '';"],
  [LR, 'the run\'s name is read off another week', "(prog.weeks[run.week] || {})[run.key] || null;", "(prog.weeks[run.week + 1] || {})[run.key] || null;"],
  [LR, 'a run with no kept day is handed to the bar', "  const run = readRunDay(store);\n  if (!run) return null;\n  const marks = liveMarks(lines);", "  const run = readRunDay(store) || { id: '', prog: '', week: 0, key: '' };\n  const marks = liveMarks(lines);"],
  [LR, 'a finished run is handed to the bar', L_OF, "  return { run, name: liveRunName(store, hand, run), marks };"],
  [LR, 'the run handed to the bar has no name', L_OF, L_OF.replace("name: liveRunName(store, hand, run)", "name: ''")],
  [LR, 'the run handed to the bar keeps every line', "  const marks = liveMarks(lines);\n  return runGoes(marks)", "  const marks = [...lines];\n  return runGoes(marks)"],
  // ── What the module is asked ──
  [LR, 'the module is asked with no run kept', "  const kept = readRunDay(store);\n  if (!kept) { done(null); return; }", "  const kept = readRunDay(store) || { id: '', prog: '', week: 0, key: '' };"],
  [LR, 'a run the module does not record comes back', L_READ, "    if (s.id !== kept.id) { done(null); return; }"],
  [LR, 'another run the module records comes back', L_READ, "    if (!s.recording) { done(null); return; }"],
  [LR, 'the module\'s run never comes back', L_READ, "    if (s.recording || s.id !== kept.id) { done(null); return; }"],
  [LR, 'a file that cannot be read is never answered', L_READS, L_READS.replace(", () => done(null));", ");")],
  [LR, 'the file read back is not parsed into the run', L_READS, L_READS.replace("parseRecording(text)", "[]")],
  // ── The day's card, and the recorder the bar opens ──
  [LR, 'a Sunday is looked for under its own week\'s title', L_TITLE, "  const title = run.week;"],
  [LR, 'every day is looked for under the next title', L_TITLE, "  const title = run.week + 1;"],
  [LR, 'each day is looked for a column early', "  const col = (COLS as readonly string[]).indexOf(run.key);", "  const col = ((COLS as readonly string[]).indexOf(run.key) + 6) % 7;"],
  [LR, 'the card is drawn with another day picked', L_DRAW, L_DRAW.replace("picked: col", "picked: (col + 1) % 7")],
  [LR, 'the card is drawn as with no recorder', L_DRAW, L_DRAW.replace("}, true)", "}, false)")],
  [LR, 'the lift card stands for the run card', L_CARD, L_CARD.replace("k.kind === 'run'", "k.kind === 'lift'")],
  [LR, 'the when line is the run card\'s own label', L_CARD, L_CARD.replace("days!.cards[0]!.label", "card.label")],
  [LR, 'the recorder opens with no when line', "    over: drawn ? drawn.when : '',", "    over: '',"],
  [LR, 'the recorder opens with no name', "    title: drawn ? drawn.card.title : day && day.cardio ? runName(day) : '',", "    title: '',"],
  [LR, 'a run with no card opens with no name', "    title: drawn ? drawn.card.title : day && day.cardio ? runName(day) : '',", "    title: drawn ? drawn.card.title : '',"],
  [LR, 'the recorder opens with no workout', "    workout: recordWorkout(day),", "    workout: null,"],
  [LR, 'the recorder opens with no cardio to save by', "    cardio: ((day && day.cardio) || null) as CardioDay | null,", "    cardio: null,"],
  [LR, 'the recorder opens on another week', "    week: run.week, key: run.key,\n    over:", "    week: run.week + 1, key: run.key,\n    over:"],
  [LR, 'a run whose program is gone opens a recorder', "  if (!prog) return null;\n  const day = dayOf(prog, run) as", "  const day = dayOf(prog as ScreenProgram, run) as"],
  // ── The bar's drawing (LiveBar.tsx) ──
  [LB, 'outside the app a tab makes room', "createContext<LiveShell>({ room: 0, live: null,", "createContext<LiveShell>({ room: 64, live: null,"],
  [LB, 'the room a tab reads is not the app\'s', "  return useContext(LiveContext).room;", "  return 0;"],
  [LB, 'the space is drawn with no bar', B_SPACE, "  return <View testID=\"bar-space\" style={{ height: room }} />;"],
  [LB, 'the space is half the room', B_SPACE, B_SPACE.replace("height: room", "height: room / 2")],
  [LB, 'the clock ticks every five seconds', B_TICK, B_TICK.replace("}, 1000);", "}, 5000);")],
  [LB, 'each reader starts a clock of its own', B_TICK, B_TICK.replace("if (!beat) beat", "beat")],
  [LB, 'the clock runs on with no reader', "      if (!heard.length && beat) { clearInterval(beat); beat = null; }", "      if (!heard.length && beat) { beat = null; }"],
  [LB, 'a reader gone is still told', "      heard = heard.filter((hear) => hear !== setNow);\n", ""],
  [LB, 'the button shows its own words while the run goes', "  return <>{backToRun(marks, now) ?? or}</>;", "  return <>{or}</>;"],
  [LB, 'the button shows nothing once the run is over', "  return <>{backToRun(marks, now) ?? or}</>;", "  return <>{backToRun(marks, now)}</>;"],
  [LB, 'the bar is drawn for a run that is over', "  if (!view) return null;\n", ""],
  [LB, 'the bar starts clear under Reduce Motion', B_SHOWN, "  const shown = useRef(new Animated.Value(0)).current;"],
  [LB, 'the bar starts in place with motion on', B_SHOWN, "  const shown = useRef(new Animated.Value(1)).current;"],
  [LB, 'the bar comes in under Reduce Motion', "    if (calm) { shown.setValue(1); return; }\n", ""],
  [LB, 'the bar comes in over its own time', B_IN, B_IN.replace("duration: LIVE_BAR.inMs", "duration: 600")],
  [LB, 'the bar comes in on no curve', B_IN, B_IN.replace("easing: Easing.bezier(...LIVE_BAR.inEase), ", "")],
  [LB, 'the bar does not fade in', B_WRAP, B_WRAP.replace("opacity: shown, ", "")],
  [LB, 'the bar does not rise in', B_WRAP, B_WRAP.replace(", transform: [{ translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [LIVE_BAR.inFrom, 0] }) }]", "")],
  [LB, 'the bar is drawn at the screen\'s foot', B_WRAP, B_WRAP.replace("{ bottom, opacity", "{ bottom: 0, opacity")],
  [LB, 'the bar falls in from above', B_WRAP, B_WRAP.replace("outputRange: [LIVE_BAR.inFrom, 0]", "outputRange: [-LIVE_BAR.inFrom, 0]")],
  [LB, 'the bar takes a card\'s ground', B_BAR, B_BAR.replace("backgroundColor: p.nav", "backgroundColor: p.surface")],
  [LB, 'the bar takes a card\'s edge', B_BAR, B_BAR.replace("borderColor: p.navEdge", "borderColor: p.border2")],
  [LB, 'a press leaves the bar its size', B_BAR, B_BAR.replace(", pressed && s.pressed", "")],
  [LB, 'the bar is not a button', B_PRESS, B_PRESS.replace(" accessibilityRole=\"button\"", "")],
  [LB, 'the bar has no label', B_PRESS, B_PRESS.replace(" accessibilityLabel={view.label}", "")],
  [LB, 'a tap on the bar does nothing', B_PRESS, B_PRESS.replace(" onPress={onOpen}", "")],
  [LB, 'the dot stays while paused', B_MARK, "          {<Dot color={p.signal} calm={calm} />}"],
  [LB, 'the pause mark shows while recording', B_MARK, "          {view.paused ? <Dot color={p.signal} calm={calm} /> : <PauseMark color={p.muted} />}"],
  [LB, 'the dot is the text\'s colour', B_MARK, B_MARK.replace("<Dot color={p.signal}", "<Dot color={p.text}")],
  [LB, 'the pause mark is the text\'s colour', B_MARK, B_MARK.replace("<PauseMark color={p.muted}", "<PauseMark color={p.text}")],
  [LB, 'the dot pulses under Reduce Motion', B_MARK, B_MARK.replace("calm={calm}", "calm={false}")],
  [LB, 'the state word is muted', "style={[s.word, { color: p.text }]}", "style={[s.word, { color: p.muted }]}"],
  [LB, 'the run\'s name is the text\'s colour', "style={[s.name, { color: p.muted }]}", "style={[s.name, { color: p.text }]}"],
  [LB, 'the time is muted', "style={[s.time, { color: p.text }]}", "style={[s.time, { color: p.muted }]}"],
  [LB, 'a long name wraps', "testID=\"live-bar-name\" numberOfLines={1} ellipsizeMode=\"tail\"", "testID=\"live-bar-name\" ellipsizeMode=\"tail\""],
  [LB, 'a long name is cut at its head', "testID=\"live-bar-name\" numberOfLines={1} ellipsizeMode=\"tail\"", "testID=\"live-bar-name\" numberOfLines={1} ellipsizeMode=\"head\""],
  [LB, 'the bar draws the name where the state stands', "{view.word}</Text>", "{view.name}</Text>"],
  [LB, 'the bar draws the state where the time stands', "{view.time}</Text>", "{view.word}</Text>"],
  [LB, 'the chevron is the text\'s colour', "stroke={p.muted} strokeWidth={2}", "stroke={p.text} strokeWidth={2}"],
  [LB, 'the chevron\'s stroke is 1', "stroke={p.muted} strokeWidth={2}", "stroke={p.muted} strokeWidth={1}"],
  [LB, 'the chevron is 10 by 13', "<Svg width={8} height={13} viewBox=\"0 0 8 13\"", "<Svg width={10} height={13} viewBox=\"0 0 8 13\""],
  [LB, 'the chevron points back', "<Path d=\"M1.5 1.5l5 5-5 5\" />", "<Path d=\"M6.5 1.5l-5 5 5 5\" />"],
  [LB, 'the dot pulses under Reduce Motion in its own rule', "    if (calm) { lit.setValue(1); return; }\n", ""],
  [LB, 'the dot\'s halves take the whole time each', B_HALF, B_HALF.replace("LIVE_BAR.pulseMs / 2", "LIVE_BAR.pulseMs")],
  [LB, 'the dot pulses on a straight line', B_HALF, B_HALF.replace("Easing.inOut(Easing.ease)", "Easing.linear")],
  [LB, 'the dot pulses to nothing', "Animated.timing(lit, { toValue: LIVE_BAR.pulseTo,", "Animated.timing(lit, { toValue: 0,"],
  [LB, 'the dot does not come back', "      Animated.timing(lit, { toValue: 1, duration: half, easing: ease, useNativeDriver: true }),\n", ""],
  [LB, 'the dot is square', "dot: { width: LIVE_BAR.dot, height: LIVE_BAR.dot, borderRadius: LIVE_BAR.dot / 2 },", "dot: { width: LIVE_BAR.dot, height: LIVE_BAR.dot },"],
  [LB, 'the pause mark\'s bars are 2 wide', "<Rect x={0} y={0} width={3} height={11} rx={1} fill={color} /><Rect x={6} y={0} width={3} height={11} rx={1} fill={color} />", "<Rect x={0} y={0} width={2} height={11} rx={1} fill={color} /><Rect x={6} y={0} width={2} height={11} rx={1} fill={color} />"],
  [LB, 'the pause mark is one bar', "<Rect x={0} y={0} width={3} height={11} rx={1} fill={color} /><Rect x={6} y={0} width={3} height={11} rx={1} fill={color} />", "<Rect x={0} y={0} width={3} height={11} rx={1} fill={color} />"],
  [LB, 'the bar has no edge', B_STYLE, B_STYLE.replace("borderWidth: 1, ", "")],
  [LB, 'the bar has no shadow', B_STYLE, B_STYLE.replace(", boxShadow: '0 10px 30px rgba(0,0,0,0.18)'", "")],
  [LB, 'the bar\'s shadow is the board\'s own', B_STYLE, B_STYLE.replace("rgba(0,0,0,0.18)", "rgba(0,0,0,0.35)")],
  [LB, 'the bar is square', B_STYLE, B_STYLE.replace("borderRadius: LIVE_BAR.radius, ", "")],
  [LB, 'the bar has no height of its own', B_STYLE, B_STYLE.replace("height: LIVE_BAR.height, ", "")],
  [LB, 'the bar\'s halves stand together', "justifyContent: 'space-between', gap: LIVE_BAR.between,", "gap: LIVE_BAR.between,"],
  [LB, 'the bar\'s halves keep no gap', "justifyContent: 'space-between', gap: LIVE_BAR.between,", "justifyContent: 'space-between',"],
  [LB, 'the bar\'s padding counts its edge twice', B_PAD, "    paddingLeft: LIVE_BAR.padLeft, paddingRight: LIVE_BAR.padRight,"],
  [LB, 'the bar\'s paddings are swapped', B_PAD, "    paddingLeft: LIVE_BAR.padRight - 1, paddingRight: LIVE_BAR.padLeft - 1,"],
  [LB, 'the left half does not give way to a long name', "gap: LIVE_BAR.gap, flexShrink: 1, minWidth: 0 },", "gap: LIVE_BAR.gap },"],
  [LB, 'the time gives way to a long name', "gap: LIVE_BAR.timeGap, flexShrink: 0 },", "gap: LIVE_BAR.timeGap, flexShrink: 1 },"],
  [LB, 'the name does not give way', "fontSize: 15, fontWeight: '700', flexShrink: 1 },", "fontSize: 15, fontWeight: '700' },"],
  [LB, 'the state word is 17', "word: { fontFamily: DISPLAY, fontSize: 15,", "word: { fontFamily: DISPLAY, fontSize: 17,"],
  [LB, 'the name is 13', "name: { fontFamily: DISPLAY, fontSize: 15,", "name: { fontFamily: DISPLAY, fontSize: 13,"],
  [LB, 'the time is 15', "time: { fontFamily: DISPLAY, fontSize: 17,", "time: { fontFamily: DISPLAY, fontSize: 15,"],
  [LB, 'the time\'s figures are not tabular', ", fontVariant: ['tabular-nums'] },", " },"],
  [LB, 'the bar\'s sides are the screen\'s', "wrap: { position: 'absolute', left: LIVE_BAR.side, right: LIVE_BAR.side },", "wrap: { position: 'absolute', left: 0, right: 0 },"],
  [LB, 'a press scales the bar by its own number', "pressed: { transform: [{ scale: LIVE_BAR.press }] },", "pressed: { transform: [{ scale: 0.9 }] },"],
  // ── The recorder's opening out of the bar (BarOpening.tsx) ──
  [BO, 'the bar\'s recorder moves under Reduce Motion', "  const [moves] = useState(!calm);", "  const [moves] = useState(true);"],
  [BO, 'the bar\'s recorder never moves', "  const [moves] = useState(!calm);", "  const [moves] = useState(false);"],
  [BO, 'the bar\'s recorder closes while it opens', O_CLOSE, "    if (leaving.current) return;\n    leaving.current = true;"],
  [BO, 'the bar\'s recorder closes twice', O_CLOSE, "    if (stageNow.current !== 'open') return;\n    leaving.current = true;"],
  [BO, 'the bar\'s recorder closes where it opened, card or no card', O_INTO, "    into(() => {\n      setStage('out');\n      run(growPlan().close, done);\n    });"],
  [BO, 'the bar\'s recorder does not ask where it closes', O_INTO, "    setStage('out');\n    run(growPlan().close, done);"],
  [BO, 'the bar\'s recorder stays on the screen once closed', "    const done = (): void => { onClose(); if (then) then(); };", "    const done = (): void => { if (then) then(); };"],
  [BO, 'nothing follows the bar\'s recorder\'s close', "    const done = (): void => { onClose(); if (then) then(); };", "    const done = (): void => { onClose(); };"],
  [BO, 'the bar\'s recorder waits for a motion it does not play', "    if (!moves) { done(); return; }\n", ""],
  [BO, 'Minimize does not close the bar\'s recorder', O_BODY, O_BODY.replace("onClose={() => way.current.close()}", "onClose={() => {}}")],
  [BO, 'Save and Delete\'s toast lands before the bar\'s recorder closes', O_BODY, O_BODY.replace("way.current.close(() => way.current.onAfter(after))", "{ way.current.onAfter(after); way.current.close(); }")],
  [BO, 'Save and Delete close the bar\'s recorder with nothing after', O_BODY, O_BODY.replace("way.current.close(() => way.current.onAfter(after))", "way.current.close()")],
  [BO, 'the bar\'s recorder opens with a card\'s copy over it', "      {stage === 'out' && place.card && (", "      {stage !== 'open' && place.card && ("],
  [BO, 'the bar\'s recorder draws no copy as it closes into a card', "      {stage === 'out' && place.card && (", "      {false && place.card && ("],
  [BO, 'the bar\'s recorder starts on a card', "  const [place, setPlace] = useState<RecordPlace>({ box, card: null });", "  const [place, setPlace] = useState<RecordPlace>({ box: { t: 0, l: 0, w: 0, h: 0 }, card: null });"],
  [BO, 'the bar\'s recorder opens out of a card\'s ground', "  const ground = place.card ? p.surface : p.nav;", "  const ground = p.surface;"],
  [BO, 'the bar\'s recorder closes into a card on the bar\'s ground', "  const ground = place.card ? p.surface : p.nav;", "  const ground = p.nav;"],
  [BO, 'the bar\'s recorder\'s fill ends on a card\'s ground', O_FILL, O_FILL.replace("outputRange: [p.bg, ground]", "outputRange: [p.bg, p.surface2]")],
  [BO, 'the bar\'s recorder\'s fill opens from the screen\'s ground', O_FILL, O_FILL.replace("outputRange: [ground, p.surface2, p.bg]", "outputRange: [p.bg, p.surface2, p.bg]")],
  [BO, 'the bar\'s recorder\'s frames are the deck\'s, corners and all', "  const f = placeFrames(place, vw, vh);", "  const f = placeFrames({ box: place.box, card: {} }, vw, vh);"],
  [BO, 'taps land on the bar\'s recorder while it moves', "<Animated.View pointerEvents={stage === 'open' ? 'auto' : 'none'}", "<Animated.View pointerEvents=\"auto\""],
  [BO, 'the bar\'s recorder lifts and never opens', "      run(plan.lift, () => run(plan.open, () => setStage('open')));", "      run(plan.lift, () => setStage('open'));"],
  // ── What the recording screen tells the app (RecordingScreen.tsx, recording-rules.ts) ──
  [RS, 'Minimize tells the app of no run', S_CLOSED, "      closed: () => { way.current.going(null); way.current.onClose(); },"],
  [RS, 'Minimize does not tell the app', S_CLOSED, "      closed: () => { way.current.onClose(); },"],
  [RS, 'Minimize tells the app after it closes', S_CLOSED, "      closed: () => { way.current.onClose(); way.current.going(goingLines(st)); },"],
  [RS, 'Save and Delete leave the app its run', S_LEFT, "      left: (after) => { way.current.onLeave(after); },"],
  [RS, 'Save and Delete hand the app the run\'s lines', S_LEFT, "      left: (after) => { way.current.going(st.lines); way.current.onLeave(after); },"],
  [RS, 'the screen tells nobody', "  const { going } = useContext(LiveContext);", "  const going = (): void => {};"],
  [RR, 'a summary\'s lines are handed over', R_LINES, "  return st.runId ? st.lines : null;"],
  [RR, 'a run the module has not named is handed over', R_LINES, "  return st.live ? st.lines : null;"],
  [RR, 'Minimize hands over no lines', R_LINES, "  return null;"],
  // ── The app (App.tsx) ──
  [APP, 'the app shows the bar over the recorder a card opened', A_ON, "  const barOn = barShows(live, !!fromBar, bench);"],
  [APP, 'the app shows the bar over the recorder the bar opened', A_ON, "  const barOn = barShows(live, !!record, bench);"],
  [APP, 'the app shows the bar under the bench', A_ON, "  const barOn = barShows(live, !!record || !!fromBar, false);"],
  [APP, 'the module is asked of no run', A_READ, A_READ.replace("readLiveRun(phoneStore, GPS, () => hand.prog, setLive)", "setLive(null)")],
  [APP, 'the module\'s run is named with no program in hand', A_READ, A_READ.replace("() => hand.prog", "() => null")],
  [APP, 'the app does not ask as the shell is built or the bench closes', A_BENCH, "  useEffect(() => { if (bench) setLive(null); }, [bench, readLive]);"],
  [APP, 'the app holds its run under the open bench', A_BENCH, "  useEffect(() => { if (!bench) readLive(); }, [bench, readLive]);"],
  [APP, 'the app asks while the bench is open, not as it closes', A_BENCH, "  useEffect(() => { if (bench) readLive(); else setLive(null); }, [bench, readLive]);"],
  [APP, 'the app does not ask on its return to the front', A_FRONT, "    const front = AppState.addEventListener('change', () => {});"],
  [APP, 'the app asks as it leaves the front', A_FRONT, A_FRONT.replace("s === 'active'", "s !== 'active'")],
  [APP, 'the tabs are told of no room', A_SHELL, A_SHELL.replace("room: barRoom(barOn)", "room: 0")],
  [APP, 'the tabs are told of the room with no bar', A_SHELL, A_SHELL.replace("room: barRoom(barOn)", "room: barRoom(true)")],
  [APP, 'the cards are told of no run', A_SHELL, A_SHELL.replace("room: barRoom(barOn), live, places,", "room: barRoom(barOn), live: null, places,")],
  [APP, 'the recorder\'s run is dropped as it minimizes', A_SHELL, A_SHELL.replace("setLive(lines ? liveOf(phoneStore, hand.prog, lines) : null)", "setLive(null)")],
  [APP, 'the recorder\'s run is named with no program in hand', A_SHELL, A_SHELL.replace("liveOf(phoneStore, hand.prog, lines)", "liveOf(phoneStore, null, lines)")],
  [APP, 'the screens are not told a new run', "  }), [barOn, live, places, hand]);", "  }), [places, hand]);"],
  [APP, 'the bar\'s recorder says no toast', A_AFTER, "    if (day) logged(day.prog, day.week, day.key);"],
  [APP, 'a run saved from the bar\'s recorder is not judged for the mile nudge', A_AFTER, "    say(words);"],
  [APP, 'a tap on the bar opens nothing', A_OPEN, "    if (!live) setFromBar(null);"],
  [APP, 'the bar opens its recorder with no program in hand', A_OPEN, A_OPEN.replace("hand.prog, live.run", "null, live.run")],
  [APP, 'the bar is not drawn', A_BAR, ""],
  [APP, 'the bar is drawn whether it shows or not', A_BAR, A_BAR.replace("{barOn && live && ", "{live && ")],
  [APP, 'the bar is drawn at the screen\'s foot by the app', A_BAR, A_BAR.replace("bottom={barBottom(insets.bottom)}", "bottom={0}")],
  [APP, 'the bar ignores Reduce Motion', A_BAR, A_BAR.replace("calm={calm} bottom", "calm={false} bottom")],
  [APP, 'the bar\'s tap is not the opening', A_BAR, A_BAR.replace("onOpen={openFromBar}", "onOpen={() => {}}")],
  [APP, 'the bar is drawn again over the pop-ups', A_POP, A_POP + A_BAR],
  [APP, 'the bar\'s recorder opens out of the screen\'s corner', A_OPENING, A_OPENING.replace("box={barBox(vw, vh, insets.bottom)}", "box={{ t: 0, l: 0, w: 0, h: 0 }}")],
  [APP, 'the bar\'s recorder is never taken away', A_OPENING, A_OPENING.replace("onClose={() => setFromBar(null)}", "onClose={() => {}}")],
  [APP, 'the bar\'s recorder ignores Reduce Motion', A_OPENING, A_OPENING.replace("calm={calm} under", "calm={false} under")],
  [APP, 'This Week is asked for the card from every tab', A_INTO, A_INTO.replace("tab === 'week' ? places.ask : null", "places.ask")],
  [APP, 'This Week is never asked for the card', A_INTO, A_INTO.replace("tab === 'week' ? places.ask : null", "null")],
  [APP, 'the card is asked for under another day', A_INTO, A_INTO.replace("key: fromBar.key }", "key: '' }")],
  [APP, 'the card\'s place is put back by no scale', A_INTO, A_INTO.replace("scale: weekUnder()", "scale: 1")],
  [APP, 'what follows the bar\'s recorder is dropped', "          onAfter={afterBar} />", "          onAfter={() => {}} />"],
  [APP, 'the toast lies across the bar', "style={[styles.toastWrap, { bottom: bottom + room }]}", "style={[styles.toastWrap, { bottom }]}"],
  [APP, 'the screens are told by nobody', "    <LiveContext.Provider value={shell}>\n", "    <LiveContext.Provider value={{ room: 0, live: null, places: { ask: null }, going: () => {} }}>\n"],
  // ── This Week (ThisWeek.tsx) ──
  [WEEK, 'This Week makes no room for the bar', "paddingBottom: TAB_ROOM + shell.room + insets.bottom }}", "paddingBottom: TAB_ROOM + insets.bottom }}"],
  [WEEK, 'This Week\'s own room is 80', "const TAB_ROOM = 96;", "const TAB_ROOM = 80;"],
  [WEEK, 'This Week answers for another program\'s card', K_ASK, K_ASK.replace(" || progId !== run.prog", "")],
  [WEEK, 'This Week answers for another week\'s card', K_ASK, K_ASK.replace(" || at.k.week !== run.week", "")],
  [WEEK, 'This Week answers for another day\'s card', K_ASK, K_ASK.replace(" || at.k.key !== run.key", "")],
  [WEEK, 'This Week answers with no card for the run\'s own day', K_ASK, "    if (at) { done(null); return; }"],
  [WEEK, 'This Week keeps a card that is no longer drawn', "  runCard.current = null;\n", ""],
  [WEEK, 'This Week answers once it is gone', "  useEffect(() => () => { places.ask = null; }, [places]);", "  useEffect(() => () => {}, [places]);"],
  [WEEK, 'the lift card reads Back to your run', K_SHELL, K_SHELL.replace("(k.kind === 'run' ? goingOn(shell.live, progId, k.week, k.key) : null)", "goingOn(shell.live, progId, k.week, k.key)")],
  [WEEK, 'the cards are not told of the run', K_SHELL, K_SHELL.replace("goingOn(shell.live, progId, k.week, k.key)", "goingOn(null, progId, k.week, k.key)")],
  [WEEK, 'the cards leave their place nowhere', K_SHELL, K_SHELL.replace("hold: runCard", "hold: null")],
  [WEEK, 'the day\'s cards are told nothing', "        <CardContext.Provider value={cardShell}>\n", "        <CardContext.Provider value={{ hold: null, going: () => null }}>\n"],
  [WEEK, 'a copy of the card reads Back to your run', "  const going = copy ? null : told.going(k);", "  const going = told.going(k);"],
  [WEEK, 'a copy of the card leaves its place', K_HOLD, "  if (told.hold && k.kind === 'run') {"],
  [WEEK, 'the lift card leaves its place for the run\'s', K_HOLD, "  if (told.hold && !copy) {"],
  [WEEK, 'the card\'s place is taken with no size', K_MEASURE, K_MEASURE.replace("w > 0 && h > 0 ? { box: { t: y, l: x, w, h }, card: k } : null", "{ box: { t: y, l: x, w, h }, card: k }")],
  [WEEK, 'the card\'s place is its left for its top', K_MEASURE, K_MEASURE.replace("{ box: { t: y, l: x, w, h }, card: k } : null));\n      },", "{ box: { t: x, l: y, w, h }, card: k } : null));\n      },")],
  [WEEK, 'the hand log\'s button reads Back to your run', K_TEXT, K_TEXT.replace("going && bt.act === 'record' && starts", "going && starts")],
  [WEEK, 'a sunk button reads Back to your run', K_TEXT, K_TEXT.replace("going && bt.act === 'record' && starts", "going && bt.act === 'record'")],
  [WEEK, 'the card\'s button never reads Back to your run', K_TEXT, "{bt.text}"],
  [WEEK, 'the button falls back to nothing', K_TEXT, K_TEXT.replace("or={bt.text}", "or=\"\"")],
  // ── The other tabs' room ──
  [PROGRAMS, 'Programs makes no room for the bar', SPACE, ""],
  [PROGRESS, 'Progress makes no room for the bar', SPACE, ""],
  [BUGS, 'Bugs makes no room for the bar', SPACE, ""],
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
  say.push('# The Expo app\'s live bar: a break per rule, and the test files each turns red');
  say.push('');
  say.push('Written by `node tests/measure/native-live-bar_breaks.mjs` (read-only here; each break is made in a copy of the tree and put back).');
  say.push('');
  say.push('- The fast files, run on each break: ' + line(FAST) + '. Unbroken, they hold ' + clean.fast + ' tests and all pass.');
  say.push('- The bar has no sweep: it stores nothing, and the run\'s own writes are the recording screen\'s (tests/measure/native-recording-screen_breaks.md).');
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
  writeFileSync(join(HERE, 'native-live-bar_breaks.md'), say.join('\n') + '\n');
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
if (!only && !part && !onlyFile) writeFileSync(join(HERE, 'native-live-bar_breaks.md'), say.join('\n') + '\n');
console.log(say.slice(-1)[0]);
