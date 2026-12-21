import { useQuery } from '@tanstack/react-query';
import { useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { ComponentRef } from 'react';
import ViewShot, { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { api } from '../src/api/client';
import { Button } from '../src/components/Button';
import { Screen } from '../src/components/Screen';
import { Swatch } from '../src/components/Swatch';
import { useTheme } from '../src/theme/ThemeProvider';

interface ShareCard {
  profileLine: string;
  am: string;
  pm: string;
  swatches: string[];
  disclaimer: string;
}

export default function ShareScreen() {
  const { colors, radius } = useTheme();
  const shot = useRef<ComponentRef<typeof ViewShot>>(null);
  const { data } = useQuery({
    queryKey: ['share-card'],
    queryFn: () => api<ShareCard>('/api/v1/share-card'),
  });
  const card = data ?? {
    profileLine: 'Combination · Medium · Warm',
    am: 'cleanse, serum, SPF',
    pm: 'cleanse, moisturizer',
    swatches: ['#E8A07A', '#D4785A', '#C45C4A', '#8B5A3C', '#6B8F4E', '#E0B15A'],
    disclaimer: 'Wellness tool, not medical advice',
  };

  async function share() {
    const uri = await captureRef(shot, { format: 'png', quality: 1, width: 1080, height: 1350 });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri);
    }
  }

  return (
    <Screen
      kicker="14 · Share card"
      footer={
        <View style={styles.actions}>
          <View style={{ flex: 1 }}>
            <Button label="Save" onPress={() => void share()} />
          </View>
          <View style={{ flex: 1 }}>
            <Button label="Share" variant="secondary" onPress={() => void share()} />
          </View>
        </View>
      }
    >
      <ViewShot ref={shot} style={[styles.card, { backgroundColor: colors.surface, borderRadius: radius.lg }]}>
        <Text style={{ color: colors.text, fontWeight: '700', fontSize: 22 }}>{card.profileLine}</Text>
        <Text style={{ color: colors.muted }}>AM: {card.am}</Text>
        <Text style={{ color: colors.muted }}>PM: {card.pm}</Text>
        <View style={styles.swatches}>
          {(card.swatches.length ? card.swatches : ['#E8A07A', '#D4785A', '#C45C4A', '#8B5A3C', '#6B8F4E', '#E0B15A']).map(
            (color) => (
              <Swatch key={color} color={color} />
            ),
          )}
        </View>
        <Text style={{ color: colors.muted, fontSize: 12 }}>{card.disclaimer}</Text>
      </ViewShot>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: 280, padding: 20, gap: 12, justifyContent: 'center' },
  swatches: { flexDirection: 'row', gap: 8 },
  actions: { flexDirection: 'row', gap: 10 },
});
