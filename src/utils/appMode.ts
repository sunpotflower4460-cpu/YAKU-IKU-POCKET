import { Platform } from 'react-native';

const configuredUrl = process.env.EXPO_PUBLIC_IDENTIFY_URL?.trim() ?? '';

/** The public URL points to our gateway. Provider keys stay on the server. */
export const IDENTIFY_URL = configuredUrl.startsWith('https://') ||
  (Platform.OS === 'web' && configuredUrl === '/api/identify')
  ? configuredUrl
  : '';

export function isDemoMode(aiConsentGiven: boolean): boolean {
  return !IDENTIFY_URL || !aiConsentGiven;
}
