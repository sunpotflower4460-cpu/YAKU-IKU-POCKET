import { useContext } from 'react';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

/**
 * A modal covers the whole window, so its overlay has to keep the content clear
 * of the status bar and home indicator itself. Reads the context directly so a
 * modal rendered without a provider falls back to the base padding.
 */
export function useModalPadding(base: number) {
  const insets = useContext(SafeAreaInsetsContext);
  return {
    paddingTop: Math.max(base, (insets?.top ?? 0) + 4),
    paddingBottom: Math.max(base, (insets?.bottom ?? 0) + 4),
  };
}
