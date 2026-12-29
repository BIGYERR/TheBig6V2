// The Expo app (MIGRATION.md phases 2 and 3). Four tabs, as today's app names them: Programs (phase 3, row 5:
// program-list/Programs.tsx), the program list with its goal sheet and its mile pencil; This Week (phase 2, session 4),
// drawn from the stored state, whose Start lift opens the swipe deck (phase 3, its first screen), which logs into
// this app's own SQLite store (D289), with the pop-ups today's app raises over it (the completion pop-up after Mark
// the day done, the day-after reminder 600 ms after a launch, and its answer), and whose Reopen on a done lift opens the
// day's session sheet (phase 3, its second screen: day-detail/SessionSheet.tsx); and Bugs (phase 3, row 7:
// bugs/Bugs.tsx), today's screen: the bug report, the Look row, whose choice this file reads to pick the palette,
// Your data, whose Load it replaces everything in that store and starts the app afresh, and the engine check under
// Hermes; and Progress (phase 3, row 4: progress/Progress.tsx), which reads the same store and writes to it on
// Restore and Delete Forever alone.
// The rest day sheet (rest-sheet/RestSheet.tsx: Move a session here, Log cardio, Clear) opens from This Week's rest
// card and from the session sheet's Edit cardio, and the coach's mile nudge (D274, mile-nudge/MileNudge.tsx) rises
// over This Week 700 ms after it shows again once a run's Log earned it; both write to this app's own store.
// Hurt? and Traveling? (change-sheet/ChangeSheet.tsx) open from This Week, whose chips carry I'm back, the ✕ and the
// check in; the race date and Program Start open the app's calendar (date-box/DateBox.tsx), as do the sheet's date
// boxes. Each writes ia_programs in this app's own store (change-sheet/overlay-writes.ts, week-dates/week-dates.ts).
// Build New Program on the Programs tab opens the wizard (wizard/Wizard.tsx) over the whole screen: its steps, the
// length's pop-up and the generating screen, which stores the new program (wizard/wizard-writes.ts) and lands on This
// Week's first week. The cardio goals' forms are the row's second session.
// Random Workout (random-workout/RandomWorkout.tsx) opens from This Week's button on a fresh draw, over the whole
// screen; Complete writes the Wildcard's record, and its own pop-up follows 380 ms on.
// A run still going with the recorder minimized shows as the live bar over the tab bar, on every tab (D272 Amendment
// 4, run-recorder/LiveBar.tsx): the shell holds the run, tells every screen of it through one context (the room the
// bar takes, the run for its card's button, the recorder's way to hand its run over), and opens the recorder out of
// the bar (run-recorder/BarOpening.tsx).
// The floating rest timer is not here: it comes back on the Dynamic Island (D295, phase 4).
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, AppState, Appearance, Pressable, StyleSheet, Text, View, useColorScheme, useWindowDimensions } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { asyIcon } from '@ia/core/engine/icons.ts';
import type { StoredProgram } from '@ia/core/engine/state-refresh.ts';
import { readDayLogs } from '@ia/core/engine/state-day-log.ts';

import { Bugs, newBugsState } from './bugs/Bugs';
import { type Look, lookFace, readLook } from './bugs/bugs-screen';
import { firstScreen, setLook } from './bugs/bugs-writes';
import { ChangeSheet } from './change-sheet/ChangeSheet';
import type { OverlayDraft } from './change-sheet/change-sheet-model';
import { type OverlayProgram, newOverlayDraft, openInjury, openTravel } from './change-sheet/overlay-readers';
import { type OverlayAct, type OverlaySession, type OverlayTap, imBackFromInjury, injReassess, injSnooze, removeOverlay } from './change-sheet/overlay-writes';
import { DateBox } from './date-box/DateBox';
import type { DateAsk } from './date-box/date-box';
import { SessionSheet } from './day-detail/SessionSheet';
import type { SheetOpen } from './day-detail/sheet-screen';
import { DeckOpening } from './deck/DeckOpening';
import { type DeckOpen, type DeckProgram, newDayInHand } from './deck/deck-screen';
import { MileNudge } from './mile-nudge/MileNudge';
import { nudgeText } from './mile-nudge/mile-nudge-model';
import { PainQuestion } from './pain-question/PainQuestion';
import { type PainAsk, type PainWord, painAnswer, painAsk, watchedRun } from './pain-question/pain-question';
import { NUDGE_DELAY_MS, type PendingNudge, afterLog, answer as answerNudge, update as nudgeMile } from './mile-nudge/nudge-screen';
import { MileSheet } from './mile-sheet/MileSheet';
import { PopUp } from './pop-up/PopUp';
import { Programs } from './program-list/Programs';
import { type MileOpen, newListState, refreshReport, tabRefused } from './program-list/list-screen';
import { Progress } from './progress/Progress';
import { RandomWorkout, type ResetAsk } from './random-workout/RandomWorkout';
import { type RandProgram, type RandSheet, newRandState, openRandom } from './random-workout/random-screen';
import { WILD_POP_MS, fireWildcardPopup } from './random-workout/random-writes';
import { newProgressState } from './progress/progress-screen';
import { RestSheet } from './rest-sheet/RestSheet';
import { TabGlide, TabPill, useTabGlide } from './tab-bar/TabGlide';
import { type RestAsk, type RestDraft, type RestLogs, type RestProgram, openRest } from './rest-sheet/rest-sheet-model';
import type { PopView } from './pop-up/pop-up-model';
import { type PopSession, type Reminder, fireCompletionPopup, maybeShowReminder, popOf, resolveReminder } from './pop-up/pop-ups';
import { BarOpening } from './run-recorder/BarOpening';
import { GPS } from './run-recorder/gps';
import { LiveBar, LiveContext, type LiveShell, useBarRoom } from './run-recorder/LiveBar';
import { type CardPlaces, type LiveRun, barBottom, barBox, barRoom, barShows, cardPlaceNow, liveOf, readLiveRun, recordFromBar, weekUnder } from './run-recorder/live-run';
import { RecordOpening } from './run-recorder/RecordOpening';
import { settleRunDay } from './run-recorder/record-writes';
import type { RecordFrom } from './run-recorder/recorder-screen';
import { type RecordAfter, recordDoor } from './run-recorder/recording-rules';
import { RunRecorder } from './run-recorder/RunRecorder';
import { phoneStore } from './store/phone-store';
import { DAY, DISPLAY, NIGHT, type Palette } from './theme';
import { Bars, Calendar, Home, User } from './this-week/marks';
import { type DeckFrom, ThisWeek, type WeekAsk, type WeekHand } from './this-week/ThisWeek';
import { type DatedProgram, setProgRace, setProgStart, titleAfterDate } from './week-dates/week-dates';
import { WatchContext, type WatchShell } from './watch-import/FromWatch';
import { corosRuns } from './watch-import/coros-account';
import { COROS_PHONE } from './watch-import/coros-phone';
import { HEALTH } from './watch-import/health';
import { type SetupFrom, SetupContext, type SetupShell } from './watch-import/setup-context';
import { checkWatch } from './watch-import/watch-check';
import { SendContext, useCorosSend } from './watch-import/send-context';
import type { SendProgram } from './watch-import/coros-send';
import { TakeOff } from './watch-import/TakeOff';
import { WatchSetup } from './watch-import/WatchSetup';
import type { WatchCheck } from './watch-import/watch-setup-model';
import { allowWatch, programFor, tellWhenClear, watchReader } from './watch-import/watch-read';
import { hideInvite, inviteHidden, readWatch, watchShows } from './watch-import/watch-store';
import { Wizard } from './wizard/Wizard';
import { midnight } from './this-week/week-screen';

type Tab = 'home' | 'week' | 'progress' | 'bugs';

export default function App() {
  // A backup loaded on Bugs starts the app afresh, as today's page reloads (data-backup.ts applyBackup): the shell is
  // built again from the store, so nothing a screen kept for the app's life outlives the load.
  const [boots, setBoots] = useState(0);
  return (
    <SafeAreaProvider>
      <Shell key={'boot' + boots} afresh={boots > 0} onAfresh={() => setBoots((n) => n + 1)} />
    </SafeAreaProvider>
  );
}

function Shell({ afresh, onAfresh }: { afresh: boolean; onAfresh: () => void }) {
  // The look (D261, theme.ts): Day or Night as stored, else the phone's. iOS is told the same, so its own keys and
  // wheels follow; under Auto it is told nothing and follows the phone.
  const [look, setLookNow] = useState<Look>(() => readLook(phoneStore));
  const p = lookFace(look, useColorScheme() === 'dark') === 'night' ? NIGHT : DAY;
  useEffect(() => { Appearance.setColorScheme(look === 'auto' ? 'unspecified' : look === 'night' ? 'dark' : 'light'); }, [look]);
  const insets = useSafeAreaInsets();
  // What the Bugs tab keeps while another tab is open (the report being typed, the file waiting on its question, the
  // engine check, which runs on), for the app's life: today's screen stays in the page behind the others.
  const bugs = useRef(newBugsState()).current;
  // This Week when the store holds a program, as today's app opens; with none, Programs, at a cold start and after
  // a backup is loaded alike (D298 P-PROFILE item 4).
  // Asked of the stored program, not of a launch: the screen makes the one launch when it mounts. With no program
  // to open, a pointer that leads to none is cleared here, as today's init clears it (bugs/bugs-writes.ts).
  const [tab, setTab] = useState<Tab>(() => firstScreen(phoneStore, afresh));
  // Counts the visits to This Week, so it reads the store again each time its tab is opened.
  const [tick, setTick] = useState(0);
  // The day open as a swipe deck, over the whole screen and the tab bar (deck.css: above the tab bar), or none.
  const [deck, setDeck] = useState<{ open: DeckOpen; from: DeckFrom | null } | null>(null);
  // The day open as its session sheet, over the whole screen and the tab bar, or none.
  const [sheet, setSheet] = useState<SheetOpen | null>(null);
  // The Run recorder open from its row on Bugs (D267), over the whole screen and the tab bar, or not.
  const [bench, setBench] = useState(false);
  // Record run (D272): the recorder open out of a run card, with the run it records and the card's place, or none.
  const [record, setRecord] = useState<{ rec: RecordFrom; from: DeckFrom | null } | null>(null);
  // The day a run belongs to is kept in the store while it records and until it is saved or deleted
  // (run-recorder/record-writes.ts). Read once as the app launches: a kept run whose file or program is gone is let go.
  useEffect(() => { settleRunDay(phoneStore, GPS); }, []);
  // This Week's size under the deck (D275 call 16): 96% while the deck is open, its own again as it closes.
  const under = useRef(new Animated.Value(1)).current;
  // Today's toast (rest-day-shell.ts showToast): one line over everything, gone after 2.2 s.
  // One toast carries a mark before its words (the wizard's floor of training days), as the page writes it.
  const [toast, setToast] = useState<{ text: string; icon: string | null; n: number } | null>(null);
  const say = (text: string, icon?: string): void => setToast((t) => ({ text, icon: icon || null, n: t ? t.n + 1 : 1 }));
  // What Progress keeps between its draws (the program asked for, the delete armed, the estimator's lift), for the
  // app's life, and a count of the taps on its tab: each is the page's showProgressScreen, a screen opened afresh.
  const progress = useRef(newProgressState()).current;
  const [progressTaps, setProgressTaps] = useState(0);
  // What the program list keeps between its draws (the open cards, the rename, the confirmation), for the app's life,
  // and a count of the taps on its tab: each is the page's tabGo, the list drawn afresh from the store.
  const list = useRef(newListState()).current;
  const [homeTaps, setHomeTaps] = useState(0);
  // A sheet the Programs tab hands up to be drawn over the whole screen and the tab bar (the goal sheet, the mile
  // pencil's two), under the toast, or none.
  const [cover, setCover] = useState<React.ReactNode>(null);
  const go = (t: Tab): void => {
    // Today's tab bar: This Week and Progress do not open with no active program, and say why (tabGo).
    const refused = tabRefused(phoneStore, t);
    if (refused) { say(refused); return; }
    if (t === 'week' && tab !== 'week') { setTick((n) => n + 1); setHeld(null); }
    if (t === 'progress') setProgressTaps((n) => n + 1);
    if (t === 'home') setHomeTaps((n) => n + 1);
    setTab(t);
  };
  // The program Make the change handed back (the coach's nudge), which This Week holds until its next launch.
  const [held, setHeld] = useState<DeckProgram | null>(null);
  // A card the deck hands up to be drawn over the toast (the coach's nudge), or none.
  const [over, setOver] = useState<React.ReactNode>(null);

  // ── The rest day sheet (rest-day-shell.ts; ./rest-sheet) ──
  // The sheet open over the whole screen, and what to draw again under it once it wrote (the session sheet, on a
  // day that holds a session and a jog). A count redraws This Week, which reads the store and the grid at each draw.
  const [rest, setRest] = useState<{ prog: RestProgram; draft: RestDraft; wrote: (() => void) | null; n: number } | null>(null);
  const [, setWrites] = useState(0);
  const askRest = (ask: RestAsk, wrote: (() => void) | null = null): void => {
    const r = openRest(ask.prog, readDayLogs(phoneStore, ask.prog.id) as unknown as RestLogs, ask.week, ask.dayKey, ask.view, new Date());
    if ('toast' in r) { say(r.toast); return; }
    setRest((was) => ({ prog: ask.prog, draft: r.draft, wrote, n: was ? was.n + 1 : 1 }));
  };

  // ── The coach's mile nudge (D274; ./mile-nudge) ──
  // Judged after each tap of the cardio card's Log. An offer waits until This Week shows again (the session sheet
  // going or gone), then 700 ms, and rises over it; a sheet opened in the wait starts the wait again.
  const pending = useRef<PendingNudge | null>(null);
  const [waits, setWaits] = useState(0);
  const [going, setGoing] = useState(false);
  const [nudge, setNudge] = useState<PendingNudge | null>(null);
  const [mile, setMile] = useState<MileOpen | null>(null);
  // "Any pain on that run?" (D371; ./pain-question) is asked in its place on a hurt athlete's long run, and of a run
  // the watch brought in. It waits until nothing stands over This Week.
  const asking = useRef<PainAsk | null>(null);
  const [pain, setPain] = useState<PainAsk | null>(null);
  const askPain = useCallback((progId: string, week: number, dayKey: string): boolean => {
    const inHandNow = hand.prog as unknown as StoredProgram | null;
    const ask = inHandNow && inHandNow.id === progId ? painAsk(phoneStore, inHandNow, week, dayKey, new Date()) : null;
    if (!ask) return false;
    asking.current = ask;
    pending.current = null;
    setWaits((n) => n + 1);
    return true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);   // `hand` is one object for the shell's life
  const askWatched = useCallback((records: Parameters<typeof watchedRun>[0]): void => {
    const run = watchedRun(records);
    if (run) askPain(run.prog, run.week, run.day);
  }, [askPain]);
  const logged = (progId: string, week: number, dayKey: string): void => {
    if (askPain(progId, week, dayKey)) return;
    const offer = afterLog(phoneStore, progId, week, dayKey, new Date());
    if (!offer) return;
    pending.current = offer;
    setWaits((n) => n + 1);
  };
  const onWeek = tab === 'week' && (!sheet || going);
  useEffect(() => {
    if (!pending.current || !onWeek) return;
    const t = setTimeout(() => { const p = pending.current; pending.current = null; if (p) setNudge(p); }, NUDGE_DELAY_MS);
    return () => clearTimeout(t);
  }, [waits, onWeek]);
  /** Either answer leaves the record on the program; Update mile time then opens the mile pencil on the offer. */
  const answered = (open: boolean): void => {
    const n = nudge;
    setNudge(null);
    if (!n) return;
    answerNudge(phoneStore, n);
    if (open) setMile(nudgeMile(phoneStore, n, new Date()));
  };

  // ── The pop-ups (popups-streaks-reminders.ts; ./pop-up/pop-ups.ts) ──
  const [calm, setCalm] = useState(false);
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then(setCalm, () => {}); }, []);
  // The pop-up on screen, the reminder it asks about when it is one, and a count so each is a card of its own.
  // `acts` is what each button does on a card with more than the one that closes it (the check in's Good sign).
  const [pop, setPop] = useState<{ view: PopView; s: PopSession; ask: Reminder | null; acts: OverlayAct[] | null; n: number } | null>(null);
  const popN = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);
  const raise = (s: PopSession, view: PopView, ask: Reminder | null, acts: OverlayAct[] | null = null): void => setPop({ view, s, ask, acts, n: ++popN.current });
  /** A day just marked done: the season on the program's last day, a streak milestone, or the workout line. */
  const complete = (s: PopSession, week: number, dayKey: string): void => {
    const now = new Date();
    raise(s, popOf(s, fireCompletionPopup(s, week, dayKey, now), now, Math.random), null);
  };
  /** Each launch: 600 ms on, the day-after reminder, once a calendar day, when a past day stands unmarked. */
  const launched = useCallback((prog: DeckProgram | null): void => {
    if (quiet.current) { quiet.current = false; return; }
    if (!prog) return;
    timers.current.push(setTimeout(() => {
      const s = { store: phoneStore, prog } as unknown as PopSession, now = new Date();
      const ask = maybeShowReminder(s, now, Math.random);
      if (ask) raise(s, popOf(s, ask.call, now, Math.random), ask);
    }, 600));
  }, []);
  /** A button of the card: the reminder's Done or Skip, or the one that closes it. */
  const answer = (index: number): void => {
    const was = pop;
    setPop(null);
    if (was && was.acts) {
      // The check in's Good sign: I'm back, or More time (the page's popClose, then the call).
      const a = was.acts[index], s = session();
      if (a && s) took(s, a.kind === 'back' ? imBackFromInjury(s, a.id, Date.now(), report) : injSnooze(s, a.id, Date.now()));
      return;
    }
    if (!was || !was.ask) return;
    const done = index === 0, ask = was.ask;
    say(resolveReminder(was.s, ask.week, ask.dayKey, ask.title, done ? 'complete' : 'skipped', Date.now()));
    if (done) timers.current.push(setTimeout(() => complete(was.s, ask.week, ask.dayKey), 380));
  };

  // ── Hurt?, Traveling?, the chips and the two dates (overlays.ts, programs.ts; ./change-sheet, ./week-dates) ──
  // The program in hand is This Week's (today's activeProg), read where the tap lands, so a second date picked in
  // an open calendar writes on the program the first one handed back.
  const hand = useRef<WeekHand>({ prog: null, own: null }).current;
  // ── The live bar and Back to your run (D272 item 3, Amendment 4; ./run-recorder/live-run.ts) ──
  // A run still going with the recorder minimized. The recorder hands it over as it starts to close (`going`), and
  // the module is asked for it as the shell is built, on each return to the front and as the test bench closes;
  // the bench can pause or finish any run, so what was held is let go while it is open.
  const [live, setLive] = useState<LiveRun | null>(null);
  const readLive = useCallback((): void => { if (GPS) readLiveRun(phoneStore, GPS, () => hand.prog, setLive); }, [hand]);
  useEffect(() => { if (bench) setLive(null); else readLive(); }, [bench, readLive]);
  useEffect(() => {
    const front = AppState.addEventListener('change', (s) => { if (s === 'active') readLive(); });
    return () => front.remove();
  }, [readLive]);
  // The recorder open out of the bar, on the run going, or none.
  const [fromBar, setFromBar] = useState<RecordFrom | null>(null);
  const barOn = barShows(live, !!record || !!fromBar, bench);
  const { width: vw, height: vh } = useWindowDimensions();
  // Where This Week answers for the run card it is showing, while it is the tab shown.
  const places = useRef<CardPlaces>({ ask: null }).current;
  // What every screen is told: the bar's room under a tab, the run for its card's button, and the recorder's way to hand its run over.
  const shell = useMemo<LiveShell>(() => ({
    room: barRoom(barOn), live, places,
    going: (lines) => setLive(lines ? liveOf(phoneStore, hand.prog, lines) : null),
  }), [barOn, live, places, hand]);
  /** Saved or deleted from the recorder the bar opened, and closed: the toast, and a saved run judged for the mile nudge, as from its card. */
  const afterBar = ({ toast: words, logged: day }: RecordAfter): void => {
    say(words);
    if (day) logged(day.prog, day.week, day.key);
  };
  /** A tap on the bar: the recorder opens out of it, on the run's day as its card would hand it over. */
  const openFromBar = (): void => {
    if (live) setFromBar(recordFromBar(phoneStore, hand.prog, live.run, new Date(), () => {}));
  };
  // ── The watch import (D292 with Amendments 1 and 4; ./watch-import) ──
  // Health is read as the shell is built, on each return to the front, and when Health wakes the app for a new
  // workout, once the athlete has answered iOS's sheet (Your watch, on Bugs). A run placed draws This Week again, and
  // the athlete is told once, with the app in front and nothing over the screen (a pop-up or a toast is waited out).
  // Every screen learns which run cards still show a watch's numbers.
  const [watchOn, setWatchOn] = useState(() => !!readWatch(phoneStore).since);
  // iOS keeps its own word on whether its Health sheet was shown to this app on this phone. A backup loaded on a new
  // phone brings the day connected with it and not that word: until iOS has asked, nothing is read and nothing
  // listens, and Your watch offers Allow again.
  const [healthAsked, setHealthAsked] = useState<boolean | null>(null);
  useEffect(() => { if (HEALTH) HEALTH.asked().then(setHealthAsked, () => setHealthAsked(false)); }, []);
  const sayRef = useRef(say);
  sayRef.current = say;
  const coveredRef = useRef(false);
  coveredRef.current = !!pop || !!toast || !!pain;
  const tellWatch = useCallback((): void => tellWhenClear({
    store: phoneStore,
    front: () => AppState.currentState === 'active',
    covered: () => coveredRef.current,
    say: (words) => sayRef.current(words),
    later: (run, ms) => { timers.current.push(setTimeout(run, ms)); },
  }), []);
  const readHealth = useMemo(() => (HEALTH ? watchReader(
    { store: phoneStore, health: HEALTH, gps: GPS, program: () => programFor(phoneStore, hand.prog, Date.now()), now: () => Date.now(),
      coros: COROS_PHONE ? (dates) => corosRuns(COROS_PHONE!, dates) : null },
    (r) => { setWrites((n) => n + 1); askWatched(r.records); tellWatch(); },
  ) : null), [hand, tellWatch, askWatched]);
  useEffect(() => {
    if (!HEALTH || !readHealth || !watchOn || healthAsked !== true) return;
    readHealth();
    tellWatch();
    const stop = HEALTH.watch(readHealth);
    const front = AppState.addEventListener('change', (s) => { if (s === 'active') { readHealth(); tellWatch(); } });
    return () => { front.remove(); stop(); };
  }, [readHealth, tellWatch, watchOn, healthAsked]);
  /** Allow on Your watch: iOS's sheet; once answered the day is kept, and the effect above reads Health and listens. */
  const allowHealth = (): Promise<boolean> => (HEALTH ? allowWatch(phoneStore, HEALTH, Date.now()) : Promise.resolve(false)).then((ok) => {
    if (ok) { setWatchOn(true); setHealthAsked(true); setWrites((n) => n + 1); }
    return ok;
  });
  const watchShell = useMemo<WatchShell>(() => ({
    shows: (week, key) => !!hand.prog && watchShows(phoneStore, hand.prog.id, week, key),
  }), [hand]);
  // ── The watch's guided setup (D292 Amendment 3; ./watch-import/WatchSetup) ──
  // A cover over the whole screen, opened by the card on This Week and by Your watch on Bugs: Steps until the watch
  // is set up, the Checklist after. THE CHECK (watch-check.ts) runs beside each read, as the shell is built and on
  // each return to the front, and when the setup asks (I did it, Check again). What it found is kept here, in
  // memory, for Step 3, the Checklist and Your watch's line: counts only, and nothing is written.
  const [watchCheck, setWatchCheck] = useState<WatchCheck | null>(null);
  const checkHealth = useCallback((): Promise<void> => (HEALTH
    ? checkWatch(HEALTH, readWatch(phoneStore).source, Date.now()).then(setWatchCheck, () => { /* Health answered nothing: the next check asks again */ })
    : Promise.resolve()), []);
  useEffect(() => {
    if (!HEALTH || !watchOn || healthAsked !== true) return;
    checkHealth();
    const front = AppState.addEventListener('change', (s) => { if (s === 'active') checkHealth(); });
    return () => front.remove();
  }, [checkHealth, watchOn, healthAsked]);
  const [setup, setSetup] = useState<SetupFrom | null>(null);
  // Not now on the card: kept in the store, so the card stays away at the next launch.
  const [inviteOff, setInviteOff] = useState(() => inviteHidden(phoneStore));
  const setupShell = useMemo<SetupShell>(() => ({
    open: setSetup,
    check: watchCheck,
    hidden: inviteOff,
    hide: () => { hideInvite(phoneStore); setInviteOff(true); },
    health: !!HEALTH,
    asked: healthAsked !== false,
  }), [watchCheck, inviteOff, healthAsked]);
  // ── Send to watch (P-SENDTOWATCH; ./watch-import/send-context) ──
  // The program's runs kept on COROS once the athlete turns it on, on Your watch; the taps that take them off are a sheet.
  const [takingOff, setTakingOff] = useState(false);
  const sender = useCorosSend({
    store: phoneStore, coros: COROS_PHONE, shown: tab === 'bugs' || !!record, tab, onTaps: () => setTakingOff(true),
    program: () => programFor(phoneStore, hand.prog, Date.now()) as SendProgram | null, held: () => hand.prog as unknown as SendProgram | null,
  });
  // The plan gone from COROS closes its taps: whoever went there by hand comes back to the send button.
  const toTake = sender.view.kind === 'on' || sender.view.kind === 'blocked';
  useEffect(() => { if (!toTake) setTakingOff(false); }, [toTake]);
  // ── Random Workout (random-wildcard.ts; ./random-workout) ──
  // What a day's open leaves behind for the app's life (the page's currentDayKey, _unitLabel and stale warning): the
  // deck and the session sheet set it as they open, a program made active clears its day, and a Wildcard's cards
  // read it. The filter, the last draw and the reset's ask outlive the sheet, as today's screen keeps them.
  const inHand = useRef(newDayInHand()).current;
  const randState = useRef(newRandState()).current;
  const randReset = useRef<ResetAsk>({ pending: false }).current;
  const [random, setRandom] = useState<{ prog: RandProgram; week: number; opened: RandSheet; n: number } | null>(null);
  const randomN = useRef(0);
  // ── The wizard (wizard.ts, wizard-generate.ts; ./wizard) ──
  // Open over the whole screen, a count so each Build New Program is a wizard of its own with a draft of its own.
  // EVERY KEYED CHILD OF THE ROOT NAMES ITS KIND IN ITS KEY. Each is counted from one, and they are siblings: keyed by
  // the bare count, the first wizard and the first calendar were both "1", and closing the calendar made React build
  // the wizard again, on its first step with a new draft (seen on the simulator after a race date's pick, Reset and
  // check; once the session before after a start date's).
  const [wizard, setWizard] = useState<number | null>(null);
  const wizardN = useRef(0);
  // After Generate This Week shows the new program with no launch's reminder: the page makes no launch there.
  const quiet = useRef(false);
  // The page's _ovDraft: one draft for the app's life, so Traveling? opens on the dates it last held.
  const ovDraft = useRef<OverlayDraft>(newOverlayDraft());
  const [change, setChange] = useState<{ session: OverlaySession; draft: OverlayDraft; n: number } | null>(null);
  const changeN = useRef(0);
  const [dateAsk, setDateAsk] = useState<{ ask: DateAsk; n: number } | null>(null);
  const dateN = useRef(0);
  const openDate = (ask: DateAsk): void => setDateAsk({ ask, n: ++dateN.current });
  const [resets, setResets] = useState(0);
  const report = refreshReport(say);
  const session = (): OverlaySession | null => (hand.prog ? { store: phoneStore, prog: hand.prog as unknown as OverlayProgram } : null);
  /** What a chip's tap left, in today's order: the program in hand, This Week drawn, the toast or the pop-up. */
  function took(s: OverlaySession, r: OverlayTap | null): void {
    if (!r) return;
    if (r.prog) setHeld(r.prog as unknown as DeckProgram);
    setWrites((n) => n + 1);
    if (r.toast) say(r.toast);
    if (r.pop) {
      const ps = { store: phoneStore, prog: r.prog || s.prog } as unknown as PopSession, now = new Date();
      raise(ps, popOf(ps, r.pop, now, Math.random), null, r.acts || null);
    }
  }
  // The question rises over This Week once nothing else is open on it.
  const bare = onWeek && !deck && !record && !fromBar && !bench && !cover && wizard === null && !setup && !takingOff && !random && !rest && !mile && !change && !dateAsk && !over && !nudge && !pop;
  useEffect(() => {
    if (!asking.current || !bare) return;
    const raise = (): void => { const a = asking.current; asking.current = null; if (a) setPain(a); };
    const t = setTimeout(raise, NUDGE_DELAY_MS);
    return () => clearTimeout(t);
  }, [waits, bare]);
  const painSaid = (word: PainWord): void => {
    const ask = pain, s = session();
    setPain(null);
    const r = ask && painAnswer(phoneStore, ask, word, Date.now(), report);
    if (r && s) took(s, { toast: r.toast || null, closed: true, ...(s.prog.id === ask.progId ? { prog: r.prog as unknown as OverlayProgram } : {}) });
  };
  /** A date picked for This Week's row: stored, the program in hand, the title back on today's when the page's is. */
  const dated = (which: 'race' | 'start', iso: string): void => {
    const prog = hand.prog as unknown as DatedProgram | null, now = Date.now();
    const r = which === 'race' ? setProgRace(phoneStore, prog, iso, now, report) : setProgStart(phoneStore, prog, iso, now, report);
    if (!r) return;
    if (r.set) {
      setHeld(r.prog as unknown as DeckProgram);
      const t = titleAfterDate(hand.own, r.prog, midnight(new Date(now)));
      hand.own = t.own;
      if (t.reset) setResets((n) => n + 1);
    }
    setWrites((n) => n + 1);
    say(r.toast);
  };
  const asked = (ask: WeekAsk): void => {
    const s = session();
    if (!s) return;
    const now = new Date();
    if (ask.kind === 'hurt' || ask.kind === 'travel') {
      const draft = ask.kind === 'hurt' ? openInjury(ovDraft.current, s.prog, now) : openTravel(ovDraft.current, now);
      ovDraft.current = draft;
      setChange({ session: s, draft, n: ++changeN.current });
    } else if (ask.kind === 'random') {
      // The page's openRandom: a fresh draw under the week in hand, its cards read as the last opened day left things.
      const prog = s.prog as unknown as RandProgram, week = hand.own || 1;
      setRandom({ prog, week, opened: openRandom(randState, phoneStore, prog, inHand, week, Math.random, now.getTime()), n: ++randomN.current });
    } else if (ask.kind === 'remove') took(s, removeOverlay(s, ask.id, now.getTime(), report));
    else if (ask.kind === 'back') took(s, imBackFromInjury(s, ask.id, now.getTime(), report));
    else if (ask.kind === 'answer') took(s, injReassess(s, ask.id, ask.ans, now.getTime()));
    else openDate({ value: ask.value, min: null, onChange: (iso) => dated(ask.which, iso) });
  };

  return (
    <SetupContext.Provider value={setupShell}>
    <LiveContext.Provider value={shell}>
    <View style={[styles.root, { backgroundColor: p.bg }]}>
      <StatusBar style={p === NIGHT ? 'light' : 'dark'} />
      {tab === 'home' ? (
        <Programs key={'programs' + homeTaps} palette={p} store={phoneStore} state={list} calm={calm} say={say} onSwitch={() => { inHand.dayKey = null; go('week'); }}
          onGone={(id) => { if (progress.viewId === id) progress.viewId = null; if (hand.prog && hand.prog.id === id) inHand.dayKey = null; }} onCover={setCover} onBuild={() => setWizard(++wizardN.current)} />
      ) : tab === 'week' ? (
        <Animated.View testID="week-under" style={{ flex: 1, transform: [{ scale: under }] }}>
          <WatchContext.Provider value={watchShell}>
          <ThisWeek palette={p} store={phoneStore} tick={tick} held={held} hand={hand} inHand={inHand} resets={resets} onAsk={asked} onDeck={(open, from) => setDeck({ open, from })} onSheet={(s) => { setGoing(false); setSheet(s); }} onRecord={GPS ? (rec, from) => recordDoor(phoneStore, GPS!, { prog: rec.prog.id, week: rec.week, key: rec.key }, () => setRecord({ rec, from }), say) : null} onRest={(ask) => askRest(ask)} onLaunch={launched} />
          </WatchContext.Provider>
        </Animated.View>
      ) : tab === 'progress' ? <Progress key={'progress' + progressTaps} palette={p} store={phoneStore} state={progress} say={say} /> : (
        <SendContext.Provider value={sender}>
        <Bugs palette={p} state={bugs} store={phoneStore} look={look} say={say} onAfresh={onAfresh} onRecorder={GPS ? () => setBench(true) : null}
          onLook={(l) => { setLook(phoneStore, l); setLookNow(readLook(phoneStore)); }}
          onWatch={HEALTH ? allowHealth : null} watchAsked={healthAsked !== false}
          inHand={() => ({ program: hand.prog as { name?: string; goal?: string; id?: string } | null, week: hand.own || 1 })} />
        </SendContext.Provider>
      )}
      {/* The pill glides from tab to tab and the bar takes a drag (D266, ./tab-bar). */}
      <TabGlide>
      <View testID="tab-bar" style={[styles.tabbar, { bottom: Math.max(12, insets.bottom), backgroundColor: p.nav, borderColor: p.navEdge }]}>
        <TabButton id="tab-home" label="Programs" on={tab === 'home'} palette={p} onPress={() => go('home')} icon={(c) => <Home color={c} />} />
        <TabButton id="tab-week" label="This Week" on={tab === 'week'} palette={p} onPress={() => go('week')} icon={(c) => <Calendar color={c} size={22} />} />
        <TabButton id="tab-progress" label="Progress" on={tab === 'progress'} palette={p} onPress={() => go('progress')} icon={(c) => <Bars color={c} />} />
        {/* The athlete reads Profile (D298); the tab's key and its ids keep the name bugs in code. */}
        <TabButton id="tab-bugs" label="Profile" on={tab === 'bugs'} palette={p} onPress={() => go('bugs')} icon={(c) => <User color={c} />} />
        <TabPill palette={p} />
      </View>
      </TabGlide>
      {/* The live bar: the tab bar's sibling, so whatever covers or dims the tab bar covers or dims it. */}
      {barOn && live && <LiveBar palette={p} live={live} calm={calm} bottom={barBottom(insets.bottom)} onOpen={openFromBar} />}
      {deck && (
        <DeckOpening palette={p} store={phoneStore} open={deck.open} from={deck.from} calm={calm} under={under} onClose={() => setDeck(null)} onProgram={setHeld} onOver={setOver} say={say}
          onDone={(prog, week, dayKey) => { setDeck(null); complete({ store: phoneStore, prog } as unknown as PopSession, week, dayKey); }} />
      )}
      <SendContext.Provider value={sender}>
      {record && GPS && (
        <RecordOpening palette={p} gps={GPS} store={phoneStore} rec={record.rec} from={record.from} calm={calm} under={under} onClose={() => setRecord(null)}
          onAfter={(after) => { say(after.toast); if (after.logged) logged(after.logged.prog, after.logged.week, after.logged.key); }} />
      )}
      </SendContext.Provider>
      {fromBar && GPS && (
        <BarOpening palette={p} gps={GPS} store={phoneStore} rec={fromBar} box={barBox(vw, vh, insets.bottom)} calm={calm} under={under} onClose={() => setFromBar(null)}
          into={(done) => cardPlaceNow(tab === 'week' ? places.ask : null, { prog: fromBar.prog.id, week: fromBar.week, key: fromBar.key }, { vw, vh, scale: weekUnder() }, done)}
          onAfter={afterBar} />
      )}
      {sheet && (
        <SessionSheet palette={p} store={phoneStore} open={sheet} inHand={inHand} calm={calm} onClose={() => setSheet(null)} onProgram={setHeld} onOver={setOver} say={say}
          onRest={askRest} onLogged={(week, dayKey) => logged(sheet.prog.id, week, dayKey)} onGoing={() => setGoing(true)}
          onDone={(prog, week, dayKey) => { setSheet(null); complete({ store: phoneStore, prog } as unknown as PopSession, week, dayKey); }} />
      )}
      {bench && GPS && <RunRecorder palette={p} gps={GPS} onClose={() => setBench(false)} />}
      {cover}
      {wizard !== null && (
        <Wizard key={'wizard' + wizard} palette={p} store={phoneStore} say={say} report={report} onDate={openDate} onClose={() => setWizard(null)}
          onDone={() => {
            // D366: This Week opens as it does on a launch, on the title holding today. The program is the store's active one.
            quiet.current = true;
            inHand.dayKey = null;
            setWizard(null); setHeld(null); setTick((n) => n + 1); setTab('week');
          }} />
      )}
      {setup && (
        <WatchSetup palette={p} store={phoneStore} from={setup} asked={healthAsked !== false} check={watchCheck}
          onAllow={allowHealth} onCheck={checkHealth} say={say} onClose={() => setSetup(null)} />
      )}
      {takingOff && <TakeOff palette={p} calm={calm} onClose={() => setTakingOff(false)} />}
      {random && (
        <RandomWorkout key={'random' + random.n} palette={p} store={phoneStore} prog={random.prog} week={random.week} hand={inHand} opened={random.opened} state={randState} reset={randReset} calm={calm} say={say}
          onClose={() => setRandom(null)} onWrote={() => setWrites((n) => n + 1)}
          onComplete={(r) => {
            // The page's completeWildcard: This Week drawn again, then the Wildcard's own pop-up.
            const prog = random.prog;
            setWrites((n) => n + 1);
            timers.current.push(setTimeout(() => {
              const ps = { store: phoneStore, prog } as unknown as PopSession, now = new Date();
              raise(ps, popOf(ps, fireWildcardPopup(phoneStore, prog, r.isTraining, now), now, Math.random), null);
            }, WILD_POP_MS));
          }} />
      )}
      {rest && (
        <RestSheet key={'rest' + rest.n} palette={p} session={{ store: phoneStore, prog: rest.prog }} draft={rest.draft} calm={calm} say={say} onClose={() => setRest(null)}
          onWrote={() => { setWrites((n) => n + 1); if (rest.wrote) rest.wrote(); }} />
      )}
      {mile && (
        <MileSheet palette={p} store={phoneStore} open={mile} calm={calm} say={say} onClose={() => setMile(null)}
          report={refreshReport(say)}
          onDone={(o) => { if (o.prog) setHeld(o.prog as unknown as DeckProgram); if (o.toast) say(o.toast); }} />
      )}
      {change && (
        <ChangeSheet key={'change' + change.n} palette={p} session={change.session} draft={change.draft} calm={calm} say={say} report={report}
          onDraft={(d) => { ovDraft.current = d; }} onDate={openDate} onClose={() => setChange(null)}
          onDone={(r) => { if (r.prog) setHeld(r.prog as unknown as DeckProgram); setWrites((n) => n + 1); }} />
      )}
      {dateAsk && <DateBox key={'date' + dateAsk.n} palette={p} ask={dateAsk.ask} calm={calm} onClose={() => setDateAsk(null)} />}
      {toast && <Toast key={'toast' + toast.n} text={toast.text} icon={toast.icon} palette={p} bottom={96 + insets.bottom} onDone={() => setToast((t) => (t && t.n === toast.n ? null : t))} />}
      {over}
      {nudge && <MileNudge palette={p} text={nudgeText(nudge.offer)} calm={calm} onUpdate={() => answered(true)} onKeep={() => answered(false)} />}
      {pain && <PainQuestion palette={p} calm={calm} onAnswer={painSaid} />}
      {pop && <PopUp key={'pop' + pop.n} palette={p} view={pop.view} calm={calm} onAct={answer} onClose={() => setPop(null)} />}
    </View>
    </LiveContext.Provider>
    </SetupContext.Provider>
  );
}

/** The toast (overlays-components.css .toast with look.css): the run colour, ink type, fading in and out over 0.2 s. */
function Toast({ text, icon, palette: p, bottom, onDone }: { text: string; icon: string | null; palette: Palette; bottom: number; onDone: () => void }) {
  const shown = useRef(new Animated.Value(0)).current;
  // While the live bar shows the toast stands over it, not across it (D272 Amendment 4: the bar's 64).
  const room = useBarRoom();
  useEffect(() => {
    Animated.timing(shown, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    const out = setTimeout(() => Animated.timing(shown, { toValue: 0, duration: 200, useNativeDriver: true }).start(onDone), 2200);
    return () => clearTimeout(out);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <View pointerEvents="none" style={[styles.toastWrap, { bottom: bottom + room }]}>
      <Animated.View testID="toast" accessibilityLiveRegion="polite" style={[styles.toast, { backgroundColor: p.run, opacity: shown }]}>
        {/* Today's toast is one line that may run past the screen's edges; here a long one takes a second line, so its words are read whole. */}
        {icon !== null && <SvgXml xml={asyIcon(icon, 13).replace(/ style="[^"]*"/, '')} color="#0a0a0a" width={13} height={13} />}
        <Text numberOfLines={2} style={[styles.toastText, icon !== null && styles.toastWords]}>{(icon !== null ? ' ' : '') + text}</Text>
      </Animated.View>
    </View>
  );
}

function TabButton({ id, label, on, palette: p, onPress, icon }: { id: string; label: string; on: boolean; palette: Palette; onPress: () => void; icon: (color: string) => React.ReactNode }) {
  // The pill is the tab's ground (TabPill); the tab's colour is signal by its share of the pill, a signal face laid
  // over the muted one at that share, and its icon sinks to 0.84 on a press (D266 items 1 and 3).
  const g = useTabGlide(id, on, onPress);
  const face = (color: string): React.ReactNode => (
    <>
      <Animated.View style={{ transform: [{ scale: g.icon }] }}>{icon(color)}</Animated.View>
      <Text style={[styles.tabLabel, { color }]}>{label}</Text>
    </>
  );
  return (
    <Pressable testID={id} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: on }} onPress={onPress} onPressIn={g.pressIn} onPressOut={g.pressOut} onLayout={g.onLayout} style={[styles.tab, styles.tabUp]}>
      {face(p.muted)}
      <Animated.View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none" style={[styles.tab, styles.tabOn, { opacity: g.share }]}>{face(p.signal)}</Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  // The floating tab bar (look.css .tabbar, D263): 12 from the sides, above the home indicator.
  tabbar: { position: 'absolute', left: 12, right: 12, flexDirection: 'row', padding: 6, borderRadius: 34, borderWidth: 1, boxShadow: '0 10px 30px rgba(0,0,0,0.18)' },
  tab: { flex: 1, alignItems: 'center', gap: 3, paddingTop: 9, paddingHorizontal: 4, paddingBottom: 8, borderRadius: 28 },
  // The label's line is WebKit's 16, iOS's own 14.3 and 1.7 under it (Programs.tsx has the measure): the bar was 1.7 short.
  // The tab's signal face, over its muted one: the same box, drawn at the tab's share of the pill.
  tabOn: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  // A tab stands over the pill, which is drawn after it in the bar (TabPill).
  tabUp: { zIndex: 1 },
  tabLabel: { fontFamily: DISPLAY, fontSize: 12, fontWeight: '700', paddingBottom: 1.7 },
  toastWrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  toast: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 4, maxWidth: '92%' },
  toastWords: { flexShrink: 1 },
  toastText: { fontFamily: DISPLAY, fontSize: 14, fontWeight: '700', color: '#0a0a0a', textAlign: 'center' },
});
