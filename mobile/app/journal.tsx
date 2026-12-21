import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { api } from '../src/api/client';
import { Button } from '../src/components/Button';
import { Chip } from '../src/components/Chip';
import { InsightCard } from '../src/components/InsightCard';
import { Screen } from '../src/components/Screen';
import { WarningBanner } from '../src/components/WarningBanner';
import { useTheme } from '../src/theme/ThemeProvider';

const AREAS = ['forehead', 'nose', 'cheek', 'chin', 'jaw'] as const;
const TRIGGERS = [
  { id: 'poor-sleep', label: 'Poor sleep' },
  { id: 'dairy', label: 'Dairy' },
  { id: 'stress', label: 'Stress' },
  { id: 'period', label: 'Period' },
  { id: 'new-product', label: 'New product' },
  { id: 'sun', label: 'Sun' },
] as const;

type Area = (typeof AREAS)[number];
type Trigger = (typeof TRIGGERS)[number]['id'];

export default function JournalScreen() {
  const { colors, radius } = useTheme();
  const [area, setArea] = useState<Area>('chin');
  const [severity, setSeverity] = useState(2);
  const [triggers, setTriggers] = useState<Trigger[]>(['poor-sleep', 'dairy']);
  const [redFlag, setRedFlag] = useState(false);
  const [saved, setSaved] = useState(false);

  const insights = useQuery({
    queryKey: ['insights'],
    queryFn: () => api<{ insights: Array<{ id: string; text: string }>; sampleSize: number }>('/api/v1/insights'),
  });

  function toggle(id: Trigger) {
    setTriggers((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  return (
    <Screen
      kicker="13 · Trigger journal"
      title="Log a breakout"
      footer={
        <Button
          label="Save entry"
          onPress={() => {
            void (async () => {
              await api('/api/v1/breakouts', {
                method: 'POST',
                body: JSON.stringify({
                  date: new Date().toISOString().slice(0, 10),
                  area,
                  severity,
                  triggers,
                  redFlags: redFlag ? ['pain'] : [],
                }),
              });
              setSaved(true);
            })();
          }}
        />
      }
    >
      <View style={styles.meta}>
        <Chip variant="wrap" label="Today" selected />
        <Chip variant="wrap" label={area[0]?.toUpperCase() + area.slice(1)} selected />
        <Text style={{ color: colors.muted }}>Severity {severity}</Text>
      </View>
      <Text style={{ color: colors.muted }}>Tap a face area</Text>
      <View style={[styles.face, { borderRadius: radius.lg, backgroundColor: colors.surface }]}>
        {AREAS.map((item) => (
          <Pressable
            key={item}
            accessibilityLabel={item}
            onPress={() => setArea(item)}
            style={[
              styles.zone,
              { backgroundColor: area === item ? colors.primary : colors.surfaceAlt, borderRadius: radius.md },
            ]}
          >
            <Text style={{ color: area === item ? colors.primaryText : colors.text, fontWeight: '600' }}>
              {item}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.wrap}>
        {[1, 2, 3, 4, 5].map((value) => (
          <Chip key={value} variant="wrap" label={String(value)} selected={severity === value} onPress={() => setSeverity(value)} />
        ))}
      </View>
      <Text style={{ color: colors.muted }}>Possible triggers</Text>
      <View style={styles.wrap}>
        {TRIGGERS.map((item) => (
          <Chip
            key={item.id}
            variant="wrap"
            label={item.label}
            selected={triggers.includes(item.id)}
            onPress={() => toggle(item.id)}
          />
        ))}
      </View>
      <Chip
        variant="wrap"
        label="Pain, bleeding or changing moles"
        selected={redFlag}
        onPress={() => setRedFlag((value) => !value)}
      />
      <InsightCard text="Breakouts often follow poor sleep (30+ days data)" />
      {(insights.data?.insights.find((item) => item.id === 'breakout-sleep-pattern') ?? saved) && redFlag ? null : null}
      {redFlag ? (
        <WarningBanner text="Pain, bleeding or changing moles? See a dermatologist" />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  face: { padding: 12, gap: 8 },
  zone: { padding: 10, alignItems: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
