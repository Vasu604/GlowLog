import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { api } from '../src/api/client';
import { Button } from '../src/components/Button';
import { Chip } from '../src/components/Chip';
import { InsightCard } from '../src/components/InsightCard';
import { Screen } from '../src/components/Screen';
import { enqueue } from '../src/stores/offlineQueue';
import { useTheme } from '../src/theme/ThemeProvider';

interface Habit {
  date: string;
  sleepHours: number;
  waterGlasses: number;
  stress: number;
  sunMinutes: number;
  spfUsed?: boolean;
}

function shiftDate(iso: string, days: number): string {
  const date = new Date(`${iso}T12:00:00`);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function HabitsScreen() {
  const { colors, radius } = useTheme();
  const queryClient = useQueryClient();
  const [date, setDate] = useState(todayIso());
  const [sleep, setSleep] = useState(7);
  const [water, setWater] = useState(5);
  const [stress, setStress] = useState(2);
  const [sun, setSun] = useState(20);
  const [spf, setSpf] = useState(true);
  const [range, setRange] = useState<'7' | '30'>('7');

  const habits = useQuery({
    queryKey: ['habits', range],
    queryFn: () => api<Habit[]>(`/api/v1/habits?range=${range}`),
  });
  const insights = useQuery({
    queryKey: ['insights'],
    queryFn: () => api<{ insights: Array<{ id: string; text: string }>; sampleSize: number }>('/api/v1/insights'),
  });

  const save = useMutation({
    mutationFn: () =>
      api('/api/v1/habits', {
        method: 'POST',
        body: JSON.stringify({
          date,
          sleepHours: sleep,
          waterGlasses: water,
          stress,
          sunMinutes: sun,
          spfUsed: spf,
        }),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['habits'] });
      void queryClient.invalidateQueries({ queryKey: ['home'] });
    },
    onError: () => {
      void enqueue('/api/v1/habits', {
        date,
        sleepHours: sleep,
        waterGlasses: water,
        stress,
        sunMinutes: sun,
        spfUsed: spf,
      });
    },
  });

  const label = useMemo(() => (date === todayIso() ? 'Today' : date), [date]);
  const insight =
    insights.data?.insights.find((item) => item.id === 'sleep-7h') ??
    insights.data?.insights[0] ?? {
      text: 'Skin score is higher on days you sleep 7h+',
    };

  return (
    <Screen kicker="10 · Habit log" footer={<Button label="Save log" onPress={() => save.mutate()} />}>
      <View style={styles.dateRow}>
        <Pressable accessibilityLabel="Previous day" onPress={() => setDate(shiftDate(date, -1))}>
          <Text style={{ color: colors.text, fontSize: 22 }}>{'<'}</Text>
        </Pressable>
        <Text style={{ color: colors.text, fontWeight: '700', fontSize: 18 }}>{label}</Text>
        <Pressable accessibilityLabel="Next day" onPress={() => setDate(shiftDate(date, 1))}>
          <Text style={{ color: colors.text, fontSize: 22 }}>{'>'}</Text>
        </Pressable>
      </View>

      <View style={styles.row}>
        <Text style={{ color: colors.text, fontWeight: '600' }}>Sleep</Text>
        <View style={styles.stepper}>
          <Pressable onPress={() => setSleep(Math.max(0, sleep - 0.5))} accessibilityLabel="Less sleep">
            <Text style={{ color: colors.text, fontSize: 22 }}>−</Text>
          </Pressable>
          <Text style={{ color: colors.text, fontWeight: '700' }}>{sleep.toFixed(1)}h</Text>
          <Pressable onPress={() => setSleep(Math.min(24, sleep + 0.5))} accessibilityLabel="More sleep">
            <Text style={{ color: colors.text, fontSize: 22 }}>+</Text>
          </Pressable>
        </View>
      </View>

      <Text style={{ color: colors.text, fontWeight: '600' }}>Water</Text>
      <Pressable
        accessibilityLabel="Add a glass of water"
        onPress={() => setWater((value) => Math.min(8, value + 1))}
        style={[styles.water, { backgroundColor: colors.surfaceAlt, borderRadius: radius.md }]}
      >
        <View style={[styles.waterFill, { width: `${(water / 8) * 100}%`, backgroundColor: colors.primary }]} />
        <Text style={{ color: colors.text, fontWeight: '700', padding: 12 }}>{water} / 8</Text>
      </Pressable>

      <Text style={{ color: colors.text, fontWeight: '600' }}>Stress</Text>
      <View style={styles.wrap}>
        {[1, 2, 3, 4, 5].map((value) => (
          <Chip key={value} variant="wrap" label={String(value)} selected={stress === value} onPress={() => setStress(value)} />
        ))}
      </View>

      <View style={styles.row}>
        <Text style={{ color: colors.text, fontWeight: '600' }}>Sun</Text>
        <View style={styles.stepper}>
          <Pressable onPress={() => setSun(Math.max(0, sun - 5))} accessibilityLabel="Less sun">
            <Text style={{ color: colors.text, fontSize: 22 }}>−</Text>
          </Pressable>
          <Text style={{ color: colors.text, fontWeight: '700' }}>{sun} min</Text>
          <Pressable onPress={() => setSun(sun + 5)} accessibilityLabel="More sun">
            <Text style={{ color: colors.text, fontSize: 22 }}>+</Text>
          </Pressable>
        </View>
      </View>
      <Chip variant="wrap" label="SPF" selected={spf} onPress={() => setSpf((value) => !value)} />

      <View style={styles.wrap}>
        <Chip variant="wrap" label="7d" selected={range === '7'} onPress={() => setRange('7')} />
        <Chip variant="wrap" label="30d" selected={range === '30'} onPress={() => setRange('30')} />
      </View>
      <InsightCard
        text={
          (insights.data?.sampleSize ?? 0) >= 14
            ? insight.text
            : 'Skin score is higher on days you sleep 7h+'
        }
      />
      <Text style={{ color: colors.muted, fontSize: 12 }}>
        Insights need 14 days of data. Logged days: {habits.data?.length ?? 0}.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  dateRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  water: { overflow: 'hidden', justifyContent: 'center' },
  waterFill: { ...StyleSheet.absoluteFill, maxWidth: '100%' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
