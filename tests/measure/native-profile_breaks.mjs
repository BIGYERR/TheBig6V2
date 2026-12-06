// native-profile: when one rule of the Expo app's Profile page is broken, which test files go red?
// Read-only on this checkout (measure). Each break changes one rule in a copy of the tree: a rule of the page's
// words and of the first tab (frontends/native/src/bugs/bugs-screen.ts), of the toast's words (this-week/
// week-screen.ts, program-list/list-screen.ts), of the three marks (this-week/marks.tsx), of the tab (App.tsx), of
// the tab's two pages and what it keeps (bugs/Bugs.tsx), of the new parts (bugs/profile-parts.tsx), or of the Your
// watch card (watch-import/YourWatch.tsx). The fast files are run on each; the files and tests that turn red are
// counted. A break no file turns red on is a rule no test holds. The page has no sweep: it writes no key of its own
// (the start clears a pointer as today's init does, which the Bugs tab's list holds beside this one).
// The rows themselves are the Bugs tab's list (native-bugs-tab_breaks.mjs); the card's words, what it reads and
// what its button opens are the watch import's and the setup's (native-watch-import_breaks.mjs,
// native-watch-setup_breaks.mjs).
//
// Usage: node tools/tree-at.mjs --working <scratch>/tree     (a copy of this checkout, the tests' packages alone)
//        node tests/measure/native-profile_breaks.mjs <scratch>/tree [--only <text in a break's name>] [--file <the end of a source file's path>]
//        (writes tests/measure/native-profile_breaks.md here; each file of the copy is put back after its break)
// It runs in parts from its first run, each in a copy of its own, at once:
//        node tests/measure/native-profile_breaks.mjs <scratch>/tree1 --part 0/4 --json <scratch>/part0.json
//        (and 1/4, 2/4, 3/4 on three more copies), then
//        node tests/measure/native-profile_breaks.mjs --merge <scratch>/part0.json <scratch>/part1.json ...
// A break run again alone (--only <text> --json <file>) is merged after the parts and replaces its earlier row.
// Before a list written in an earlier session runs again, it is read against the code as it stands, with no copy:
//        node tests/measure/native-profile_breaks.mjs --check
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
if (!tree && !merging && !checking) { console.error('usage: node tests/measure/native-profile_breaks.mjs <a tools/tree-at.mjs --working copy> [--only <text>] [--part k/n --json <file>] | --merge <files> | --check'); process.exit(2); }
const only = arg('--only');
const onlyFile = arg('--file');
const part = arg('--part') ? arg('--part').split('/').map(Number) : null;
const TESTS = tree ? join(tree, 'tests') : '';
const FAST = ['unit/native-profile.test.ts', 'integration/native-profile.test.ts', 'unit/native-bugs-tab.test.ts', 'unit/native-watch-import.test.ts', 'unit/native-this-week.test.ts', 'unit/native-program-list.test.ts', 'unit/native-shell.test.ts'];
const N = 'frontends/native/src/';
const SC = N + 'bugs/bugs-screen.ts', WS = N + 'this-week/week-screen.ts', LS = N + 'program-list/list-screen.ts', MK = N + 'this-week/marks.tsx';
const APP = N + 'App.tsx', BUGS = N + 'bugs/Bugs.tsx', PP = N + 'bugs/profile-parts.tsx', YW = N + 'watch-import/YourWatch.tsx';

// ── Texts broken more than one way ──
const FIRST = "  return storedProgram(store) ? 'week' : 'home';";
const TOAST = "export const PLAN_CHANGE_FAILED = 'A plan change failed to apply. Flag it in Profile.';";
const M_USER = "      <Path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\" /><Circle cx={12} cy={7} r={4} />";
const M_SL1 = "      <Line x1={4} y1={21} x2={4} y2={14} /><Line x1={4} y1={10} x2={4} y2={3} /><Line x1={12} y1={21} x2={12} y2={12} />";
const M_SL3 = "      <Line x1={1} y1={14} x2={7} y2={14} /><Line x1={9} y1={8} x2={15} y2={8} /><Line x1={17} y1={16} x2={23} y2={16} />";
const M_CHEV = "  return <Svg width={size} height={size} viewBox=\"0 0 24 24\" {...STROKE} stroke={color} strokeWidth={2}><Polyline points=\"15 18 9 12 15 6\" /></Svg>;";
const A_TAB = "        <TabButton id=\"tab-bugs\" label=\"Profile\" on={tab === 'bugs'} palette={p} onPress={() => go('bugs')} icon={(c) => <User color={c} />} />";
const A_PROGRESS = "        <TabButton id=\"tab-progress\" label=\"Progress\" on={tab === 'progress'} palette={p} onPress={() => go('progress')} icon={(c) => <Bars color={c} />} />";
const B_STATE = "export const newBugsState = (): BugsState => ({ form: newBugForm(), block: newDataBlock(), engine: newEngineState(), page: 'profile' });";
const B_TURN = "  const turn = (page: BugsState['page']): void => { state.page = page; setFocused(false); draw(); };";
const B_KEY = " keyboardDismissMode=\"on-drag\" automaticallyAdjustKeyboardInsets key={state.page}>";
const B_TOP_ASK = "      {state.page === 'profile' ? (\n";
const B_BODY_ASK = "        {state.page === 'profile' ? (<>\n";
const B_TURN_BODY = "        </>) : (<>\n";
const B_NAME = "        <Text accessibilityRole=\"header\" style={[s.screen, { color: p.text }]}>{PW.title}</Text>\n";
const B_GEAR = "        <SettingsButton palette={p} onPress={() => turn('settings')} />\n";
const B_STOP = "      <View testID=\"settings-top\" onLayout={(e: LayoutChangeEvent) => setHeadH(e.nativeEvent.layout.height)} style={[s.top, { paddingTop: insets.top }]}>\n";
const B_SGLOW = B_STOP + "        <Glow width={width} height={headH} top={0} rgb={p.signalRgb} alpha={p.glowAlpha} />\n";
const B_BACK = "        <BackPill palette={p} onPress={() => turn('profile')} />\n";
const B_SUB = "        <Text accessibilityRole=\"header\" style={[s.sub, { color: p.text }]}>{PW.settings}</Text>\n";
const B_WATCH = "        {/* Your watch, first among the rows (D292 Amendment 3's place; the plain block of the read session). */}\n        {onWatch && <YourWatch palette={p} store={store} asked={watchAsked} />}\n";
const B_LABEL = "        <Text testID=\"bug-label\" style={[s.report, { color: p.muted }]}>{PW.report}</Text>\n";
const B_INTRO = "        <Text style={[s.intro, { color: p.muted }]}>{W.intro}</Text>\n";
const B_ATTACHED = "        <Text style={[s.attached, { color: p.muted }]}>{W.attached}</Text>\n";
const B_LOOK = "        <Row id=\"look-row\" label={W.look} palette={p}>\n";
const B_GROUP = "        <Group palette={p}>{PW.testing}</Group>\n";
const B_ENGINE = "        <EngineCheck palette={p} state={engine} />\n";
const B_REC = "        {onRecorder && <RecorderRow palette={p} onOpen={onRecorder} />}\n";
const B_VERSION = "        <Text testID=\"bug-version\" style={[s.version, { color: p.muted }]}>{buildLabel(VERSION)}</Text>\n";
const S_SUB = "  sub: { fontFamily: DISPLAY, fontSize: 34, fontWeight: '700', letterSpacing: -1.6, lineHeight: 38, marginTop: 15.3, marginBottom: -1.6 },";
const S_REPORT = "  report: { fontFamily: DISPLAY, fontSize: 13, fontWeight: '700', paddingBottom: 1.5, marginTop: 4, marginBottom: -6 },";
const P_GEAR = "    <Pressable testID=\"profile-settings\" accessibilityRole=\"button\" accessibilityLabel={PW.settings} hitSlop={4} onPress={onPress}";
const P_GEAR_STYLE = "      style={({ pressed }) => [s.gear, { backgroundColor: p.surface }, pressed && s.sunk]}>";
const P_SLIDERS = "      <Sliders color={p.text} size={20} />";
const P_BACK = "    <Pressable testID=\"settings-back\" accessibilityRole=\"button\" hitSlop={4} onPress={onPress}";
const P_BACK_STYLE = "      style={({ pressed }) => [s.back, { backgroundColor: p.surface }, pressed && s.sunk]}>";
const P_CHEV = "      <ChevronLeft color={p.text} size={20} />\n";
const P_WORD = "      <Text style={[s.backText, { color: p.text }]}>{PW.back}</Text>\n";
const P_GROUP = "  return <Text testID=\"settings-group\" style={[s.group, { color: p.muted }]}>{children}</Text>;";
const PS_GEAR = "  gear: { position: 'absolute', right: 20, bottom: 18, width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },";
const PS_BACK = "  back: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 2, borderRadius: 999, paddingVertical: 8, paddingLeft: 8, paddingRight: 14 },";
const PS_BACKTEXT = "  backText: { fontFamily: DISPLAY, fontSize: 14, fontWeight: '700' },";
const PS_GROUP = "  group: { fontFamily: DISPLAY, fontSize: 11, fontWeight: '700', letterSpacing: 0.77, textTransform: 'uppercase', marginTop: 18, paddingBottom: 1.7 },";
const Y_CARD = "    <View testID=\"watch-row\" accessibilityLabel={W.label} style={[s.card, { backgroundColor: p.surface }]}>";
const Y_OVER = "      <Text style={[s.over, { color: p.muted }]}>{W.label}</Text>";
const Y_NOTE = "      <Text testID=\"watch-note\" accessibilityLiveRegion=\"polite\" style={[s.note, { color: p.muted }]}>{b.note}</Text>";
const Y_OPEN = "      <Pressable testID=\"watch-open\" accessibilityRole=\"button\" onPress={() => setup.open('bugs')} style={({ pressed }) => [s.go, { backgroundColor: p.accent }, pressed && s.sunk]}>";
const Y_WORD = "        <Text style={[s.goText, { color: p.onInk }]}>{b.button}</Text>";
const YS_CARD = "  card: { borderRadius: 22, padding: 16, gap: 8 },";
const YS_OVER = "  over: { fontFamily: DISPLAY, fontSize: 11, fontWeight: '700', letterSpacing: 0.77, textTransform: 'uppercase', paddingBottom: 1.7 },";
const YS_NOTE = "  note: { fontFamily: TEXT, fontSize: 13, lineHeight: 18 },";
const YS_GO = "  go: { alignSelf: 'flex-start', borderRadius: 999, paddingTop: 12.3, paddingBottom: 13.7, paddingHorizontal: 18 },";
const YS_GOTEXT = "  goText: { fontFamily: DISPLAY, fontSize: 15, fontWeight: '700' },";

/** [file, the rule broken, the text as it stands (in the file once), the text that breaks it] */
const BREAKS = [
  // ── the words (bugs-screen.ts) ──
  [SC, 'the page is named Report a Bug', "  title: 'Profile',", "  title: 'Report a Bug',"],
  [SC, 'the Settings page and its button are named Setting', "  settings: 'Settings',", "  settings: 'Setting',"],
  [SC, 'the back pill reads Back', "  back: 'Profile',", "  back: 'Back',"],
  [SC, 'the report\'s label is the old title', "  report: 'Report a bug',", "  report: 'Report a Bug',"],
  [SC, 'the group\'s label reads Testing', "  testing: 'For testing',", "  testing: 'Testing',"],
  [SC, 'the Bugs words hold a title again', "  app: 'The Asylum',\n", "  app: 'The Asylum',\n  title: 'Report a Bug',\n"],
  // ── the first tab (bugs-screen.ts) ──
  [SC, 'a cold start with no program opens this tab', FIRST, "  return storedProgram(store) ? 'week' : afresh ? 'home' : ('bugs' as 'home');"],
  [SC, 'a start after a load with no program opens this tab', FIRST, "  return storedProgram(store) ? 'week' : afresh ? ('bugs' as 'home') : 'home';"],
  [SC, 'every start opens Programs', FIRST, "  return 'home';"],
  [SC, 'every start opens This Week', FIRST, "  return 'week';"],
  [SC, 'a start after a load opens Programs over a program', FIRST, "  return afresh ? 'home' : storedProgram(store) ? 'week' : 'home';"],
  [SC, 'the first tab\'s read clears the pointer itself', FIRST, "  if (!storedProgram(store)) store.remove('ia_active');\n" + FIRST],
  // ── the toast (week-screen.ts, list-screen.ts) ──
  [WS, 'a failed plan change is flagged in Bugs', TOAST, TOAST.replace('in Profile.', 'in Bugs.')],
  [WS, 'a failed plan change is flagged in Settings', TOAST, TOAST.replace('in Profile.', 'in Settings.')],
  [LS, 'the list\'s report says today\'s page\'s words', "say(PLAN_CHANGE_FAILED); },", "say('A plan change failed to apply. Flag it in Bugs.'); },"],
  [LS, 'the list\'s report says a failed plan change twice', "say(PLAN_CHANGE_FAILED); },", "say(PLAN_CHANGE_FAILED); say(PLAN_CHANGE_FAILED); },"],
  // ── the marks (marks.tsx) ──
  [MK, 'the person\'s head is smaller than the icon set\'s', M_USER, M_USER.replace('r={4}', 'r={3}')],
  [MK, 'the person has no shoulders', M_USER, M_USER.replace('<Path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />', '')],
  [MK, 'the person is drawn at 20', "export function User({ color, size = 22 }: Mark) {", "export function User({ color, size = 20 }: Mark) {"],
  [MK, 'the sliders lose a line', M_SL3, M_SL3.replace('<Line x1={17} y1={16} x2={23} y2={16} />', '')],
  [MK, 'a slider\'s knob stands elsewhere', M_SL3, M_SL3.replace('<Line x1={9} y1={8} x2={15} y2={8} />', '<Line x1={9} y1={10} x2={15} y2={10} />')],
  [MK, 'a slider\'s line runs whole', M_SL1, M_SL1.replace('<Line x1={4} y1={21} x2={4} y2={14} /><Line x1={4} y1={10} x2={4} y2={3} />', '<Line x1={4} y1={21} x2={4} y2={3} /><Line x1={4} y1={10} x2={4} y2={3} />')],
  [MK, 'the sliders are drawn at 22', "export function Sliders({ color, size = 20 }: Mark) {", "export function Sliders({ color, size = 22 }: Mark) {"],
  [MK, 'the chevron points right', M_CHEV, M_CHEV.replace('15 18 9 12 15 6', '9 18 15 12 9 6')],
  [MK, 'the chevron is drawn thinner', M_CHEV, M_CHEV.replace('strokeWidth={2}', 'strokeWidth={1.5}')],
  [MK, 'the chevron is drawn at 16', "export function ChevronLeft({ color, size = 20 }: Mark) {", "export function ChevronLeft({ color, size = 16 }: Mark) {"],
  [MK, 'the bug is back among the marks', "/** Settings' back pill (the icon set's chevronLeft). */", "export function Bug({ color }: Mark) { return <Svg stroke={color} />; }\n/** Settings' back pill (the icon set's chevronLeft). */"],
  // ── the tab (App.tsx) ──
  [APP, 'the tab reads Bugs', A_TAB, A_TAB.replace('label="Profile"', 'label="Bugs"')],
  [APP, 'the tab reads Settings', A_TAB, A_TAB.replace('label="Profile"', 'label="Settings"')],
  [APP, 'the tab is drawn with the house', A_TAB, A_TAB.replace('<User color={c} />', '<Home color={c} />')],
  [APP, 'the tab\'s id is renamed in code', A_TAB, A_TAB.replace('id="tab-bugs"', 'id="tab-profile"')],
  [APP, 'the tab opens Programs', A_TAB, A_TAB.replace("go('bugs')", "go('home')")],
  [APP, 'the tab is never drawn as on', A_TAB, A_TAB.replace("on={tab === 'bugs'}", "on={false}")],
  [APP, 'Profile stands third in the bar', A_PROGRESS + "\n", ""],
  [APP, 'a tap on the tab goes back to Profile', "    if (t === 'home') setHomeTaps((n) => n + 1);\n", "    if (t === 'home') setHomeTaps((n) => n + 1);\n    if (t === 'bugs') bugs.page = 'profile';\n"],
  // ── what the tab keeps (Bugs.tsx) ──
  [BUGS, 'the tab opens on Settings', B_STATE, B_STATE.replace("page: 'profile' }", "page: 'settings' }")],
  [BUGS, 'a turn of the page does not reach the state', B_TURN, B_TURN.replace('state.page = page; ', '')],
  [BUGS, 'a turn of the page draws nothing', B_TURN, B_TURN.replace(' draw(); }', ' }')],
  [BUGS, 'a turn of the page leaves the field focused', B_TURN, B_TURN.replace('setFocused(false); ', '')],
  [BUGS, 'the screen keeps the page itself', B_TURN, "  const [page, setPage] = useState<BugsState['page']>(state.page);\n" + B_TURN.replace('state.page = page; ', 'state.page = page; setPage(page); void page; ')],
  [BUGS, 'the Settings button opens Profile', B_GEAR, B_GEAR.replace("turn('settings')", "turn('profile')")],
  [BUGS, 'the Settings button does nothing', B_GEAR, B_GEAR.replace("() => turn('settings')", "() => {}")],
  [BUGS, 'the back pill opens Settings', B_BACK, B_BACK.replace("turn('profile')", "turn('settings')")],
  [BUGS, 'the back pill does nothing', B_BACK, B_BACK.replace("() => turn('profile')", "() => {}")],
  [BUGS, 'the scroll is not keyed by the page', B_KEY, B_KEY.replace(' key={state.page}>', '>')],
  [BUGS, 'the scroll is keyed by one word', B_KEY, B_KEY.replace('key={state.page}>', 'key="bugs">')],
  // ── the two pages (Bugs.tsx) ──
  [BUGS, 'the top bars stand the other way round', B_TOP_ASK, "      {state.page !== 'profile' ? (\n"],
  [BUGS, 'the top bar is always Profile\'s', B_TOP_ASK, "      {state.page ? (\n"],
  [BUGS, 'the body\'s halves stand the other way round', B_BODY_ASK, "        {state.page !== 'profile' ? (<>\n"],
  [BUGS, 'the body is always Profile\'s', B_BODY_ASK, "        {state.page ? (<>\n"],
  [BUGS, 'Profile\'s top is named Settings', B_NAME, B_NAME.replace('{PW.title}', '{PW.settings}')],
  [BUGS, 'Profile\'s name is not a header', B_NAME, B_NAME.replace('accessibilityRole="header" ', '')],
  [BUGS, 'Profile has no Settings button', B_GEAR, ""],
  [BUGS, 'the Settings button stands above the name', B_NAME + B_GEAR, B_GEAR + B_NAME],
  [BUGS, 'Settings\' top does not measure itself', B_STOP, B_STOP.replace(' onLayout={(e: LayoutChangeEvent) => setHeadH(e.nativeEvent.layout.height)}', '')],
  [BUGS, 'Settings\' top keeps no room for the clock', B_STOP, B_STOP.replace('style={[s.top, { paddingTop: insets.top }]}', 'style={s.top}')],
  [BUGS, 'Settings\' top draws no glow', B_SGLOW, B_STOP],
  [BUGS, 'Settings has no back pill', B_BACK, ""],
  [BUGS, 'Settings has no name', B_SUB, ""],
  [BUGS, 'Settings is named Profile', B_SUB, B_SUB.replace('{PW.settings}', '{PW.title}')],
  [BUGS, 'Settings\' name is drawn as Profile\'s', B_SUB, B_SUB.replace('s.sub,', 's.screen,')],
  [BUGS, 'Settings\' name is not a header', B_SUB, B_SUB.replace('accessibilityRole="header" ', '')],
  [BUGS, 'Settings\' name stands above the back pill', B_BACK + B_SUB, B_SUB + B_BACK],
  [BUGS, 'Your watch stands under the intro', B_WATCH + B_LABEL + B_INTRO, B_LABEL + B_INTRO + B_WATCH],
  [BUGS, 'Your watch stands between the label and the report', B_WATCH + B_LABEL, B_LABEL + B_WATCH],
  [BUGS, 'Profile has no Report a bug label', B_LABEL, ""],
  [BUGS, 'the report\'s label reads For testing', B_LABEL, B_LABEL.replace('{PW.report}', '{PW.testing}')],
  [BUGS, 'the report\'s label is drawn in ink', B_LABEL, B_LABEL.replace('p.muted', 'p.text')],
  [BUGS, 'the report\'s label is drawn as the intro', B_LABEL, B_LABEL.replace('s.report,', 's.intro,')],
  [BUGS, 'the report\'s label stands under the intro', B_LABEL + B_INTRO, B_INTRO + B_LABEL],
  [BUGS, 'Look stands on Profile too', B_ATTACHED + B_TURN_BODY, B_ATTACHED + "        <Row id=\"look-row\" label={W.look} palette={p}><Note palette={p}>{W.lookNote}</Note></Row>\n" + B_TURN_BODY],
  [BUGS, 'Engine stands on Profile too', B_ATTACHED + B_TURN_BODY, B_ATTACHED + B_ENGINE + B_TURN_BODY],
  [BUGS, 'the build\'s label stands on Profile too', B_ATTACHED + B_TURN_BODY, B_ATTACHED + B_VERSION + B_TURN_BODY],
  [BUGS, 'the Run recorder stands on Profile too', B_ATTACHED + B_TURN_BODY, B_ATTACHED + B_REC + B_TURN_BODY],
  [BUGS, 'Your watch stands on Settings too', B_TURN_BODY + B_LOOK, B_TURN_BODY + "        {onWatch && <YourWatch palette={p} store={store} asked={watchAsked} />}\n" + B_LOOK],
  [BUGS, 'the context note stands on Settings too', B_TURN_BODY + B_LOOK, B_TURN_BODY + B_ATTACHED + B_LOOK],
  [BUGS, 'the report stands on Settings and not on Profile', B_ATTACHED + B_TURN_BODY, B_TURN_BODY + B_ATTACHED],
  [BUGS, 'For testing stands above Look', B_TURN_BODY + B_LOOK, B_TURN_BODY + B_GROUP + B_LOOK],
  [BUGS, 'For testing stands under Engine', B_GROUP + B_ENGINE, B_ENGINE + B_GROUP],
  [BUGS, 'For testing stands under the Run recorder', B_GROUP + B_ENGINE + B_REC, B_ENGINE + B_REC + B_GROUP],
  [BUGS, 'Settings has no For testing label', B_GROUP, ""],
  [BUGS, 'the group\'s label reads Report a bug', B_GROUP, B_GROUP.replace('{PW.testing}', '{PW.report}')],
  [BUGS, 'the Run recorder stands above Engine', B_ENGINE + B_REC, B_REC + B_ENGINE],
  [BUGS, 'the build\'s label stands above Engine', B_GROUP + B_ENGINE + B_REC + B_VERSION, B_GROUP + B_VERSION + B_ENGINE + B_REC],
  // ── Settings' name and the report's label, as drawn (Bugs.tsx) ──
  [BUGS, 'Settings\' name is set at 40', S_SUB, S_SUB.replace('fontSize: 34', 'fontSize: 40')],
  [BUGS, 'Settings\' name is set on a line of 42', S_SUB, S_SUB.replace('lineHeight: 38', 'lineHeight: 42')],
  [BUGS, 'Settings\' name stands against the back pill', S_SUB, S_SUB.replace(' marginTop: 15.3,', '')],
  [BUGS, 'Settings\' name is set loose', S_SUB, S_SUB.replace('letterSpacing: -1.6, ', '')],
  [BUGS, 'Settings\' name pushes the rows down', S_SUB, S_SUB.replace(', marginBottom: -1.6 }', ' }')],
  [BUGS, 'Settings\' name is set light', S_SUB, S_SUB.replace("fontWeight: '700'", "fontWeight: '400'")],
  [BUGS, 'the report\'s label is set at 11', S_REPORT, S_REPORT.replace('fontSize: 13', 'fontSize: 11')],
  [BUGS, 'the report\'s label has no room above it', S_REPORT, S_REPORT.replace('marginTop: 4, ', '')],
  [BUGS, 'the report\'s label stands 14 from the intro', S_REPORT, S_REPORT.replace(', marginBottom: -6 }', ' }')],
  [BUGS, 'the report\'s label is set light', S_REPORT, S_REPORT.replace("fontWeight: '700'", "fontWeight: '400'")],
  // ── the Settings button (profile-parts.tsx) ──
  [PP, 'the Settings button has no name for VoiceOver', P_GEAR, P_GEAR.replace(' accessibilityLabel={PW.settings}', '')],
  [PP, 'the Settings button is named Profile for VoiceOver', P_GEAR, P_GEAR.replace('accessibilityLabel={PW.settings}', 'accessibilityLabel={PW.title}')],
  [PP, 'the Settings button is not a button to VoiceOver', P_GEAR, P_GEAR.replace(' accessibilityRole="button"', '')],
  [PP, 'the Settings button hears no tap', P_GEAR, P_GEAR.replace(' onPress={onPress}', '')],
  [PP, 'the Settings button stands on the page\'s ground', P_GEAR_STYLE, P_GEAR_STYLE.replace('{ backgroundColor: p.surface }', '{ backgroundColor: p.bg }')],
  [PP, 'the Settings button does not sink under a press', P_GEAR_STYLE, P_GEAR_STYLE.replace(', pressed && s.sunk', '')],
  [PP, 'the sliders are drawn muted', P_SLIDERS, P_SLIDERS.replace('p.text', 'p.muted')],
  [PP, 'the sliders are drawn at 24', P_SLIDERS, P_SLIDERS.replace('size={20}', 'size={24}')],
  [PP, 'the Settings button is drawn with the chevron', P_SLIDERS, "      <ChevronLeft color={p.text} size={20} />"],
  [PP, 'the Settings button is 44 wide', PS_GEAR, PS_GEAR.replace('width: 42', 'width: 44')],
  [PP, 'the Settings button is 44 high', PS_GEAR, PS_GEAR.replace('height: 42', 'height: 44')],
  [PP, 'the Settings button is a rounded square', PS_GEAR, PS_GEAR.replace('borderRadius: 21', 'borderRadius: 12')],
  [PP, 'the Settings button stands 16 from the right', PS_GEAR, PS_GEAR.replace('right: 20', 'right: 16')],
  [PP, 'the Settings button stands 16 from the foot', PS_GEAR, PS_GEAR.replace('bottom: 18', 'bottom: 16')],
  [PP, 'the Settings button stands in the top bar\'s flow', PS_GEAR, PS_GEAR.replace("position: 'absolute', ", '')],
  [PP, 'the sliders stand at the button\'s corner', PS_GEAR, PS_GEAR.replace(", alignItems: 'center', justifyContent: 'center'", '')],
  // ── the back pill (profile-parts.tsx) ──
  [PP, 'the back pill is not a button to VoiceOver', P_BACK, P_BACK.replace(' accessibilityRole="button"', '')],
  [PP, 'the back pill hears no tap', P_BACK, P_BACK.replace(' onPress={onPress}', '')],
  [PP, 'the back pill stands on the page\'s ground', P_BACK_STYLE, P_BACK_STYLE.replace('{ backgroundColor: p.surface }', '{ backgroundColor: p.bg }')],
  [PP, 'the back pill does not sink under a press', P_BACK_STYLE, P_BACK_STYLE.replace(', pressed && s.sunk', '')],
  [PP, 'the back pill has no chevron', P_CHEV, ""],
  [PP, 'the back pill\'s chevron stands after its word', P_CHEV + P_WORD, P_WORD + P_CHEV],
  [PP, 'the back pill\'s chevron is drawn muted', P_CHEV, P_CHEV.replace('p.text', 'p.muted')],
  [PP, 'the back pill\'s chevron is drawn at 16', P_CHEV, P_CHEV.replace('size={20}', 'size={16}')],
  [PP, 'the back pill reads Settings', P_WORD, P_WORD.replace('{PW.back}', '{PW.settings}')],
  [PP, 'the back pill\'s word is drawn muted', P_WORD, P_WORD.replace('p.text', 'p.muted')],
  [PP, 'the back pill runs the page\'s width', PS_BACK, PS_BACK.replace("alignSelf: 'flex-start', ", '')],
  [PP, 'the back pill stacks its chevron over its word', PS_BACK, PS_BACK.replace("flexDirection: 'row', ", '')],
  [PP, 'the back pill has 6 between its parts', PS_BACK, PS_BACK.replace('gap: 2', 'gap: 6')],
  [PP, 'the back pill is a rounded box', PS_BACK, PS_BACK.replace('borderRadius: 999', 'borderRadius: 12')],
  [PP, 'the back pill has 11 above and below', PS_BACK, PS_BACK.replace('paddingVertical: 8', 'paddingVertical: 11')],
  [PP, 'the back pill has 14 at its left', PS_BACK, PS_BACK.replace('paddingLeft: 8', 'paddingLeft: 14')],
  [PP, 'the back pill has 8 at its right', PS_BACK, PS_BACK.replace('paddingRight: 14', 'paddingRight: 8')],
  [PP, 'the back pill\'s word is set at 13', PS_BACKTEXT, PS_BACKTEXT.replace('fontSize: 14', 'fontSize: 13')],
  [PP, 'the back pill\'s word is set light', PS_BACKTEXT, PS_BACKTEXT.replace("fontWeight: '700'", "fontWeight: '400'")],
  // ── the group's label (profile-parts.tsx) ──
  [PP, 'the group\'s label is drawn in ink', P_GROUP, P_GROUP.replace('p.muted', 'p.text')],
  [PP, 'the group\'s label draws another word', P_GROUP, P_GROUP.replace('{children}', '{PW.report}')],
  [PP, 'the group\'s label is set at 13', PS_GROUP, PS_GROUP.replace('fontSize: 11', 'fontSize: 13')],
  [PP, 'the group\'s label is set light', PS_GROUP, PS_GROUP.replace("fontWeight: '700'", "fontWeight: '400'")],
  [PP, 'the group\'s label is set tight', PS_GROUP, PS_GROUP.replace('letterSpacing: 0.77, ', '')],
  [PP, 'the group\'s label is not in capitals', PS_GROUP, PS_GROUP.replace("textTransform: 'uppercase', ", '')],
  [PP, 'the group\'s label has no room above it', PS_GROUP, PS_GROUP.replace(' marginTop: 18,', '')],
  [PP, 'the group\'s label has no room under its words', PS_GROUP, PS_GROUP.replace(', paddingBottom: 1.7 }', ' }')],
  [PP, 'a press sinks nothing', "  sunk: { transform: [{ scale: 0.98 }] },", "  sunk: { transform: [{ scale: 1 }] },"],
  [PP, 'the parts keep the page themselves', "export function SettingsButton({ palette: p, onPress }: { palette: Palette; onPress: () => void }) {\n", "export function SettingsButton({ palette: p, onPress }: { palette: Palette; onPress: () => void }) {\n  const held = { useRef: 0 }; void held;\n"],
  // ── Your watch, the card (YourWatch.tsx) ──
  [YW, 'the card stands on the page\'s ground', Y_CARD, Y_CARD.replace('{ backgroundColor: p.surface }', '{ backgroundColor: p.bg }')],
  [YW, 'the card has no name for VoiceOver', Y_CARD, Y_CARD.replace(' accessibilityLabel={W.label}', '')],
  [YW, 'the card is a row with a rule above', Y_CARD, Y_CARD.replace('style={[s.card, { backgroundColor: p.surface }]}', 'style={{ borderTopWidth: 1, borderTopColor: p.border, paddingTop: 16, gap: 8 }}')],
  [YW, 'the card\'s label is drawn in ink', Y_OVER, Y_OVER.replace('p.muted', 'p.text')],
  [YW, 'the card has a title over its line', Y_OVER, Y_OVER + "\n      <Text style={[s.goText, { color: p.text }]}>Run with your watch</Text>"],
  [YW, 'the card has a green dot before its line', Y_OVER, Y_OVER + "\n      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: p.green }} />"],
  [YW, 'the card\'s line is drawn in ink', Y_NOTE, Y_NOTE.replace('p.muted', 'p.text')],
  [YW, 'the card\'s line is not read out when it changes', Y_NOTE, Y_NOTE.replace(' accessibilityLiveRegion="polite"', '')],
  [YW, 'the card\'s line stands above its label', Y_OVER + "\n" + Y_NOTE, Y_NOTE + "\n" + Y_OVER],
  [YW, 'the card\'s button stands above the runs', Y_NOTE, Y_NOTE + "\n" + Y_OPEN + "\n" + Y_WORD + "\n      </Pressable>"],
  [YW, 'the card\'s button is not a button to VoiceOver', Y_OPEN, Y_OPEN.replace(' accessibilityRole="button"', '')],
  [YW, 'the card\'s button does not sink under a press', Y_OPEN, Y_OPEN.replace(', pressed && s.sunk', '')],
  [YW, 'the card\'s button word is drawn muted', Y_WORD, Y_WORD.replace('p.onInk', 'p.muted')],
  [YW, 'the card is drawn with the rows\' parts', "import { DISPLAY, type Palette, TEXT } from '../theme';", "import { Note } from '../bugs/rows';\nimport { DISPLAY, type Palette, TEXT } from '../theme';\nvoid Note;"],
  [YW, 'the card has 12 at its corners', YS_CARD, YS_CARD.replace('borderRadius: 22', 'borderRadius: 12')],
  [YW, 'the card has 20 inside', YS_CARD, YS_CARD.replace('padding: 16', 'padding: 20')],
  [YW, 'the card has 14 between its parts', YS_CARD, YS_CARD.replace('gap: 8', 'gap: 14')],
  [YW, 'the card\'s label is not in capitals', YS_OVER, YS_OVER.replace("textTransform: 'uppercase', ", '')],
  [YW, 'the card\'s label is set at 13', YS_OVER, YS_OVER.replace('fontSize: 11', 'fontSize: 13')],
  [YW, 'the card\'s label is set tight', YS_OVER, YS_OVER.replace('letterSpacing: 0.77, ', '')],
  [YW, 'the card\'s line is set at 12', YS_NOTE, YS_NOTE.replace('fontSize: 13', 'fontSize: 12')],
  [YW, 'the card\'s line is set on a line of 20', YS_NOTE, YS_NOTE.replace('lineHeight: 18', 'lineHeight: 20')],
  [YW, 'the card\'s button runs the card\'s width', YS_GO, YS_GO.replace("alignSelf: 'flex-start', ", '')],
  [YW, 'the card\'s button is a rounded box', YS_GO, YS_GO.replace('borderRadius: 999', 'borderRadius: 12')],
  [YW, 'the card\'s button has 10 above and below', YS_GO, YS_GO.replace('paddingTop: 12.3, paddingBottom: 13.7', 'paddingVertical: 10')],
  [YW, 'the card\'s button has 14 at its sides', YS_GO, YS_GO.replace('paddingHorizontal: 18', 'paddingHorizontal: 14')],
  [YW, 'the card\'s button word is set at 14', YS_GOTEXT, YS_GOTEXT.replace('fontSize: 15', 'fontSize: 14')],
  [YW, 'the card\'s button word is set light', YS_GOTEXT, YS_GOTEXT.replace("fontWeight: '700'", "fontWeight: '400'")],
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
  say.push('# The Expo app\'s Profile page: a break per rule, and the test files each turns red');
  say.push('');
  say.push('Written by `node tests/measure/native-profile_breaks.mjs` (read-only here; each break is made in a copy of the tree and put back).');
  say.push('');
  say.push('- The fast files, run on each break: ' + line(FAST) + '. Unbroken, they hold ' + clean.fast + ' tests and all pass.');
  say.push('- The page has no sweep: it writes no key of its own, and the start\'s one write (a pointer that leads to no program, cleared) is held by these files and by the Bugs tab\'s list.');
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
  writeFileSync(join(HERE, 'native-profile_breaks.md'), say.join('\n') + '\n');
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
if (!only && !part && !onlyFile) writeFileSync(join(HERE, 'native-profile_breaks.md'), say.join('\n') + '\n');
console.log(say.slice(-1)[0]);
