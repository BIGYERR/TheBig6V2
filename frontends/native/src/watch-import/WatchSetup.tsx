// The watch import's guided setup (MIGRATION.md phase 4; D292 Amendment 3 with its corrections of 2026-11-29 and
// "every watch on the pick", docs/decisions/watch-import.md): a cover over the whole screen, as the wizard is. STEPS
// the first time: the pick of the watch, then 1 Allow (iOS's own Health sheet), 2 the taps in the watch's app (or
// nothing to do, for an Apple Watch), 3 what the check found. The CHECKLIST on every visit after: three rows that
// tick themselves. Every word that names the watch is the picked watch's (setupCopy).
//
// It opens on Steps until the watch is set up (a day connected, and iOS has shown its sheet), else on the Checklist,
// and stays in the one it opened on. Allow and the check are the shell's (App.tsx), which holds Health and the
// clock: this cover asks for them and draws what comes back. The words and what each screen draws are
// watch-setup-model.ts; the shapes are the preview's (docs/design/watch-setup.html), in the beta's own faces.
import { type ReactNode, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Pressable } from '../press-feel/Pressable';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import type { StateStore } from '@ia/core/engine/state-store.ts';

import { DISPLAY, type Palette, TEXT } from '../theme';
import { Glow } from '../this-week/marks';
import type { SetupFrom } from './setup-context';
import { WATCH_KEY, pickWatch, readWatch } from './watch-store';
import { type CheckRow, PICK, SETUP_WATCH, type SetupWatch, type WatchCheck, answerOf, checklist, pickedWatch, setUp, setupCopy, stepOf } from './watch-setup-model';
import { WATCH_COPY } from './your-watch-model';

export interface WatchSetupProps {
  palette: Palette;
  store: StateStore;
  /** The door it was opened through: the card on This Week, or Your watch on Bugs. */
  from: SetupFrom;
  /** iOS has shown its Health sheet to this app on this phone. */
  asked: boolean;
  /** What the last check found; null before the first. */
  check: WatchCheck | null;
  /** Allow: iOS's sheet, then the shell reads Health and listens. False when Health refused the ask. */
  onAllow: () => Promise<boolean>;
  /** Run the check now; done once the shell holds what it found. */
  onCheck: () => Promise<void>;
  say: (text: string) => void;
  onClose: () => void;
}

/** The screens: the pick, the three steps, the Checklist. */
type Screen = 'pick' | 1 | 2 | 3 | 'list';

type MarkKind = 'ok' | 'wait' | 'warn' | 'dot';

/** The preview's four marks, drawn in the colour handed over. */
function Mark({ kind, size, color }: { kind: MarkKind; size: number; color: string }) {
  if (kind === 'dot') return <Svg width={size} height={size} viewBox="0 0 24 24"><Circle cx={12} cy={12} r={3.5} fill={color} /></Svg>;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={kind === 'wait' ? 2.4 : 3} strokeLinecap="round" strokeLinejoin="round">
      {kind === 'ok' && <Path d="M5 12.5l4.5 4.5L19 7.5" />}
      {kind === 'wait' && <><Circle cx={12} cy={12} r={8.5} /><Path d="M12 7.5V12l3 2" /></>}
      {kind === 'warn' && <><Path d="M12 6.5v7" /><Path d="M12 17.5h.01" /></>}
    </Svg>
  );
}

/** The page's side inset (.p: 18). */
const PAD = 18;

/** The run colour as a tint, as the preview writes it for both looks (.mark.ok). */
const OK_TINT = 'rgba(94,140,84,0.16)';

export function WatchSetup({ palette: p, store, from, asked, check, onAllow, onCheck, say, onClose }: WatchSetupProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [screen, setScreen] = useState<Screen>(() => (setUp(readWatch(store).since, asked) ? 'list' : 'pick'));
  // The watch picked: the one the import's key names, once a key is kept; none on a fresh phone, so Next waits for a tap.
  const [picked, setPicked] = useState<SetupWatch | null>(() => (store.get(WATCH_KEY) !== null ? pickedWatch(readWatch(store).source) : null));
  const W = picked || SETUP_WATCH;
  const C = setupCopy(W);
  // The pick opened from the Checklist's Change watch (D292 Amendment 3, the watch changed on a phone set up before):
  // its Back and its Next go back to the Checklist, not through the three steps.
  const [changing, setChanging] = useState(false);
  /** Next on the pick: the watch is kept in the import's key where it differs from the one held, then Step 1; from Change watch, a check for the watch picked, then the Checklist. */
  const pick = (): void => {
    if (!picked) return;
    pickWatch(store, picked.name);
    if (!changing) { setScreen(1); return; }
    setChanging(false);
    setHow(false);
    recheck(() => setScreen('list'));
  };
  /** Back on the pick opened from the Checklist: the watch held stays, and the Checklist comes back. */
  const unchange = (): void => {
    setChanging(false);
    setPicked(pickedWatch(readWatch(store).source));
    setScreen('list');
  };
  const [busy, setBusy] = useState(false);
  const [how, setHow] = useState(false);
  const s = styles;

  /** One ask at a time. Allow that Health refuses says so and stays; else `then` runs. */
  const allow = (then: () => void): void => {
    if (busy) return;
    setBusy(true);
    onAllow().then((ok) => {
      setBusy(false);
      if (ok) then(); else say(WATCH_COPY.refused);
    }, () => setBusy(false));
  };
  /** One check at a time; `then` runs once the shell holds what it found. */
  const recheck = (then: () => void): void => {
    if (busy) return;
    setBusy(true);
    onCheck().then(() => { setBusy(false); then(); }, () => setBusy(false));
  };

  const top = (back: () => void, step: 0 | 1 | 2 | 3): ReactNode => (
    <View style={s.top}>
      <Pressable testID="watch-setup-back" accessibilityRole="button" onPress={back} hitSlop={8} style={[s.back, { backgroundColor: p.surface }]}>
        <Text style={[s.backText, { color: p.text }]}>{C.back}</Text>
      </Pressable>
      {step !== 0 && <Text testID="watch-setup-step" style={[s.stepOf, { color: p.muted }]}>{stepOf(step)}</Text>}
      {step !== 0 && (
        <View style={s.bars} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {[1, 2, 3].map((i) => <View key={i} testID={'watch-setup-bar-' + i} style={[s.barOne, { backgroundColor: i <= step ? p.accent : p.border2 }]} />)}
        </View>
      )}
    </View>
  );
  const title = (text: string): ReactNode => <Text testID="watch-setup-title" accessibilityRole="header" lineBreakStrategyIOS="push-out" style={[s.title, { color: p.text }]}>{text}</Text>;
  const line = (text: string): ReactNode => <Text style={[s.line, { color: p.text }]}>{text}</Text>;
  const quiet = (text: string): ReactNode => <Text style={[s.quiet, { color: p.muted }]}>{text}</Text>;
  const hint = (text: string): ReactNode => <Text style={[s.hint, { color: p.muted }]}>{text}</Text>;
  const chips = (words: readonly string[], ground: string): ReactNode => (
    <View style={s.chips}>
      {words.map((w) => <View key={w} style={[s.chip, { backgroundColor: ground }]}><Text style={[s.chipText, { color: p.text }]}>{w}</Text></View>)}
    </View>
  );
  const button = (id: string, label: string, ink: boolean, onPress: () => void, off = false): ReactNode => (
    <Pressable testID={id} accessibilityRole="button" accessibilityState={{ disabled: busy || off }} disabled={busy || off} onPress={onPress}
      style={({ pressed }) => [s.btn, { backgroundColor: ink ? p.accent : p.surface }, off && s.off, pressed && s.sunk]}>
      <Text style={[s.btnText, { color: ink ? p.onInk : p.text }]}>{label}</Text>
    </Pressable>
  );
  /** Step 2's card: the taps in the watch's app in the order they are tapped, what to turn on, and the way back. */
  const taps = (ground: string, inner: string): ReactNode => C.send.rows && (
    <View testID="watch-setup-taps" style={[s.card, { backgroundColor: ground }]}>
      <View style={s.path}>
        {C.send.rows.map((row, i) => (
          <View key={row} style={s.pathRow}>
            <View style={[s.num, { backgroundColor: inner }]}><Text style={[s.numText, { color: p.text }]}>{i + 1}</Text></View>
            <Text style={[s.pathText, i === 0 ? { color: p.muted, fontWeight: '500' } : { color: p.text }]}>{row}</Text>
          </View>
        ))}
      </View>
      <Text style={[s.label, { color: p.muted }]}>{C.send.on}</Text>
      {chips(C.send.chips, inner)}
      {hint(C.send.hint)}
    </View>
  );

  let body: ReactNode, foot: ReactNode;
  if (screen === 'pick') {
    body = (
      <>
        {top(changing ? unchange : onClose, 0)}
        {title(C.pick.title)}
        {line(C.pick.line)}
        <Text style={[s.label, { color: p.muted }]}>{C.pick.which}</Text>
        <View style={s.pick}>
          {PICK.map((w) => {
            const on = !!picked && picked.name === w.name;
            return (
              <Pressable key={w.name} testID={'watch-setup-watch-' + w.name} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setPicked(w)}
                style={({ pressed }) => [s.tile, { backgroundColor: on ? p.accent : p.surface, width: (width - 2 * PAD - 8) / 2 }, pressed && s.sunk]}>
                <Text style={[s.tileName, { color: on ? p.onInk : p.text }]}>{w.name}</Text>
                <Text style={[s.tileVia, { color: on ? p.onInk : p.muted }]}>{w.via}</Text>
              </Pressable>
            );
          })}
        </View>
      </>
    );
    foot = button('watch-setup-next', C.pick.next, true, pick, !picked);
  } else if (screen === 1) {
    body = (
      <>
        {top(() => setScreen('pick'), 1)}
        {title(C.allow.title)}
        {line(C.allow.line)}
        <View style={[s.card, { backgroundColor: p.surface }]}>
          {chips(C.allow.chips, p.surface2)}
          {hint(C.allow.hint)}
        </View>
      </>
    );
    foot = button('watch-setup-allow', C.allow.go, true, () => allow(() => setScreen(2)));
  } else if (screen === 2) {
    body = (
      <>
        {top(() => setScreen(1), 2)}
        {title(C.send.title)}
        {line(C.send.line)}
        {taps(p.surface, p.surface2)}
      </>
    );
    foot = button('watch-setup-did', C.send.go, true, () => recheck(() => setScreen(3)));
  } else if (screen === 3) {
    const a = answerOf(check, W);
    body = (
      <>
        {top(() => setScreen(2), 3)}
        <View testID={'watch-setup-mark-' + a.mark} style={[s.mark, { backgroundColor: a.mark === 'ok' ? OK_TINT : p.surface2 }]}>
          <Mark kind={a.mark} size={28} color={a.mark === 'ok' ? p.run : p.muted} />
        </View>
        {title(a.title)}
        {line(a.line)}
        {quiet(a.more)}
        {a.hint !== null && hint(a.hint)}
      </>
    );
    foot = (
      <>
        {a.again !== null && button('watch-setup-again', a.again, false, () => recheck(() => {}))}
        {button('watch-setup-done', a.done, true, onClose)}
      </>
    );
  } else {
    const l = checklist(asked, check, W);
    const row = (r: CheckRow, i: number): ReactNode => (
      <View key={r.id} testID={'watch-setup-row-' + r.id} style={[s.item, i > 0 && { borderTopWidth: 1, borderTopColor: p.border }]}>
        <View testID={'watch-setup-state-' + r.state} style={[s.state, { backgroundColor: r.state === 'ok' ? p.run : r.state === 'warn' ? 'rgba(' + p.signalRgb + ',0.16)' : p.surface2 }]}>
          <Mark kind={r.state === 'ok' ? 'ok' : r.state === 'warn' ? 'warn' : 'dot'} size={15} color={r.state === 'ok' ? '#fff' : r.state === 'warn' ? p.signal : p.muted} />
        </View>
        <View style={s.words}>
          <Text style={[s.itemTitle, { color: p.text }]}>{r.title}</Text>
          <Text style={[s.itemLine, { color: p.muted }]}>{r.line}</Text>
          {r.pill === 'how' && how && <View style={s.more}>{taps(p.surface2, p.surface)}</View>}
        </View>
        {r.pill === 'allow' && (
          <Pressable testID="watch-setup-pill-allow" accessibilityRole="button" accessibilityState={{ disabled: busy }} disabled={busy} onPress={() => allow(() => {})} hitSlop={6} style={[s.pill, { backgroundColor: p.accent }]}>
            <Text style={[s.pillText, { color: p.onInk }]}>{C.list.read.allow}</Text>
          </Pressable>
        )}
        {r.pill === 'how' && (
          <Pressable testID="watch-setup-pill-how" accessibilityRole="button" accessibilityState={{ expanded: how }} onPress={() => setHow((on) => !on)} hitSlop={6} style={[s.pill, { backgroundColor: p.surface2 }]}>
            <Text style={[s.pillText, { color: p.text }]}>{how ? C.list.send.hide : C.list.send.how}</Text>
          </Pressable>
        )}
      </View>
    );
    body = (
      <>
        {top(onClose, 0)}
        {title(l.title)}
        {quiet(l.line)}
        <View testID="watch-setup-list" style={[s.list, { backgroundColor: p.surface }]}>{l.rows.map(row)}</View>
        <Pressable testID="watch-setup-change" accessibilityRole="button" accessibilityState={{ disabled: busy }} disabled={busy} onPress={() => { setChanging(true); setScreen('pick'); }} hitSlop={6}
          style={({ pressed }) => [s.pill, s.change, { backgroundColor: p.surface }, pressed && s.sunk]}>
          <Text style={[s.pillText, { color: p.text }]}>{C.list.change}</Text>
        </Pressable>
      </>
    );
    foot = (
      <>
        {l.again !== null && button('watch-setup-again', l.again, false, () => recheck(() => {}))}
        {button('watch-setup-done', l.done, true, onClose)}
      </>
    );
  }

  return (
    <View testID={'watch-setup-' + from} accessibilityViewIsModal style={[StyleSheet.absoluteFill, { backgroundColor: p.bg }]}>
      <Glow width={width} height={200} top={0} rgb={p.signalRgb} alpha={p.glowAlpha} />
      {/* The scroll starts under the status bar, so a long Checklist never slides behind the clock (seen on the simulator). Each screen is a scroll of its own, so the next one opens at its top. */}
      <ScrollView key={'screen' + screen} testID="watch-setup-scroll" style={{ marginTop: insets.top }} contentContainerStyle={[s.page, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]} showsVerticalScrollIndicator={false}>
        <View testID={'watch-setup-screen-' + screen} style={s.body}>{body}</View>
        <View style={s.btns}>{foot}</View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  // .p: 18 from each side, 14 between its parts; the buttons at the foot of a short screen, under the words of a long one.
  page: { flexGrow: 1, paddingHorizontal: PAD, paddingTop: 6, gap: 14 },
  body: { flexGrow: 1, gap: 14 },
  // .top: Back, the step and its bars, apart; 32 tall at least.
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, minHeight: 32 },
  // WHAT THE SIMULATOR SHOWED (tests/measure/native-watch-setup_look.md). WebKit lays a line of this face taller than
  // iOS draws it, and sets the words at the same height from the line's top, so the difference stands under the
  // words: a pill, a chip, a label and a button each carry it as padding under their words. A line height the
  // preview writes as a fraction, WebKit lays at the whole point below it.
  // .back: a pill on the surface, 7 by 13 inside, 13.
  back: { borderRadius: 999, paddingTop: 7, paddingBottom: 8.5, paddingHorizontal: 13 },
  backText: { fontFamily: DISPLAY, fontSize: 13, fontWeight: '700' },
  stepOf: { fontFamily: DISPLAY, fontSize: 12, fontWeight: '700', fontVariant: ['tabular-nums'] },
  // .dots: three bars of 22 by 4, 5 apart.
  bars: { flexDirection: 'row', gap: 5 },
  barOne: { width: 22, height: 4, borderRadius: 2 },
  // .h: 28 on a line of 1.12, 6 over it, 0.01em tighter.
  title: { fontFamily: DISPLAY, fontSize: 28, lineHeight: 31, fontWeight: '700', letterSpacing: -0.28, marginTop: 7, marginBottom: -2 },
  // .sub: 15 on a line of 1.45; .sub.m: 14, muted.
  line: { fontFamily: TEXT, fontSize: 15, lineHeight: 21 },
  quiet: { fontFamily: TEXT, fontSize: 14, lineHeight: 20 },
  // .hint: 13 on a line of 1.45, muted.
  hint: { fontFamily: TEXT, fontSize: 13, lineHeight: 18 },
  // .lbl: 11, bold, in capitals, 0.07em apart.
  label: { fontFamily: DISPLAY, fontSize: 11, fontWeight: '700', letterSpacing: 0.77, textTransform: 'uppercase', paddingBottom: 1.7 },
  // .card: 22 round, 16 inside, 12 between its parts.
  card: { borderRadius: 22, padding: 16, gap: 12 },
  // .turnon: pills of 13 that wrap, 6 apart, 6 by 10 inside.
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { borderRadius: 999, paddingTop: 6, paddingBottom: 7.5, paddingHorizontal: 10 },
  chipText: { fontFamily: DISPLAY, fontSize: 13, fontWeight: '700' },
  // .pick: two tiles to a row, 8 apart; a tile 18 round, 16 by 12 inside, its name 15 over 12.
  pick: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: { borderRadius: 18, paddingVertical: 16, paddingHorizontal: 12, gap: 4 },
  tileName: { fontFamily: DISPLAY, fontSize: 15, fontWeight: '700', paddingTop: 0.4, paddingBottom: 1.7 },
  tileVia: { fontFamily: TEXT, fontSize: 12, fontWeight: '500', opacity: 0.7, paddingBottom: 1.3 },
  // .path: numbered rows 6 apart, a circle of 24 and 10 to its words, 15.
  path: { gap: 6 },
  pathRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  num: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  numText: { fontFamily: DISPLAY, fontSize: 12, fontWeight: '700' },
  pathText: { fontFamily: DISPLAY, fontSize: 15, fontWeight: '700', marginBottom: 2 },
  // .mark: a circle of 56, its drawing 28.
  mark: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  // .check: one card, 22 round, a hairline between its rows; .ci: 14 by 16 inside, 12 between its parts.
  list: { borderRadius: 22, overflow: 'hidden' },
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 14, paddingHorizontal: 16 },
  // .st: a circle of 26, a point low, its drawing 15.
  state: { width: 26, height: 26, borderRadius: 13, marginTop: 1, alignItems: 'center', justifyContent: 'center' },
  words: { flex: 1, minWidth: 0, gap: 4 },
  itemTitle: { fontFamily: DISPLAY, fontSize: 15, fontWeight: '700', paddingBottom: 1.7 },
  // .d: 13 on a line of 1.4, muted.
  itemLine: { fontFamily: TEXT, fontSize: 13, lineHeight: 18 },
  more: { marginTop: 8, gap: 10 },
  // .pill: 13, 7 by 12 inside.
  pill: { borderRadius: 999, paddingTop: 7, paddingBottom: 8.5, paddingHorizontal: 12 },
  pillText: { fontFamily: DISPLAY, fontSize: 13, fontWeight: '700' },
  // Change watch: a pill of its own, centred under the Checklist's card.
  change: { alignSelf: 'center' },
  // .btns: full width pills 8 apart; .btn: 15 by 18 inside, 16.
  btns: { gap: 8 },
  btn: { borderRadius: 999, paddingTop: 15.3, paddingBottom: 16.4, paddingHorizontal: 18, alignItems: 'center' },
  btnText: { fontFamily: DISPLAY, fontSize: 16, fontWeight: '700' },
  sunk: { transform: [{ scale: 0.98 }] },
  // Next before a watch is picked.
  off: { opacity: 0.4 },
});
