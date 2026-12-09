import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeMode } from '../../theme/theme';

const THEME_STORAGE_KEY = 'bookie_theme_mode_v1';

export const themeStorage = {
  async loadThemeMode(): Promise<ThemeMode> {
    try {
      const saved = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  },

  async saveThemeMode(mode: ThemeMode): Promise<void> {
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // Ignore storage write errors cleanly
    }
  },
};
