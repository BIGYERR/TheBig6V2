import React, { type ComponentRef, createContext, useContext, useEffect, useRef } from 'react';
import { Animated, Easing, type LayoutChangeEvent, PanResponder, StyleSheet, View } from 'react-native';
import type { Palette } from '../theme';
import { calmNow } from '../press-feel/calm';
import { PRESS, pressMove } from '../press-feel/press';
import { type Pill, type TabBox, advance, aimAt, boxOf, follow, grabs, keepRecent, pillOn, pillShape, releaseTab, settle, sharesOf, velocityOf } from './glide';

/**
 * The tab bar's pill and its drag (D266 P-LIQUIDTAB items 1, 2 and 4, carried unchanged: docs/decisions/tab-bar.md;
 * the numbers are ./glide.ts's). `TabGlide` stands around the bar and takes a drag along it; `TabPill` draws the pill
 * after the tabs, which stand over it (App.tsx tabUp); each tab reads its share of the pill and its icon's press through `useTabGlide`. A release opens
 * the tab it lands on by that tab's own press, the path a tap takes, then the pill aims at whichever tab is on, so a
 * tab that refuses sends it back.
 */

interface Tab { id: string; on: boolean; press: () => void; share: Animated.Value; laid: { x: number; y: number; w: number; h: number } | null; box: TabBox | null }

class Glide {
  readonly tabs = new Map<string, Tab>();
  readonly x = new Animated.Value(0);
  readonly w = new Animated.Value(0);
  readonly sy = new Animated.Value(1);
  readonly top = new Animated.Value(0);
  readonly h = new Animated.Value(0);
  readonly seen = new Animated.Value(0);
  track: ComponentRef<typeof View> | null = null;
  trackX = 0;
  trackY = 0;
  trackLaidOut = false;
  pageX = 0;
  pill: Pill | null = null;
  held = false;
  drag: { x0: number; s: Array<[number, number]> } | null = null;
  frame = 0;
  last = 0;

  /** The tabs laid out, in order along the bar. */
  boxes(): Tab[] {
    const all = [...this.tabs.values()].filter((t) => t.laid);
    all.forEach((t) => { t.box = boxOf(t.laid!.x - this.trackX, t.laid!.w); });
    return all.sort((a, b) => a.box!.l - b.box!.l);
  }

  tab(id: string, on: boolean, press: () => void): Tab {
    let t = this.tabs.get(id);
    if (!t) { t = { id, on, press, share: new Animated.Value(on ? 1 : 0), laid: null, box: null }; this.tabs.set(id, t); }
    t.press = press;
    return t;
  }

  /** A tab marked on or off: the pill aims at the one on. */
  mark(id: string, on: boolean): void {
    const t = this.tabs.get(id);
    if (!t || t.on === on) return;
    t.on = on;
    if (on) this.aim();
  }

  laid(id: string, x: number, y: number, w: number, h: number): void {
    const t = this.tabs.get(id);
    if (!t) return;
    t.laid = { x, y, w, h };
    this.pill = null;   // laid out afresh: the next aim puts the pill on its tab, never gliding from where it was
    this.aim();
  }

  trackLaid(x: number, y: number): void {
    this.trackX = x; this.trackY = y; this.trackLaidOut = true;
    this.measure();
    this.pill = null;
    this.aim();
  }

  measure(): void {
    this.track?.measureInWindow((x) => { this.pageX = x; });
  }

  aim(): void {
    const all = this.boxes();
    if (!this.trackLaidOut || all.length < this.tabs.size || all.length === 0) return;
    const on = all.find((t) => t.on);
    if (!on || !on.box || !on.laid) return;
    this.top.setValue(on.laid.y - this.trackY); this.h.setValue(on.laid.h);
    if (!this.pill) { this.pill = pillOn(on.box); this.seen.setValue(1); this.paint(); return; }
    aimAt(this.pill, on.box.l, on.box.r);
    this.run();
  }

  run(): void {
    if (!this.pill) return;
    if (calmNow()) { this.stop(); settle(this.pill); this.paint(); return; }
    if (!this.frame) { this.last = performance.now(); this.frame = requestAnimationFrame(this.tick); }
  }

  stop(): void {
    if (this.frame) { cancelAnimationFrame(this.frame); this.frame = 0; }
  }

  readonly tick = (t: number): void => {
    this.frame = 0;
    if (!this.pill) return;
    const dt = (t - this.last) / 1000;
    this.last = t;
    const moving = advance(this.pill, dt, this.held);
    this.paint();
    if (moving) this.frame = requestAnimationFrame(this.tick);
  };

  paint(): void {
    const all = this.boxes();
    if (!this.pill || !all.length) return;
    const s = pillShape(this.pill, all[0]!.box!.w, this.held);
    this.x.setValue(s.x); this.w.setValue(s.w); this.sy.setValue(s.sy);
    const shares = sharesOf(this.pill, all.map((t) => t.box!));
    all.forEach((t, i) => t.share.setValue(shares[i]!));
  }

  xOf(pageX: number): number { return pageX - this.pageX; }

  down(pageX: number): void {
    if (!this.pill) return;
    this.measure();
    this.drag = { x0: this.xOf(pageX), s: [] };
    keepRecent(this.drag.s, performance.now(), this.drag.x0);
  }

  wants(dx: number): boolean {
    return !!this.drag && !!this.pill && grabs(dx);
  }

  grab(pageX: number): void {
    if (!this.drag) this.down(pageX);
    this.held = true;
    this.slide(pageX);
  }

  slide(pageX: number): void {
    if (!this.drag || !this.pill) return;
    const x = this.xOf(pageX);
    keepRecent(this.drag.s, performance.now(), x);
    follow(this.pill, x, this.boxes().map((t) => t.box!));
    this.run();
  }

  release(pageX: number, cancel: boolean): void {
    const d = this.drag;
    this.drag = null;
    if (!this.held || !d) { this.held = false; return; }
    this.held = false;
    if (!cancel) keepRecent(d.s, performance.now(), this.xOf(pageX));
    const all = this.boxes();
    if (!cancel && all.length) {
      const t = all[releaseTab(d.s[d.s.length - 1]![1], velocityOf(d.s), all.map((b) => b.box!))]!;
      if (!t.on) t.press();
    }
    // The pill aims at whichever tab is on once the press has been drawn: the new tab, or the one that stayed on.
    requestAnimationFrame(() => this.aim());
  }
}

const GlideContext = createContext<Glide | null>(null);

/** Stands around the tab bar and takes a drag along it. */
export function TabGlide({ children }: { children: React.ReactNode }): React.ReactElement {
  const glide = useRef<Glide | null>(null);
  if (!glide.current) glide.current = new Glide();
  const g = glide.current;
  useEffect(() => { calmNow(); return () => g.stop(); }, [g]);
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponderCapture: (e) => { g.down(e.nativeEvent.pageX); return false; },
    onMoveShouldSetPanResponderCapture: (_e, s) => g.wants(s.dx),
    onPanResponderGrant: (e) => g.grab(e.nativeEvent.pageX),
    onPanResponderMove: (e) => g.slide(e.nativeEvent.pageX),
    onPanResponderRelease: (e) => g.release(e.nativeEvent.pageX, false),
    onPanResponderTerminate: (e) => g.release(e.nativeEvent.pageX, true),
    onPanResponderTerminationRequest: () => false,
  })).current;
  return (
    <GlideContext.Provider value={g}>
      <View testID="tab-glide" pointerEvents="box-none" style={StyleSheet.absoluteFill} {...pan.panHandlers}>{children}</View>
    </GlideContext.Provider>
  );
}

/** The pill, behind the tabs: one tab's ground that glides, stretches and thins. */
export function TabPill({ palette: p }: { palette: Palette }): React.ReactElement | null {
  const g = useContext(GlideContext);
  if (!g) return null;
  return (
    <View ref={(v) => { g.track = v; }} testID="tab-pill-track" pointerEvents="none" style={StyleSheet.absoluteFill}
      onLayout={(e: LayoutChangeEvent) => g.trackLaid(e.nativeEvent.layout.x, e.nativeEvent.layout.y)}>
      <Animated.View testID="tab-pill" style={[s.pill, { backgroundColor: p.navOn, opacity: g.seen, top: g.top, height: g.h, width: g.w, transform: [{ translateX: g.x }, { scaleY: g.sy }] }]} />
    </View>
  );
}

/** A tab's part in the glide: its share of the pill, its icon's press, and where it was laid out. */
export function useTabGlide(id: string, on: boolean, press: () => void): {
  share: Animated.Value | number; icon: Animated.Value; onLayout: (e: LayoutChangeEvent) => void; pressIn: () => void; pressOut: () => void;
} {
  const g = useContext(GlideContext);
  const t = g ? g.tab(id, on, press) : null;
  const icon = useRef(new Animated.Value(1)).current;
  useEffect(() => { g?.mark(id, on); }, [g, id, on]);
  const sink = (down: boolean): void => {
    const m = pressMove(down, down ? PRESS.tabIcon : 1, calmNow());
    icon.stopAnimation();
    if (m.ms === 0) { icon.setValue(m.to); return; }
    Animated.timing(icon, { toValue: m.to, duration: m.ms, easing: Easing.bezier(...m.ease), useNativeDriver: true }).start();
  };
  return {
    share: t ? t.share : on ? 1 : 0,
    icon,
    onLayout: (e) => { const l = e.nativeEvent.layout; g?.laid(id, l.x, l.y, l.width, l.height); },
    pressIn: () => sink(true),
    // A drag that grabs the pill ends the tab's press: the icon springs back as the pill lifts.
    pressOut: () => sink(false),
  };
}

const s = StyleSheet.create({
  // The pill takes the tab's corners (App.tsx tab: 28).
  pill: { position: 'absolute', left: 0, borderRadius: 28 },
});
