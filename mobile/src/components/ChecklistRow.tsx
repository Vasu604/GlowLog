import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

interface ChecklistRowProps {
  label: string;
  time?: string;
  checked: boolean;
  onToggle: () => void;
}

export function ChecklistRow({ label, time, checked, onToggle }: ChecklistRowProps) {
  const { colors, radius } = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      onPress={onToggle}
      style={[styles.row, { backgroundColor: colors.surfaceAlt, borderRadius: radius.md }]}
    >
      <View style={[styles.box, { borderColor: colors.muted, backgroundColor: checked ? colors.primary : 'transparent' }]}>
        {checked ? <Text style={{ color: colors.primaryText, fontSize: 12 }}>✓</Text> : null}
      </View>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      {time ? <Text style={{ color: colors.muted }}>{time}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 52,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  box: {
    width: 20,
    height: 20,
    borderWidth: 1.5,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { flex: 1, fontSize: 16, fontWeight: '600' },
});
