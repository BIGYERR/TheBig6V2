// The recorder opened out of the live bar (D272 P-RECORDRUN Amendment 4, docs/decisions/gps-recording.md): "A tap
// opens the recorder out of the bar with Amendment 2's numbers (lifts 168 ms, opens 420 ms) and no card copy", and
// "Minimize closes the recorder into the run card (Amendment 2) and brings the bar in again".
//
// It is RecordOpening.tsx, the recorder a run card opens, with two differences. It opens out of the bar's own box,
// on the bar's ground and corners, with no copy drawn over it. And where it closes is asked as it closes: into the
// run's card, under a copy of it, when This Week shows that card, and otherwise where it opened, the bar's place
// (another tab, another day or week, the card scrolled off the screen). Save, Delete and Back from a summary close
// the same way, and what follows them lands once it has closed.
//
// The layers and their motion are the deck's own (deck/DeckOpening.tsx, whose notes say why each part moves as it
// does; deck/grow-motion.ts has every number): the tab under it shrunk to 96% where it is This Week, a black scrim,
// the frame that cuts the recorder off at its place and opens to the whole screen, and the recorder inside it,
// drawn once and not again as the motion goes from stage to stage. Under Reduce Motion it opens and closes at once.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View, useWindowDimensions } from 'react-native';

import { GROW_LAYOUT, GROW_START, GROW_STILL, type GrowBox, type GrowPart, type GrowStep, growCurve, growPlan } from '../deck/grow-motion';
import type { StateStore } from '@ia/core/engine/state-store.ts';

import type { Palette } from '../theme';
import { Card } from '../this-week/ThisWeek';
import type { AppGps } from './gps-bridge';
import { type RecordPlace, placeFrames } from './live-run';
import type { RecordFrom } from './recorder-screen';
import type { RecordAfter } from './recording-rules';
import { RecordingScreen } from './RecordingScreen';

/** Opening (drawn at the bar's place, lifting, opening), open, or closing. */
type Stage = 'opening' | 'open' | 'out';
const PARTS: readonly GrowPart[] = ['frame', 'shut', 'scrim', 'week', 'copyFade', 'copyScale', 'copyFill', 'deckFade', 'deckScale'];

/** A colour with no strength, to fade a fill in from: '#242424' as 'rgba(36,36,36,0)'. */
const clear = (hex: string): string => { const n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',0)'; };

export function BarOpening({ palette: p, gps, store, rec, box, into, calm, under, onClose, onAfter }: {
  palette: Palette;
  gps: AppGps;
  /** This app's own store: the run's day is kept there, and Save writes the day's log to it. */
  store: StateStore;
  /** The run going: its day's words, its workout, and its day. */
  rec: RecordFrom;
  /** The live bar's own box, which the recorder opens out of. */
  box: GrowBox;
  /** Asked as it closes: the run's card where This Week shows it now, or none, and it closes where it opened. */
  into: (done: (to: RecordPlace | null) => void) => void;
  calm: boolean;
  /** This Week's size under the recorder, which the app wears on This Week: 1, and 0.96 while it is open. */
  under: Animated.Value;
  /** The recorder has closed: the app takes it away, and the bar comes in again when the run is still going. */
  onClose: () => void;
  /** Saved or deleted, and closed: the toast, and the day whose log was saved. */
  onAfter: (after: RecordAfter) => void;
}) {
  const { width: vw, height: vh } = useWindowDimensions();
  // Settled as the recorder opens: it either plays the motion or it does not, for as long as it is open.
  const [moves] = useState(!calm);
  const [stage, setStage] = useState<Stage>(moves ? 'opening' : 'open');
  const stageNow = useRef(stage);
  stageNow.current = stage;
  // Where it stands closed: the bar's place, until it is told of the run's card as it closes.
  const [place, setPlace] = useState<RecordPlace>({ box, card: null });
  const v = useRef(Object.fromEntries(PARTS.filter((k) => k !== 'week').map((k) => [k, new Animated.Value((moves ? GROW_START : GROW_STILL)[k])])) as Record<GrowPart, Animated.Value>).current;
  v.week = under;
  const run = (steps: GrowStep[], then: () => void): void => {
    Animated.parallel(steps.map((s) => Animated.timing(v[s.part], {
      toValue: s.to, duration: s.ms, delay: s.delay, easing: Easing.bezier(...growCurve(s.ease)), useNativeDriver: !GROW_LAYOUT.includes(s.part),
    }))).start(then);
  };

  // Drawn first: once the frame is on the screen, two frames, or 64 ms when frames are held back. Then the lift, then the open.
  const started = useRef(false);
  const waits = useRef<{ frame: number; held: ReturnType<typeof setTimeout> } | null>(null);
  useEffect(() => () => { if (waits.current) { cancelAnimationFrame(waits.current.frame); clearTimeout(waits.current.held); } }, []);
  const drawn = (): void => {
    if (!moves || waits.current) return;
    const plan = growPlan();
    const lift = (): void => {
      if (started.current) return;
      started.current = true;
      run(plan.lift, () => run(plan.open, () => setStage('open')));
    };
    waits.current = { frame: requestAnimationFrame(() => requestAnimationFrame(lift)), held: setTimeout(lift, 64) };
  };

  /** Every way out closes the same way: where it closes is asked, the opening is played back to there, then the app's turn, then what follows. */
  const leaving = useRef(false);
  const close = (then?: () => void): void => {
    if (stageNow.current !== 'open' || leaving.current) return;
    leaving.current = true;
    const done = (): void => { onClose(); if (then) then(); };
    if (!moves) { done(); return; }
    into((to) => {
      if (to) setPlace(to);
      setStage('out');
      run(growPlan().close, done);
    });
  };

  // The recorder, drawn once: its ways out go by the close as it stands now. Ran without the phone? is offered
  // before Start alone, and a run opened from the bar is going, so its way out only closes.
  const way = useRef({ close, onAfter });
  way.current = { close, onAfter };
  const body = useMemo(() => (
    <RecordingScreen palette={p} gps={gps} store={store} rec={rec} calm={calm}
      onClose={() => way.current.close()}
      onLeave={(after) => way.current.close(() => way.current.onAfter(after))}
      onHandLog={() => way.current.close()} />
  ), [p, gps, store, rec, calm]);
  if (!moves) {
    return <View testID="bar-opening" style={[StyleSheet.absoluteFill, { backgroundColor: p.bg }]}>{body}</View>;
  }

  const f = placeFrames(place, vw, vh);
  // A card's ground, or the bar's own, which is the tab bar's.
  const ground = place.card ? p.surface : p.nav;
  // The frame: by the lift and the open while it opens and while it is open, by the close once it shuts.
  const shut = stage === 'out';
  const at = (card: number, lifted: number, full: number) => (shut
    ? v.shut.interpolate({ inputRange: [0, 1], outputRange: [full, card] })
    : v.frame.interpolate({ inputRange: [0, 1, 2], outputRange: [card, lifted, full] }));
  const fill = shut
    ? v.shut.interpolate({ inputRange: [0, 1], outputRange: [p.bg, ground] })
    : v.frame.interpolate({ inputRange: [0, 1, 2], outputRange: [ground, p.surface2, p.bg] });
  return (
    <View testID="bar-opening" style={StyleSheet.absoluteFill}>
      <Animated.View testID="bar-opening-scrim" pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#000000', opacity: v.scrim }]} />
      <Animated.View testID="bar-opening-frame" onLayout={drawn} style={{ position: 'absolute', overflow: 'hidden', top: at(f.card.t, f.lifted.t, 0), left: at(f.card.l, f.lifted.l, 0), width: at(f.card.w, f.lifted.w, vw), height: at(f.card.h, f.lifted.h, vh), borderRadius: at(f.card.r, f.lifted.r, 0), backgroundColor: fill }}>
        {/* The recorder holds still on the screen while the frame moves over it. */}
        <Animated.View style={{ position: 'absolute', top: at(-f.card.t, -f.lifted.t, 0), left: at(-f.card.l, -f.lifted.l, 0), width: vw, height: vh }}>
          <Animated.View pointerEvents={stage === 'open' ? 'auto' : 'none'} style={[StyleSheet.absoluteFill, { opacity: v.deckFade, transform: [{ scale: v.deckScale }] }]}>
            {body}
          </Animated.View>
        </Animated.View>
      </Animated.View>
      {/* No copy as it opens out of the bar; closing into the run's card, the card's own copy, as the card's recorder draws it. */}
      {stage === 'out' && place.card && (
        <Animated.View testID="bar-opening-ghost" pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: place.box.t, left: place.box.l, width: place.box.w, height: place.box.h, borderRadius: 24, overflow: 'hidden', opacity: v.copyFade, transform: [{ scale: v.copyScale }] }}>
          <Animated.View style={{ flex: 1, backgroundColor: v.copyFill.interpolate({ inputRange: [0, 1, 2], outputRange: [clear(p.surface2), p.surface2, p.surface] }) }}>
            <Card k={place.card} p={p} copy />
          </Animated.View>
        </Animated.View>
      )}
    </View>
  );
}
