// The Expo app's Profile page (D298 P-PROFILE, layout A, with "the card keeps today's words";
// docs/decisions/profile-page.md; MIGRATION.md phase 4's last session): the Bugs tab becomes Profile, two pages in
// the one tab. Profile holds Your watch, a card, and the bug report; its Settings button opens Settings, which holds
// Look, Your data and, under For testing, Engine, the Run recorder and the build's label. A start with no program
// opens Programs. The athlete reads Profile; in code the tab, its file and its ids keep the name bugs.
//
// Every expected value is typed by hand from the ruling's own words and its expected values, from the mockup's
// sheet (docs/design/profile-page.html, layout A: .gear, .backb, .group, .card, .lbl, .btn) and from the icon set
// (core/src/engine/icons.ts: user, sliders, chevronLeft). The screen's files are read as text: this package holds no
// React Native, and the rows themselves are held by tests/unit/native-bugs-tab.test.ts, the card's words by
// tests/unit/native-watch-import.test.ts and native-watch-setup.test.ts.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'vitest';
import { asyIcon } from '@ia/core/engine/icons.ts';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import type { StateStore } from '@ia/core/engine/state-store.ts';
import { BUGS_WORDS, PROFILE_WORDS, firstTab, newDataBlock } from '../../frontends/native/src/bugs/bugs-screen.ts';
import { firstScreen, newBugForm } from '../../frontends/native/src/bugs/bugs-writes.ts';
import { newEngineState } from '../../frontends/native/src/engine-check-state.ts';
import { refreshReport } from '../../frontends/native/src/program-list/list-screen.ts';
import { PLAN_CHANGE_FAILED } from '../../frontends/native/src/this-week/week-screen.ts';
import { WATCH_COPY } from '../../frontends/native/src/watch-import/your-watch-model.ts';
import { REPO } from '../support/core-engine.ts';

const NATIVE = join(REPO, 'frontends', 'native', 'src');
const read = (...p: string[]): string => readFileSync(join(NATIVE, ...p), 'utf8');
const J = JSON.stringify;
const contents = (s: StateStore): Record<string, string> => Object.fromEntries(s.keys().sort().map((k) => [k, s.get(k)!]));
/** The text between two marks of a file, each of which stands in it once. */
function between(text: string, from: string, to: string): string {
  assert.equal(text.split(from).length, 2, 'once in the file: ' + from);
  const a = text.indexOf(from) + from.length, b = text.indexOf(to, a);
  assert.ok(b > a, 'followed by: ' + to);
  return text.slice(a, b);
}
/** Each of `parts` stands in `text`, in this order. */
function inOrder(text: string, parts: string[], what: string): void {
  const at = parts.map((o) => text.indexOf(o));
  at.forEach((i, n) => assert.ok(i >= 0, what + ' draws ' + parts[n]));
  assert.deepStrictEqual([...at].sort((a, b) => a - b), at, what + ': in the ruling\'s order');
}

/**
 * The same piece, or nothing where its marks are not there once. The pieces are cut as the file loads, so on a tree
 * without them each test fails by itself, on its own assertion, and none is hidden behind a file that did not load.
 */
function piece(text: string, from: string, to: string): string {
  return text.split(from).length === 2 && text.indexOf(to, text.indexOf(from) + from.length) > 0 ? between(text, from, to) : '';
}
const app = read('App.tsx'), bugs = read('bugs', 'Bugs.tsx'), marks = read('this-week', 'marks.tsx');
const parts = existsSync(join(NATIVE, 'bugs', 'profile-parts.tsx')) ? read('bugs', 'profile-parts.tsx') : '';
const card = read('watch-import', 'YourWatch.tsx');
// The tab's two pages as the file holds them: each top bar, each half of the body.
const profileTop = piece(bugs, "      {state.page === 'profile' ? (\n", '      ) : (\n');
const settingsTop = piece(bugs, '      ) : (\n', '      )}\n');
const profileBody = piece(bugs, "        {state.page === 'profile' ? (<>\n", '        </>) : (<>\n');
const settingsBody = piece(bugs, '        </>) : (<>\n', '        </>)}\n');

describe('native Profile: the words', () => {
  test('the page\'s own words, and the Bugs screen\'s title gone with its top bar', () => {
    assert.deepStrictEqual(PROFILE_WORDS, { title: 'Profile', settings: 'Settings', back: 'Profile', report: 'Report a bug', testing: 'For testing' });
    assert.ok(!('title' in BUGS_WORDS), 'nothing reads Report a Bug once the top bar says Profile');
    assert.ok(!read('bugs', 'bugs-screen.ts').includes('Report a Bug'));
  });
  test('a plan change that failed names the tab the beta has', () => {
    assert.equal(PLAN_CHANGE_FAILED, 'A plan change failed to apply. Flag it in Profile.');
    const said: string[] = [];
    refreshReport((t) => said.push(t), () => {}).overlay({ id: 'ov_1' } as never, 'boom');
    assert.deepStrictEqual(said, ['A plan change failed to apply. Flag it in Profile.']);
    // No other word the beta draws names a Bugs tab.
    for (const f of [['this-week', 'week-screen.ts'], ['program-list', 'list-screen.ts'], ['bugs', 'bugs-screen.ts']]) {
      assert.doesNotMatch(read(...f).replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, ''), /'[^'\n]* in Bugs\b[^'\n]*'/, f.join('/'));
    }
  });
});

describe('native Profile: the tab', () => {
  test('the bar reads Programs, This Week, Progress, Profile, and the fourth is drawn with the person', () => {
    const bar = between(app, '<View testID="tab-bar"', '      </View>');
    assert.deepStrictEqual([...bar.matchAll(/<TabButton id="([a-z-]+)" label="([^"]+)"/g)].map((m) => [m[1], m[2]]),
      [['tab-home', 'Programs'], ['tab-week', 'This Week'], ['tab-progress', 'Progress'], ['tab-bugs', 'Profile']]);
    assert.ok(bar.includes("<TabButton id=\"tab-bugs\" label=\"Profile\" on={tab === 'bugs'} palette={p} onPress={() => go('bugs')} icon={(c) => <User color={c} />} />"));
    assert.ok(app.includes("import { Bars, Calendar, Home, User } from './this-week/marks';"));
  });
  test('no bug is left in the shell or among the marks', () => {
    assert.doesNotMatch(app, /\bBug\b/);
    assert.doesNotMatch(marks, /\bBug\b/);
    assert.doesNotMatch(app, /label="Bugs"/);
  });
  test('the three marks are the icon set\'s user, sliders and chevronLeft, stroke 2', () => {
    // Typed from core/src/engine/icons.ts, and held to it: the web's markup of each, then the same shapes on react-native-svg.
    const web: Record<string, string> = {
      user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
      sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/>'
        + '<line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
      chevronLeft: '<polyline points="15 18 9 12 15 6"/>',
    };
    for (const [name, shapes] of Object.entries(web)) assert.ok(asyIcon(name).includes('>' + shapes + '</svg>'), 'the icon set draws ' + name + ' so');
    const mark = (name: string): string => between(marks, 'export function ' + name + '(', '\n}\n');
    const svg = '<Svg width={size} height={size} viewBox="0 0 24 24" {...STROKE} stroke={color} strokeWidth={2}>';
    const user = mark('User');
    assert.ok(user.startsWith('{ color, size = 22 }: Mark) {') && user.includes(svg));
    assert.ok(user.includes('<Path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><Circle cx={12} cy={7} r={4} />'));
    const sliders = mark('Sliders');
    assert.ok(sliders.startsWith('{ color, size = 20 }: Mark) {') && sliders.includes(svg));
    assert.deepStrictEqual([...sliders.matchAll(/<Line x1=\{(\d+)\} y1=\{(\d+)\} x2=\{(\d+)\} y2=\{(\d+)\} \/>/g)].map((m) => m.slice(1, 5).map(Number)),
      [[4, 21, 4, 14], [4, 10, 4, 3], [12, 21, 12, 12], [12, 8, 12, 3], [20, 21, 20, 16], [20, 12, 20, 3], [1, 14, 7, 14], [9, 8, 15, 8], [17, 16, 23, 16]]);
    const chevron = mark('ChevronLeft');
    assert.ok(chevron.startsWith('{ color, size = 20 }: Mark) {') && chevron.includes(svg + '<Polyline points="15 18 9 12 15 6" /></Svg>'));
  });
});

describe('native Profile: the first screen (D298 item 4)', () => {
  const prog = (id: string, archived = false): object => ({ id, archived });
  test('This Week with a program to open; with none, Programs, at a cold start and after a load alike; the read writes nothing', () => {
    const table: [string, Record<string, string>, boolean, string][] = [
      ['a program, cold', { ia_active: 'A', ia_programs: J([prog('A')]) }, false, 'week'],
      ['a program, after a load', { ia_active: 'A', ia_programs: J([prog('A')]) }, true, 'week'],
      ['a pointer to a program gone, another live', { ia_active: 'GONE', ia_programs: J([prog('A', true), prog('B')]) }, false, 'week'],
      ['nothing stored, cold', {}, false, 'home'],
      ['nothing stored, after a load', {}, true, 'home'],
      ['programs and no pointer, cold', { ia_programs: J([prog('A')]) }, false, 'home'],
      ['programs and no pointer, after a load', { ia_programs: J([prog('A')]) }, true, 'home'],
      ['a pointer to an archived program, cold', { ia_active: 'A', ia_programs: J([prog('A', true)]) }, false, 'home'],
      ['a pointer to an archived program, after a load', { ia_active: 'A', ia_programs: J([prog('A', true)]) }, true, 'home'],
    ];
    for (const [what, keys, afresh, want] of table) {
      const s = memoryStore(keys);
      assert.equal(firstTab(s, afresh), want, what);
      assert.deepStrictEqual(contents(s), keys, what + ': the read writes nothing');
    }
  });
  test('a start that opens no program clears a pointer that leads to none and opens Programs, on both starts', () => {
    const dangling = { ia_active: 'A', ia_programs: J([prog('A', true)]), ia_theme: 'night' };
    for (const afresh of [false, true]) {
      const s = memoryStore(dangling);
      assert.equal(firstScreen(s, afresh), 'home', 'afresh ' + afresh);
      assert.deepStrictEqual(contents(s), { ia_programs: dangling.ia_programs, ia_theme: 'night' }, 'afresh ' + afresh);
      const none = memoryStore({ ia_theme: 'day' });
      assert.equal(firstScreen(none, afresh), 'home');
      assert.deepStrictEqual(contents(none), { ia_theme: 'day' });
    }
  });
  test('the shell opens on what the start answers, and no start names this tab', () => {
    assert.ok(app.includes('const [tab, setTab] = useState<Tab>(() => firstScreen(phoneStore, afresh));'));
    const screen = read('bugs', 'bugs-screen.ts');
    assert.ok(screen.includes("export function firstTab(store: StateStore, afresh: boolean): 'week' | 'home' {\n  return storedProgram(store) ? 'week' : 'home';\n}"));
  });
});

describe('native Profile: what the tab keeps (D298 item 5)', () => {
  test('the tab\'s state holds which page is open, made Profile, and two makes share nothing', () => {
    assert.ok(bugs.includes("export interface BugsState { form: BugForm; block: DataBlock; engine: EngineState; page: 'profile' | 'settings' }"));
    assert.ok(bugs.includes("export const newBugsState = (): BugsState => ({ form: newBugForm(), block: newDataBlock(), engine: newEngineState(), page: 'profile' });"));
    // Each part is made anew at every call: what one shell's tab holds is never another's.
    assert.notEqual(newBugForm(), newBugForm());
    assert.notEqual(newDataBlock(), newDataBlock());
    assert.notEqual(newEngineState(), newEngineState());
    const shell = app.slice(app.indexOf('function Shell('));
    assert.ok(shell.includes('const bugs = useRef(newBugsState()).current;'), 'the shell holds it for its life, so the page is kept across a visit to another tab');
    assert.ok(shell.includes('<Bugs palette={p} state={bugs} store={phoneStore}'));
  });
  test('the button opens Settings and the back pill Profile, by the state, and the screen draws again', () => {
    assert.ok(bugs.includes("  const turn = (page: BugsState['page']): void => { state.page = page; setFocused(false); draw(); };"));
    assert.ok(profileTop.includes("<SettingsButton palette={p} onPress={() => turn('settings')} />"));
    assert.ok(settingsTop.includes("<BackPill palette={p} onPress={() => turn('profile')} />"));
    assert.equal(bugs.split('turn(').length, 3, 'two taps turn the page, and nothing else does');
    assert.equal(bugs.split('state.page = ').length, 2, 'written in one place');
  });
  test('the page is read from the state, never kept by the screen', () => {
    assert.doesNotMatch(bugs, /useState[^\n;]*(page|profile|settings)/i);
    assert.doesNotMatch(bugs, /useRef[^\n;]*(page|profile|settings)/i);
    assert.doesNotMatch(parts, /useState|useRef|state\./);
    assert.equal(bugs.split("state.page === 'profile' ?").length, 3, 'asked of the state at the top bar and at the body');
    assert.doesNotMatch(bugs, /state\.page === 'settings'|state\.page !==/);
  });
  test('each page opens at its top: the one scroll is keyed by the page', () => {
    assert.ok(bugs.includes('<ScrollView testID="bugs-scroll" contentContainerStyle={{ paddingBottom: 40 + 97 + insets.bottom }} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" automaticallyAdjustKeyboardInsets key={state.page}>'));
    assert.equal(bugs.split('<ScrollView').length, 2);
  });
  test('a tap on the open tab keeps the page that stands: the page is the state\'s, and the shell\'s go does not touch it', () => {
    assert.match(bugs, /engine: newEngineState\(\), page: 'profile' \}\);/);
    assert.doesNotMatch(app, /bugs\.page|page = 'profile'|page: 'profile'/);
  });
});

describe('native Profile: the two pages, top to bottom', () => {
  test('Profile: the top bar with the name and the Settings button, Your watch, Report a bug, the report', () => {
    inOrder(profileTop, ['<View testID="bugs-top" onLayout={(e: LayoutChangeEvent) => setHeadH(e.nativeEvent.layout.height)} style={[s.top, { paddingTop: insets.top }]}>',
      '<Glow width={width} height={headH} top={0} rgb={p.signalRgb} alpha={p.glowAlpha} />', '{W.app}</Text>',
      '<Text accessibilityRole="header" style={[s.screen, { color: p.text }]}>{PW.title}</Text>', '<SettingsButton '], 'Profile\'s top');
    inOrder(profileBody, ['{onWatch && <YourWatch palette={p} store={store} asked={watchAsked} />}',
      '<Text testID="bug-label" style={[s.report, { color: p.muted }]}>{PW.report}</Text>', '{W.intro}</Text>', '<TextInput testID="bug-text"',
      '<Pressable testID="bug-send"', '<Text testID="bug-status"', '{W.attached}</Text>'], 'Profile');
    assert.ok(profileBody.trimEnd().endsWith('{W.attached}</Text>'), 'nothing else');
    assert.ok(profileBody.startsWith('        {/*'), 'Your watch first, under its comment');
  });
  test('Settings: the top bar with the back pill and the name, Look, Your data, For testing, Engine, the Run recorder, the label', () => {
    inOrder(settingsTop, ['<View testID="settings-top" onLayout={(e: LayoutChangeEvent) => setHeadH(e.nativeEvent.layout.height)} style={[s.top, { paddingTop: insets.top }]}>',
      '<Glow width={width} height={headH} top={0} rgb={p.signalRgb} alpha={p.glowAlpha} />', '<BackPill ',
      '<Text accessibilityRole="header" style={[s.sub, { color: p.text }]}>{PW.settings}</Text>'], 'Settings\' top');
    inOrder(settingsBody, ['<Row id="look-row" label={W.look} palette={p}>', '<Row id="data-row" label={W.data} palette={p}>', '<Group palette={p}>{PW.testing}</Group>',
      '<EngineCheck palette={p} state={engine} />', '{onRecorder && <RecorderRow palette={p} onOpen={onRecorder} />}',
      '<Text testID="bug-version" style={[s.version, { color: p.muted }]}>{buildLabel(VERSION)}</Text>'], 'Settings');
    assert.ok(settingsBody.startsWith('        <Row id="look-row"'), 'Look first');
    assert.ok(settingsBody.trimEnd().endsWith('{buildLabel(VERSION)}</Text>'), 'the label last');
  });
  test('each page holds none of the other\'s parts', () => {
    const profiles = ['YourWatch', 'bug-label', 'bug-text', 'bug-send', 'bug-status', 'W.intro', 'W.attached', 'SettingsButton', 'PW.title', 'W.app'];
    const settings = ['look-row', 'data-row', 'backup-', 'Group', 'EngineCheck', 'RecorderRow', 'bug-version', 'BackPill', 'PW.settings', 'PW.testing'];
    for (const x of profiles) assert.ok(!(settingsTop + settingsBody).includes(x), 'Settings holds no ' + x);
    for (const x of settings) assert.ok(!(profileTop + profileBody).includes(x), 'Profile holds no ' + x);
    // And neither is drawn outside its page: once in the file, inside its branch.
    for (const x of ['<YourWatch ', 'testID="bug-text"', '<Row id="look-row"', '<Row id="data-row"', '<EngineCheck ', '<RecorderRow ', 'testID="bug-version"', '<SettingsButton ', '<BackPill ', '<Group ']) {
      assert.equal(bugs.split(x).length, 2, 'once: ' + x);
    }
  });
  test('the two top bars and the body\'s halves stand inside the one scroll, the glow behind each', () => {
    inOrder(bugs, ['<ScrollView testID="bugs-scroll"', 'testID="bugs-top"', 'testID="settings-top"', '<View testID="bugs-body" style={s.body}>',
      '<Glow width={width} height={Math.max(0, 200 - headH)} top={headH} rgb={p.signalRgb} alpha={p.glowAlpha} />', "        {state.page === 'profile' ? (<>", '        </>)}\n      </View>', '<BarSpace />', '</ScrollView>'], 'the screen');
  });
});

describe('native Profile: the new parts\' shapes (the mockup\'s sheet, layout A)', () => {
  test('the Settings button: 42 round on the surface ground, the sliders at 20 in ink, 20 from the right and 18 from the foot, named for VoiceOver', () => {
    const b = between(parts, 'export function SettingsButton(', '\n}\n');
    assert.ok(b.includes('<Pressable testID="profile-settings" accessibilityRole="button" accessibilityLabel={PW.settings} hitSlop={4} onPress={onPress}'));
    assert.ok(b.includes('style={({ pressed }) => [s.gear, { backgroundColor: p.surface }, pressed && s.sunk]}>'));
    assert.ok(b.includes('<Sliders color={p.text} size={20} />'));
    assert.ok(parts.includes("  gear: { position: 'absolute', right: 20, bottom: 18, width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },"));
  });
  test('the back pill: the surface ground, round, 8 above and below, 8 at the left and 14 at the right, the chevron at 20 and Profile at 14 bold in ink, 2 between', () => {
    const b = between(parts, 'export function BackPill(', '\n}\n');
    assert.ok(b.includes('<Pressable testID="settings-back" accessibilityRole="button" hitSlop={4} onPress={onPress}'));
    assert.ok(b.includes('style={({ pressed }) => [s.back, { backgroundColor: p.surface }, pressed && s.sunk]}>'));
    inOrder(b, ['<ChevronLeft color={p.text} size={20} />', '<Text style={[s.backText, { color: p.text }]}>{PW.back}</Text>'], 'the pill');
    assert.ok(parts.includes("  back: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 2, borderRadius: 999, paddingVertical: 8, paddingLeft: 8, paddingRight: 14 },"));
    assert.ok(parts.includes("  backText: { fontFamily: DISPLAY, fontSize: 14, fontWeight: '700' },"));
  });
  test('For testing: 11, bold, in capitals, 0.07em apart, muted, 18 above it besides the body\'s gap', () => {
    assert.ok(parts.includes('  return <Text testID="settings-group" style={[s.group, { color: p.muted }]}>{children}</Text>;'));
    assert.ok(parts.includes("  group: { fontFamily: DISPLAY, fontSize: 11, fontWeight: '700', letterSpacing: 0.77, textTransform: 'uppercase', marginTop: 18, paddingBottom: 1.7 },"));
  });
  test('Settings\' name: the screen\'s face at 34 on 38, 10 and its own 4 under the back pill, 16 under it (1.3 moved from under it to over it, as WebKit sets it)', () => {
    assert.ok(bugs.includes("  sub: { fontFamily: DISPLAY, fontSize: 34, fontWeight: '700', letterSpacing: -1.6, lineHeight: 38, marginTop: 15.3, marginBottom: -1.6 },"));
    assert.ok(bugs.includes("  top: { paddingHorizontal: 20, paddingBottom: 16, overflow: 'hidden' },"));
  });
  test('Report a bug: a row\'s label, 4 above it and 8 to the intro', () => {
    assert.ok(bugs.includes("  report: { fontFamily: DISPLAY, fontSize: 13, fontWeight: '700', paddingBottom: 1.5, marginTop: 4, marginBottom: -6 },"));
    assert.ok(read('bugs', 'rows.tsx').includes("  label: { fontFamily: DISPLAY, fontSize: 13, fontWeight: '700', paddingBottom: 1.5 },"), 'the rows\' own label');
    assert.ok(bugs.includes('  body: { paddingTop: 16, paddingHorizontal: 20, gap: 14 },'), '14 between the body\'s parts, so 6 are taken back');
  });
  test('a press sinks each of the three buttons a little, as the card on This Week\'s', () => {
    assert.ok(parts.includes('  sunk: { transform: [{ scale: 0.98 }] },'));
    assert.ok(card.includes('  sunk: { transform: [{ scale: 0.98 }] },'));
  });
});

describe('native Profile: Your watch, the card (D298 item 2, the card keeps today\'s words)', () => {
  test('a card on the surface ground: the label in small capitals, the one state line, the runs, one ink pill at the left', () => {
    inOrder(card, ['<View testID="watch-row" accessibilityLabel={W.label} style={[s.card, { backgroundColor: p.surface }]}>',
      '<Text style={[s.over, { color: p.muted }]}>{W.label}</Text>',
      '<Text testID="watch-note" accessibilityLiveRegion="polite" style={[s.note, { color: p.muted }]}>{b.note}</Text>',
      '{b.runs.map((r) => (', '<View key={r.id} testID="watch-run" style={s.run}>', '{r.head}</Text>', '{r.where}</Text>',
      "<Pressable testID=\"watch-open\" accessibilityRole=\"button\" onPress={() => setup.open('bugs')} style={({ pressed }) => [s.go, { backgroundColor: p.accent }, pressed && s.sunk]}>",
      '<Text style={[s.goText, { color: p.onInk }]}>{b.button}</Text>', '</Pressable>\n      {row && (',
      // D354: with COROS the watch, its row under the pill, then the card ends.
      '<View testID="coros-row" style={s.coros}>', '{row.note}</Text>}', '{row.button}</Text>', '</Pressable>\n        </View>\n      )}\n      </>)}\n    </View>\n  );'], 'the card');
    // P-SENDTOWATCH item 1: signed in with a program to send, Send to watch stands in place of the pill and the row.
    assert.ok(card.includes('      {send && row ? <SendRow ') && card.includes("  const send = row && row.does === 'out' ? sendRow(sender.view, sender.sending, sender.failed) : null;"));
    assert.ok(card.includes('  card: { borderRadius: 22, padding: 16, gap: 8 },'));
    assert.ok(card.includes("  over: { fontFamily: DISPLAY, fontSize: 11, fontWeight: '700', letterSpacing: 0.77, textTransform: 'uppercase', paddingBottom: 1.7 },"));
    assert.ok(read('watch-import', 'WatchInvite.tsx').includes("  over: { fontFamily: DISPLAY, fontSize: 11, fontWeight: '700', letterSpacing: 0.77, textTransform: 'uppercase', paddingBottom: 1.7 },"), 'as the card on This Week draws its label');
    assert.ok(card.includes('  note: { fontFamily: TEXT, fontSize: 13, lineHeight: 18 },'), '13 on a line of 1.45, laid at 18');
    assert.ok(card.includes("  go: { alignSelf: 'flex-start', borderRadius: 999, paddingTop: 12.3, paddingBottom: 13.7, paddingHorizontal: 18 },"));
    assert.ok(card.includes("  goText: { fontFamily: DISPLAY, fontSize: 15, fontWeight: '700' },"));
  });
  test('it is a card, not a row: no Row, no Opt, no Seg and no Note of the rows', () => {
    assert.doesNotMatch(card.replace(/\/\/[^\n]*/g, ''), /\b(Row|Opt|Seg|Note)\b/);
    assert.doesNotMatch(card, /bugs\/rows/);
    assert.doesNotMatch(card, /borderTop/);
  });
  test('its words are today\'s: no title, no dot, the line not split', () => {
    assert.equal(WATCH_COPY.label, 'Your watch');
    assert.equal(WATCH_COPY.setUp, 'Set it up');
    assert.equal(WATCH_COPY.open, 'Open');
    assert.equal(card.split('<Text ').length - 1, 7, 'the label, the line, a run\'s two lines and the button\'s word; COROS\'s line and its button\'s word (D354)');
    assert.doesNotMatch(card, /Run with your watch|dot|p\.green|p\.run/);
    assert.ok(card.includes('  const b = watchBlock(state, asked, setup.check);'));
    assert.ok(card.includes('  const state = readWatch(store);'));
    assert.ok(card.includes('  const setup = useContext(SetupContext);'));
  });
});
