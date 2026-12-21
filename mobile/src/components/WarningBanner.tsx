import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

export function WarningBanner({ text }: { text: string }) {
  const { colors, radius } = useTheme();
  return (
    <View
      accessibilityRole="alert"
      style={[styles.banner, { backgroundColor: colors.warningBg, borderRadius: radius.md }]}
    >
      <Text style={{ color: colors.warningText, fontWeight: '700' }}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { padding: 12 },
});
