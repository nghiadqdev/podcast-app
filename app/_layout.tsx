import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AppToast } from '@/components/app-toast';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { MiniPlayer } from '@/src/features/player/components/mini-player';
import { audioService } from '@/src/services/audio/audio-service';

export const unstable_settings = {
  anchor: '(tabs)',
};
const queryClient = new QueryClient();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const pathname = usePathname();
  const showMiniPlayer = pathname !== '/player';

  useEffect(() => {
    void audioService.configure();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <SafeAreaProvider>
          <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
            <QueryClientProvider client={queryClient}>
            <Stack>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen
                name="category/[categoryId]/index"
                options={{ title: 'Podcasts', headerBackButtonDisplayMode: 'minimal' }}
              />
              <Stack.Screen
                name="podcast/[podcastId]/index"
                options={{ title: 'Podcast details', headerBackButtonDisplayMode: 'minimal' }}
              />
              <Stack.Screen
                name="player"
                options={{ title: 'Now Playing', headerBackButtonDisplayMode: 'minimal', presentation: 'card' }}
              />
              <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
            </Stack>
            {showMiniPlayer ? <MiniPlayer /> : null}
            <AppToast />
            </QueryClientProvider>
          </SafeAreaView>
        </SafeAreaProvider>
        <StatusBar style="auto" />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
