import { Platform } from 'react-native';
import { DEFAULT_IDENTIFY_URL } from '../constants/ai';

/** Public gateway only; provider credentials never belong in an app build. */
const configuredUrl = process.env.EXPO_PUBLIC_IDENTIFY_API_URL?.trim() ||
  process.env.EXPO_PUBLIC_IDENTIFY_URL?.trim();

function usableGateway(value: string): boolean {
  if (Platform.OS === 'web' && value === '/api/identify') return true;
  try {
    const url = new URL(value);
    return !url.username && !url.password && (url.protocol === 'https:' ||
      (process.env.NODE_ENV !== 'production' && url.protocol === 'http:' &&
        ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)));
  } catch {
    return false;
  }
}

export const IDENTIFY_URL = configuredUrl
  ? (usableGateway(configuredUrl) ? configuredUrl : '')
  : Platform.OS === 'web' ? '/api/identify' : DEFAULT_IDENTIFY_URL;
