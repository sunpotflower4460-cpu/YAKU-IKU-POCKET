import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Platform, StyleSheet } from 'react-native';
import { ErrorBoundary } from '../src/components/ErrorBoundary';
import { ThemeProvider, useTheme } from '../src/theme/ThemeProvider';
import { DialogHost } from '../src/ui/dialog';
import { StorageWarning } from '../src/components/StorageWarning';
import { RemountOnTextSizeChange } from '../src/ui/RemountOnTextSizeChange';
import { useGameStore } from '../src/store/useGameStore';

function ThemedStack() {
  const theme = useTheme();

  return (
    <>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      {/* Above the navigator so it is visible on every screen. */}
      <StorageWarning />
      <Stack screenOptions={{
        headerStyle: { backgroundColor: theme.colors.canvas },
        headerTintColor: theme.colors.textPrimary,
        headerTitleStyle: { fontWeight: '700' },
        headerShadowVisible: false,
        presentation: 'card',
      }}>
        {/* The title is the back label of screens opened over the tabs. */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: '戻る' }} />
        <Stack.Screen name="plant/[id]" options={{ title: '植物詳細' }} />
        <Stack.Screen name="read/[id]" options={{ title: 'フィールドブック', headerShown: false }} />
        <Stack.Screen name="book/plants" options={{ title: '植物の索引', headerShown: false }} />
        <Stack.Screen name="book/food" options={{ title: '食のブック', headerShown: false }} />
        <Stack.Screen name="book/[chapter]" options={{ title: 'フィールドブックの章', headerShown: false }} />
      </Stack>
      <DialogHost />
    </>
  );
}

export default function RootLayout() {
  // Register the shared icon font in the exported HTML before it hydrates.
  useFonts(Ionicons.font);

  useEffect(() => {
    if (Platform.OS === 'web') void useGameStore.persist.rehydrate();
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <ThemeProvider>
          <ErrorBoundary>
            <RemountOnTextSizeChange>
              <ThemedStack />
            </RemountOnTextSizeChange>
          </ErrorBoundary>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
