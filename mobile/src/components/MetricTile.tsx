import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

export function MetricTile({ label, value }: { label: string; value: string }) {
  const { colors, radius } = useTheme();
  return (
    <View
      accessibilityLabel={`${label} ${value}`}
      style={[styles.tile, { backgroundColor: colors.surfaceAlt, borderRadius: radius.md }]}
    >
      <Text style={{ color: colors.muted, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minHeight: 64,
    padding: 12,
    justifyContent: 'center',
    gap: 4,
  },
});
