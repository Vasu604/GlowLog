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

export default function RegisterScreen() {
  const { colors, spacing, radius } = useTheme();
  const setTokens = useSession((state) => state.setTokens);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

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
          label="Continue"
          onPress={() => {
            void (async () => {
              try {
                const data = await api<AuthResponse>('/api/v1/auth/register', {
                  method: 'POST',
                  body: JSON.stringify({ name, email, password }),
                });
                await setTokens(data.tokens.accessToken, data.tokens.refreshToken);
                router.replace('/consent');
              } catch (err) {
                setError(err instanceof Error ? err.message : 'Registration failed');
              }
            })();
          }}
        />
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
