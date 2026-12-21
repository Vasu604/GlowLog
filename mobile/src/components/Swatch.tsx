import { Pressable, StyleSheet } from 'react-native';

export function Swatch({ color, onPress }: { color: string; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityLabel={`Swatch ${color}`}
      onPress={onPress}
      style={[styles.swatch, { backgroundColor: color }]}
    />
  );
}

const styles = StyleSheet.create({
  swatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
});
