import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { api } from '../src/api/client';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { Chip } from '../src/components/Chip';
import { Screen } from '../src/components/Screen';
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

interface Remedy {
  name: string;
}

export default function ConcernsScreen() {
  const { colors } = useTheme();
  const [selected, setSelected] = useState<ConcernId[]>(['acne', 'dark-spots']);
  const remedies = useQuery({
    queryKey: ['remedies'],
    queryFn: () => api<{ items: Remedy[] }>('/api/v1/remedies'),
  });

  function toggle(id: ConcernId) {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  return (
    <Screen
      kicker="8 · Concern selector"
      title="What would you like to work on?"
      footer={
        <Button
          label="See my routine"
          onPress={() => {
            void (async () => {
              await api('/api/v1/concerns', {
                method: 'POST',
                body: JSON.stringify({ concerns: selected }),
              });
              router.push('/shelf');
            })();
          }}
        />
      }
    >
      <View style={styles.wrap}>
        {CONCERNS.map((id) => (
          <Chip
            key={id}
            variant="wrap"
            label={LABELS[id]}
            selected={selected.includes(id)}
            onPress={() => toggle(id)}
          />
        ))}
      </View>
      <Card>
        <Text style={{ color: colors.muted, fontSize: 13 }}>Home remedy</Text>
        <Text style={{ color: colors.text, fontWeight: '700', marginTop: 4 }}>
          {remedies.data?.items[0]?.name ?? 'Aloe vera gel, rosewater mist'}
        </Text>
      </Card>
      <WarningBanner text="Patch test 24h first" />
      <Card>
        <Text style={{ color: colors.muted, fontSize: 13 }}>Routine match</Text>
        <Text style={{ color: colors.text, fontWeight: '600', marginTop: 4 }}>Budget and luxury ready</Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
