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

function validateRegister(name: string, email: string, password: string): string | null {
  if (!name.trim()) return 'Enter your name.';
  if (!email.trim().includes('@')) return 'Enter a valid email address.';
  if (password.length < 8) return 'Password must be at least 8 characters.';
  if (!/[A-Z]/.test(password)) return 'Password must include an uppercase letter.';
  if (!/[a-z]/.test(password)) return 'Password must include a lowercase letter.';
  if (!/[0-9]/.test(password)) return 'Password must include a number.';
  return null;
}

export default function RegisterScreen() {
  const { colors, spacing, radius } = useTheme();
  const setTokens = useSession((state) => state.setTokens);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background, padding: spacing.xl }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.form}>
        <Text style={[styles.title, { color: colors.text }]}>Create account</Text>
        <TextInput
          accessibilityLabel="Name"
          placeholder="Name"
          placeholderTextColor={colors.muted}
          value={name}
          onChangeText={setName}
          style={[styles.input, { color: colors.text, backgroundColor: colors.surface, borderRadius: radius.md }]}
        />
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
        <Text style={{ color: colors.muted, fontSize: 13 }}>
          Use 8+ characters with uppercase, lowercase, and a number. Example: GlowLog1
        </Text>
        {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
        <Button
          label={busy ? 'Creating account…' : 'Continue'}
          disabled={busy}
          onPress={() => {
            const localError = validateRegister(name, email, password);
            if (localError) {
              setError(localError);
              return;
            }
            setBusy(true);
            setError(null);
            void (async () => {
              try {
                const data = await api<AuthResponse>('/api/v1/auth/register', {
                  method: 'POST',
                  body: JSON.stringify({
                    name: name.trim(),
                    email: email.trim().toLowerCase(),
                    password,
                  }),
                });
                await setTokens(data.tokens.accessToken, data.tokens.refreshToken);
                router.replace('/consent');
              } catch (err) {
                setError(err instanceof Error ? err.message : 'Registration failed');
              } finally {
                setBusy(false);
              }
            })();
          }}
        />
        <Button label="I already have an account" variant="secondary" onPress={() => router.push('/login')} />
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
