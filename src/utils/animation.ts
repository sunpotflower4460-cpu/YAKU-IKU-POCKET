import { Platform } from 'react-native';

/** The native animation driver does not exist on web and warns if requested. */
export const NATIVE_DRIVER = Platform.OS !== 'web';
