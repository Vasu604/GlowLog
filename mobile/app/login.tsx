import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../src/api/client';
import { Button } from '../src/components/Button';
import { useSession } from '../src/stores/session';
import { useTheme } from '../src/theme/ThemeProvider';

interface AuthResponse {
  tokens: { accessToken: string; refreshToken: string };
}

export default function LoginScreen() {
  const { colors, spacing, radius } = useTheme();
  const setTokens = useSession((state) => state.setTokens);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background, padding: spacing.xl }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.form}>
        <Text style={[styles.title, { color: colors.text }]}>Welcome back</Text>
        <TextInput
          accessibilityLabel="Email"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          placeholder="Email"
          placeholderTextColor={colors.muted}
          value={email}
          onChangeText={setEmail}
          style={[styles.input, { color: colors.text, backgroundColor: colors.surface, borderRadius: radius.md }]}
        />
        <TextInput
          accessibilityLabel="Password"
          secureTextEntry
          placeholder="Password"
          placeholderTextColor={colors.muted}
          value={password}
          onChangeText={setPassword}
          style={[styles.input, { color: colors.text, backgroundColor: colors.surface, borderRadius: radius.md }]}
        />
        {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
        <Button
          label={busy ? 'Signing in…' : 'Log in'}
          disabled={busy}
          onPress={() => {
            if (!email.trim() || !password) {
              setError('Enter your email and password.');
              return;
            }
            setBusy(true);
            setError(null);
            void (async () => {
              try {
                const data = await api<AuthResponse>('/api/v1/auth/login', {
                  method: 'POST',
                  body: JSON.stringify({
                    email: email.trim().toLowerCase(),
                    password,
                  }),
                });
                await setTokens(data.tokens.accessToken, data.tokens.refreshToken);
                router.replace('/(tabs)');
              } catch (err) {
                setError(err instanceof Error ? err.message : 'Login failed');
              } finally {
                setBusy(false);
              }
            })();
          }}
        />
        <Button label="Create an account" variant="secondary" onPress={() => router.push('/register')} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  form: { flex: 1, gap: 12, justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '700', marginBottom: 8 },
  input: { minHeight: 48, paddingHorizontal: 14, fontSize: 16 },
});
