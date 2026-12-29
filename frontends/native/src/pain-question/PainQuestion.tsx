// "Any pain on that run?" (D371 P-PAINFREE): the mile nudge's sheet with one line and two answers of equal weight, so
// neither is offered as the right one. It draws and writes nothing; a tap on the scrim does nothing.
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { s, useSheetRise } from '../mile-nudge/MileNudge';
import { Pressable } from '../press-feel/Pressable';
import type { Palette } from '../theme';
import { PAIN_TEXT, type PainWord } from './pain-question';

export function PainQuestion({ palette: p, calm, onAnswer }: { palette: Palette; calm: boolean; onAnswer: (word: PainWord) => void }) {
  const insets = useSafeAreaInsets();
  const { scrim, lift } = useSheetRise(calm);
  return (
    <View testID="pain-question" accessibilityViewIsModal style={[StyleSheet.absoluteFill, s.overlay]}>
      <Animated.View style={[StyleSheet.absoluteFill, s.scrim, { opacity: scrim }]} />
      <Animated.View testID="pain-question-sheet" style={[s.sheet, { backgroundColor: p.surface, paddingBottom: 18 + insets.bottom, transform: [{ translateY: lift }] }]}>
        <Text style={[s.label, { color: p.signal }]}>{PAIN_TEXT.label}</Text>
        <Text testID="pain-question-title" accessibilityRole="header" style={[s.title, { color: p.text }]}>{PAIN_TEXT.title}</Text>
        {(['free', 'sore'] as const).map((word) => (
          <Pressable key={word} testID={'pain-question-' + word} accessibilityRole="button" onPress={() => onAnswer(word)} style={({ pressed }) => [s.btn, { borderColor: p.border2 }, pressed && s.pressed]}>
            <Text style={[s.btnText, { color: p.text }]}>{PAIN_TEXT[word]}</Text>
          </Pressable>
        ))}
      </Animated.View>
    </View>
  );
}
