import { AccessibilityInfo, Platform } from 'react-native';

type FocusTarget = Parameters<typeof AccessibilityInfo.sendAccessibilityEvent>[0];

/**
 * Move the screen-reader cursor to a mounted view.
 *
 * Web has no equivalent (`findNodeHandle` throws there), and React Native's
 * supported call takes the view itself rather than a numeric node handle.
 */
export function focusForAccessibility(target: unknown): void {
  if (Platform.OS === 'web' || !target) return;
  AccessibilityInfo.sendAccessibilityEvent(target as FocusTarget, 'focus');
}
