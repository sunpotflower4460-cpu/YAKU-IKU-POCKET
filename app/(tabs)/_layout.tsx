import { Tabs } from 'expo-router';
import { useState, useEffect, useRef } from 'react';
import { View, AppState, Platform, StyleSheet, type ColorValue } from 'react-native';
import { useLayoutDimensions } from '../../src/ui/useLayoutDimensions';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from '../../src/utils/haptics';
import { useGameStore, XP_PER_LEVEL } from '../../src/store/useGameStore';
import { LevelUpModal } from '../../src/components/LevelUpModal';
import { getPlayerTitle } from '../../src/utils/playerTitle';
import { useTheme } from '../../src/theme/ThemeProvider';
import { CONTENT_MAX_WIDTH } from '../../src/theme/layout';

const LEVEL_UP_DELAY_MS = 700;

export default function TabLayout() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useLayoutDimensions();
  const startSession = useGameStore((state) => state.startSession);
  const hasHydrated = useGameStore((state) => state._hasHydrated);
  const xp = useGameStore((state) => state.xp);

  const currentLevel = Math.floor(xp / XP_PER_LEVEL) + 1;
  const prevLevelRef = useRef<number | null>(null);
  const [levelUpVisible, setLevelUpVisible] = useState(false);
  const [levelUpData, setLevelUpData] = useState({ level: 1, title: '' });

  const tabBottomInset = Math.max(insets.bottom, theme.space[2]);
  // Navigation labels follow Dynamic Type. Scale the bar far enough for the
  // largest accessibility categories instead of capping growth while the
  // label itself keeps growing. Normal text remains at the original height.
  const dynamicTypeExtra = Math.min(Math.max((fontScale - 1) * 24, 0), 40);
  const tabBarHeight = 64 + tabBottomInset + dynamicTypeExtra;
  const webGutter = Math.max(0, (width - CONTENT_MAX_WIDTH) / 2);

  useEffect(() => {
    if (hasHydrated) startSession();
  }, [hasHydrated, startSession]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active' && hasHydrated) startSession();
    });
    return () => subscription.remove();
  }, [hasHydrated, startSession]);

  useEffect(() => {
    if (!hasHydrated) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    const scheduleNextLocalDay = () => {
      const now = new Date();
      const nextDay = new Date(now);
      // Run just after the next local midnight. This refreshes daily quests,
      // counters and calendar data without remounting the tab navigator or
      // discarding the user's current tab / in-progress screen state.
      nextDay.setHours(24, 0, 1, 0);
      const delay = Math.max(1000, nextDay.getTime() - now.getTime());
      timer = setTimeout(() => {
        startSession();
        scheduleNextLocalDay();
      }, delay);
    };

    scheduleNextLocalDay();
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [hasHydrated, startSession]);

  useEffect(() => {
    // Before the saved XP is restored the level reads as 1; comparing against
    // that would celebrate a level the player already had.
    if (!hasHydrated) return;
    if (prevLevelRef.current === null) {
      prevLevelRef.current = currentLevel;
      return;
    }
    const leveledUp = currentLevel > prevLevelRef.current;
    prevLevelRef.current = currentLevel;
    if (!leveledUp) return;
    // XP often arrives while the result sheet is closing. iOS drops a modal
    // presented during that transition, so wait for it to finish.
    const timer = setTimeout(() => {
      setLevelUpData({ level: currentLevel, title: getPlayerTitle(currentLevel) });
      setLevelUpVisible(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, LEVEL_UP_DELAY_MS);
    return () => clearTimeout(timer);
  }, [currentLevel, hasHydrated]);

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: theme.colors.accentPrimary,
          tabBarInactiveTintColor: theme.colors.textSecondary,
          tabBarHideOnKeyboard: true,
          tabBarStyle: {
            backgroundColor: theme.colors.canvasElevated,
            borderTopWidth: StyleSheet.hairlineWidth,
            borderTopColor: theme.colors.borderSubtle,
            height: tabBarHeight,
            paddingBottom: tabBottomInset,
            paddingTop: theme.space[2],
            ...(Platform.OS === 'web' ? { paddingHorizontal: webGutter } : {}),
          },
          tabBarItemStyle: {
            minHeight: theme.minTapTarget,
            maxWidth: Platform.OS === 'web' ? CONTENT_MAX_WIDTH / 5 : undefined,
          },
          tabBarLabelStyle: {
            fontSize: theme.type.caption1,
            lineHeight: theme.lineHeight.caption1,
            fontWeight: theme.weight.secondary,
          },
        }}
      >
        <Tabs.Screen name="index" options={{ title: '今日', tabBarIcon: ({ color, focused }) => <TabIcon name={focused ? 'home' : 'home-outline'} color={color} focused={focused} /> }} />
        <Tabs.Screen name="guide" options={{ title: '読む', tabBarIcon: ({ color, focused }) => <TabIcon name={focused ? 'book' : 'book-outline'} color={color} focused={focused} /> }} />
        <Tabs.Screen
          name="scan"
          options={{
            title: 'カメラ',
            tabBarAccessibilityLabel: 'カメラで観察',
            tabBarIcon: ({ color, focused }) => <TabIcon name={focused ? 'camera' : 'camera-outline'} color={color} focused={focused} featured />,
          }}
        />
        <Tabs.Screen name="zukan" options={{ title: '図鑑', tabBarIcon: ({ color, focused }) => <TabIcon name={focused ? 'grid' : 'grid-outline'} color={color} focused={focused} /> }} />
        <Tabs.Screen name="profile" options={{ title: '記録', tabBarIcon: ({ color, focused }) => <TabIcon name={focused ? 'journal' : 'journal-outline'} color={color} focused={focused} /> }} />
        <Tabs.Screen name="news" options={{ href: null }} />
      </Tabs>

      <LevelUpModal
        visible={levelUpVisible}
        level={levelUpData.level}
        title={levelUpData.title}
        onClose={() => setLevelUpVisible(false)}
      />
    </>
  );
}

function TabIcon({ name, color, focused, featured }: {
  name: React.ComponentProps<typeof Ionicons>['name'];
  color: ColorValue;
  focused: boolean;
  featured?: boolean;
}) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.tabIcon,
        focused && { backgroundColor: colors.surfaceTertiary },
        featured && styles.cameraTabIcon,
        featured && { backgroundColor: focused ? colors.accentPrimaryPressed : colors.accentPrimary },
      ]}
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Ionicons name={name} size={featured ? 23 : 21} color={featured ? colors.textOnAccent : color} />
    </View>
  );
}

// The navigator gives icons a box this tall; anything taller covers the label.
const TAB_ICON_HEIGHT = 28;

const styles = StyleSheet.create({
  tabIcon: { width: 48, height: TAB_ICON_HEIGHT, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cameraTabIcon: { width: 52, borderRadius: 10 },
});
