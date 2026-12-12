import React, { useRef, useState } from 'react';
import { Animated, Easing, Pressable as RNPressable, type PressableProps, type PressableStateCallbackType, type StyleProp, StyleSheet, type ViewStyle } from 'react-native';
import { calmNow } from './calm';
import { pressMove, scaleOf, withoutScale } from './press';

const Moving = Animated.createAnimatedComponent(RNPressable);

/**
 * React Native's Pressable, with a press that sinks and springs back over time (D266 item 3, ./press.ts). It takes
 * the same props. Where the style scales on a press, the scale is an animated value that sinks over 100 ms and
 * springs back over 340 ms; everything else the style says (a tint, a dim) is applied at once, as before. A style that
 * does not scale draws React Native's own Pressable, untouched.
 */
export function Pressable(props: PressableProps & React.RefAttributes<React.ComponentRef<typeof RNPressable>>): React.ReactElement {
  const { style, children, onPressIn, onPressOut, ...rest } = props;
  const [pressed, setPressed] = useState(false);
  const scale = useRef<Animated.Value | null>(null);
  const at = (p: boolean): ViewStyle => (StyleSheet.flatten(typeof style === 'function' ? style({ pressed: p, hovered: false } as PressableStateCallbackType) : style) || {}) as ViewStyle;
  const up = at(false), down = at(true);
  const sUp = scaleOf(up.transform as never), sDown = scaleOf(down.transform as never);
  if (sUp === sDown && !scale.current) return <RNPressable {...props} />;
  if (!scale.current) scale.current = new Animated.Value(sUp);
  const value = scale.current;
  const move = (isDown: boolean): void => {
    const m = pressMove(isDown, isDown ? sDown : sUp, calmNow());
    value.stopAnimation();
    if (m.ms === 0) { value.setValue(m.to); return; }
    Animated.timing(value, { toValue: m.to, duration: m.ms, easing: Easing.bezier(...m.ease), useNativeDriver: true }).start();
  };
  const now = pressed ? down : up;
  const drawn: StyleProp<ViewStyle> = [{ ...now, transform: undefined }, { transform: [...withoutScale(now.transform as never), { scale: value }] as never }];
  const kids = typeof children === 'function' ? children({ pressed, hovered: false } as PressableStateCallbackType) : children;
  return (
    <Moving {...rest} style={drawn}
      onPressIn={(e) => { setPressed(true); move(true); onPressIn?.(e); }}
      onPressOut={(e) => { setPressed(false); move(false); onPressOut?.(e); }}>
      {kids}
    </Moving>
  );
}
