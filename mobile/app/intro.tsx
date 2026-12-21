import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../src/components/Button';
import { useTheme } from '../src/theme/ThemeProvider';

const SLIDES = [
  { title: 'Track your skin, your way', body: 'A wellness companion for skin habits, routines, and progress.' },
  { title: 'Scan with care', body: 'Guided selfies stay private. GlowLog is not a medical device.' },
  { title: 'Build a ritual', body: 'Quiz, tone match, AM/PM routines, and daily habit logs.' },
];

export default function IntroScreen() {
  const [index, setIndex] = useState(0);
  const { colors, spacing } = useTheme();
  const slide = SLIDES[index] ?? SLIDES[0];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background, padding: spacing.xl }]}>
      <View style={styles.body}>
        <Text style={[styles.title, { color: colors.text }]}>{slide?.title}</Text>
        <Text style={[styles.copy, { color: colors.muted }]}>{slide?.body}</Text>
      </View>
      <Button
        label={index < SLIDES.length - 1 ? 'Next' : 'Get started'}
        onPress={() => {
          if (index < SLIDES.length - 1) {
            setIndex(index + 1);
          } else {
            router.push('/register');
          }
        }}
      />
      <Button label="I already have an account" variant="secondary" onPress={() => router.push('/login')} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, gap: 12 },
  body: { flex: 1, justifyContent: 'center', gap: 12 },
  title: { fontSize: 32, fontWeight: '700' },
  copy: { fontSize: 16, lineHeight: 24 },
});
