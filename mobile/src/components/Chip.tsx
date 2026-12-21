import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  variant?: 'option' | 'toggle' | 'wrap';
}

export function Chip({ label, selected = false, onPress, variant = 'option' }: ChipProps) {
  const { colors, radius } = useTheme();
  const isToggle = variant === 'toggle';
  const isWrap = variant === 'wrap';
  const backgroundColor = selected ? colors.primary : colors.surfaceAlt;
  const color = selected ? colors.primaryText : colors.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={[
        styles.chip,
        isToggle ? styles.toggle : null,
        isWrap ? styles.wrap : null,
        {
          backgroundColor,
          borderRadius: isWrap ? radius.pill : radius.md,
        },
      ]}
    >
      <Text style={{ color, fontWeight: '600', fontSize: isWrap ? 14 : 16 }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 52,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggle: {
    flex: 1,
  },
  wrap: {
    minHeight: 36,
    paddingHorizontal: 12,
    alignSelf: 'flex-start',
  },
});
