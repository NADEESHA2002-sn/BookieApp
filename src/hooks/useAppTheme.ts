import { useMemo } from 'react';
import { useAppSelector } from './reduxHooks';
import {
  getColorsForTheme,
  RADIUS,
  SHADOWS,
  SPACING,
  ThemeColors,
  ThemeMode,
  TYPOGRAPHY,
} from '../theme/theme';

export interface AppTheme {
  mode: ThemeMode;
  isDark: boolean;
  colors: ThemeColors;
  spacing: typeof SPACING;
  radius: typeof RADIUS;
  typography: typeof TYPOGRAPHY;
  shadows: typeof SHADOWS;
}

export function useAppTheme(): AppTheme {
  const mode = useAppSelector((state) => state.theme.mode);

  return useMemo(
    () => ({
      mode,
      isDark: mode === 'dark',
      colors: getColorsForTheme(mode),
      spacing: SPACING,
      radius: RADIUS,
      typography: TYPOGRAPHY,
      shadows: SHADOWS,
    }),
    [mode]
  );
}
