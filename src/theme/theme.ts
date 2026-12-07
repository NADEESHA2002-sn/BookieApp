import { Platform, TextStyle, ViewStyle } from 'react-native';

/**
 * Central theme configuration for Bookie.
 * Defines the Forest Green & Cream visual identity, spacing scale,
 * typography tokens, border radii, and cross-platform shadows.
 */

export const COLORS = {
  // Core brand palette
  forestGreen: '#245C45',
  deepGreen: '#183F32',
  sageGreen: '#A8C5A5',
  lightSage: '#E5EEE2',
  creamBackground: '#FAF8EF',
  white: '#FFFFFF',
  softGold: '#E7C875',
  mainText: '#24382D',
  secondaryText: '#78877C',

  // Semantic aliases
  primary: '#245C45',
  primaryDark: '#183F32',
  primaryMuted: '#A8C5A5',
  primaryLight: '#E5EEE2',
  background: '#FAF8EF',
  surface: '#FFFFFF',
  accent: '#E7C875',
  accentSoft: 'rgba(231, 200, 117, 0.22)',
  glowGreen: 'rgba(168, 197, 165, 0.35)',
  glowGold: 'rgba(231, 200, 117, 0.42)',
  dark: '#183F32',
  text: '#24382D',
  border: '#DCE6D9',
  inputBg: '#FFFFFF',
  danger: '#C64B4B',
  dangerLight: '#FBEAEA',
} as const;

export const SPACING = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 22,
  xl: 28,
  xxl: 36,
  xxxl: 48,
} as const;

export const RADIUS = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

const DISPLAY_SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, serif',
});

export const TYPOGRAPHY: Record<string, TextStyle> = {
  brandDisplay: {
    fontFamily: DISPLAY_SERIF_FONT,
    fontSize: 42,
    fontWeight: '700',
    letterSpacing: 6,
    color: COLORS.deepGreen,
  },
  brandTitle: {
    fontFamily: DISPLAY_SERIF_FONT,
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: 2.5,
    color: COLORS.deepGreen,
  },
  brandHeader: {
    fontFamily: DISPLAY_SERIF_FONT,
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: 1.8,
    color: COLORS.forestGreen,
  },
  tagline: {
    fontFamily: DISPLAY_SERIF_FONT,
    fontSize: 15,
    fontStyle: 'italic',
    letterSpacing: 0.4,
    lineHeight: 22,
    color: COLORS.secondaryText,
  },
  h1: {
    fontFamily: DISPLAY_SERIF_FONT,
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 35,
    color: COLORS.deepGreen,
  },
  h2: {
    fontFamily: DISPLAY_SERIF_FONT,
    fontSize: 21,
    fontWeight: '700',
    lineHeight: 28,
    color: COLORS.deepGreen,
  },
  h3: {
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 23,
    color: COLORS.mainText,
  },
  body: {
    fontSize: 15,
    fontWeight: '400',
    lineHeight: 22,
    color: COLORS.mainText,
  },
  bodySmall: {
    fontSize: 13.5,
    fontWeight: '400',
    lineHeight: 20,
    color: COLORS.secondaryText,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.2,
    color: COLORS.mainText,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
    color: COLORS.secondaryText,
  },
  button: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.4,
    color: COLORS.white,
  },
};

export const SHADOWS: Record<'sm' | 'md' | 'lg' | 'goldGlow', ViewStyle> = {
  sm: {
    shadowColor: COLORS.deepGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  md: {
    shadowColor: COLORS.deepGreen,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.09,
    shadowRadius: 14,
    elevation: 4,
  },
  lg: {
    shadowColor: COLORS.deepGreen,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 7,
  },
  goldGlow: {
    shadowColor: COLORS.softGold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 5,
  },
};

export const THEME = {
  colors: COLORS,
  spacing: SPACING,
  radius: RADIUS,
  typography: TYPOGRAPHY,
  shadows: SHADOWS,
} as const;

export default THEME;
