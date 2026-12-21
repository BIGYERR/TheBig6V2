// This Week in the Expo app (MIGRATION.md phase 2, session 4), read only. The screen is today's (D276 P-WEEKSCREEN,
// docs/decisions/this-week.md): the week titles in a strip of their own, 240 apart, the launch's glide to the title
// in view (D279); the race row or the Program start box, and the phase pill; the day strip, Sunday first; the picked
// day's run and lift cards (D272, D278) with their Skip pills as stored (D284); the rest card, the tip, the Wildcard
// tag and the tiles. What it shows comes from week-screen.ts (today's own model over the stored state); the sizes,
// weights, gaps and colours are today's computed styles, read off the Angular screen at 402 wide.
//
// A tap on a week title or on a day changes what is shown, not what is stored. The Skip pill writes (D284, the page's
// skipPart, week-screen.ts): the part skipped or put back in this app's own store, with D284's motion. The rest card's
// links open the rest day sheet (rest-sheet/RestSheet.tsx). Hurt?, Traveling?, the chips of the changes still live
// (change-sheet/ChangeChips.tsx: I'm back, the ✕, the check in), the race date and Program Start are handed up to
// the app as asks (WeekAsk), which draws their sheets over the screen and writes to this app's own store. Random
// Workout's button carries its counter, read from the store at each draw, and asks the app for its sheet.
import { type ComponentRef, createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Pressable } from '../press-feel/Pressable';
import { SINK } from '../press-feel/press';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { StateStore } from '@ia/core/engine/state-store.ts';

import { DISPLAY, type Palette, TEXT } from '../theme';
import { Bag, Calendar, Check, CoreIcon, Cross, Die, Dumbbell, DumbbellMoving, Fade, Flag, Glow, Play, RecDot, Runner, WildcardMark } from './marks';
import type { CardioRx } from '../day-detail/cardio-card-model';
import { type CardioOnly, cardRoute, recordWorkout } from '../day-detail/cardio-sheet-model';
import { type SheetOpen, type SheetProgram, sheetView } from '../day-detail/sheet-screen';
import { ChangeChips } from '../change-sheet/ChangeChips';
import { type OverlayProgram, overlayChips } from '../change-sheet/overlay-readers';
import { type DayInHand, type DeckOpen, type DeckProgram, deckView, openedDay } from '../deck/deck-screen';
import { type RandProgram, randCounter } from '../random-workout/random-screen';
import type { GrowBox } from '../deck/grow-motion';
import type { RestAsk, RestProgram } from '../rest-sheet/rest-sheet-model';
import { BackToRun, LiveContext } from '../run-recorder/LiveBar';
import { FromWatch } from '../watch-import/FromWatch';
import { WatchInvite } from '../watch-import/WatchInvite';
import { goingOn } from '../run-recorder/live-run';
import type { GpsLine } from '../run-recorder/run-recorder-model';
import type { RecordFrom } from '../run-recorder/recorder-screen';
import { currentWeek } from './week-readers';
import { BLANK, PLAN_CHANGE_FAILED, type ScreenProgram, drawWeek, launch, launchTitle, midnight, pillArrow, pillParts, reopenLiftPart, skipPart, tokenOf } from './week-screen';
import { BREAK_MS, BUSY_MS, BUTTON_WINDOW_MS, type ButtonMove, CARD_MS, DIM, EASE, EASE_OUT, type Look, MOVE, POP, POP_OUT, POP_SETTLE, SHRINK, buttonTurn, lookHeight, sampled } from './skip-motion';
import { type StripClock, type StripEl, StripPlacer } from './week-strip';
import { type Column, type DayCard, type DaysView, TITLE_W, type WeekView } from './week-view-model';

/** The window's frames and timers, for the strip's placer (week-view.ts CLOCK). */
const CLOCK: StripClock = {
  frame: (fn) => requestAnimationFrame(fn),
  cancelFrame: (id) => cancelAnimationFrame(id),
  after: (ms, fn) => setTimeout(fn, ms) as unknown as number,
  cancelAfter: (id) => clearTimeout(id),
  now: () => performance.now(),
};

/** The strip's right inset, as the web's (week-view.css .tw-strip). */
const STRIP_PAD = 150;
/** Room under the last card for the floating tab bar (look.css .screen.with-tabbar). */
const TAB_ROOM = 96;

type Tint = keyof Pick<Palette, 'run' | 'bike' | 'swim' | 'lift' | 'signal' | 'dim'>;

/**
 * What the screen holds for the app between draws: the program in hand (today's activeProg), and the program week
 * the screen itself last wrote (a title picked, a day opened; week-view.ts ownWeek), null before the first draw.
 */
export interface WeekHand {
  prog: ScreenProgram | null; own: number | null;
  /**
   * Where the wizard lands (wizard/wizard-screen.ts landingTitle), set by the app before it shows this screen after
   * Generate and taken by the screen's first draw: the title to show (null for the launch's own) and the week the
   * screen then holds as its own.
   */
  land?: { pick: number | null; own: number } | null;
}
/** A tap the app answers: Hurt?, Traveling?, Random Workout, a chip's I'm back or ✕, the check in's answer, a date box of the row. */
export type WeekAsk =
  | { kind: 'hurt' } | { kind: 'travel' } | { kind: 'random' }
  | { kind: 'back'; id: string } | { kind: 'remove'; id: string } | { kind: 'answer'; id: string; ans: 'better' | 'same' | 'worse' }
  | { kind: 'date'; which: 'race' | 'start'; value: string };

export function ThisWeek({ palette: p, store, tick, held, hand, inHand, resets, onAsk, onDeck, onSheet, onRecord, onRest, onLaunch }: {
  palette: Palette; store: StateStore; tick: number;
  /** The program Make the change handed back since the launch, to hold in place of the launch's own; null for none. */
  held: DeckProgram | null;
  /** The program in hand and the screen's own week, kept where the app can read them. */
  hand: WeekHand;
  /** What a day's open leaves behind for the app's life (the day, the unit, the stale warning), set here as a day opens. */
  inHand: DayInHand;
  /** Counts the dates set that send the title back to the one holding today (week-dates/week-dates.ts titleAfterDate). */
  resets: number;
  onAsk: (ask: WeekAsk) => void;
  /** Start lift, Start session: the day as a deck, and the card it opens out of (call 16) when its place is known. */
  onDeck: (deck: DeckOpen, from: DeckFrom | null) => void;
  /** Reopen on a done lift, and Start where the day opens no deck: the day's session sheet (D278 item 4; deck.ts open()). */
  onSheet: (sheet: SheetOpen) => void;
  /**
   * Record run (D272 item 6): the recorder, and the run card it opens out of (Amendment 2) when its place is known.
   * Null where the build holds no GPS module: no Record run is offered and the card's button is the hand log, as
   * today's page has it in a browser.
   */
  onRecord: ((rec: RecordFrom, from: DeckFrom | null) => void) | null;
  /** Training anyway?, Log cardio, Edit cardio: the rest day sheet on that view. */
  onRest: (ask: RestAsk) => void;
  /** Each launch, with the program it handed back: the app raises the day-after reminder 600 ms on (bug-report-init.ts). */
  onLaunch: (prog: DeckProgram | null) => void;
}) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  // ── What is shown: the program a launch hands back, the title in view, the day picked in each title ──
  // One launch when the screen mounts and one on each return to it (a backup may have been loaded on Bugs), as
  // today's app makes one at boot: the rebuild is about 55 ms under Hermes on the simulator.
  const launched = useMemo(() => launch(store, Date.now()), [store, tick]);
  const prog = held && launched.prog && held.id === launched.prog.id ? (held as unknown as typeof launched.prog) : launched.prog;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { onLaunch(launched.prog as unknown as DeckProgram | null); }, [launched]);
  // After Generate the screen opens where the wizard lands (the page's currentWeek set to 1 from outside the screen).
  const land = useRef(hand.land || null).current;
  const [shownPick, setShown] = useState<number | null>(land ? land.pick : null);
  const picks = useRef(new Map<number, number>());
  const [, redraw] = useState(0);
  const progId = prog ? prog.id : null;
  const lastProg = useRef<string | null>(null);
  const placed = useRef(false);
  if (lastProg.current !== progId) {
    // Another program (a backup loaded): the launch's own title and picks again, and the strip placed anew.
    lastProg.current = progId;
    picks.current.clear();
    placed.current = false;
    hand.own = null;
    if (shownPick !== null && !hand.land) setShown(null);
  }
  hand.prog = prog;
  if (hand.land && prog) { hand.own = hand.land.own; hand.land = null; }
  // The title in view is the launch's own until one is picked; the day picked in each title is kept under its number.
  // Record run is offered where the build holds the recorder, as on today's iOS app (D272 item 6).
  const now = new Date();
  const shownNow = prog ? (shownPick === null ? launchTitle(prog, now) : shownPick) : 1;
  const screen = prog ? drawWeek(store, prog, now, { shown: shownNow, picked: picks.current.get(shownNow) ?? null }, !!onRecord) : null;
  const shown = screen ? screen.shown : 1;
  const view: WeekView = screen ? screen.view : BLANK;
  // The week the screen holds as its own starts as the one holding today (the page's currentWeek at a launch).
  if (prog && hand.own === null) hand.own = currentWeek(prog, midnight(now));

  // ── The week titles: the strip, its launch glide (D279) and where it settles ──
  const strip = useRef<ComponentRef<typeof ScrollView>>(null);
  const left = useRef(0);
  const box = useRef({ w: 0, content: 0 });
  const [lit, setLit] = useState<number | null>(null);
  const calm = useRef(false);
  const placer = useRef<StripPlacer | null>(null);
  if (!placer.current) placer.current = new StripPlacer(CLOCK, (n) => setLit(n));
  const el = useRef<StripEl | null>(null);
  if (!el.current) {
    el.current = {
      get clientWidth() { return box.current.w; },
      get scrollWidth() { return box.current.content; },
      get scrollLeft() { return left.current; },
      set scrollLeft(x: number) {
        const end = Math.max(0, box.current.content - box.current.w);
        left.current = Math.min(end, Math.max(0, x));
        strip.current?.scrollTo({ x: left.current, animated: false });
      },
      // The web lifts the strip's scroll snap while it glides. Here the glide moves the strip itself, and the snap
      // only acts on a finger's swipe, so there is nothing to lift.
      style: { scrollSnapType: '' },
    };
  }
  // The strip is placed once per program, as soon as it has a width, its titles and the phone's motion setting.
  const shownRef = useRef(shown);
  shownRef.current = shown;
  const hasProg = useRef(false);
  hasProg.current = !!screen;
  const motionKnown = useRef(false);
  const place = useCallback(() => {
    if (placed.current || !motionKnown.current || !hasProg.current || box.current.w <= 0 || box.current.content <= box.current.w) return;
    placed.current = true;
    placer.current!.place(el.current!, shownRef.current, calm.current);
  }, []);
  useEffect(() => {
    let live = true;
    const known = (on: boolean): void => { if (live) { calm.current = on; motionKnown.current = true; place(); } };
    AccessibilityInfo.isReduceMotionEnabled().then(known, () => known(false));
    return () => { live = false; placer.current?.cancel(); };
  }, [place]);
  // A date set from outside the screen's own week: the title holding today again, and the strip placed anew.
  const [placeTick, setPlaceTick] = useState(0);
  useEffect(() => {
    if (!resets) return;
    placed.current = false;
    setShown(null);
    setPlaceTick((n) => n + 1);
  }, [resets]);
  useEffect(() => { place(); }, [place, progId, placeTick]);

  const titleCount = view.titles.length;
  const stripEnd = Math.max(0, titleCount * TITLE_W + STRIP_PAD - width);
  const snaps = useMemo(() => Array.from({ length: titleCount }, (_, i) => Math.min(i * TITLE_W, stripEnd)), [titleCount, stripEnd]);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toTitle = useCallback((n: number, scroll: boolean) => {
    if (!screen) return;
    const t = Math.min(Math.max(1, n), screen.totalWeeks + 1);
    if (scroll) {
      const x = Math.min(stripEnd, (t - 1) * TITLE_W);
      left.current = x;
      strip.current?.scrollTo({ x, animated: !calm.current });
    }
    if (t !== shown) { setShown(t); hand.own = Math.min(t, screen.totalWeeks); }
  }, [screen, shown, stripEnd, hand]);
  /** Where the strip settles is the week: round(left / 240) + 1, once the scroll has stopped (week-view.ts settle). */
  const scrolled = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (placer.current!.busy) return;
    left.current = e.nativeEvent.contentOffset.x;
    if (settleTimer.current) clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => {
      settleTimer.current = null;
      const n = Math.round(left.current / TITLE_W) + 1;
      if (n !== shown) toTitle(n, false);
    }, 120);
  }, [shown, toTitle]);
  useEffect(() => () => { if (settleTimer.current) clearTimeout(settleTimer.current); }, []);
  const isOn = (t: { n: number; active: boolean }): boolean => (lit === null ? t.active : lit === t.n);

  const pickDay = (col: number): void => {
    picks.current.set(shown, col);
    redraw((n) => n + 1);
  };
  // The Skip pill (D284): the part skipped or put back, as the page's skipPart, and the screen drawn again from the store.
  const skipAt = useRef(-Infinity);
  const skipTap = (k: DayCard): void => {
    if (!prog) return;
    skipAt.current = performance.now();
    skipPart(store, prog, k.week, k.key, k.kind, Date.now());
    redraw((n) => n + 1);
  };
  // Reopen on a lift done on its own mark (D302 Amendment 1): the mark off, and the screen drawn again from the store.
  const liftBack = (week: number, key: string): void => {
    if (!prog) return;
    reopenLiftPart(store, prog, week, key, Date.now());
    redraw((n) => n + 1);
  };

  // ── The draw ──
  const [headH, setHeadH] = useState(0);
  const [stripH, setStripH] = useState(0);
  const pill = pillParts(view.pill.html);
  // The day's session sheet: whole (week-view.ts openDay), or one cardio alone (openCardio, D278 item 3).
  const openSheet = (week: number, key: string, only: CardioOnly | null = null): void => {
    if (!prog) return;
    hand.own = week;
    const grid = prog as unknown as SheetProgram;
    const view = sheetView(store, grid, week, key, Date.now(), inHand);
    if (view) onSheet({ prog: grid, week, dayKey: key, view, only });
  };
  // Record run: D267's recorder, grown out of the run card (D272 Amendment 2), the run's workout above the clock
  // (D278), and the run's own sheet behind Ran without the phone? (week-view.ts record(), and its openDay).
  const record = (week: number, key: string, head: CardioOnly, from: DeckFrom | null): void => {
    if (!prog || !onRecord) return;
    const weeks = (prog as unknown as { weeks?: Record<number, Record<string, { cardio?: CardioRx | null } | null> | undefined> }).weeks;
    const day = weeks && weeks[week] ? weeks[week]![key] : null;
    onRecord({ week, key, over: head.over, title: head.title, workout: recordWorkout(day), handLog: () => openSheet(week, key, head), prog: prog as unknown as DeckProgram, cardio: (day && day.cardio) || null }, from);
  };
  // Start lift, Start session: the day opened as a deck, or as its session sheet where today's app opens that instead
  // (a day whose only card is its cool down; deck.ts open()).
  const startDeck = (week: number, key: string, from: DeckFrom | null): void => {
    if (!prog) return;
    hand.own = week;
    const grid = prog as unknown as DeckProgram;
    const warn = openedDay(inHand, grid, key);
    const view = deckView(store, grid, week, key, Date.now(), warn);
    if (view) onDeck({ prog: grid, week, dayKey: key, view, warn }, from); else openSheet(week, key);
  };

  // ── The run going with the recorder minimized (D272 item 3 and Amendment 4; run-recorder/live-run.ts) ──
  // The app tells the screen of it: the room under the cards grows by the live bar's 64, and the card of the run's
  // own day reads Back to your run with the time. The run card on the screen sets `runCard` as it draws, and the
  // app asks here for that card's place, so the recorder the bar opened closes into it. Any other day, or another
  // program, answers with none.
  const shell = useContext(LiveContext);
  const runCard = useRef<CardHold | null>(null);
  runCard.current = null;
  shell.places.ask = (run, done) => {
    const at = runCard.current;
    if (!at || progId !== run.prog || at.k.week !== run.week || at.k.key !== run.key) { done(null); return; }
    at.measure(done);
  };
  const places = shell.places;
  useEffect(() => () => { places.ask = null; }, [places]);
  const cardShell: CardShell = { hold: runCard, going: (k) => (k.kind === 'run' ? goingOn(shell.live, progId, k.week, k.key) : null) };
  // The Skip pill's tap and the phone's motion setting, handed to the cards beside the run's marks (D284).
  cardShell.skip = skipTap; cardShell.calm = calm.current;
  // When the last skip was written, so a button whose look that write changed plays its change (D284 Sunken).
  cardShell.skipAt = skipAt;

  const pillInk = view.pill.cls.includes('recovery');
  const pillWords = pillArrow(pill.text);
  const s = styles;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: p.bg }} contentContainerStyle={{ flexGrow: 1, paddingBottom: TAB_ROOM + shell.room + insets.bottom }} stickyHeaderIndices={[0]} showsVerticalScrollIndicator={false} bounces={false} overScrollMode="never">
      <View testID="week-header" onLayout={(e: LayoutChangeEvent) => setHeadH(e.nativeEvent.layout.height)} style={{ backgroundColor: p.bg, overflow: 'hidden' }}>
        <Glow width={width} height={headH} top={0} rgb={p.signalRgb} alpha={view.injuryWeek ? 0 : p.glowAlpha} />
        {view.injuryWeek && <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(' + p.redRgb + ',0.07)', borderTopWidth: 3, borderTopColor: p.red }]} />}
        <View style={{ paddingTop: insets.top, paddingBottom: 6 }}>
        <Text testID="week-overline" numberOfLines={1} style={[s.over, { color: p.muted }]}>{view.overline}</Text>
        <View style={s.titles} onLayout={(e: LayoutChangeEvent) => setStripH(e.nativeEvent.layout.height)}>
          <ScrollView
            ref={strip}
            testID="week-strip"
            horizontal
            showsHorizontalScrollIndicator={false}
            accessibilityLabel="Choose a week"
            decelerationRate="fast"
            snapToOffsets={snaps}
            scrollEventThrottle={16}
            onScroll={scrolled}
            onTouchStart={() => placer.current!.stop()}
            onLayout={(e: LayoutChangeEvent) => { box.current.w = e.nativeEvent.layout.width; place(); }}
            onContentSizeChange={(w: number) => { box.current.content = w; place(); }}
            contentContainerStyle={{ paddingRight: STRIP_PAD }}
          >
            {view.titles.map((t) => (
              <Pressable key={t.n} testID={'week-title-' + t.n} accessibilityRole="button" accessibilityState={{ selected: t.active }} onPress={() => toTitle(t.n, true)} style={s.title}>
                <Text numberOfLines={1} style={[s.titleText, { color: isOn(t) ? p.text : 'rgba(' + p.inkRgb + ',0.11)' }]}>{t.title}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <Fade width={STRIP_PAD} height={stripH} color={p.bg} />
          <Pressable testID="week-hurt" accessibilityRole="button" accessibilityLabel="Report or manage an injury" onPress={() => onAsk({ kind: 'hurt' })} style={({ pressed }) => [s.hurt, { top: Math.max(0, (stripH - 40) / 2), backgroundColor: p.bg, borderColor: view.hurt.injured ? p.red : p.border2 }, pressed && s.sunk]}>
            <Text style={[s.hurtText, { color: view.hurt.injured ? p.red : p.text }]}>{view.hurt.label}</Text>
          </Pressable>
        </View>
        </View>
      </View>

      {/* The days take what height is left, so Random Workout and Traveling? sit at the screen's foot on a short day. */}
      <View style={{ flexGrow: 1 }}>
        <Glow width={width} height={Math.max(0, 200 - headH)} top={headH} rgb={p.signalRgb} alpha={p.glowAlpha} />
        <View style={[s.row, view.injuryWeek && { backgroundColor: 'rgba(' + p.redRgb + ',0.07)' }]}>
          {view.row.kind === 'race' ? (
            <Pressable testID="week-race" accessibilityRole="button" accessibilityLabel="Race date" onPress={() => onAsk({ kind: 'date', which: 'race', value: view.row.iso })} style={s.race}>
              <Flag color={p.text} />
              <View style={s.raceStack}>
                <Text numberOfLines={1} style={[s.raceBig, { color: p.text }]}>{view.row.big}</Text>
                <Text numberOfLines={1} style={[s.raceSmall, { color: p.muted }]}>{view.row.small}</Text>
              </View>
            </Pressable>
          ) : (
            <Pressable testID="week-start" accessibilityRole="button" accessibilityLabel="Program start date" onPress={() => onAsk({ kind: 'date', which: 'start', value: view.row.iso })} style={s.start}>
              <Calendar color={p.accent} />
              <View style={s.startStack}>
                <Text style={[s.startLbl, { color: p.muted }]}>Program Start</Text>
                <Text numberOfLines={1} style={[s.startTxt, { color: view.row.shown ? p.text : p.muted, fontWeight: view.row.shown ? '700' : '500' }]}>{view.row.shown || 'Set date'}</Text>
              </View>
            </Pressable>
          )}
          {pill.text !== '' && (
            <View testID="week-pill" style={[s.pill, { borderColor: p.signal }, pillInk && { backgroundColor: p.accent }]}>
              {pill.icon && <CoreIcon xml={pill.icon} color={p.signal} />}
              <Text numberOfLines={1} style={[s.pillText, { color: p.signal }]}>
                {pillWords.arrow !== '' && <Text style={s.pillArrow}>{pillWords.arrow}</Text>}
                {pillWords.words}
              </Text>
            </View>
          )}
        </View>
        {launched.failures.overlay > 0 && (
          <Text testID="week-launch-failed" style={[s.failed, { color: p.muted }]}>{PLAN_CHANGE_FAILED}</Text>
        )}

        <WatchInvite palette={p} store={store} />
        <CardContext.Provider value={cardShell}>
        <View style={s.days}>
          {view.days && <Days d={view.days} p={p} onPick={pickDay} onStart={startDeck} onReopen={openSheet} onLiftBack={liftBack} onCardio={openSheet} onRecord={record} onRest={(week, key, view) => { if (prog) { hand.own = week; onRest({ prog: prog as unknown as RestProgram, week, dayKey: key, view }); } }} />}
        </View>
        </CardContext.Provider>

        <View style={s.settings}>
          <View style={s.actions}>
            <Pressable testID="week-random" accessibilityRole="button" onPress={() => onAsk({ kind: 'random' })} style={({ pressed }) => [s.action, { borderColor: p.border2 }, pressed && s.sunk]}>
              <Die color={p.signal} />
              <Text style={[s.actionText, s.randomText, { color: p.text }]}>Random Workout</Text>
              <Text testID="week-random-counter" style={[s.counter, { color: p.muted }]}>{randCounter(store, prog as unknown as RandProgram | null)}</Text>
            </Pressable>
            <Pressable testID="week-travel" accessibilityRole="button" onPress={() => onAsk({ kind: 'travel' })} style={({ pressed }) => [s.action, { borderColor: p.border2, justifyContent: 'center' }, pressed && s.sunk]}>
              <Bag color={p.text} />
              <Text style={[s.actionText, { color: p.text }]}>Traveling?</Text>
            </Pressable>
          </View>
          {/* The changes still live (renderOverlayChip), drawn at each draw of the screen, as the page fills its wrap. */}
          <ChangeChips palette={p} chips={overlayChips(prog as unknown as OverlayProgram | null, now.getTime())}
            onBack={(id) => onAsk({ kind: 'back', id })} onRemove={(id) => onAsk({ kind: 'remove', id })} onAnswer={(id, ans) => onAsk({ kind: 'answer', id, ans })} />
        </View>
      </View>
    </ScrollView>
  );
}

function Days({ d, p, onPick, onStart, onReopen, onLiftBack, onCardio, onRecord, onRest }: { d: DaysView; p: Palette; onPick: (col: number) => void; onStart: (week: number, key: string, from: DeckFrom | null) => void; onReopen: (week: number, key: string) => void; onLiftBack: (week: number, key: string) => void; onCardio: (week: number, key: string, sheet: CardioOnly) => void; onRecord: (week: number, key: string, head: CardioOnly, from: DeckFrom | null) => void; onRest: (week: number, key: string, view: 'move' | 'cardio') => void }) {
  const s = styles;
  const first = d.cards[0];
  return (
    <>
      <View testID="week-days" accessibilityLabel="Pick a day" style={[s.week, { backgroundColor: p.surface }]}>
        {d.strip.map((c, i) => <Col key={i} c={c} i={i} p={p} onPick={onPick} />)}
      </View>
      {d.cards.map((k) => <Card key={k.kind} k={k} p={p} when={first ? first.label : ''} onStart={onStart} onReopen={onReopen} onLiftBack={onLiftBack} onCardio={onCardio} onRecord={onRecord} />)}
      {d.rest && (
        <View testID="week-card-rest" style={[s.card, s.cardFirst, { backgroundColor: p.surface }]}>
          <View style={s.head}><Text numberOfLines={1} style={[s.label, { color: p.muted }]}>{d.rest.when}</Text></View>
          <Text style={[s.name, { color: p.text }]}>Rest day</Text>
          <Text style={[s.blurb, { color: p.muted }]}>Recovery is where the work sets in. Move easy, refuel, sleep.</Text>
          {d.rest.lines.map((l, i) => <Text key={i} style={[s.restLogged, { color: p.run }]}>{l}</Text>)}
          <View style={s.links}>
            {d.rest.anyway && <Text testID="rest-anyway" accessibilityRole="button" onPress={() => onRest(d.rest!.week, d.rest!.key, 'move')} style={[s.link, { color: p.muted, textDecorationColor: p.border2 }]}>Training anyway?</Text>}
            <Text testID="rest-log-link" accessibilityRole="button" onPress={() => onRest(d.rest!.week, d.rest!.key, 'cardio')} style={[s.link, { color: p.muted, textDecorationColor: p.border2 }]}>{d.rest.logLabel}</Text>
          </View>
        </View>
      )}
      {!first && !d.rest && (
        <View style={[s.card, s.cardFirst, { backgroundColor: p.surface }]}>
          <Text style={[s.name, { color: p.text }]}>No sessions</Text>
          <Text style={[s.blurb, { color: p.muted }]}>This week has no scheduled training.</Text>
        </View>
      )}
      {d.tip && (
        <View testID="week-tip" style={[s.tip, { backgroundColor: p.surface2, borderLeftColor: p.accent }]}>
          <Text style={[s.tipLbl, { color: p.accent }]}>{d.tip.label}</Text>
          <Text style={[s.tipTxt, { color: p.text }]}>{d.tip.text}</Text>
          <Text style={[s.tipSrc, { color: p.muted }]}>{'— ' + d.tip.src}</Text>
        </View>
      )}
      {d.wildcard !== null && (
        <View testID="week-wildcard" style={[s.wcTag, { backgroundColor: p.surface, borderLeftColor: p.signal }]}>
          <WildcardMark color={p.signal} size={16} />
          <View style={{ flexShrink: 1 }}>
            <Text style={[s.wcLbl, { color: p.signal }]}>Wildcard done</Text>
            <Text style={[s.wcSub, { color: p.muted }]}>{d.wildcard}</Text>
          </View>
        </View>
      )}
      <View testID="week-stats" style={[s.stats, { backgroundColor: p.surface }]}>
        <Text style={[s.statsTitle, { color: p.text }]}>This week</Text>
        <View style={s.stat}>
          <Text style={[s.statLbl, { color: p.muted }]}>Done</Text>
          <Text style={[s.statNum, { color: p.text }]}>{d.stats.done}<Text style={[s.statDen, { color: p.dim }]}>{'/' + d.stats.of}</Text></Text>
        </View>
        <View style={s.stat}>
          <Text style={[s.statLbl, { color: p.muted }]}>Miles</Text>
          <Text style={[s.statNum, { color: p.run }]}>{d.stats.miles}</Text>
        </View>
        <View style={s.stat}>
          <Text style={[s.statLbl, { color: p.muted }]}>Day streak</Text>
          <Text style={[s.statNum, { color: p.accent }]}>{d.stats.streak}</Text>
        </View>
      </View>
    </>
  );
}

function Col({ c, i, p, onPick }: { c: Column; i: number; p: Palette; onPick: (col: number) => void }) {
  const s = styles;
  if (c.empty) {
    return (
      <View style={s.col}>
        <Text style={[s.letter, { color: p.muted }]}>{c.letter}</Text>
        {/* A day of week 1 before the start that a Wildcard was done on draws its mark (D299). */}
        <View style={s.circle}>{c.wild ? <WildcardMark color={p.signal} /> : <Text style={[s.num, { color: p.muted, opacity: 0.45 }]}>{c.num}</Text>}</View>
        <View style={s.wordBox} />
      </View>
    );
  }
  const numColor = c.filled ? p.text : p.muted;
  return (
    <Pressable testID={'week-day-' + i} accessibilityRole="button" accessibilityLabel={c.label} accessibilityState={{ selected: c.picked }} onPress={() => onPick(i)} style={s.col}>
      <Text style={[s.letter, { color: c.today ? p.signal : c.picked ? p.text : p.muted }]}>{c.letter}</Text>
      <View style={[s.circle, c.filled && { backgroundColor: p.surface2 }, c.picked && { borderColor: p.text }]}>
        {c.mark === 'check' ? <Check color={p.green} />
          : c.mark === 'wild' ? <WildcardMark color={p.signal} />
            : <Text style={[s.num, { color: numColor }]}>{c.mark === 'skip' ? '✕' : c.num}</Text>}
      </View>
      <View style={s.wordBox}><Text numberOfLines={1} style={[s.word, { color: p[tokenOf(c.wordColor) as Tint] ?? p.dim }]}>{c.word}</Text></View>
    </Pressable>
  );
}

/** The card a deck opens out of (D275 call 16): where it sits on the screen, and what it shows. */
export interface DeckFrom { box: GrowBox; card: DayCard }

/** The run card on the screen: what it shows, and its place when asked. */
interface CardHold { k: DayCard; measure: (done: (from: DeckFrom | null) => void) => void }
/**
 * What This Week tells the cards of a run going (D272 item 3, Amendment 4): where the run card leaves its place,
 * and the marks of the run going on a card's day, or null. A copy of a card, drawn outside This Week, is told nothing.
 */
interface CardShell {
  hold: { current: CardHold | null } | null; going: (k: DayCard) => readonly GpsLine[] | null;
  /** The Skip pill's tap (D284): the part skipped or put back; none outside This Week. `calm`: the phone's reduce motion. */
  skip?: ((k: DayCard) => void) | null; calm?: boolean;
  /** When the last skip was written (performance.now()), or -Infinity: a button that write changed plays its change. */
  skipAt?: { current: number };
}
const CardContext = createContext<CardShell>({ hold: null, going: () => null });
/** The skip motion's curves as the points the native driver eases through (skip-motion.ts sampled). */
const FADE_POINTS = sampled(EASE_OUT);
const MOVE_POINTS = sampled(MOVE);
const EASE_POINTS = sampled(EASE);

/**
 * A card of the day. With `copy` it is the copy the deck opens out of (grow-motion.ts growCopy): its label, name and
 * summary on no ground of its own, without its skip pill, its button or Reopen.
 */
export function Card({ k, p, when, onStart, onReopen, onLiftBack, onCardio, onRecord, copy }: {
  k: DayCard; p: Palette;
  /** The day's when line, the first card's label: a cardio's own sheet opens under it (D278 item 3). */
  when?: string;
  onStart?: (week: number, key: string, from: DeckFrom | null) => void; onReopen?: (week: number, key: string) => void;
  /** Reopen on a lift done on its own mark, its day not closed: the mark comes off (D302 Amendment 1). */
  onLiftBack?: (week: number, key: string) => void;
  /** Log the run, the ride or the swim, and a done one's Reopen: that cardio's own sheet. */
  onCardio?: (week: number, key: string, sheet: CardioOnly) => void;
  /** Record run and Record the race: the recorder, under the day's when line and the run's name, out of this card. */
  onRecord?: (week: number, key: string, head: CardioOnly, from: DeckFrom | null) => void; copy?: boolean;
}) {
  const s = styles;
  const box = useRef<ComponentRef<typeof View>>(null);
  /** Start: the card's place on the screen goes with it, or none when the screen cannot say. */
  const start = (): void => {
    if (!onStart) return;
    const el = box.current;
    if (!el) { onStart(k.week, k.key, null); return; }
    el.measureInWindow((x, y, w, h) => onStart(k.week, k.key, w > 0 && h > 0 ? { box: { t: y, l: x, w, h }, card: k } : null));
  };
  /** Record run: the card's place goes with it, as with Start, and the words the recorder opens under. */
  const record = (): void => {
    if (!onRecord) return;
    const head = { over: when || '', title: k.title };
    const el = box.current;
    if (!el) { onRecord(k.week, k.key, head, null); return; }
    el.measureInWindow((x, y, w, h) => onRecord(k.week, k.key, head, w > 0 && h > 0 ? { box: { t: y, l: x, w, h }, card: k } : null));
  };
  // The run card leaves its place where This Week can hand it to the app, and learns whether its run is going.
  const told = useContext(CardContext);
  const going = copy ? null : told.going(k);
  if (told.hold && !copy && k.kind === 'run') {
    told.hold.current = {
      k,
      measure: (done) => {
        const el = box.current;
        if (!el) { done(null); return; }
        el.measureInWindow((x, y, w, h) => done(w > 0 && h > 0 ? { box: { t: y, l: x, w, h }, card: k } : null));
      },
    };
  }
  const off = !!(k.skip && k.skip.on);
  const onSkip = copy ? null : told.skip, calm = !!told.calm;
  // ── The Skip pill's motion (D284; skip-motion.ts) ──
  // The press at its own speed (Pop), then on a 150 ms timer the write and, from the same moment, the card's work
  // dimming and its ground darkening over 1,050 ms and the lift's dumbbell snapping over 520 ms; an undo plays each
  // backwards. `dim` and `snap` run on linear time (0 lit, 1 skipped), eased where they are drawn, so a motion turned
  // round part way plays its own curve back. The card is one view kept across the days (its key is its kind): a
  // card not playing its own skip stands as stored, so another day never shows this one's motion.
  const id = k.week + ':' + k.key + ':' + k.kind;
  const pop = useRef(new Animated.Value(1)).current;
  const dim = useRef(new Animated.Value(off ? 1 : 0)).current;
  const snap = useRef(new Animated.Value(off ? 1 : 0)).current;
  const playing = useRef<string | null>(null);
  const busy = useRef(false);
  useEffect(() => {
    if (playing.current === id) return;
    playing.current = null;
    dim.stopAnimation();
    snap.stopAnimation();
    dim.setValue(off ? 1 : 0);
    snap.setValue(off ? 1 : 0);
  }, [id, off, dim, snap]);
  const play = (v: Animated.Value, to: number, ms: number, end?: () => void): void => {
    v.stopAnimation((from) => {
      Animated.timing(v, { toValue: to, duration: Math.abs(to - from) * ms, easing: Easing.linear, useNativeDriver: true })
        .start(({ finished }) => { if (finished && end) end(); });
    });
  };
  const skipTap = (): void => {
    if (!onSkip || busy.current) return;
    if (calm) { onSkip(k); return; }
    const to = off ? 0 : 1;
    busy.current = true;
    setTimeout(() => { busy.current = false; }, BUSY_MS);
    playing.current = id;
    Animated.timing(pop, { toValue: POP.to, duration: POP.inMs, easing: Easing.bezier(...SHRINK), useNativeDriver: true }).start();
    // The write runs on a timer, not on the shrink's end, so the part is written even when no frame is drawn.
    setTimeout(() => {
      onSkip(k);
      Animated.sequence([
        Animated.timing(pop, { toValue: POP.peak, duration: POP.outMs * POP.at, easing: Easing.bezier(...POP_OUT), useNativeDriver: true }),
        Animated.timing(pop, { toValue: 1, duration: POP.outMs * (1 - POP.at), easing: Easing.bezier(...POP_SETTLE), useNativeDriver: true }),
      ]).start();
      if (k.kind === 'lift') play(snap, to, BREAK_MS);
      play(dim, to, CARD_MS, () => { if (playing.current === id) playing.current = null; });
    }, POP.inMs);
  };
  const live = playing.current === id;
  // Both run on the native driver, on linear time eased through the curve's points (skip-motion.ts sampled), so the
  // screen's own work never holds a frame of them. While the card plays its own skip, the ground it had stands over
  // the ground it now has (stored) and goes as the work dims; at rest none is drawn and the stored ground stands.
  const faded = dim.interpolate(FADE_POINTS);
  const ground = !copy && live ? (off ? faded.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) : faded) : null;
  const workOpacity = live ? faded.interpolate({ inputRange: [0, 1], outputRange: [1, DIM] }) : off ? DIM : 1;
  const broke = live && k.kind === 'lift' ? snap.interpolate(FADE_POINTS) : null;
  const bt = k.button;
  const restInk = bt ? (bt.sunk ? p.muted : bt.glow ? p.onSignal : p.text) : p.text;
  const starts = !!bt && !bt.sunk;
  // ── The button's change while a skip plays (D284 Sunken; today's .tw-days.skipping .tw-btn transitions) ──
  // A button whose look the skip's write changed (the card's own sinking or rising, the other card's taking or giving
  // back the orange) moves from the look it had to the one it has over the card's 1,050 ms: its height on MOVE, its
  // ground, its glow, its sink and its words' colour on EASE, the look it had standing under the one it has. A change
  // turned round part way plays back to where it came from. Its words take their new size at once, as today's do.
  const look: Look | null = bt ? (bt.sunk ? 'sunk' : bt.glow ? 'glow' : 'plain') : null;
  const btnT = useRef(new Animated.Value(0)).current;
  const moved = useRef<{ id: string; m: ButtonMove; go: 0 | 1 | null; fresh: boolean }>({ id, m: { look, from: null, to: null }, go: null, fresh: false }).current;
  const [, settle] = useState(0);
  if (moved.m.look !== look) {
    const played = !copy && !calm && moved.id === id && !!told.skipAt && performance.now() - told.skipAt.current < BUTTON_WINDOW_MS;
    const turn = buttonTurn(moved.m, look, played);
    moved.m = turn.m; moved.go = turn.go; moved.fresh = turn.fresh;
  }
  moved.id = id;
  useLayoutEffect(() => {
    const go = moved.go;
    if (go === null) return;
    moved.go = null;
    const fresh = moved.fresh;
    moved.fresh = false;
    btnT.stopAnimation((from) => {
      const at = fresh ? 0 : from;
      if (at !== from) btnT.setValue(at);
      Animated.timing(btnT, { toValue: go, duration: Math.abs(go - at) * CARD_MS, easing: Easing.linear, useNativeDriver: false })
        .start(({ finished }) => {
          if (!finished) return;
          moved.m = { look: moved.m.look, from: null, to: null };
          settle((n) => n + 1);
        });
    });
  });
  const { from: lookFrom, to: lookTo } = moved.m;
  const moving = !!(bt && lookFrom && lookTo);
  const lookStyle = (l: Look) =>
    l === 'glow' ? { borderRadius: 28, backgroundColor: p.signal, boxShadow: '0 10px 28px rgba(' + p.signalRgb + ',0.35)' }
      : l === 'sunk' ? { borderRadius: 24, backgroundColor: p.surface2, boxShadow: 'inset 0 2px 6px rgba(0,0,0,' + p.sinkAlpha + ')', transform: [{ translateY: 1 }, { scale: 0.985 }] }
        : { borderRadius: 24, borderWidth: 1.5, borderColor: p.border2 };
  const inkOf = (l: Look): string => (l === 'sunk' ? p.muted : l === 'glow' ? p.onSignal : p.text);
  const tint = btnT.interpolate(EASE_POINTS);
  // The button's words and mark while it moves: the words' colour turns from the ink they had to the ink they have on
  // EASE, as today's colour transition turns it; the mark keeps its old ink, its new laid over it. Drawn by the button
  // itself throughout, so no frame of the change is drawn without them.
  const btColor = moving ? inkOf(lookFrom!) : restInk;
  const wordsInk = moving ? tint.interpolate({ inputRange: [0, 1], outputRange: [inkOf(lookFrom!), inkOf(lookTo!)] }) : restInk;
  const btnBox = moving ? { marginTop: 8, height: btnT.interpolate(MOVE_POINTS).interpolate({ inputRange: [0, 1], outputRange: [lookHeight(lookFrom!), lookHeight(lookTo!)] }) } : null;
  /**
   * The card's button and its done row's Reopen (week-view.ts tap(), over cardRoute): Start opens the deck, the hand
   * log and a done run's Reopen open that cardio's own sheet, a done lift's Reopen the whole day, and Record run the
   * recorder (D272 item 6; D294's door to the hand log ended when the recorder was built, phase 4).
   */
  const tap = (which: 'button' | 'reopen'): void => {
    const r = cardRoute(k, when || '', which);
    if (!r) return;
    if (r.to === 'deck') start();
    else if (r.to === 'day') { if (onReopen) onReopen(k.week, k.key); }
    else if (r.to === 'lift') { if (onLiftBack) onLiftBack(k.week, k.key); }
    else if (r.to === 'record') record();
    else if (onCardio) onCardio(k.week, k.key, r.sheet);
  };
  return (
    <View ref={box} collapsable={false} testID={copy ? undefined : 'week-card-' + k.kind} style={[s.card, k.first ? s.cardFirst : s.cardSecond, { backgroundColor: copy ? 'transparent' : off ? p.cardOff : p.surface }, copy && s.cardCopy]}>
      {ground && <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, s.card, { backgroundColor: off ? p.surface : p.cardOff, opacity: ground }]} />}
      {k.skip && !copy && (
        <Pressable
          testID={'week-skip-' + k.kind}
          accessibilityRole="button"
          accessibilityLabel={k.skip.on ? 'Skipped. Tap to bring it back' : k.skip.label}
          accessibilityState={{ selected: k.skip.on }}
          onPress={skipTap}
          style={[s.skipAt, { top: k.first ? 20 : 18 }]}
        >
          <Animated.View style={[s.skip, { borderColor: k.skip.on ? p.text : p.border2, backgroundColor: k.skip.on ? p.text : p.surface, transform: [{ scale: pop }] }]}>
            {k.skip.on && <Cross color={p.bg} />}
            <Text style={[s.skipText, { color: k.skip.on ? p.bg : p.muted }]}>{k.skip.on ? 'Skipped' : k.skip.label}</Text>
          </Animated.View>
        </Pressable>
      )}
      <Animated.View style={[{ gap: k.first ? 10 : 8 }, { opacity: workOpacity }]}>
        <View style={[s.head, k.skip && s.headSkip]}>
          {!k.first && (k.kind === 'lift' ? (broke ? <DumbbellMoving color={p.signal} at={broke} /> : <Dumbbell color={p.signal} broken={off} />) : <Runner color={p.signal} />)}
          <Text numberOfLines={1} style={[s.label, { color: p.muted }]}>{k.label}</Text>
        </View>
        <Text style={[k.first ? s.name : s.nameSecond, { color: p.text }]}>{k.title}</Text>
        {k.meta !== '' && <Text style={[s.meta, { color: p.text }]}>{k.meta}</Text>}
        {k.blurb !== '' && <Text numberOfLines={k.first ? undefined : 1} style={[s.blurb, { color: p.muted }]}>{k.blurb}</Text>}
        {k.done && (
          <View style={[s.done, { backgroundColor: p.bg }]}>
            <Check color={p.green} size={20} />
            <View style={s.doneTxt}>
              <Text numberOfLines={1} style={[s.doneTitle, { color: p.text }]}>{k.done.title}</Text>
              <Text numberOfLines={1} style={[s.doneLine, { color: p.muted }]}>{k.done.line}</Text>
            </View>
            {/* A done lift reopens the whole day, a done run, ride or swim its own sheet (D278 items 3 and 4, cardRoute). */}
            {!copy && <Text testID={'week-reopen-' + k.kind} accessibilityRole="button" suppressHighlighting onPress={() => tap('reopen')} style={[s.reopen, { color: p.signal }]}>Reopen</Text>}
          </View>
        )}
        {/* A run a watch filled says so under its done row, while its numbers are still the watch's (D292 item 5). */}
        {k.done && k.kind === 'run' && <FromWatch week={k.week} dayKey={k.key} palette={p} />}
        {bt && !copy && (
          <Animated.View style={btnBox}>
          {moving && <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, lookStyle(lookFrom!), { opacity: lookTo === 'plain' ? tint.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) : 1 }]} />}
          {moving && <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, lookStyle(lookTo!), { opacity: tint }]} />}
          <Pressable
            testID={'week-button-' + k.kind}
            accessibilityRole="button"
            // Start lift and Start session open the deck (D275), the hand log its cardio's own sheet (D278), by cardRoute.
            disabled={!starts}
            onPress={() => tap('button')}
            accessibilityState={{ disabled: !starts }}
            style={({ pressed }) => [
              s.btn, { borderColor: p.border2 },
              bt.glow && [s.btnGlow, { backgroundColor: p.signal, boxShadow: '0 10px 28px rgba(' + p.signalRgb + ',0.35)' }],
              bt.sunk && { backgroundColor: p.surface2, borderColor: 'transparent', transform: [{ translateY: 1 }, { scale: 0.985 }], boxShadow: 'inset 0 2px 6px rgba(0,0,0,' + p.sinkAlpha + ')' },
              pressed && !bt.sunk && { transform: [{ scale: SINK.card }] },
              moving && s.btnMoving,
            ]}
          >
            {bt.act === 'record' ? <RecDot color={btColor} /> : bt.act === 'deck' ? <Play color={btColor} /> : null}
            <Animated.Text style={[bt.glow ? s.btnGlowText : s.btnText, { color: wordsInk }]}>{going && bt.act === 'record' && starts ? <BackToRun marks={going} or={bt.text} /> : bt.text}</Animated.Text>
          </Pressable>
          {/* The mark's new ink laid over its old as the button moves, in the mark's own place (the words held there unseen). */}
          {moving && !going && (bt.act === 'record' || bt.act === 'deck') && (
            <View pointerEvents="none" style={[StyleSheet.absoluteFill, s.btnInk]}>
              <Animated.View style={{ opacity: tint }}>
                {bt.act === 'record' ? <RecDot color={inkOf(lookTo!)} /> : <Play color={inkOf(lookTo!)} />}
              </Animated.View>
              <Text style={[bt.glow ? s.btnGlowText : s.btnText, s.btnInkPlace]}>{bt.text}</Text>
            </View>
          )}
          </Animated.View>
        )}
      </Animated.View>
    </View>
  );
}

// Weights: today's CSS asks Helvetica Neue for 600 and 800, which it does not have, and WebKit draws both with its Bold.
// Asked for 800 here, iOS answers with Condensed Black. So every 600 and 800 of today's is 700 here, and 500 stays 500.
const styles = StyleSheet.create({
  // The header: the program's name, the week titles, Hurt?
  over: { paddingHorizontal: 20, fontFamily: DISPLAY, fontSize: 13, fontWeight: '700', letterSpacing: 0.78, textTransform: 'uppercase', lineHeight: 16 },
  titles: { marginTop: 4 },
  title: { width: TITLE_W, paddingVertical: 4, paddingLeft: 20 },
  // The web centres the font's own line (Helvetica Neue at 56: 53.3 above the baseline and 11.9 below, 65.2) in the
  // 56 of line-height 1, so the baseline sits 48.7 down. iOS text stands the letters on the line's foot instead, the
  // baseline 44.1 down: the title sat 4.6 higher than today's (Mario's phone, 2026-11-14). The shift puts it back
  // and leaves the header's height alone.
  // Today's title does not wrap and is not cut (white-space:nowrap, no overflow rule): Race Day is wider than its
  // 240 cell and runs on into the strip's own padding. A Text is cut to its parent's width unless it has one of
  // its own, so the box runs to the padding's end (found by the cutover's rehearsal: the title read "Race…").
  titleText: { width: TITLE_W - 20 + STRIP_PAD, fontFamily: DISPLAY, fontSize: 56, fontWeight: '700', letterSpacing: -1.68, lineHeight: 56, transform: [{ translateY: 4.6 }] },
  hurt: { position: 'absolute', right: 20, height: 40, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1.5, justifyContent: 'center' },
  hurtText: { fontFamily: DISPLAY, fontSize: 15, fontWeight: '700' },

  // The race row, or the Program start box, and the phase pill
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingTop: 10, paddingHorizontal: 20, paddingBottom: 6 },
  race: { flexDirection: 'row', alignItems: 'center', gap: 12, flexShrink: 1 },
  raceStack: { gap: 1, flexShrink: 1 },
  raceBig: { fontFamily: DISPLAY, fontSize: 20, fontWeight: '700', lineHeight: 22 },
  raceSmall: { fontFamily: TEXT, fontSize: 13, lineHeight: 16 },
  start: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  startStack: { gap: 2 },
  startLbl: { fontFamily: DISPLAY, fontSize: 13, fontWeight: '500' },
  startTxt: { fontFamily: TEXT, fontSize: 17 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 34, paddingHorizontal: 14, borderWidth: 1.5, borderRadius: 999 },
  pillText: { fontFamily: DISPLAY, fontSize: 14, fontWeight: '700' },
  // Helvetica Neue holds no arrow, so the phone draws it from another font: the web picks the system font at the
  // pill's own weight, and left to itself React Native picks a thin one (Mario's phone, 2026-11-14).
  pillArrow: { fontFamily: 'System', fontWeight: '700' },
  // The launch's failure line: today's toast words, standing, until this app has a toast.
  failed: { fontFamily: TEXT, fontSize: 13, lineHeight: 16, paddingHorizontal: 20, paddingTop: 4 },

  // The day strip
  days: { flexGrow: 1, paddingTop: 14, paddingHorizontal: 16, paddingBottom: 16, gap: 14 },
  week: { flexDirection: 'row', gap: 2, paddingTop: 16, paddingHorizontal: 8, paddingBottom: 14, borderRadius: 24 },
  col: { flex: 1, alignItems: 'center', gap: 8, minHeight: 44 },
  letter: { fontFamily: DISPLAY, fontSize: 13, fontWeight: '700', lineHeight: 16 },
  circle: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  num: { fontFamily: DISPLAY, fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] },
  wordBox: { height: 11, justifyContent: 'center' },
  word: { fontFamily: DISPLAY, fontSize: 9, fontWeight: '700', letterSpacing: 0.36, lineHeight: 11 },

  // The cards
  card: { borderRadius: 24 },
  cardCopy: { width: '100%', height: '100%' },
  cardFirst: { paddingTop: 20, paddingHorizontal: 20, paddingBottom: 18, gap: 10 },
  cardSecond: { padding: 18, paddingHorizontal: 20, gap: 8 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 24 },
  headSkip: { minHeight: 32, paddingRight: 118 },
  label: { flex: 1, fontFamily: TEXT, fontSize: 15, fontWeight: '700' },
  name: { fontFamily: DISPLAY, fontSize: 34, fontWeight: '700', letterSpacing: -0.68, lineHeight: 34.68 },
  nameSecond: { fontFamily: DISPLAY, fontSize: 26, fontWeight: '700', letterSpacing: -0.52, lineHeight: 27.3 },
  meta: { fontFamily: TEXT, fontSize: 15, fontWeight: '700' },
  blurb: { fontFamily: TEXT, fontSize: 14, lineHeight: 19.6 },
  btn: { marginTop: 8, height: 48, borderRadius: 24, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnGlow: { height: 56, borderRadius: 28, borderWidth: 0 },
  btnText: { fontFamily: DISPLAY, fontSize: 16, fontWeight: '700' },
  btnGlowText: { fontFamily: DISPLAY, fontSize: 19, fontWeight: '700' },
  // While a skip plays: the button fills its moving box, and its ground, border and glow are the layers under it.
  btnMoving: { marginTop: 0, height: '100%', backgroundColor: 'transparent', borderColor: 'transparent', boxShadow: 'none' },
  btnInk: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnInkPlace: { opacity: 0 },
  done: { marginTop: 2, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingRight: 8, paddingLeft: 14, borderRadius: 14 },
  doneTxt: { flex: 1, gap: 1 },
  doneTitle: { fontFamily: TEXT, fontSize: 14, fontWeight: '700' },
  doneLine: { fontFamily: TEXT, fontSize: 13, fontVariant: ['tabular-nums'] },
  reopen: { paddingVertical: 10, paddingHorizontal: 6, fontFamily: TEXT, fontSize: 15, fontWeight: '700' },
  restLogged: { fontFamily: TEXT, fontSize: 12, fontWeight: '500', marginTop: 8 },
  links: { flexDirection: 'row', gap: 26, marginTop: -2 },
  link: { paddingVertical: 10, fontFamily: TEXT, fontSize: 14, fontWeight: '700', textDecorationLine: 'underline' },

  // The Skip pill (D284)
  skipAt: { position: 'absolute', right: 20, zIndex: 1 },
  skip: { height: 32, paddingHorizontal: 13, borderRadius: 16, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', gap: 6 },
  skipText: { fontFamily: DISPLAY, fontSize: 14, fontWeight: '700' },

  // The tip, the Wildcard tag, the tiles
  tip: { borderLeftWidth: 3, borderTopRightRadius: 16, borderBottomRightRadius: 16, paddingVertical: 13, paddingHorizontal: 15 },
  tipLbl: { fontFamily: DISPLAY, fontSize: 12, fontWeight: '700', marginBottom: 5 },
  tipTxt: { fontFamily: TEXT, fontSize: 14, lineHeight: 21.7 },
  tipSrc: { fontFamily: TEXT, fontSize: 10, fontStyle: 'italic', marginTop: 7 },
  wcTag: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 16, marginBottom: 12, paddingVertical: 10, paddingHorizontal: 12, borderLeftWidth: 3, borderRadius: 16 },
  wcLbl: { fontFamily: DISPLAY, fontSize: 12, fontWeight: '700', marginBottom: 3 },
  wcSub: { fontFamily: TEXT, fontSize: 12, lineHeight: 18 },
  stats: { flexDirection: 'row', paddingTop: 56, paddingHorizontal: 20, paddingBottom: 20, borderRadius: 24 },
  statsTitle: { position: 'absolute', left: 20, top: 18, fontFamily: DISPLAY, fontSize: 20, fontWeight: '700', letterSpacing: -0.4 },
  stat: { flex: 1 },
  statLbl: { fontFamily: DISPLAY, fontSize: 13, fontWeight: '500', lineHeight: 16, marginBottom: 4 },
  statNum: { fontFamily: DISPLAY, fontSize: 30, fontWeight: '700', letterSpacing: -1.2, lineHeight: 30 },
  statDen: { fontSize: 17 },

  // Random Workout and Traveling?
  settings: { paddingHorizontal: 16, paddingBottom: 24 },
  actions: { flexDirection: 'row', gap: 10 },
  // .change-btn:active and .tw-hurt:active: the button sinks a little.
  sunk: { transform: [{ scale: 0.98 }] },
  action: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1.5, borderRadius: 999, paddingVertical: 13, paddingHorizontal: 14 },
  actionText: { fontFamily: DISPLAY, fontSize: 15, fontWeight: '700' },
  // Today's button gives its words what its mark and its counter leave, so they stand centred on two lines at this
  // width, 19.85 apart, and the two buttons are as tall as that makes them (measured in the simulator's Safari).
  randomText: { flex: 1, textAlign: 'center', lineHeight: 19.85 },
  // The counter at the button's right (.rand-counter, look.css: 12 at 600, which WebKit draws with the Bold).
  counter: { fontFamily: DISPLAY, fontSize: 12, fontWeight: '700' },
});
