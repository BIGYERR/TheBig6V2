// The Profile page's own parts (D298 P-PROFILE, layout A; docs/design/profile-page.html): the round Settings button
// in Profile's top bar, the back pill over Settings' name, and the small label over a group of rows. The words are
// bugs-screen.ts's PROFILE_WORDS; which page is open is the tab's state (Bugs.tsx), never kept here.
import { StyleSheet, Text } from 'react-native';
import { Pressable } from '../press-feel/Pressable';

import { DISPLAY, type Palette } from '../theme';
import { ChevronLeft, Sliders } from '../this-week/marks';
import { PROFILE_WORDS as PW } from './bugs-screen';

/** .gear: 42 round on the surface ground, the sliders mark at 20 in ink, 20 from the right and 18 from the top bar's foot. */
export function SettingsButton({ palette: p, onPress }: { palette: Palette; onPress: () => void }) {
  return (
    <Pressable testID="profile-settings" accessibilityRole="button" accessibilityLabel={PW.settings} hitSlop={4} onPress={onPress}
      style={({ pressed }) => [s.gear, { backgroundColor: p.surface }, pressed && s.sunk]}>
      <Sliders color={p.text} size={20} />
    </Pressable>
  );
}

/** .backb: a pill on the surface ground, the chevron at 20 and the word at 14 bold in ink, 2 between. */
export function BackPill({ palette: p, onPress }: { palette: Palette; onPress: () => void }) {
  return (
    <Pressable testID="settings-back" accessibilityRole="button" hitSlop={4} onPress={onPress}
      style={({ pressed }) => [s.back, { backgroundColor: p.surface }, pressed && s.sunk]}>
      <ChevronLeft color={p.text} size={20} />
      <Text style={[s.backText, { color: p.text }]}>{PW.back}</Text>
    </Pressable>
  );
}

/**
 * .group: 11, bold, in capitals, 0.07em apart, muted, 18 above it besides the body's gap. WebKit lays its line
 * taller than iOS draws it, the difference under the words (as the card's label, WatchInvite.tsx).
 */
export function Group({ palette: p, children }: { palette: Palette; children: string }) {
  return <Text testID="settings-group" style={[s.group, { color: p.muted }]}>{children}</Text>;
}

const s = StyleSheet.create({
  gear: { position: 'absolute', right: 20, bottom: 18, width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  back: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 2, borderRadius: 999, paddingVertical: 8, paddingLeft: 8, paddingRight: 14 },
  backText: { fontFamily: DISPLAY, fontSize: 14, fontWeight: '700' },
  group: { fontFamily: DISPLAY, fontSize: 11, fontWeight: '700', letterSpacing: 0.77, textTransform: 'uppercase', marginTop: 18, paddingBottom: 1.7 },
  sunk: { transform: [{ scale: 0.98 }] },
});
