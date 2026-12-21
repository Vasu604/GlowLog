import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { api } from '../../src/api/client';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { MetricTile } from '../../src/components/MetricTile';
import { Screen } from '../../src/components/Screen';
import { useTheme } from '../../src/theme/ThemeProvider';

interface HomeData {
  greeting: string;
  name?: string;
  skinScore: number;
  weekDelta: number;
  routineSummary: string;
  uv?: { index: number; level: string; tip: string };
  habits: { water: string; sleep: string; stress: string; sun: string };
}

export default function HomeScreen() {
  const { colors } = useTheme();
  const { data } = useQuery({
    queryKey: ['home'],
    queryFn: () => api<HomeData>('/api/v1/home'),
  });

  const home = data ?? {
    greeting: 'Good morning',
    skinScore: 78,
    weekDelta: 4,
    routineSummary: 'AM cleanse > serum > SPF',
    uv: { index: 7, level: 'High', tip: 'reapply SPF at 2pm' },
    habits: { water: '5/8', sleep: '7h', stress: 'low', sun: '20m' },
  };
  const deltaLabel = home.weekDelta >= 0 ? `+${home.weekDelta} this week` : `${home.weekDelta} this week`;

  return (
    <Screen
      footer={<Button label="Start skin scan" onPress={() => router.push('/(tabs)/scan')} />}
    >
      <View style={styles.header}>
        <Text style={[styles.greeting, { color: colors.text }]}>{home.greeting}</Text>
        <Pressable accessibilityLabel="Settings" onPress={() => router.push('/settings')}>
          <Text style={{ color: colors.text, fontSize: 22 }}>⚙</Text>
        </Pressable>
      </View>
      <Card>
        <View style={styles.scoreRow}>
          <Text style={{ color: colors.muted }}>Skin score</Text>
          <Text style={[styles.score, { color: colors.text }]}>{home.skinScore}</Text>
          <Text style={{ color: colors.success, fontWeight: '700' }}>{deltaLabel}</Text>
        </View>
      </Card>
      <Card>
        <View style={styles.routine}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.muted, fontSize: 13 }}>Today's routine</Text>
            <Text style={{ color: colors.text, fontWeight: '600', marginTop: 6 }}>{home.routineSummary}</Text>
          </View>
          <Pressable onPress={() => router.push('/(tabs)/routine')}>
            <Text style={{ color: colors.primaryText, fontWeight: '700' }}>Open</Text>
          </Pressable>
        </View>
      </Card>
      <View style={styles.grid}>
        <MetricTile label="Water" value={home.habits.water} />
        <MetricTile label="Sleep" value={home.habits.sleep} />
      </View>
      <View style={styles.grid}>
        <MetricTile label="Stress" value={home.habits.stress} />
        <MetricTile label="Sun" value={home.habits.sun} />
      </View>
      <Card>
        <Text style={{ color: colors.text }}>
          UV today: {home.uv?.index ?? 7} ({home.uv?.level ?? 'High'}) tip: {home.uv?.tip ?? 'reapply SPF at 2pm'}
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting: { fontSize: 26, fontWeight: '700', flex: 1, paddingRight: 12 },
  scoreRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  score: { fontSize: 36, fontWeight: '700' },
  routine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  grid: { flexDirection: 'row', gap: 10 },
});
