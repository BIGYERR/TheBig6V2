// The live bar (MIGRATION.md phase 4; D272 P-RECORDRUN Amendment 4, docs/decisions/gps-recording.md), drawn as THE
// MOCKUP's Live bar demo draws it Above tabs and Quiet (https://claude.ai/artifact/1km7jKQuQTDrdVQ71roHaH): a pill
// floating over the tab bar, on every tab, while a run is going with the recorder minimized. On the left the dot,
// or the pause mark, the state word and the run's name; on the right the moving time and a chevron. The whole bar is
// the button, and opens the recorder. Its words, its numbers and its place are live-run.ts; App.tsx holds the run.
//
// The bar takes the tab bar's own ground, edge and shadow, so it reads as the tab bar's sibling by day and by night.
// The dot is the only orange on it. It comes in from 8 below and clear, and the dot pulses; under Reduce Motion it
// does neither.
//
// The clock here is the recorder's own: the wall clock over the file's marks (core's gpsSummary). The bar and the
// run card's button read one second between them, so the two never show different times.
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { Pressable } from '../press-feel/Pressable';
import Svg, { Path, Rect } from 'react-native-svg';

import type { GpsLine } from '@ia/core';

import { DISPLAY, type Palette } from '../theme';
import { type CardPlaces, LIVE_BAR, type LiveRun, backToRun, liveBarView } from './live-run';

// ── What the app tells every screen of a run going ──
/**
 * The room the bar takes under a tab's content (0 with no bar), the run going with the recorder minimized, for its
 * card's button, where This Week answers for the run card it shows, and the recorder's way to say, as it starts to
 * close, whether its run is still going: its lines, or null.
 */
export interface LiveShell { room: number; live: LiveRun | null; places: CardPlaces; going: (lines: readonly GpsLine[] | null) => void }
export const LiveContext = createContext<LiveShell>({ room: 0, live: null, places: { ask: null }, going: () => {} });

/** The room the live bar takes over the tab bar now: 64 while it shows, else 0. */
export function useBarRoom(): number {
  return useContext(LiveContext).room;
}

/** That room, at the foot of a tab's scroll: the last line of the tab clears the bar as it clears the tab bar. */
export function BarSpace() {
  const room = useBarRoom();
  return room > 0 ? <View testID="bar-space" style={{ height: room }} /> : null;
}

// ── The second: one clock for the bar and the card's button ──
let heard: ((now: number) => void)[] = [];
let beat: ReturnType<typeof setInterval> | null = null;

/** The wall clock, read again each second while anything on the screen shows a run's time. */
export function useSecond(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    heard = [...heard, setNow];
    if (!beat) beat = setInterval(() => { const t = Date.now(); heard.forEach((hear) => hear(t)); }, 1000);
    setNow(Date.now());
    return () => {
      heard = heard.filter((hear) => hear !== setNow);
      if (!heard.length && beat) { clearInterval(beat); beat = null; }
    };
  }, []);
  return now;
}

/** The run card's button while its run is going: "Back to your run · 12:34", the time the bar's own. `or` when the run is over. */
export function BackToRun({ marks, or }: { marks: readonly GpsLine[]; or: string }) {
  const now = useSecond();
  return <>{backToRun(marks, now) ?? or}</>;
}

export function LiveBar({ palette: p, live, calm, bottom, onOpen }: {
  palette: Palette;
  /** The run going: its name and its marks. */
  live: LiveRun;
  /** Reduce Motion: no entry and no pulse. */
  calm: boolean;
  /** The bar's foot above the screen's foot (live-run.ts barBottom). */
  bottom: number;
  /** A tap: the recorder opens out of the bar. */
  onOpen: () => void;
}) {
  const now = useSecond();
  // In from 8 below and clear, once: the bar is made when the recorder's close has ended.
  const shown = useRef(new Animated.Value(calm ? 1 : 0)).current;
  useEffect(() => {
    if (calm) { shown.setValue(1); return; }
    Animated.timing(shown, { toValue: 1, duration: LIVE_BAR.inMs, easing: Easing.bezier(...LIVE_BAR.inEase), useNativeDriver: true }).start();
  }, [calm, shown]);
  const view = liveBarView(live, now);
  if (!view) return null;
  return (
    <Animated.View testID="live-bar-wrap" style={[s.wrap, { bottom, opacity: shown, transform: [{ translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [LIVE_BAR.inFrom, 0] }) }] }]}>
      <Pressable testID="live-bar" accessibilityRole="button" accessibilityLabel={view.label} onPress={onOpen}
        style={({ pressed }) => [s.bar, { backgroundColor: p.nav, borderColor: p.navEdge }, pressed && s.pressed]}>
        <View style={s.left}>
          {view.paused ? <PauseMark color={p.muted} /> : <Dot color={p.signal} calm={calm} />}
          <Text testID="live-bar-word" numberOfLines={1} style={[s.word, { color: p.text }]}>{view.word}</Text>
          <Text testID="live-bar-name" numberOfLines={1} ellipsizeMode="tail" style={[s.name, { color: p.muted }]}>{view.name}</Text>
        </View>
        <View style={s.right}>
          <Text testID="live-bar-time" style={[s.time, { color: p.text }]}>{view.time}</Text>
          <Svg width={8} height={13} viewBox="0 0 8 13" fill="none" stroke={p.muted} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><Path d="M1.5 1.5l5 5-5 5" /></Svg>
        </View>
      </Pressable>
    </Animated.View>
  );
}

/** The dot: signal, 9 across, to 35% and back every 1.2 s, eased in and out each way. Still under Reduce Motion. */
function Dot({ color, calm }: { color: string; calm: boolean }) {
  const lit = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (calm) { lit.setValue(1); return; }
    const half = LIVE_BAR.pulseMs / 2, ease = Easing.inOut(Easing.ease);
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(lit, { toValue: LIVE_BAR.pulseTo, duration: half, easing: ease, useNativeDriver: true }),
      Animated.timing(lit, { toValue: 1, duration: half, easing: ease, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [calm, lit]);
  return <Animated.View testID="live-bar-dot" style={[s.dot, { backgroundColor: color, opacity: lit }]} />;
}

/** Paused: two bars 3 by 11, 3 apart, in place of the dot. */
function PauseMark({ color }: { color: string }) {
  return (
    <Svg testID="live-bar-pause" width={9} height={11} viewBox="0 0 9 11">
      <Rect x={0} y={0} width={3} height={11} rx={1} fill={color} /><Rect x={6} y={0} width={3} height={11} rx={1} fill={color} />
    </Svg>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', left: LIVE_BAR.side, right: LIVE_BAR.side },
  // The tab bar's own ground, edge and shadow (App.tsx tabbar). The edge is inside the 52, so the padding gives it up.
  bar: {
    height: LIVE_BAR.height, borderRadius: LIVE_BAR.radius, borderWidth: 1, boxShadow: '0 10px 30px rgba(0,0,0,0.18)',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: LIVE_BAR.between,
    paddingLeft: LIVE_BAR.padLeft - 1, paddingRight: LIVE_BAR.padRight - 1,
  },
  pressed: { transform: [{ scale: LIVE_BAR.press }] },
  left: { flexDirection: 'row', alignItems: 'center', gap: LIVE_BAR.gap, flexShrink: 1, minWidth: 0 },
  right: { flexDirection: 'row', alignItems: 'center', gap: LIVE_BAR.timeGap, flexShrink: 0 },
  dot: { width: LIVE_BAR.dot, height: LIVE_BAR.dot, borderRadius: LIVE_BAR.dot / 2 },
  // The board's 700, 600 and 800 are all this face's Bold (ThisWeek.tsx has the note): the name is told apart by its colour.
  word: { fontFamily: DISPLAY, fontSize: 15, fontWeight: '700' },
  name: { fontFamily: DISPLAY, fontSize: 15, fontWeight: '700', flexShrink: 1 },
  time: { fontFamily: DISPLAY, fontSize: 17, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
