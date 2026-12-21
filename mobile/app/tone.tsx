import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { api } from '../src/api/client';
import { Button } from '../src/components/Button';
import { Chip } from '../src/components/Chip';
import { Screen } from '../src/components/Screen';
import { Swatch } from '../src/components/Swatch';
import { DEPTHS, type Depth } from '../src/shared/types';
import { DEPTH_LABELS, type JewelryAnswer, type SunAnswer, type VeinAnswer } from '../src/shared/tone';
import { useTheme } from '../src/theme/ThemeProvider';

const DEPTH_HEX: Record<Depth, string> = {
  fair: '#F1D4C0',
  light: '#E2B896',
  medium: '#C98B6B',
  wheatish: '#C98B6B',
  deep: '#8D5A3C',
  rich: '#5C3317',
};

export default function ToneScreen() {
  const { colors, radius } = useTheme();
  const params = useLocalSearchParams<{ hex?: string }>();
  const sampledHex = (params.hex as string | undefined) ?? '#C98B6B';
  const [step, setStep] = useState(1);
  const [depth, setDepth] = useState<Depth>('wheatish');
  const [vein, setVein] = useState<VeinAnswer>('blue-purple');
  const [jewelry, setJewelry] = useState<JewelryAnswer>('gold');
  const [sun, setSun] = useState<SunAnswer>('tans');
  const hex = useMemo(() => DEPTH_HEX[depth], [depth]);

  return (
    <Screen
      kicker="9 · Tone and undertone"
      footer={
        <Button
          label={step < 3 ? `Next of 3` : 'Confirm'}
          onPress={() => {
            if (step < 3) {
              setStep((value) => value + 1);
              return;
            }
            void (async () => {
              await api('/api/v1/tone', {
                method: 'POST',
                body: JSON.stringify({ sampledHex: hex, vein, jewelry, sun, depth }),
              });
              router.push('/result');
            })();
          }}
        />
      }
    >
      {step === 1 ? (
        <>
          <View style={styles.sampleRow}>
            <Swatch color={hex} />
            <View>
              <Text style={{ color: colors.text, fontWeight: '700', fontSize: 18 }}>
                {depth === 'wheatish' ? 'Medium (Wheatish)' : DEPTH_LABELS[depth]}
              </Text>
              <Text style={{ color: colors.muted }}>{hex} from cheek</Text>
            </View>
          </View>
          <Text style={{ color: colors.muted }}>Fine-tune</Text>
          <View style={[styles.slider, { backgroundColor: colors.surfaceAlt, borderRadius: radius.pill }]}>
            {DEPTHS.map((item) => (
              <Pressable
                key={item}
                accessibilityLabel={DEPTH_LABELS[item]}
                onPress={() => setDepth(item)}
                style={[styles.stop, item === depth ? { backgroundColor: colors.primary } : null]}
              />
            ))}
          </View>
          <View style={styles.legend}>
            <Text style={{ color: colors.muted }}>Fair</Text>
            <Text style={{ color: colors.muted }}>Rich</Text>
          </View>
          <Text style={{ color: colors.muted, fontSize: 12 }}>
            Sampled from cheek and jawline only. Eyes, lips and shadows are excluded.
          </Text>
          <Text style={{ color: colors.muted, fontSize: 12 }}>Camera sample: {sampledHex}</Text>
        </>
      ) : null}
      {step === 2 ? (
        <>
          <Text style={{ color: colors.text, fontWeight: '700', fontSize: 20 }}>Vein check</Text>
          <Chip label="Greenish" selected={vein === 'green'} onPress={() => setVein('green')} />
          <Chip label="Blue or purple" selected={vein === 'blue-purple'} onPress={() => setVein('blue-purple')} />
          <Chip label="Mixed" selected={vein === 'mixed'} onPress={() => setVein('mixed')} />
        </>
      ) : null}
      {step === 3 ? (
        <>
          <Text style={{ color: colors.text, fontWeight: '700', fontSize: 20 }}>Jewelry and sun</Text>
          <Chip label="Gold jewelry" selected={jewelry === 'gold'} onPress={() => setJewelry('gold')} />
          <Chip label="Silver jewelry" selected={jewelry === 'silver'} onPress={() => setJewelry('silver')} />
          <Chip label="Both" selected={jewelry === 'both'} onPress={() => setJewelry('both')} />
          <Chip label="Tans in sun" selected={sun === 'tans'} onPress={() => setSun('tans')} />
          <Chip label="Burns in sun" selected={sun === 'burns'} onPress={() => setSun('burns')} />
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  sampleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  slider: { height: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8 },
  stop: { width: 16, height: 16, borderRadius: 8, backgroundColor: '#3A3A3C' },
  legend: { flexDirection: 'row', justifyContent: 'space-between' },
});
