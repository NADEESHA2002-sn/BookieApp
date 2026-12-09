import AsyncStorage from '@react-native-async-storage/async-storage';
import { ReadingProgressMap } from './readingProgressTypes';

const READING_PROGRESS_STORAGE_KEY = 'bookie_reading_progress_v1';

export const readingProgressStorage = {
  async loadProgress(): Promise<ReadingProgressMap> {
    try {
      const raw = await AsyncStorage.getItem(READING_PROGRESS_STORAGE_KEY);
      if (!raw) {
        return {};
      }
      const parsed: unknown = JSON.parse(raw);
      return parsed && typeof parsed === 'object'
        ? (parsed as ReadingProgressMap)
        : {};
    } catch {
      return {};
    }
  },

  async saveProgress(progress: ReadingProgressMap): Promise<void> {
    try {
      await AsyncStorage.setItem(
        READING_PROGRESS_STORAGE_KEY,
        JSON.stringify(progress)
      );
    } catch {
      // Ignore storage write errors cleanly
    }
  },
};
