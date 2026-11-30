import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';
import { ErrorBoundary } from '../src/components/ErrorBoundary';
import { ThemeProvider, useTheme } from '../src/theme/ThemeProvider';
import { DialogHost } from '../src/ui/dialog';

function ThemedStack() {
  const theme = useTheme();

  return (
    <>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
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
      </Stack>
      <DialogHost />
    </>
  );
}

export default function RootLayout() {
  // Register the shared icon font in the exported HTML before it hydrates.
  useFonts(Ionicons.font);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <ThemeProvider>
          <ErrorBoundary>
            <ThemedStack />
          </ErrorBoundary>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
