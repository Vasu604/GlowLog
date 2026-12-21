import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../../src/api/client';
import { Button } from '../../src/components/Button';
import { Chip } from '../../src/components/Chip';
import { ProgressBar } from '../../src/components/ProgressBar';
import { QUIZ_QUESTIONS, type QuizAnswerId } from '../../src/shared/quiz';
import { useTheme } from '../../src/theme/ThemeProvider';

const answersStore: QuizAnswerId[] = [];

export default function QuizScreen() {
  const { step } = useLocalSearchParams<{ step: string }>();
  const index = Math.max(0, Number(step) - 1);
  const question = QUIZ_QUESTIONS[index];
  const { colors, spacing } = useTheme();
  const [selected, setSelected] = useState<QuizAnswerId | null>(answersStore[index] ?? 'comfortable');
  const progress = useMemo(() => (index + 1) / QUIZ_QUESTIONS.length, [index]);

  if (!question) {
    return null;
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background, padding: spacing.xl }]}>
      <Text style={{ color: colors.muted }}>Question {index + 1} of 5</Text>
      <ProgressBar progress={progress} />
      <Text style={[styles.prompt, { color: colors.text }]}>{question.prompt}</Text>
      <View style={styles.options}>
        {question.options.map((option) => (
          <Chip
            key={option.id}
            label={option.label}
            selected={selected === option.id}
            onPress={() => setSelected(option.id)}
          />
        ))}
      </View>
      <Button
        label="Next"
        onPress={() => {
          if (!selected) return;
          answersStore[index] = selected;
          if (index < QUIZ_QUESTIONS.length - 1) {
            router.push(`/quiz/${index + 2}`);
            return;
          }
          void (async () => {
            await api('/api/v1/quiz', {
              method: 'POST',
              body: JSON.stringify({ answers: answersStore }),
            });
            router.replace('/concerns');
          })();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, gap: 16 },
  prompt: { fontSize: 26, fontWeight: '700', lineHeight: 32 },
  options: { flex: 1, gap: 10 },
});
