/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

/** Primary accent — teal, works on warm neutrals */
const tintLight = '#0F766E';
const tintDark = '#5EEAD4';

export const Colors = {
  light: {
    text: '#141816',
    textSecondary: '#5C6560',
    background: '#EDEAE3',
    card: '#FFFFFF',
    cardMuted: '#F5F2EC',
    border: '#D4CFC5',
    tint: tintLight,
    icon: '#6B7672',
    tabIconDefault: '#8A928E',
    tabIconSelected: tintLight,
    streak: '#D94F1C',
    streakMuted: '#FDF6F2',
    tabBar: '#FAF8F4',
    success: '#0F766E',
  },
  dark: {
    text: '#E6EBE8',
    textSecondary: '#9BA8A2',
    background: '#0C0F0E',
    card: '#151A18',
    cardMuted: '#1B2220',
    border: '#2E3834',
    tint: tintDark,
    icon: '#8B9691',
    tabIconDefault: '#6D7672',
    tabIconSelected: tintDark,
    streak: '#FF8A65',
    streakMuted: '#2A1E1A',
    tabBar: '#101514',
    success: '#5EEAD4',
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
