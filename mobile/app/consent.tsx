import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { api } from '../src/api/client';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { CheckboxRow } from '../src/components/CheckboxRow';
import { Screen } from '../src/components/Screen';
import { DISCLAIMER_VERSION } from '../src/shared/types';
import { useTheme } from '../src/theme/ThemeProvider';

export default function ConsentScreen() {
  const { colors, radius } = useTheme();
  const [photoStorage, setPhotoStorage] = useState(false);
  const [cloudAnalysis, setCloudAnalysis] = useState(false);
  const [notMedical, setNotMedical] = useState(false);
  const canContinue = photoStorage && notMedical;

  return (
    <Screen
      kicker="7 · Consent and disclaimer"
      footer={
        <Button
          label="Continue"
          disabled={!canContinue}
          onPress={() => {
            void (async () => {
              await api('/api/v1/consent', {
                method: 'POST',
                body: JSON.stringify({
                  photoStorage,
                  cloudAnalysis,
                  deleteMyDataAcknowledged: true,
                  disclaimerAccepted: true,
                  disclaimerVersion: DISCLAIMER_VERSION,
                }),
              });
              router.replace('/quiz/1');
            })();
          }}
        />
      }
    >
      <View style={[styles.illustration, { backgroundColor: colors.surfaceAlt, borderRadius: radius.lg }]}>
        <Text style={{ color: colors.muted }}>illustration</Text>
      </View>
      <Text style={[styles.heading, { color: colors.text }]}>Your photos, your control</Text>
      <CheckboxRow
        label="Photos stored securely"
        checked={photoStorage}
        onToggle={() => setPhotoStorage((value) => !value)}
      />
      <CheckboxRow
        label="Optional cloud analysis"
        checked={cloudAnalysis}
        onToggle={() => setCloudAnalysis((value) => !value)}
      />
      <CheckboxRow
        label="Not medical advice"
        checked={notMedical}
        onToggle={() => setNotMedical((value) => !value)}
      />
      <Text
        accessibilityRole="link"
        onPress={() => router.push('/settings')}
        style={{ color: colors.muted, textDecorationLine: 'underline' }}
      >
        Delete my data anytime
      </Text>
      <Card>
        <Text style={{ color: colors.muted, fontSize: 13 }}>
          Consent type, version {DISCLAIMER_VERSION}, and timestamp are stored in your audit log.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  illustration: { height: 120, alignItems: 'center', justifyContent: 'center' },
  heading: { fontSize: 24, fontWeight: '700' },
});
