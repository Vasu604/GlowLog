import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { api } from '../src/api/client';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { Chip } from '../src/components/Chip';
import { Screen } from '../src/components/Screen';
import { Swatch } from '../src/components/Swatch';
import { WarningBanner } from '../src/components/WarningBanner';
import { CONCERNS, type ConcernId } from '../src/shared/types';
import { useTheme } from '../src/theme/ThemeProvider';

const LABELS: Record<ConcernId, string> = {
  acne: 'Acne',
  'dark-spots': 'Dark spots',
  dullness: 'Dullness',
  'fine-lines': 'Fine lines',
  dehydration: 'Dehydration',
};

interface ProfileCard {
  profileLine: string;
  swatches: Array<string | { hex: string; name?: string }>;
  finish: { notes: string };
  remedies: Array<{ name: string }>;
}

export default function ResultScreen() {
  const { colors } = useTheme();
  const { data } = useQuery({
    queryKey: ['profile-card'],
    queryFn: () => api<ProfileCard>('/api/v1/profile-card'),
  });

  const card = data ?? {
    profileLine: 'Combination • Medium • Warm',
    swatches: ['#E8A07A', '#D4785A', '#C45C4A', '#8B5A3C', '#6B8F4E', '#E0B15A'],
    finish: { notes: 'Satin foundation, powder blush' },
    remedies: [{ name: 'Oatmeal mask, 2x weekly' }],
  };
  const swatches = card.swatches.map((item) => (typeof item === 'string' ? item : item.hex));

  return (
    <Screen
      title={card.profileLine}
      footer={
        <View style={styles.actions}>
          <View style={{ flex: 1 }}>
            <Button label="Save" onPress={() => router.push('/shelf')} />
          </View>
          <View style={{ flex: 1 }}>
            <Button label="Share card" variant="secondary" onPress={() => router.push('/share')} />
          </View>
        </View>
      }
    >
      <View style={styles.swatches}>
        {swatches.map((color) => (
          <Swatch
            key={color}
            color={color}
            onPress={() => Alert.alert(color, 'Tap a swatch to see HEX + name.')}
          />
        ))}
      </View>
      <Text style={{ color: colors.muted }}>Finish tip: {card.finish.notes}</Text>
      <View style={styles.wrap}>
        {CONCERNS.map((id) => (
          <Chip key={id} variant="wrap" label={LABELS[id]} onPress={() => router.push('/concerns')} />
        ))}
      </View>
      <Card>
        <Text style={{ color: colors.muted, fontSize: 13 }}>Remedy card</Text>
        <Text style={{ color: colors.text, fontWeight: '700', marginTop: 4 }}>
          {card.remedies[0]?.name ?? 'Oatmeal mask, 2x weekly'}
        </Text>
      </Card>
      <WarningBanner text="Patch test 24h first" />
      <Text style={{ color: colors.muted, fontSize: 12 }}>Wellness tool, not medical advice</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  swatches: { flexDirection: 'row', gap: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actions: { flexDirection: 'row', gap: 10 },
});
