import { useQuery } from '@tanstack/react-query';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { Alert, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { api } from '../src/api/client';
import { Screen } from '../src/components/Screen';
import { useSession } from '../src/stores/session';
import { useTheme } from '../src/theme/ThemeProvider';

interface ConsentHistory {
  history: Array<{ disclaimerVersion: string; acceptedAt: string }>;
}

function Row({
  label,
  value,
  danger,
  onPress,
}: {
  label: string;
  value?: string;
  danger?: boolean;
  onPress: () => void;
}) {
  const { colors, radius } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.row, { backgroundColor: colors.surface, borderRadius: radius.md }]}
    >
      <Text style={{ color: danger ? colors.danger : colors.text, fontWeight: '600', flex: 1 }}>{label}</Text>
      {value ? <Text style={{ color: colors.muted }}>{value}</Text> : <Text style={{ color: colors.muted }}>›</Text>}
    </Pressable>
  );
}

export default function SettingsScreen() {
  const { colors } = useTheme();
  const clear = useSession((state) => state.clear);
  const consents = useQuery({
    queryKey: ['consent'],
    queryFn: () => api<ConsentHistory>('/api/v1/consent'),
  });

  return (
    <Screen kicker="15 · Settings" title="Settings">
      <Row
        label="Reminders"
        onPress={() => {
          void Notifications.requestPermissionsAsync();
        }}
      />
      <Row label="Language" value="English" onPress={() => undefined} />
      <Row
        label="Consent history"
        value={consents.data?.history[0]?.disclaimerVersion}
        onPress={() => {
          const latest = consents.data?.history[0];
          Alert.alert('Consent history', latest ? `Version ${latest.disclaimerVersion} at ${latest.acceptedAt}` : 'No consents yet');
        }}
      />
      <Row
        label="Export my data"
        onPress={() => {
          void (async () => {
            const data = await api<unknown>('/api/v1/me/export');
            await Share.share({ message: JSON.stringify(data, null, 2) });
          })();
        }}
      />
      <Row label="Habit log" onPress={() => router.push('/habits')} />
      <Row label="Ingredient scanner" onPress={() => router.push('/scanner')} />
      <Row label="Trigger journal" onPress={() => router.push('/journal')} />
      <Row label="Share card" onPress={() => router.push('/share')} />
      <Row
        label="Delete account and photos"
        danger
        onPress={() => {
          Alert.alert('Delete account and photos', 'This permanently deletes records and images.', [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: () => {
                void (async () => {
                  await api('/api/v1/me', { method: 'DELETE' });
                  await clear();
                  router.replace('/intro');
                })();
              },
            },
          ]);
        }}
      />
      <Text style={{ color: colors.muted, fontSize: 12 }}>i18n-ready for Hindi and Punjabi.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 52,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
