import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

export function ProgressBar({ progress }: { progress: number }) {
  const { colors, radius } = useTheme();
  const width = `${Math.max(0, Math.min(1, progress)) * 100}%` as `${number}%`;
  return (
    <View
      accessibilityRole="progressbar"
      style={[styles.track, { backgroundColor: colors.surfaceAlt, borderRadius: radius.pill }]}
    >
      <View style={[styles.fill, { width, backgroundColor: colors.primary, borderRadius: radius.pill }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 6, width: '100%', overflow: 'hidden' },
  fill: { height: 6 },
});
