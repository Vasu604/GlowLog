import { CameraView, useCameraPermissions } from 'expo-camera';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { api } from '../src/api/client';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { Screen } from '../src/components/Screen';
import { WarningBanner } from '../src/components/WarningBanner';
import { analyzeIngredientList, type IngredientAnalysis } from '../src/shared/ingredients';
import { useTheme } from '../src/theme/ThemeProvider';

const SAMPLE_LABEL = 'Aqua, Glycerin, Parfum, Linalool, Retinol';

export default function ScannerScreen() {
  const { colors, radius } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [result, setResult] = useState<IngredientAnalysis | null>(null);
  const [busy, setBusy] = useState(false);

  async function analyze(text: string, productName: string) {
    setBusy(true);
    try {
      const data = await api<IngredientAnalysis>('/api/v1/ingredients/analyze', {
        method: 'POST',
        body: JSON.stringify({ text, productName }),
      });
      setResult(data);
    } catch {
      setResult(analyzeIngredientList(text, ['retinol']));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen kicker="12 · Ingredient scanner">
      <View style={[styles.preview, { borderRadius: radius.lg, borderColor: colors.muted }]}>
        {permission?.granted ? (
          <CameraView style={StyleSheet.absoluteFill} facing="back" />
        ) : (
          <View style={[styles.placeholder, { backgroundColor: colors.surfaceAlt }]}>
            <Text style={{ color: colors.muted }}>label preview</Text>
            {!permission?.granted ? (
              <Button label="Allow camera" onPress={() => void requestPermission()} />
            ) : null}
          </View>
        )}
        <View style={[styles.guide, { borderColor: colors.text }]} />
      </View>
      <Text style={{ color: colors.muted, textAlign: 'center' }}>Fit the ingredient list in the box</Text>
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Button
            label="Scan label"
            disabled={busy}
            onPress={() => void analyze(SAMPLE_LABEL, 'Fragrance serum')}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Button
            label="Barcode"
            variant="secondary"
            disabled={busy}
            onPress={() => void analyze('Zinc oxide, Glycerin', 'Sample SPF 50')}
          />
        </View>
      </View>
      {result ? (
        <Card>
          <Text style={{ color: colors.muted }}>Product: {result.productName}</Text>
          <Text style={{ color: colors.text, fontWeight: '700', marginTop: 8 }}>Fit: {result.fit}</Text>
          {result.flags.map((flag) => (
            <Text key={flag} style={{ color: colors.muted, marginTop: 6 }}>
              {flag}
            </Text>
          ))}
          {result.conflicts.map((conflict) => (
            <WarningBanner key={`${conflict.a}-${conflict.b}`} text={`Conflicts with PM retinol`} />
          ))}
          <View style={{ marginTop: 12 }}>
            <Button
              label="Add to my shelf"
              onPress={() => {
                void api('/api/v1/shelf', {
                  method: 'POST',
                  body: JSON.stringify({
                    name: result.productName,
                    ingredients: result.matched.map((item) => item.inci),
                  }),
                });
              }}
            />
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  preview: { height: 220, overflow: 'hidden', borderWidth: 1, justifyContent: 'center' },
  placeholder: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', gap: 12 },
  guide: {
    position: 'absolute',
    left: 24,
    right: 24,
    top: 24,
    bottom: 24,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 12,
  },
  row: { flexDirection: 'row', gap: 10 },
});
