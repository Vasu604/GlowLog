import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { api } from '../../src/api/client';
import { Button } from '../../src/components/Button';
import { ChecklistRow } from '../../src/components/ChecklistRow';
import { Chip } from '../../src/components/Chip';
import { Screen } from '../../src/components/Screen';
import { WarningBanner } from '../../src/components/WarningBanner';
import { enqueue } from '../../src/stores/offlineQueue';
import { useTheme } from '../../src/theme/ThemeProvider';

interface Routine {
  period: 'AM' | 'PM';
  steps: Array<{ order: number; label: string; reminderTime: string | null; category?: string }>;
}

export default function RoutineScreen() {
  const { colors } = useTheme();
  const [period, setPeriod] = useState<'AM' | 'PM'>('AM');
  const [checked, setChecked] = useState<number[]>([1, 2]);
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['routines'],
    queryFn: () => api<Routine[]>('/api/v1/routines'),
  });

  const routine = data?.find((item) => item.period === period);
  const steps =
    routine?.steps ??
    (period === 'AM'
      ? [
          { order: 1, label: 'Cleanse', reminderTime: '7:30' },
          { order: 2, label: 'Serum', reminderTime: '7:35' },
          { order: 3, label: 'SPF', reminderTime: '8:00' },
        ]
      : [
          { order: 1, label: 'Cleanse', reminderTime: '21:00' },
          { order: 2, label: 'Serum', reminderTime: '21:05' },
          { order: 3, label: 'Moisturizer', reminderTime: '21:10' },
        ]);

  const save = useMutation({
    mutationFn: (completedOrders: number[]) =>
      api('/api/v1/routine-logs', {
        method: 'POST',
        body: JSON.stringify({
          date: new Date().toISOString().slice(0, 10),
          period,
          completedOrders,
        }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['routines'] }),
  });

  const showAcidWarning = period === 'PM';

  return (
    <Screen
      footer={<Button label="Edit reminders" variant="secondary" onPress={() => router.push('/settings')} />}
    >
      <View style={styles.header}>
        <View style={styles.toggle}>
          <Chip variant="toggle" label="AM" selected={period === 'AM'} onPress={() => setPeriod('AM')} />
          <Chip variant="toggle" label="PM" selected={period === 'PM'} onPress={() => setPeriod('PM')} />
        </View>
        <Text style={{ color: colors.text, fontWeight: '700' }}>Streak: 6 days</Text>
      </View>
      {steps.map((step) => (
        <ChecklistRow
          key={`${period}-${step.order}`}
          label={step.label}
          time={step.reminderTime ?? undefined}
          checked={checked.includes(step.order)}
          onToggle={() => {
            const next = checked.includes(step.order)
              ? checked.filter((order) => order !== step.order)
              : [...checked, step.order];
            setChecked(next);
            save.mutate(next, {
              onError: () => {
                void enqueue('/api/v1/routine-logs', {
                  date: new Date().toISOString().slice(0, 10),
                  period,
                  completedOrders: next,
                });
              },
            });
          }}
        />
      ))}
      {showAcidWarning ? <WarningBanner text="Warning: retinol + AHA on the same night" /> : null}
      <Button label="Habit log" variant="secondary" onPress={() => router.push('/habits')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 12 },
  toggle: { flexDirection: 'row', gap: 10 },
});
