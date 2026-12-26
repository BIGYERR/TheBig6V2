// The recording screen (MIGRATION.md phase 4; D272 P-RECORDRUN items 3 and 4 with Amendments 1 to 3,
// docs/decisions/gps-recording.md), drawn as R2 over R3 on THE MOCKUP (https://claude.ai/artifact/1km7jKQuQTDrdVQ71roHaH,
// AllTogether), top to bottom: Back (Minimize while the run goes) and the state pill; the day's when line, the run's
// name and the GPS chip; the run's workout above the clock (D278 item 2); the ring round the moving time with the
// dose under it; Miles and Avg pace; the pace guard, or Totals only where there is no dose to fill toward; the
// splits, the mile in progress live, with the "vs" column when the session names a target; Climb, Cadence and Steps
// (D296's row, which the board predates); on the summary the Effort slider; the coach's line; and the foot's
// buttons, with Ran without the phone? under Start (D272's open item).
// The words are recording-model.ts, the rules recorder-screen.ts (the recorder's own, shared with the Bugs tab's
// test bench) and recording-rules.ts (what a run opened from a day's card adds), the stored writes record-writes.ts.
// This file draws, keeps the clock's second, reads the run back when the app returns to the front, hands a GPX to
// the share sheet and asks the system's question before a run is deleted, as RunRecorder.tsx does for the bench.
import { useContext, useEffect, useRef, useState } from 'react';
import { Alert, Animated, AppState, Easing, Pressable, ScrollView, Share as SystemShare, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { File, Paths } from 'expo-file-system';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { StateStore } from '@ia/core/engine/state-store.ts';

import { Cardio, Slider } from '../day-detail/SessionSheet';
import { doseFromCardio } from '../day-detail/sheet-readers';
import { DISPLAY, type Palette, TEXT } from '../theme';
import { Glow, Play } from '../this-week/marks';
import { SendFoot } from '../watch-import/SendFoot';
import { type SendPop, SendSheet } from '../watch-import/SendSheet';
import type { AppGps } from './gps-bridge';
import { LiveContext } from './LiveBar';
import { type RecordFrom, type Share, newRecorderState, offersHandLog, recorderGone, recorderPress, recorderResync } from './recorder-screen';
import { DAY_NAME, RECORDING_COPY, RECORDING_LABEL, type GuardView, type RecordDay, type RecordingButton, type RecordingState, type SplitRow, recordingView } from './recording-model';
import { type RecordAfter, type RecordingDeps, goingLines, recordingBack, recordingDelete, recordingKept, recordingOpened, recordingSave } from './recording-rules';
import { RECORDER_COPY } from './run-recorder-model';
import { ASK_TITLE } from './RunRecorder';

export interface RecordingScreenProps {
  palette: Palette;
  gps: AppGps;
  store: StateStore;
  /** The run being recorded: its day, its words, its workout, its cardio and the way to its hand log. */
  rec: RecordFrom;
  /** Reduce Motion: the live mile's dot holds still. */
  calm: boolean;
  /** Back, and Minimize: the screen closes into its card. */
  onClose: () => void;
  /** Saved or deleted: it closes into its card, and what follows lands after the close. */
  onLeave: (after: RecordAfter) => void;
  /** Ran without the phone? (D272's open item): the day's hand log, offered before Start. */
  onHandLog: () => void;
}

/** The day the screen records for, read off the card's run. */
export function recordDay(rec: RecordFrom): RecordDay {
  const kind = (rec.cardio && rec.cardio.subtype) || '';
  return { dayName: DAY_NAME[rec.key] || '', kind, race: /RACE DAY/.test(kind), dose: doseFromCardio(rec.cardio) };
}

const tint = (hex: string, a: number): string => { const n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; };

/** The ring: 200 across, its line 12 wide on a radius of 88, so 552.9 round. */
const RING = { size: 200, r: 88, line: 12, round: 2 * Math.PI * 88 } as const;

export function RecordingScreen({ palette: p, gps, store, rec, calm, onClose, onLeave, onHandLog }: RecordingScreenProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const st = useRef(newRecorderState()).current;
  const [, setDraws] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  // The effort as the athlete set it, or null while the slider is untouched: untouched stores nothing (D219).
  const [effort, setEffort] = useState<number | null>(null);
  // Send to watch's pop-up over this screen, from the button and the dot under Start (D359 Amendment 4).
  const [pop, setPop] = useState<SendPop | null>(null);
  // As it starts to close the screen tells the app whether its run is still going (D272 Amendment 4): Minimize
  // hands over the run's lines for the live bar and the card's button; Back from any other screen, Save and Delete
  // hand over none.
  const { going } = useContext(LiveContext);
  const way = useRef({ onClose, onLeave, going });
  way.current = { onClose, onLeave, going };
  // A call the module answers after the screen has gone changes what the screen held and draws nothing.
  const shown = useRef(true);
  const deps = useRef<RecordingDeps | null>(null);
  if (!deps.current) {
    const share: Share = (fileName, text, done, fail) => {
      void (async () => {
        try {
          const file = new File(Paths.cache, fileName);
          file.create({ overwrite: true });
          await file.write(text);
          await SystemShare.share({ url: file.uri });
          done();
        } catch {
          fail();
        }
      })();
    };
    const d: RecordingDeps = {
      gps,
      share,
      ask: (text, yes) => Alert.alert(ASK_TITLE, text, [{ text: 'Cancel', style: 'cancel' }, { text: 'OK', onPress: yes }]),
      draw: () => { recordingKept(st, d); if (shown.current) setDraws((n) => n + 1); },
      closed: () => { way.current.going(goingLines(st)); way.current.onClose(); },
      store,
      session: { store, prog: rec.prog, week: rec.week, dayKey: rec.key },
      cardio: rec.cardio,
      day: recordDay(rec),
      left: (after) => { way.current.going(null); way.current.onLeave(after); },
    };
    deps.current = d;
  }
  const d = deps.current;

  useEffect(() => {
    shown.current = true;
    recordingOpened(st, d);
    const tick = setInterval(() => setNow(Date.now()), 1000);
    // The events stop while the app is behind, and the file has every line.
    const front = AppState.addEventListener('change', (s) => { if (s === 'active') recorderResync(st, d); });
    return () => {
      shown.current = false;
      clearInterval(tick);
      front.remove();
      gps.quiet();
      recorderGone(d);
    };
  }, [st, d, gps]);

  const view = recordingView(st.lines, { auth: st.auth, lastFix: st.lastFix, live: st.live, now }, d.day);
  const press = (b: RecordingButton): void => {
    if (b === 'save') recordingSave(st, d, effort, Date.now());
    else if (b === 'delete') recordingDelete(st, d);
    else recorderPress(st, d, b);
  };
  const pill = pillLook(view.state, p);
  const heading = { over: rec.over, title: rec.title };
  return (
    <View testID="recording-screen" accessibilityViewIsModal accessibilityLabel={rec.title} style={[StyleSheet.absoluteFill, { backgroundColor: p.bg }]}>
      <Glow width={width} height={200} top={0} rgb={p.signalRgb} alpha={p.glowAlpha} />
      <View testID="rec-top" style={[s.top, { paddingTop: insets.top + 8 }]}>
        {/* The row keeps its 44 with or without Back, so the summary's words do not jump when Back goes. */}
        <View style={s.topRow}>
          {view.back !== null && (
            <Pressable testID="rec-back" accessibilityRole="button" hitSlop={8} onPress={() => recordingBack(st, d)} style={[s.back, { borderColor: p.border2 }]}>
              <Text style={[s.backText, { color: p.text }]}>{view.back}</Text>
            </Pressable>
          )}
          <View testID="rec-pill" style={[s.pill, { backgroundColor: pill.bg }]}><Text style={[s.pillText, { color: pill.fg }]}>{view.pill}</Text></View>
        </View>
      </View>
      <ScrollView testID="rec-scroll" contentContainerStyle={s.body}>
        <View style={s.head}>
          <View style={s.names}>
            <Text testID="rec-over" style={[s.over, { color: p.muted }]}>{rec.over}</Text>
            <Text testID="rec-title" accessibilityRole="header" style={[s.title, { color: p.text }]}>{rec.title}</Text>
          </View>
          {view.gps !== '' && (
            <View style={s.gps}>
              <Pin color={p.muted} />
              <Text testID="rec-gps" style={[s.gpsText, { color: p.muted }]}>{view.gps}</Text>
            </View>
          )}
        </View>
        {view.denied !== '' && <Text testID="rec-denied" style={[s.note, { color: p.muted }]}>{view.denied}</Text>}
        {st.message !== '' && <Text testID="rec-message" style={[s.note, { color: p.muted }]}>{st.message}</Text>}
        {rec.workout && <View testID="rec-workout" style={s.workout}><Cardio c={rec.workout} p={p} /></View>}
        <View testID="rec-ring" style={s.ring}>
          <Svg width={RING.size} height={RING.size} viewBox="0 0 200 200">
            <Circle cx={100} cy={100} r={RING.r} fill="none" stroke={p.border} strokeWidth={RING.line} />
            <Circle cx={100} cy={100} r={RING.r} fill="none" stroke={p.signal} strokeWidth={RING.line} strokeLinecap="round"
              strokeDasharray={[view.ring * RING.round, RING.round]} transform="rotate(-90 100 100)" />
          </Svg>
          <View style={[s.clock, view.dim && s.dim]}>
            <Text testID="rec-time" style={[s.time, { color: p.text }]}>{view.time}</Text>
            <Text testID="rec-of" style={[s.of, { color: p.muted }]}>{view.of}</Text>
          </View>
        </View>
        <View style={s.cards}>
          <View style={[s.card, s.pair, { backgroundColor: p.surface }]}>
            <View style={s.half}><Text style={[s.label, { color: p.muted }]}>{W.miles}</Text><Text testID="rec-miles" style={[s.num, { color: p.text }]}>{view.miles}</Text></View>
            <View style={s.half}><Text style={[s.label, { color: p.muted }]}>{W.avg}</Text><Text testID="rec-avg-pace" style={[s.num, { color: p.text }]}>{view.avgPace}</Text></View>
          </View>
          {view.guard && <Guard g={view.guard} p={p} />}
          {view.totalsOnly && (
            <View testID="rec-totals" style={[s.card, s.totals, { backgroundColor: p.surface }]}>
              <Text style={[s.totalsTitle, { color: p.text }]}>{RECORDING_COPY.totals}</Text>
              <Text style={[s.line, s.totalsNote, { color: p.muted }]}>{RECORDING_COPY.totalsNote}</Text>
            </View>
          )}
          <View testID="rec-splits" style={[s.card, s.splits, { backgroundColor: p.surface }]}>
            <View style={[s.cols, s.colsHead]}>
              <Text style={[s.colHead, s.col1, { color: p.muted }]}>{W.split}</Text>
              <Text style={[s.colHead, s.col2, { color: p.muted }]}>{W.time}</Text>
              <Text testID="rec-vs" style={[s.colHead, s.col3, { color: p.muted }]}>{view.vsHead}</Text>
            </View>
            {view.splits.map((row, i) => <Split key={row.name} row={row} first={i === 0} calm={calm} p={p} />)}
            {view.splits.length === 0 && <Text testID="rec-nosplits" style={[s.noSplits, { color: p.muted }]}>{RECORDING_COPY.noSplits}</Text>}
          </View>
          <View testID="rec-motion" style={[s.card, s.pair, { backgroundColor: p.surface }]}>
            {([[W.climb, view.climb], [W.cadence, view.cadence], [W.steps, view.steps]] as const).map(([label, value]) => (
              <View key={label} style={s.half}>
                <Text style={[s.label, { color: p.muted }]}>{label}</Text>
                <Text testID={'rec-' + label.toLowerCase()} style={[s.small, { color: p.text }]}>{value}</Text>
              </View>
            ))}
          </View>
          {view.finished && (
            <View testID="rec-effort" style={[s.card, s.effort, { backgroundColor: p.surface }]}>
              <View style={s.effortHead}>
                <Text style={[s.effortTitle, { color: p.text }]}>{RECORDING_COPY.effort}</Text>
                <Text testID="rec-effort-value" style={[s.effortValue, { color: effort === null ? p.muted : p.text }]}>{effort === null ? RECORDING_COPY.effortUnset : String(effort)}</Text>
              </View>
              <View style={s.sliderRow}><Slider testID="rec-effort-slider" label={RECORDING_COPY.effortLabel} p={p} value={effort === null ? 5 : effort} onChange={setEffort} /></View>
              <View style={s.effortEnds}>
                <Text style={[s.effortEnd, { color: p.muted }]}>{RECORDING_COPY.effortLow}</Text>
                <Text style={[s.effortEnd, { color: p.muted }]}>{RECORDING_COPY.effortHigh}</Text>
              </View>
            </View>
          )}
        </View>
        {view.coach !== '' && <Text testID="rec-coach" style={[s.line, s.coach, { color: p.muted }]}>{view.coach}</Text>}
      </ScrollView>
      <View testID="rec-foot" style={[s.foot, { paddingBottom: Math.max(32, insets.bottom) }]}>
        <View style={s.buttons}>
          {view.buttons.map((b, i) => {
            const last = i === view.buttons.length - 1;
            if (b === 'delete') {
              return <Pressable key={b} testID="rec-delete" accessibilityRole="button" onPress={() => press(b)} style={s.quiet}><Text style={[s.quietText, { color: p.red }]}>{RECORDING_LABEL.delete}</Text></Pressable>;
            }
            if (b === 'start' && view.startOff) {
              return <View key={b} testID="rec-start" accessibilityRole="button" accessibilityState={{ disabled: true }} style={[s.prime, { backgroundColor: p.surface2 }]}><Text style={[s.primeText, { color: p.muted }]}>{RECORDING_LABEL.start}</Text></View>;
            }
            // The last button is the one that glows; a lone Share (a run the recorder does not save) stays quiet.
            const glows = last && b !== 'share';
            const ink = glows ? p.onSignal : p.text;
            return (
              <Pressable key={b} testID={'rec-' + b} accessibilityRole="button" onPress={() => press(b)}
                style={[glows ? [s.prime, { backgroundColor: p.signal, boxShadow: '0 10px 28px rgba(' + p.signalRgb + ',0.4)' }] : [s.ghost, { borderColor: p.border2 }], view.buttons.length > 1 && { flex: glows ? 3 : 2 }]}>
                {(b === 'start' || b === 'resume') && <Play color={ink} size={16} />}
                {b === 'pause' && <Svg width={14} height={16} viewBox="0 0 14 16"><Rect x={0} y={0} width={5} height={16} rx={1} fill={ink} /><Rect x={9} y={0} width={5} height={16} rx={1} fill={ink} /></Svg>}
                {b === 'finish' && glows && <Svg width={14} height={14} viewBox="0 0 14 14"><Rect x={0} y={0} width={14} height={14} rx={3} fill={ink} /></Svg>}
                <Text style={[glows ? s.primeText : s.ghostText, b === 'save' && s.saveText, view.finished && !glows && s.shareText, { color: ink }]}>{b === 'save' ? view.saveLabel : RECORDING_LABEL[b]}</Text>
              </Pressable>
            );
          })}
        </View>
        {offersHandLog(st, heading) && <SendFoot palette={p} store={store} calm={calm} onPop={setPop} />}
        {offersHandLog(st, heading) && (
          <Pressable testID="rec-nophone" accessibilityRole="button" onPress={onHandLog} style={s.nophone}>
            <Text style={[s.nophoneText, { color: p.muted, textDecorationColor: p.border2 }]}>{RECORDER_COPY.noPhone}</Text>
          </Pressable>
        )}
      </View>
      {pop && <SendSheet key={pop} palette={p} pop={pop} calm={calm} onClose={() => setPop(null)} />}
    </View>
  );
}

/** The labels over each figure and the splits' columns. */
export const W = { miles: 'Miles', avg: 'Avg pace', split: 'Split', time: 'Time', climb: 'Climb', cadence: 'Cadence', steps: 'Steps' } as const;

/** The state pill's ground and type: quiet while it waits and while paused, green when ready and when done, signal while it records. */
export function pillLook(state: RecordingState, p: Palette): { bg: string; fg: string } {
  if (state === 'recording') return { bg: 'rgba(' + p.signalRgb + ',0.18)', fg: p.signal };
  if (state === 'ready' || state === 'finished') return { bg: tint(p.green, 0.15), fg: p.green };
  return { bg: p.border, fg: state === 'paused' ? p.text : p.muted };
}

/** The GPS chip's pin. */
function Pin({ color }: { color: string }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z" />
      <Circle cx={12} cy={10} r={2} />
    </Svg>
  );
}

/** The pace guard: the pace over a band that runs from too fast to easy, the ceiling and the target marked on it. */
function Guard({ g, p }: { g: GuardView; p: Palette }) {
  const at = (n: number): `${number}%` => (n + '%') as `${number}%`;
  return (
    <View testID="rec-guard" style={[s.card, s.guard, { backgroundColor: p.surface }]}>
      <View style={s.guardHead}>
        <Text testID="rec-guard-label" style={[s.label, { color: p.muted }]}>{g.label}</Text>
        <Text testID="rec-guard-pace" style={[s.guardPace, { color: p.text }]}>{g.pace}</Text>
      </View>
      <View style={s.band}>
        <View style={s.bar}>
          <View style={{ width: at(g.capAt === null ? 0 : g.capAt), backgroundColor: 'rgba(' + p.signalRgb + ',0.3)' }} />
          <View style={{ flex: 1, backgroundColor: tint(p.green, 0.18) }} />
        </View>
        {g.capAt !== null && <View style={[s.bandMark, { left: at(g.capAt) }]}><Text testID="rec-guard-cap" style={[s.bandText, { color: p.signal }]}>{g.cap}</Text></View>}
        {g.tgtAt !== null && <View style={[s.bandMark, { left: at(g.tgtAt) }]}><Text testID="rec-guard-tgt" style={[s.bandText, { color: p.green }]}>{g.tgt}</Text></View>}
        {g.tgtAt !== null && <View style={[s.tick, { left: at(g.tgtAt), backgroundColor: p.green }]} />}
        {g.mark !== null && <View testID="rec-guard-mark" style={[s.dot, { left: at(g.mark), backgroundColor: p.text, borderColor: p.surface }]} />}
      </View>
      <View style={s.bandWords}>
        <Text style={[s.bandWord, { color: p.signal }]}>{g.fastWord}</Text>
        <Text style={[s.bandWord, { color: p.green }]}>{g.easyWord}</Text>
      </View>
      {g.line !== '' && <Text testID="rec-guard-line" style={[s.line, s.guardLine, { color: p.muted }]}>{g.line}</Text>}
    </View>
  );
}

/** One row of the splits; the mile in progress on its own ground, with its dot and how far through it the run is. */
function Split({ row, first, calm, p }: { row: SplitRow; first: boolean; calm: boolean; p: Palette }) {
  const tone = row.tone === 'fast' || row.tone === 'live' ? p.signal : row.tone === 'easy' ? p.green : p.muted;
  return (
    <View testID={row.live ? 'rec-split-live' : 'rec-split'} style={[s.row, row.live && { backgroundColor: p.surface2 }, !row.live && !first && { borderTopWidth: 1, borderTopColor: p.border }]}>
      <View style={[s.cols, s.rowCols]}>
        <View style={[s.col1, s.rowName]}>
          {row.live && <Pulse color={p.signal} calm={calm} />}
          <Text style={[s.rowText, { color: p.text }]}>{row.name}</Text>
        </View>
        <Text style={[s.rowText, s.col2, { color: p.text }]}>{row.time}{row.climb !== '' && <Text style={[s.rowClimb, { color: p.muted }]}>{GAP + row.climb}</Text>}</Text>
        <Text style={[s.rowVs, s.col3, { color: tone }]}>{row.vs}</Text>
      </View>
      {row.live && <View style={[s.progress, { backgroundColor: p.border }]}><View style={{ width: (row.progress + '%') as `${number}%`, height: 4, backgroundColor: p.signal }} /></View>}
    </View>
  );
}

/** Between a split's time and its climb: two spaces that do not break, as the test bench's rows have them. */
const GAP = String.fromCharCode(160, 160);

/** The live mile's dot: it fades to 35% and back every 1.2 s, and holds still under Reduce Motion. */
function Pulse({ color, calm }: { color: string; calm: boolean }) {
  const v = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (calm) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 0.35, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(v, { toValue: 1, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [v, calm]);
  return <Animated.View style={[s.pulse, { backgroundColor: color, opacity: v }]} />;
}

const s = StyleSheet.create({
  // Each size below is the board's (AllTogether.dc.html, the recorder), read beside it drawn by WebKit in the
  // simulator's Safari (tests/measure/native-recording-screen_look.md): WebKit lays some lines taller than iOS draws
  // them and sets large figures lower in their line, and the difference is given back here where it was measured.
  top: { paddingHorizontal: 20 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 },
  back: { height: 40, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1.5, justifyContent: 'center' },
  backText: { fontFamily: DISPLAY, fontSize: 15, fontWeight: '700' },
  pill: { marginLeft: 'auto', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999 },
  // WebKit's pill is 35 tall: 8 above and below a line of 19.
  pillText: { fontFamily: DISPLAY, fontSize: 14, fontWeight: '700', lineHeight: 19 },
  body: { paddingHorizontal: 16, paddingBottom: 8 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', paddingTop: 14, paddingHorizontal: 4 },
  names: { flexShrink: 1 },
  over: { fontFamily: TEXT, fontSize: 15, fontWeight: '700' },
  // WebKit sets the name 3.7 lower in its line than iOS does.
  title: { fontFamily: DISPLAY, fontSize: 30, fontWeight: '700', letterSpacing: -0.9, lineHeight: 31.5, marginTop: 2, paddingTop: 3.7, marginBottom: -3.7 },
  gps: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  gpsText: { fontFamily: TEXT, fontSize: 14, fontWeight: '700' },
  note: { fontFamily: TEXT, fontSize: 15, lineHeight: 21, marginTop: 8, marginHorizontal: 4 },
  workout: { marginTop: 14 },
  ring: { width: RING.size, height: RING.size, alignSelf: 'center', marginTop: 14 },
  clock: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  dim: { opacity: 0.45 },
  // The clock: 54 on a line of 51.3. WebKit sets the figures 5.7 lower in that line than iOS does.
  time: { fontFamily: DISPLAY, fontSize: 54, fontWeight: '700', letterSpacing: -2.7, lineHeight: 51.3, paddingTop: 5.7, marginBottom: -5.7, fontVariant: ['tabular-nums'] },
  of: { fontFamily: TEXT, fontSize: 14, fontWeight: '700', marginTop: 6 },
  cards: { gap: 10, marginTop: 16 },
  card: { borderRadius: 24 },
  pair: { flexDirection: 'row', paddingTop: 16, paddingHorizontal: 20, paddingBottom: 18 },
  half: { flex: 1 },
  label: { fontFamily: TEXT, fontSize: 13, fontWeight: '500' },
  // WebKit sets a figure 3.6 lower in its line of 30 than iOS does, and its label's line 1.3 taller.
  num: { fontFamily: DISPLAY, fontSize: 30, fontWeight: '700', letterSpacing: -0.9, lineHeight: 30, marginTop: 4, paddingTop: 3.6, marginBottom: -2.3, fontVariant: ['tabular-nums'] },
  small: { fontFamily: DISPLAY, fontSize: 20, fontWeight: '700', letterSpacing: -0.6, lineHeight: 22, marginTop: 4, fontVariant: ['tabular-nums'] },
  guard: { padding: 16, paddingHorizontal: 20 },
  guardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 1.3 },
  guardPace: { fontFamily: DISPLAY, fontSize: 22, fontWeight: '700', letterSpacing: -0.66, fontVariant: ['tabular-nums'] },
  band: { marginTop: 24 },
  bar: { flexDirection: 'row', height: 12, borderRadius: 999, overflow: 'hidden' },
  // A mark's words are centred on its place: a box 60 wide, pulled 30 to the left.
  bandMark: { position: 'absolute', top: -18, width: 60, marginLeft: -30, alignItems: 'center' },
  bandText: { fontFamily: TEXT, fontSize: 11, fontWeight: '700', fontVariant: ['tabular-nums'] },
  tick: { position: 'absolute', top: -3, width: 2, height: 18, marginLeft: -1 },
  dot: { position: 'absolute', top: -5, width: 22, height: 22, marginLeft: -11, borderRadius: 11, borderWidth: 4 },
  bandWords: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  bandWord: { fontFamily: TEXT, fontSize: 12, fontWeight: '700' },
  line: { fontFamily: TEXT, fontSize: 15, lineHeight: 21 },
  guardLine: { marginTop: 9.3 },
  totals: { padding: 16, paddingHorizontal: 20 },
  totalsTitle: { fontFamily: DISPLAY, fontSize: 16, fontWeight: '700' },
  totalsNote: { marginTop: 6 },
  splits: { paddingTop: 14, paddingHorizontal: 20, paddingBottom: 8 },
  cols: { flexDirection: 'row', alignItems: 'center' },
  colsHead: { paddingBottom: 9.4 },
  col1: { flex: 1.1 },
  col2: { flex: 1 },
  col3: { flex: 1, textAlign: 'right' },
  colHead: { fontFamily: TEXT, fontSize: 12, fontWeight: '700' },
  row: { marginHorizontal: -10, paddingHorizontal: 10, borderRadius: 14 },
  rowCols: { minHeight: 48 },
  rowName: { flexDirection: 'row', alignItems: 'center' },
  rowText: { fontFamily: DISPLAY, fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] },
  rowClimb: { fontFamily: TEXT, fontSize: 13, fontWeight: '500' },
  rowVs: { fontFamily: DISPLAY, fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] },
  pulse: { width: 9, height: 9, borderRadius: 4.5, marginRight: 8 },
  progress: { height: 4, marginTop: -6, marginBottom: 10, borderRadius: 999, overflow: 'hidden' },
  // WebKit lays this line a point lower and a point taller than iOS does.
  noSplits: { fontFamily: TEXT, fontSize: 15, paddingTop: 11, paddingBottom: 15.1 },
  effort: { paddingTop: 16, paddingHorizontal: 20, paddingBottom: 19.4 },
  effortHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  effortTitle: { fontFamily: DISPLAY, fontSize: 17, fontWeight: '700' },
  effortValue: { fontFamily: DISPLAY, fontSize: 22, fontWeight: '700' },
  // The hand log's slider is 40 tall for the thumb; WebKit's range input takes 24 of the card, so the rest overlaps.
  sliderRow: { flexDirection: 'row', marginTop: -9, marginBottom: -7 },
  effortEnds: { flexDirection: 'row', justifyContent: 'space-between' },
  effortEnd: { fontFamily: TEXT, fontSize: 12, fontWeight: '700' },
  coach: { marginTop: 12, marginHorizontal: 4 },
  foot: { paddingTop: 10, paddingHorizontal: 20 },
  buttons: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  prime: { flex: 1, height: 56, borderRadius: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  primeText: { fontFamily: DISPLAY, fontSize: 19, fontWeight: '700' },
  saveText: { fontSize: 17 },
  ghost: { flex: 1, height: 56, borderRadius: 28, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  ghostText: { fontFamily: DISPLAY, fontSize: 18, fontWeight: '700' },
  shareText: { fontSize: 16 },
  quiet: { height: 56, paddingHorizontal: 8, justifyContent: 'center' },
  quietText: { fontFamily: DISPLAY, fontSize: 16, fontWeight: '700' },
  // Ran without the phone? as the test bench's screen drew it from a run card: centred, at least 44 tall, underlined.
  nophone: { alignSelf: 'center', minHeight: 44, paddingVertical: 10, paddingHorizontal: 4, justifyContent: 'center' },
  nophoneText: { fontFamily: TEXT, fontSize: 14, fontWeight: '700', textDecorationLine: 'underline' },
});
