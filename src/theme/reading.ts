import { Platform } from 'react-native';

export const readingTitleFont = Platform.select({
  web: '"Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", serif',
  ios: 'Hiragino Mincho ProN',
  android: 'serif',
});
