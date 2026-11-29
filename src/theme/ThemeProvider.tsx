import React, { createContext, useContext, useDeferredValue, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { AppColors, lightColors, darkColors } from './colors';
import { space, radius, type, lineHeight, weight, motion, minTapTarget } from './tokens';
import { useGameStore } from '../store/useGameStore';
import { useClientReady } from '../utils/useClientReady';

export type ThemeMode = 'light' | 'dark';

export interface Theme {
  mode: ThemeMode;
  colors: AppColors;
  space: typeof space;
  radius: typeof radius;
  type: typeof type;
  lineHeight: typeof lineHeight;
  weight: typeof weight;
  motion: typeof motion;
  minTapTarget: number;
}

function buildTheme(mode: ThemeMode): Theme {
  return {
    mode,
    colors: mode === 'dark' ? darkColors : lightColors,
    space,
    radius,
    type,
    lineHeight,
    weight,
    motion,
    minTapTarget,
  };
}

const ThemeContext = createContext<Theme>(buildTheme('light'));

/**
 * Provides the resolved theme (light/dark), following the device's system
 * setting unless the user has set an explicit override in Fieldbook settings
 * (§7.8 "ダークモード"). `themeOverride` defaults to 'system'.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const scheme = useColorScheme();
  const clientReady = useClientReady();
  const override = useGameStore((s) => s.themeOverride);
  const systemMode = scheme === 'dark' ? 'dark' : 'light';
  const preferredMode = override === 'system' ? systemMode : override;
  // Let statically exported routes hydrate before changing the theme.
  const resolvedMode = useDeferredValue<ThemeMode>(clientReady ? preferredMode : 'light');
  const theme = useMemo(() => buildTheme(resolvedMode), [resolvedMode]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}
