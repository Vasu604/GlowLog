import { FlashList } from '@shopify/flash-list';
import { useQuery } from '@tanstack/react-query';
import { memo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LineChart } from 'react-native-gifted-charts';
import { api } from '../../src/api/client';
import { BeforeAfterSlider } from '../../src/components/BeforeAfterSlider';
import { Button } from '../../src/components/Button';
import { Screen } from '../../src/components/Screen';
import { useTheme } from '../../src/theme/ThemeProvider';

interface ScanItem {
  _id: string;
  thumbnailUrl: string | null;
  imageUrl: string;
  scores: { overall: number };
}

const Thumb = memo(function Thumb({
  item,
  selected,
  onPress,
}: {
  item: ScanItem;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityLabel="Select selfie"
      onPress={onPress}
      style={[styles.thumb, { backgroundColor: colors.surfaceAlt, borderWidth: selected ? 2 : 0, borderColor: colors.primary }]}
    >
      {item.thumbnailUrl || item.imageUrl ? (
        <Image
          source={{ uri: item.thumbnailUrl ?? item.imageUrl }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
      ) : null}
    </Pressable>
  );
});

export default function ProgressScreen() {
  const { colors } = useTheme();
  const [picked, setPicked] = useState<string[]>([]);
  const [compare, setCompare] = useState(false);
  const scans = useQuery({
    queryKey: ['scans'],
    queryFn: () => api<{ items: ScanItem[] }>('/api/v1/scans'),
  });
  const items = scans.data?.items ?? [];
  const chart = items
    .slice()
    .reverse()
    .map((item) => ({ value: item.scores.overall }));
  const selected = items.filter((item) => picked.includes(item._id));

  return (
    <Screen kicker="11 · Progress timeline" scroll={false}>
      <Text style={{ color: colors.text, fontWeight: '700', fontSize: 18 }}>Skin score trend</Text>
      {chart.length > 1 ? (
        <LineChart data={chart} color="#7EB6FF" thickness={3} hideYAxisText hideRules hideDataPoints={false} height={90} />
      ) : (
        <View style={[styles.chartPlaceholder, { backgroundColor: colors.surface }]} />
      )}
      <View style={styles.gridWrap}>
        <FlashList
          data={items}
          numColumns={3}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <Thumb
              item={item}
              selected={picked.includes(item._id)}
              onPress={() => {
                setCompare(false);
                setPicked((current) => {
                  if (current.includes(item._id)) return current.filter((id) => id !== item._id);
                  if (current.length >= 2) return [current[1] ?? item._id, item._id];
                  return [...current, item._id];
                });
              }}
            />
          )}
        />
      </View>
      <View style={styles.labels}>
        <Text style={{ color: colors.muted }}>Before</Text>
        <Text style={{ color: colors.muted }}>After</Text>
      </View>
      {compare && selected[0] && selected[1] ? (
        <BeforeAfterSlider beforeUri={selected[0].imageUrl} afterUri={selected[1].imageUrl} />
      ) : null}
      <Button label="Compare selected" onPress={() => setCompare(true)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  chartPlaceholder: { height: 90, borderRadius: 12 },
  gridWrap: { height: 220 },
  thumb: { flex: 1, height: 88, margin: 4, borderRadius: 10, overflow: 'hidden' },
  labels: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 8 },
});
