// What the explosive work tests read (D358): the two name lists, typed by hand from the ruling and never taken from the
// engine, the programs they are read on, and a day as plain lines.
import { createRequire } from 'node:module';
import type { Cfg } from '@ia/core';
import { fixtures, loadCore } from './core-engine.ts';

const require = createRequire(import.meta.url);
const L = require('../lattice193.js') as { EQUIP: string[]; EXPER_FULL: string[]; SEEDS_WIDE: number[] };

export interface Day { title?: string; sections?: { label?: string; superset?: boolean; items?: { name: string; detail?: string }[] }[] }
export interface Prog { weeks: Record<string, Record<string, Day>> }

/** Slams, swings, jumps, burpees, mountain climbers and their kind. */
export const EXPLOSIVE = /slam|swing|jump|burpee|mountain climber|skater|bounds|pogo|high knees|thruster|\bclean\b|snatch|jerk|wall ball|plyo|rotary toss/i;
const HINGE = /deadlift|good morning/i;
const FOCI = ['strength', 'hypertrophy', 'fatloss', 'balanced', 'support_strength', 'support_athletic', 'support_prevention'];
/** Every protect plan, and working around a lower back or a hip. */
export const NO_EXPLOSIVE: [string, string][] = [
  ['lowback', 'protect'], ['hip', 'protect'], ['knee', 'protect'], ['ankle', 'protect'], ['calf', 'protect'], ['shoulder', 'protect'],
  ['elbow', 'protect'], ['lowback', 'workaround'], ['hip', 'workaround'],
];
export const SEEDS = L.SEEDS_WIDE;

const IA = loadCore();
const clean = (s: unknown): string => String(s ?? '').replace(/<svg[\s\S]*?<\/svg>\s*/g, '').trim();
export const build = (cfg: object): Prog => IA.buildProgram(cfg as Cfg) as unknown as Prog;
export const days = (p: Prog): [string, Day][] => Object.entries(p.weeks).flatMap(([w, wk]) => Object.entries(wk).map(([d, day]): [string, Day] => [`w${w} ${d}`, day]));
export const names = (day: Day): string[] => (day.sections ?? []).flatMap((s) => (s.items ?? []).map((i) => clean(i.name)));
export const lines = (day: Day): string[] => Array.from(day.sections ?? [], (s) => `${clean(s.label)}${s.superset ? ' (superset)' : ''}: ${(s.items ?? []).map((i) => `${clean(i.name)} ${i.detail ?? ''}`).join(' | ')}`);
export const isHingeDay = (day: Day): boolean => (day.sections ?? []).some((s) => /^Main/.test(clean(s.label)) && HINGE.test(clean(s.items?.[0]?.name)));
/** The explosive moves on a day led by a hinge; none on any other day. */
export const onHingeDay = (day: Day): string[] => (isHingeDay(day) ? names(day).filter((n) => EXPLOSIVE.test(n)) : []);

/** A day's movements, the taper note (a section of words) left out. */
export const moves = (day: Day): string[] => (day.sections ?? []).filter((s) => !/^Taper/.test(clean(s.label))).flatMap((s) => (s.items ?? []).map((i) => clean(i.name)));
/** Whether a day opens on a lead: a Main lift, or a taper week's Primer. */
export const hasLead = (day: Day): boolean => (day.sections ?? []).some((s) => /^(Main|Primer)\b/.test(clean(s.label)) && (s.items ?? []).length > 0);
interface Row { tag: string; cfg: object }
const rows = (foci: string[], seeds: number[], injury: object | null): Row[] => foci.flatMap((liftingFocus) => L.EQUIP.flatMap((equipment) => L.EXPER_FULL.flatMap((experience) =>
  seeds.map((seed) => ({ tag: [liftingFocus, equipment, experience, seed].join(' '), cfg: { ...fixtures.HALF_MANNY, liftingFocus, equipment, experience, seed, injury } })))));
export const healthy = (seeds: number[]): Row[] => rows(FOCI, seeds, null);
export const injured = (region: string, tier: string, seeds: number[], foci = ['support_prevention', 'support_athletic']): Row[] => rows(foci, seeds, { region, tier });
export const ALL_FOCI = FOCI;
