// This Week's marks, as today's screen draws them (frontends/app/src/app/screens/week-view/week-view.ts and marks/
// wildcard.ts): the same paths, sizes and stroke widths, on react-native-svg. Each takes its colour, as the web's
// take currentColor.
import { Animated, Text, View } from 'react-native';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Polyline, RadialGradient, Rect, Stop, SvgXml } from 'react-native-svg';

import { asyIcon } from '@ia/core/engine/icons.ts';

import { DISPLAY } from '../theme';
import { BREAK, dumbbellPose } from './skip-motion';

interface Mark { color: string; size?: number }
const STROKE = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** The race row's flag. */
export function Flag({ color, size = 22 }: Mark) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" {...STROKE} stroke={color} strokeWidth={1.8}><Path d="M5 21V4M5 4h11l-2 4 2 4H5" /></Svg>;
}

/** The calendar: the Program start box, and the This Week tab. */
export function Calendar({ color, size = 20 }: Mark) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...STROKE} stroke={color} strokeWidth={2}>
      <Rect x={3} y={4} width={18} height={18} rx={2} ry={2} /><Line x1={16} y1={2} x2={16} y2={6} /><Line x1={8} y1={2} x2={8} y2={6} /><Line x1={3} y1={10} x2={21} y2={10} />
    </Svg>
  );
}

/** The Programs tab's house (today's tab bar, screens-late.html). */
export function Home({ color, size = 22 }: Mark) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...STROKE} stroke={color} strokeWidth={2}>
      <Path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><Path d="M9 22V12h6v10" />
    </Svg>
  );
}

/** Three bars: the Progress tab (today's tab bar draws the same three lines). */
export function Bars({ color, size = 22 }: Mark) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...STROKE} stroke={color} strokeWidth={2}>
      <Line x1={12} y1={20} x2={12} y2={10} /><Line x1={18} y1={20} x2={18} y2={4} /><Line x1={6} y1={20} x2={6} y2={16} />
    </Svg>
  );
}

/** A done day's check, and a done card's. */
export function Check({ color, size = 16 }: Mark) {
  return <Svg width={size} height={size} viewBox="0 0 16 16" {...STROKE} stroke={color} strokeWidth={2.2}><Path d="M3 8.5l3.2 3L13 4.5" /></Svg>;
}

/** The Skipped pill's cross. */
export function Cross({ color, size = 11 }: Mark) {
  return <Svg width={size} height={size} viewBox="0 0 12 12" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round"><Path d="M2.5 2.5l7 7M9.5 2.5l-7 7" /></Svg>;
}

/** A half of the dumbbell as it sits when the lift is on: moved nowhere, turned by nothing. */
const WHOLE = 'translate(0 0) rotate(0 12 12)';

/**
 * The lift card's dumbbell, in two halves; broken on a skipped lift, each half drooping at the break (D284). A whole
 * half is handed WHOLE, never no transform at all: the lift card is one view kept across the days (its key is its
 * kind), and react-native-svg leaves a group as it last stood when its transform is taken away, so the dumbbell of a
 * day whose lift is on stayed broken after a day whose lift was skipped (Mario's phone, IA Next build 105).
 * `at`, while the Skip pill's snap plays, is the break's eased progress (skip-motion.ts): 0 whole, 1 broken.
 */
export function Dumbbell({ color, size = 18, broken = false, at }: Mark & { broken?: boolean; at?: number }) {
  const p = at === undefined ? (broken ? 1 : 0) : at;
  const pose = p > 0 && p < 1 ? dumbbellPose(p) : null;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...STROKE} stroke={color} strokeWidth={2} style={{ overflow: 'visible' }}>
      <G transform={pose ? pose.left : p >= 1 ? 'translate(-2 1.2) rotate(22 6 12)' : WHOLE}><Path d="M3 10v4M6 8v8M9 10v4M9 12h3" /></G>
      <G transform={pose ? pose.right : p >= 1 ? 'translate(2 1.2) rotate(-22 18 12)' : WHOLE}><Path d="M15 10v4M18 8v8M21 10v4M15 12h-3" /></G>
    </Svg>
  );
}

/**
 * The lift card's dumbbell while it breaks or mends (D284 Snap): each half its own small drawing, turned and moved by
 * `at` (the eased progress along the break, 0 whole, 1 broken) on the native driver, so the break runs on frames the
 * screen's own work cannot hold up. The left half turns about its inner plate (6, 12 of the 24 box), the right the
 * mirror about (18, 12), as the still pose draws them.
 */
export function DumbbellMoving({ color, size = 18, at }: Mark & { at: Animated.AnimatedInterpolation<number> }) {
  const u = size / 24;
  const steps = BREAK.map((b) => b.at);
  const along = (side: -1 | 1) => ({
    transformOrigin: side < 0 ? '25% 50%' : '75% 50%',
    transform: [
      { translateX: at.interpolate({ inputRange: steps, outputRange: BREAK.map((b) => side * b.x * u) }) },
      { translateY: at.interpolate({ inputRange: steps, outputRange: BREAK.map((b) => b.y * u) }) },
      { rotate: at.interpolate({ inputRange: steps, outputRange: BREAK.map((b) => -side * b.deg + 'deg') }) },
    ],
  });
  const half = (d: string) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...STROKE} stroke={color} strokeWidth={2} style={{ overflow: 'visible' }}><Path d={d} /></Svg>
  );
  return (
    <View style={{ width: size, height: size }}>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, along(-1)]}>{half('M3 10v4M6 8v8M9 10v4M9 12h3')}</Animated.View>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, along(1)]}>{half('M15 10v4M18 8v8M21 10v4M15 12h-3')}</Animated.View>
    </View>
  );
}

/** The second card's runner. */
export function Runner({ color, size = 18 }: Mark) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...STROKE} stroke={color} strokeWidth={2}>
      <Circle cx={14} cy={4.5} r={1.8} /><Path d="M8 21l3-6 3 3v-6l-4-2-3 3M14 12l3 2h3" />
    </Svg>
  );
}

/** The deck button's play mark. */
export function Play({ color, size = 14 }: Mark) {
  return <Svg width={size} height={size} viewBox="0 0 16 16" fill={color}><Path d="M4 2.5v11l9-5.5z" /></Svg>;
}

/** Record run's dot in its ring. */
export function RecDot({ color }: Mark) {
  return (
    <View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: color, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
    </View>
  );
}

/** Random Workout's die. */
export function Die({ color, size = 15 }: Mark) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...STROKE} stroke={color} strokeWidth={2}>
      <Rect width={18} height={18} x={3} y={3} rx={2} /><Path d="M16 8h.01" /><Path d="M8 8h.01" /><Path d="M8 16h.01" /><Path d="M16 16h.01" /><Path d="M12 12h.01" />
    </Svg>
  );
}

/** Traveling?'s bag. */
export function Bag({ color, size = 15 }: Mark) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...STROKE} stroke={color} strokeWidth={2}>
      <Path d="M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" /><Path d="M8 10V6a4 4 0 0 1 8 0v4" /><Path d="M8 18h8" /><Path d="M8 14h8" />
    </Svg>
  );
}

/** The Profile tab's person (D298 P-PROFILE: the icon set's user, core/src/engine/icons.ts). */
export function User({ color, size = 22 }: Mark) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...STROKE} stroke={color} strokeWidth={2}>
      <Path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><Circle cx={12} cy={7} r={4} />
    </Svg>
  );
}

/** Profile's Settings button (the icon set's sliders). */
export function Sliders({ color, size = 20 }: Mark) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...STROKE} stroke={color} strokeWidth={2}>
      <Line x1={4} y1={21} x2={4} y2={14} /><Line x1={4} y1={10} x2={4} y2={3} /><Line x1={12} y1={21} x2={12} y2={12} />
      <Line x1={12} y1={8} x2={12} y2={3} /><Line x1={20} y1={21} x2={20} y2={16} /><Line x1={20} y1={12} x2={20} y2={3} />
      <Line x1={1} y1={14} x2={7} y2={14} /><Line x1={9} y1={8} x2={15} y2={8} /><Line x1={17} y1={16} x2={23} y2={16} />
    </Svg>
  );
}

/** Settings' back pill (the icon set's chevronLeft). */
export function ChevronLeft({ color, size = 20 }: Mark) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" {...STROKE} stroke={color} strokeWidth={2}><Polyline points="15 18 9 12 15 6" /></Svg>;
}

/** An icon core draws as markup (asyIcon), in a colour: the taper pill's flag, the Wildcard's flame. */
export function CoreIcon({ xml, color }: { xml: string; color: string }) {
  // The web's inline style means nothing here; the rest of the markup is the icon as core wrote it.
  return <SvgXml xml={xml.replace(/ style="[^"]*"/, '')} color={color} />;
}

/** The mark of a run an injury changed (P-HURTRUNS): a bandage beside its name, and one word for VoiceOver. */
export function HurtMark({ color, size }: { color: string; size: number }) {
  return <View testID="hurt-mark" accessible accessibilityLabel="Injury"><CoreIcon xml={asyIcon('bandage', size)} color={color} /></View>;
}

/** The Wildcard mark: the flame and the W, signal orange (marks/wildcard.ts). */
export function WildcardMark({ color, size = 14 }: Mark) {
  return (
    <View accessibilityLabel="Wildcard done" style={{ flexDirection: 'row', alignItems: 'center', gap: 1 }}>
      <CoreIcon xml={asyIcon('flame', size)} color={color} />
      <Text style={{ fontFamily: DISPLAY, fontWeight: '700', fontSize: 11, lineHeight: 11, color }}>W</Text>
    </View>
  );
}

/**
 * The glow behind a screen's top (the Track look): the web's radial-gradient(150% 455px at 50% -130px, glow,
 * transparent 68%), drawn over a box `width` by `height` whose top sits `top` below the screen's top.
 */
export function Glow({ width, height, top, rgb, alpha }: { width: number; height: number; top: number; rgb: string; alpha: number }) {
  if (width <= 0 || height <= 0) return null;
  return (
    <Svg width={width} height={height} style={{ position: 'absolute', left: 0, top: 0 }} pointerEvents="none">
      <Defs>
        <RadialGradient id="glow" gradientUnits="userSpaceOnUse" cx={width / 2} cy={-130 - top} rx={width * 1.5} ry={455} fx={width / 2} fy={-130 - top}>
          <Stop offset={0} stopColor={'rgb(' + rgb + ')'} stopOpacity={alpha} />
          <Stop offset={0.68} stopColor={'rgb(' + rgb + ')'} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect x={0} y={0} width={width} height={height} fill="url(#glow)" />
    </Svg>
  );
}

/** The fade over the week titles' right end: the web's linear-gradient(90deg, transparent, bg 55%). */
export function Fade({ width, height, color }: { width: number; height: number; color: string }) {
  if (height <= 0) return null;
  return (
    <Svg width={width} height={height} style={{ position: 'absolute', right: 0, top: 0 }} pointerEvents="none">
      <Defs>
        <LinearGradient id="fade" x1={0} y1={0} x2={1} y2={0}>
          <Stop offset={0} stopColor={color} stopOpacity={0} />
          <Stop offset={0.55} stopColor={color} stopOpacity={1} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={width} height={height} fill="url(#fade)" />
    </Svg>
  );
}
