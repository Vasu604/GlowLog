import { FlashList } from '@shopify/flash-list';
import { useMutation, useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { api } from '../src/api/client';
import { Button } from '../src/components/Button';
import { Chip } from '../src/components/Chip';
import { Screen } from '../src/components/Screen';
import { useTheme } from '../src/theme/ThemeProvider';

interface Product {
  _id: string;
  name: string;
  category: string;
  priceINR: number;
  ingredients: string[];
  finish?: string;
}

const ORDER = ['cleanser', 'serum', 'moisturizer', 'sunscreen'];

export default function ShelfScreen() {
  const { colors, radius } = useTheme();
  const [tier, setTier] = useState<'budget' | 'luxury'>('budget');
  const [period, setPeriod] = useState<'AM' | 'PM'>('AM');
  const [openId, setOpenId] = useState<string | null>(null);
  const { data } = useQuery({
    queryKey: ['products', tier],
    queryFn: () => api<{ items: Product[]; totalINR: number }>(`/api/v1/products?tier=${tier}`),
  });
  const addRoutine = useMutation({
    mutationFn: () =>
      api('/api/v1/routines', {
        method: 'PUT',
        body: JSON.stringify({ period, tier }),
      }),
    onSuccess: () => router.push('/(tabs)/routine'),
  });

  const fallback: Product[] = [
    { _id: '1', name: 'Gentle cleanser', category: 'cleanser', priceINR: 349, ingredients: ['glycerin'] },
    { _id: '2', name: 'Vitamin C serum', category: 'serum', priceINR: 599, ingredients: ['vitamin-c'] },
    { _id: '3', name: 'Gel cream', category: 'moisturizer', priceINR: 425, ingredients: ['ceramide'] },
    { _id: '4', name: 'SPF 50', category: 'sunscreen', priceINR: 450, ingredients: ['zinc-oxide'] },
  ];
  const items = [...(data?.items ?? fallback)].sort(
    (a, b) => ORDER.indexOf(a.category) - ORDER.indexOf(b.category),
  );
  const visible = period === 'PM' ? items.filter((item) => item.category !== 'sunscreen') : items;
  const total = visible.reduce((sum, item) => sum + item.priceINR, 0);

  return (
    <Screen
      kicker="Budget vs Luxury"
      footer={
        <View>
          <View style={styles.total}>
            <Text style={{ color: colors.muted }}>Routine total</Text>
            <Text style={{ color: colors.text, fontWeight: '700' }}>Rs {total.toLocaleString('en-IN')}</Text>
          </View>
          <Button label="Add to my routine" onPress={() => addRoutine.mutate()} />
        </View>
      }
    >
      <View style={styles.toggle}>
        <Chip variant="toggle" label="Budget" selected={tier === 'budget'} onPress={() => setTier('budget')} />
        <Chip variant="toggle" label="Luxury" selected={tier === 'luxury'} onPress={() => setTier('luxury')} />
      </View>
      <View style={styles.toggle}>
        <Chip variant="toggle" label="AM" selected={period === 'AM'} onPress={() => setPeriod('AM')} />
        <Chip variant="toggle" label="PM" selected={period === 'PM'} onPress={() => setPeriod('PM')} />
      </View>
      <View style={{ height: 320 }}>
        <FlashList
          data={visible}
          extraData={openId}
          keyExtractor={(item) => item._id}
          renderItem={({ item, index }) => (
            <Pressable
              onPress={() => setOpenId(openId === item._id ? null : item._id)}
              style={[styles.row, { backgroundColor: colors.surface, borderRadius: radius.md }]}
            >
              <Text style={{ color: colors.muted, width: 20 }}>{index + 1}</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.muted, fontSize: 12 }}>
                  {item.category[0]?.toUpperCase()}
                  {item.category.slice(1)}
                </Text>
                <Text style={{ color: colors.text, fontWeight: '600' }}>{item.name}</Text>
                {openId === item._id ? (
                  <Text style={{ color: colors.muted, marginTop: 6 }}>
                    {(item.ingredients ?? []).join(', ')} · {item.finish ?? 'n/a'}
                  </Text>
                ) : null}
              </View>
              <Text style={{ color: colors.text }}>Rs {item.priceINR}</Text>
            </Pressable>
          )}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  toggle: { flexDirection: 'row', gap: 10 },
  row: {
    minHeight: 64,
    padding: 14,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  total: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
});
