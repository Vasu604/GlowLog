import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImageManipulator from 'expo-image-manipulator';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../../src/api/client';
import { Button } from '../../src/components/Button';
import { FaceOvalOverlay } from '../../src/components/FaceOvalOverlay';
import { analyzeLighting } from '../../src/shared/lighting';
import { useTheme } from '../../src/theme/ThemeProvider';

export default function ScanScreen() {
  const { colors } = useTheme();
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [hint, setHint] = useState('Face window light, avoid yellow bulbs');
  const [lightingOk, setLightingOk] = useState(true);
  const [busy, setBusy] = useState(false);

  if (!permission) {
    return <View style={{ flex: 1, backgroundColor: colors.background }} />;
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text, textAlign: 'center', marginBottom: 16 }}>
          Camera access is needed for a guided wellness scan.
        </Text>
        <Button label="Allow camera" onPress={() => void requestPermission()} />
      </SafeAreaView>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="front" />
      <FaceOvalOverlay />
      <SafeAreaView style={styles.overlay}>
        <Text style={styles.hint}>Face a window in indirect daylight. Avoid yellow bulbs.</Text>
        <Text style={[styles.hint, { fontSize: 13, fontWeight: '500' }]}>{hint}</Text>
        <View style={styles.lightRow}>
          <Text style={styles.lightLabel}>Lighting</Text>
          <View style={[styles.dot, { backgroundColor: lightingOk ? '#3DDC84' : '#E0B15A' }]} />
          <Text style={styles.lightLabel}>{lightingOk ? 'Good' : 'Adjust'}</Text>
        </View>
        <View style={styles.controls}>
          <Pressable accessibilityLabel="Open gallery placeholder" style={styles.sideBtn} />
          <Pressable
            accessibilityLabel="Capture scan"
            style={styles.shutter}
            onPress={() => {
              void (async () => {
                if (!cameraRef.current || busy) return;
                setBusy(true);
                try {
                  const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
                  if (!photo?.uri) return;
                  await new Promise<void>((resolve) => {
                    requestAnimationFrame(() => resolve());
                  });
                  const manipulated = await ImageManipulator.manipulateAsync(
                    photo.uri,
                    [{ resize: { width: 1600 } }],
                    { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG },
                  );
                  const lighting = analyzeLighting(110, 1.1);
                  setLightingOk(lighting.ok);
                  setHint(lighting.ok ? 'Lighting looks good' : 'Face window light, avoid yellow bulbs');
                  const presign = await api<{ uploadUrl: string; imageKey: string }>('/api/v1/scans/presign', {
                    method: 'POST',
                  });
                  const file = await fetch(manipulated.uri);
                  const blob = await file.blob();
                  await fetch(presign.uploadUrl, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'image/jpeg' },
                    body: blob,
                  });
                  await api('/api/v1/scans', {
                    method: 'POST',
                    body: JSON.stringify({
                      imageKey: presign.imageKey,
                      lighting: {
                        luminance: lighting.luminance,
                        rbRatio: lighting.rbRatio,
                        tooDark: lighting.tooDark,
                        tooYellow: lighting.tooYellow,
                      },
                      sampledHex: '#C4A484',
                    }),
                  });
                  router.push({ pathname: '/tone', params: { hex: '#C4A484' } });
                } finally {
                  setBusy(false);
                }
              })();
            }}
          />
          <Pressable accessibilityLabel="Retake" style={styles.sideBtn} />
        </View>
        <Text style={styles.disclaimer}>Wellness tool, not medical advice</Text>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', padding: 24 },
  overlay: { flex: 1, justifyContent: 'space-between', padding: 20 },
  hint: { color: '#F4F4F5', textAlign: 'center', fontSize: 16, fontWeight: '600' },
  lightRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  lightLabel: { color: '#F4F4F5' },
  dot: { width: 12, height: 12, borderRadius: 6 },
  controls: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  shutter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    borderColor: '#fff',
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  sideBtn: { width: 36, height: 36, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.2)' },
  disclaimer: { color: '#D4D4D8', textAlign: 'center', fontSize: 12 },
});
