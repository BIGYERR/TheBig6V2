/**
 * The program config: what the wizard writes (WD in index.html) and buildProgram reads. buildProgram never mutates it.
 *
 * Written from the app's code (startWizard, doGenerate, the cfg reads in the engines) and from real configs. The word
 * lists are the app's own (LIFTING_OPTIONS, LIFTING_FOCUS_TO_GOAL, CARDIO_GOALS_BY_TYPE); a value outside them fails
 * the shape check in tests/integration/program-shape.test.ts, so a new one is added here on purpose.
 */

/** Week day keys, in the app's order (Sunday first, as prog.weeks and cfg.days hold them). */
export const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;
export type DayKey = (typeof DAY_KEYS)[number];

export const CARDIO_TYPES = ['run', 'bike', 'swim'] as const;
export type CardioType = (typeof CARDIO_TYPES)[number];

/** Every cardio goal the wizard offers (CARDIO_GOALS_BY_TYPE). */
export const CARDIO_GOAL_IDS = [
  'run_5k', 'run_10k', 'run_half', 'run_marathon', 'run_pace_goal', 'run_base',
  'bike_century', 'bike_50', 'bike_ftp', 'bike_cals', 'bike_base',
  'swim_tri', 'swim_mile', 'swim_100_time', 'swim_500_time', 'swim_base',
] as const;
export type CardioGoalId = (typeof CARDIO_GOAL_IDS)[number];

/** The wizard's lifting focus choices: four on the body path, three support focuses on the event path. */
export const LIFTING_FOCUSES = [
  'strength', 'hypertrophy', 'fatloss', 'balanced', 'support_strength', 'support_athletic', 'support_prevention',
] as const;
export type LiftingFocus = (typeof LIFTING_FOCUSES)[number];

/** The internal goal a lifting focus maps to (LIFTING_FOCUS_TO_GOAL). */
export const GOALS = ['strength', 'hypertrophy', 'fatloss', 'balanced', 'athletic', 'endurance'] as const;
export type Goal = (typeof GOALS)[number];

export const EXPERIENCES = ['beginner', 'intermediate', 'advanced'] as const;
export type Experience = (typeof EXPERIENCES)[number];

/** The six equipment tiers, in the order the wizard lists them. */
export const EQUIPMENT = ['bodyweight', 'minimal', 'home_basic', 'home_full', 'commercial', 'crossfit'] as const;
export type Equipment = (typeof EQUIPMENT)[number];

export const UNITS = ['lbs', 'kg'] as const;
export type Unit = (typeof UNITS)[number];

export const INJURY_TIERS = ['workaround', 'protect'] as const;
export type InjuryTier = (typeof INJURY_TIERS)[number];

/** cfg.injury: a region and how it behaves. Overlays add one of the two flags. */
export interface Injury {
  /** 'knee', 'shoulder', 'lowback', 'elbow', 'hip', 'ankle', 'calf' (v0.245.0) and the rest of the injury plan's regions. */
  region: string;
  tier: InjuryTier;
  /** Optional: only the bridge overlay sets it. */
  bridge?: true;
  /** Optional: only the half-step overlay sets it. */
  halfstep?: true;
}

/**
 * When an injury took running, in days from the program's first Monday (hurtRuns, P-HURTRUNS). `run`: the first day
 * running is back, absent while it is not. `full`: the first day runs are full length again, absent while they are cut.
 * `free` and `sore`: the days of the long runs answered so (P-PAINFREE), a pain free one only from I'm back on.
 */
export interface HurtRun { at: number; run?: number; full?: number; free?: number[]; sore?: number[] }

/**
 * Where a mile best came from: seeded from a finished program (V172 D7b: prog, n), or edited on the goal sheet (at, wk,
 * and the time it replaced in from). Optional throughout.
 */
export interface MileBestSource {
  kind: string;
  prog?: string;
  n?: number;
  /** Optional: an edit's date (YYYY-MM-DD). */
  at?: string;
  /** Optional: the program week an edit was made in. */
  wk?: number;
  /** Optional: the mile best an edit replaced, and where that one came from. */
  from?: { mins: string; secs: string; kind: string };
}

/**
 * One sport's goal. The wizard stores what the athlete typed, as text. Every field but `id` is optional: which ones a
 * goal carries depends on the goal (a pace goal has a target, a race has a mile best and a baseline, FTP has ftp).
 */
export interface CardioGoal {
  /** A CardioGoalId; a stored program can carry an older id (run_mile_time), which the engine maps on read. */
  id: string;
  label?: string;
  mileBestMins?: string;
  mileBestSecs?: string;
  mileBestSrc?: MileBestSource;
  baselineDist?: string;
  baseline?: string;
  /** A race goal: the miles a week run in the past month (D357 A7), as typed; blank when not said. */
  weekMiles?: string;
  targetDist?: string;
  paceUnit?: string;
  targetMins?: string;
  targetSecs?: string;
  targetTime?: string;
  swimUnit?: string;
  /** Swim time goals: the current 500 (the 500 goal) or the current 100 (the 100 goal), minutes and seconds. */
  baseMins?: string;
  baseSecs?: string;
  /** The 100 goal: the current 500, the clock's anchor. */
  base500Mins?: string;
  base500Secs?: string;
  ftp?: string;
}

export type CardioGoals = Partial<Record<CardioType, CardioGoal>>;

/**
 * Where an athlete joined a race plan (D357 A6), written once when the program is made and again when the race moves:
 * the first week whose long run was still ahead, the longest run of the past month in miles, and the first week whose
 * speed day was still ahead. No `ease` when they had already trained: a moved race is not a new start. `weekly` is the
 * miles a week they already run (D357 A7). Each answer is there only when it was given. Once the longest run they typed
 * is four weeks old and they have trained, `mi` is what they ran in the last four weeks and `early` the longer of the two,
 * which the early long runs of an athlete with `weekly` still start from. `back` is the longest run of the last four weeks
 * when a race moved or a goal was switched with training done (D357 A8): the early long runs start from it, typed or not.
 */
export interface RunOpen { week: number; mi?: number; ease?: number; weekly?: number; early?: number; back?: number }

/**
 * A race plan lined up with its race under a program already trained in (D357 A7 call 16): program week `w` runs the
 * plan's week `w - by`. A trained week is stored by its number, so the start never moves and the plan does. `before` is
 * the plan they were on, kept for the weeks between now and the new plan's first: its run goal, its length, where it sat
 * itself and its entry gate.
 */
export interface RaceSlide { by: number; before?: { goal: CardioGoal; weeks: number; by?: number; open?: RunOpen } }

export interface Cfg {
  name: string;
  /** The wizard writes 'body', 'event' or 'both'; the engine only asks whether it is 'event'. Older configs carry other words. */
  primaryPath: string;
  cardioTypes: CardioType[];
  cardioGoals: CardioGoals;
  eventTargeted: boolean;
  liftingFocus: LiftingFocus;
  experience: Experience;
  /** The wizard writes '18-35', '36-54' or '55+'; older configs carry other brackets ('36-45'), which the tables default. */
  ageBracket: string;
  equipment: Equipment;
  unit: Unit;
  restDays: DayKey[];
  days: DayKey[];
  bench: number;
  squat: number;
  deadlift: number;
  /** Optional: without one the engine seeds from the clock, so a test always pins it. */
  seed?: number;
  /** Optional: an ISO date (YYYY-MM-DD), only on race goals. The wizard writes '' for none; null reads the same. */
  raceDate?: string | null;
  /** Optional: only on an injured program. */
  injury?: Injury | null;
  /** Optional: written into prog.cfg by buildProgram (LIFTING_FOCUS_TO_GOAL of liftingFocus). */
  goal?: Goal;
  /** Optional: permanent swaps the athlete accepted, old exercise name to new. */
  exSwapPrefs?: Record<string, string>;
  /** Optional: the wizard's start date (YYYY-MM-DD); moved onto the program and deleted from cfg before storing. */
  startDate?: string;
  /** Optional and uncertain: read once by buildProgram; the wizard's "no race" button writes null. */
  raceDateWeeks?: number | null;
  /** Optional: a test goal's pinned test week (doGenerate), null when nothing pins. */
  _testWeek?: number | null;
  /** Optional: the program length doGenerate settled on. */
  _raceDateCappedWeeks?: number;
  /** Optional: a race plan's entry gate, only when the athlete said how far they have run. */
  _runOpen?: RunOpen;
  /** Optional: how far a race plan sits from the program's first week, once a trained program's race or race goal moved. */
  _slide?: RaceSlide;
  /** Optional: the program ends on one more calendar week than its race plan, for a race on Monday to Wednesday (D357 A7 call 17). */
  _raceTail?: 1;
  /** Optional and uncertain: the pace-shift map refreshProgram derives (paceShiftMap); its shape is not typed yet. */
  _paceShift?: Record<string, unknown>;
  /** Optional: the injuries that took running, derived on every launch from the program's overlays, never an athlete's answer. */
  _hurtRuns?: HurtRun[];
  /** Optional: set on the travel overlay's variant builds only. */
  _travel?: boolean;
}

/** The cfg copy a program carries: the input with its goal, seed, cardio types and goals filled in. */
export interface ProgramCfg extends Cfg {
  goal: Goal;
  seed: number;
}
