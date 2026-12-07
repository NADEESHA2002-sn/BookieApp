import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import { BookJournalMap } from './journalTypes';

const JOURNAL_STORAGE_KEY = 'bookie_journal_v1';
const PHOTOS_FOLDER = 'bookie-photos';

export const journalStorage = {
  async loadJournal(): Promise<BookJournalMap> {
    try {
      const raw = await AsyncStorage.getItem(JOURNAL_STORAGE_KEY);
      if (!raw) {
        return {};
      }
      const parsed: unknown = JSON.parse(raw);
      return parsed && typeof parsed === 'object'
        ? (parsed as BookJournalMap)
        : {};
    } catch {
      return {};
    }
  },

  async saveJournal(entries: BookJournalMap): Promise<void> {
    try {
      await AsyncStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage write failures cleanly
    }
  },

  async persistPickedPhoto(sourceUri: string): Promise<string> {
    try {
      const photosDir = new Directory(Paths.document, PHOTOS_FOLDER);
      if (!photosDir.exists) {
        photosDir.create({ idempotent: true });
      }
      const cleanName = sourceUri.split('?')[0] ?? '';
      const extMatch = cleanName.match(/\.(jpg|jpeg|png|webp|heic)$/i);
      const ext = extMatch ? extMatch[0].toLowerCase() : '.jpg';
      const filename = `note_photo_${Date.now()}_${Math.floor(
        Math.random() * 10000
      )}${ext}`;

      const sourceFile = new File(sourceUri);
      const destFile = new File(photosDir, filename);
      await sourceFile.copy(destFile);
      return destFile.uri;
    } catch {
      // Fallback to original URI on web or if copy is unsupported
      return sourceUri;
    }
  },

  deletePersistedPhoto(uri: string): void {
    try {
      const file = new File(uri);
      if (file.exists) {
        file.delete();
      }
    } catch {
      // Ignore cleanup failures
    }
  },
};
