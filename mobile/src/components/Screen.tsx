import { type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeProvider';

interface ScreenProps {
  title?: string;
  kicker?: string;
  children: ReactNode;
  footer?: ReactNode;
  scroll?: boolean;
}

export function Screen({ title, kicker, children, footer, scroll = true }: ScreenProps) {
  const { colors, spacing } = useTheme();
  const body = (
    <View style={[styles.body, { padding: spacing.lg, gap: spacing.md }]}>
      {kicker ? <Text style={[styles.kicker, { color: colors.muted }]}>{kicker}</Text> : null}
      {title ? <Text style={[styles.title, { color: colors.text }]}>{title}</Text> : null}
      {children}
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {body}
        </ScrollView>
      ) : (
        <View style={styles.fill}>{body}</View>
      )}
      {footer ? <View style={[styles.footer, { padding: spacing.lg }]}>{footer}</View> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  fill: { flex: 1 },
  scroll: { flexGrow: 1 },
  body: { flexGrow: 1 },
  kicker: { fontSize: 13, fontWeight: '600' },
  title: { fontSize: 26, fontWeight: '700', lineHeight: 32 },
  footer: { paddingBottom: 12 },
});
