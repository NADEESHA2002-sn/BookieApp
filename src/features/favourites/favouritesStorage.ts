import AsyncStorage from '@react-native-async-storage/async-storage';
import { Book } from '../books/booksTypes';

const FAVOURITES_STORAGE_KEY = 'bookie_favourites_v1';

export const favouritesStorage = {
  async loadFavourites(): Promise<Book[]> {
    try {
      const raw = await AsyncStorage.getItem(FAVOURITES_STORAGE_KEY);
      if (!raw) {
        return [];
      }
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as Book[]) : [];
    } catch {
      return [];
    }
  },

  async saveFavourites(books: Book[]): Promise<void> {
    try {
      await AsyncStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(books));
    } catch {
      // Ignore storage write failures cleanly
    }
  },
};
