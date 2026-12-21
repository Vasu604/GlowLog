import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useSession } from '../src/stores/session';
import { useTheme } from '../src/theme/ThemeProvider';

export default function SplashScreen() {
  const hydrated = useSession((state) => state.hydrated);
  const token = useSession((state) => state.accessToken);
  const { colors } = useTheme();

  if (!hydrated) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (token) {
    return <Redirect href="/(tabs)" />;
  }
  return <Redirect href="/intro" />;
}
