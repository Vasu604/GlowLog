import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider, useTheme } from '../src/theme/ThemeProvider';
import { useSession } from '../src/stores/session';
import { flushQueue } from '../src/stores/offlineQueue';
import { wakeApi } from '../src/api/client';

const queryClient = new QueryClient();

function RootStack() {
  const { colors, dark } = useTheme();
  const hydrate = useSession((state) => state.hydrate);

  useEffect(() => {
    void hydrate();
    void wakeApi();
    void flushQueue();
  }, [hydrate]);

  return (
    <>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <RootStack />
        </ThemeProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
