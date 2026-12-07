import { Platform } from 'react-native';

/**
 * Most identified, and separately unidentified, observations kept. Saving stops
 * at the limit: an old record and its photo are never removed silently. Web
 * keeps photos inside a store of a few megabytes, so its limit is lower.
 */
export const MAX_OBSERVATIONS = Platform.OS === 'web' ? 100 : 500;
