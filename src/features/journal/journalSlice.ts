import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  BookJournalEntry,
  BookJournalMap,
  BookNote,
  BookPhoto,
} from './journalTypes';

interface JournalState {
  entries: BookJournalMap;
}

const initialState: JournalState = {
  entries: {},
};

function ensureEntry(
  entries: BookJournalMap,
  bookId: string
): BookJournalEntry {
  if (!entries[bookId]) {
    entries[bookId] = { notes: [], photos: [] };
  }
  return entries[bookId];
}

const journalSlice = createSlice({
  name: 'journal',
  initialState,
  reducers: {
    setJournalEntries: (state, action: PayloadAction<BookJournalMap>) => {
      state.entries = action.payload;
    },

    addBookNote: (
      state,
      action: PayloadAction<{ bookId: string; text: string }>
    ) => {
      const trimmed = action.payload.text.trim();
      if (!trimmed) {
        return;
      }
      const entry = ensureEntry(state.entries, action.payload.bookId);
      const note: BookNote = {
        id: `note_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        text: trimmed,
        createdAt: new Date().toISOString(),
      };
      entry.notes.unshift(note);
    },

    deleteBookNote: (
      state,
      action: PayloadAction<{ bookId: string; noteId: string }>
    ) => {
      const entry = state.entries[action.payload.bookId];
      if (!entry) {
        return;
      }
      entry.notes = entry.notes.filter((n) => n.id !== action.payload.noteId);
    },

    addBookPhoto: (
      state,
      action: PayloadAction<{ bookId: string; uri: string }>
    ) => {
      const entry = ensureEntry(state.entries, action.payload.bookId);
      const photo: BookPhoto = {
        id: `photo_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        uri: action.payload.uri,
        createdAt: new Date().toISOString(),
      };
      entry.photos.unshift(photo);
    },

    removeBookPhoto: (
      state,
      action: PayloadAction<{ bookId: string; photoId: string }>
    ) => {
      const entry = state.entries[action.payload.bookId];
      if (!entry) {
        return;
      }
      entry.photos = entry.photos.filter(
        (p) => p.id !== action.payload.photoId
      );
    },
  },
});

export const {
  setJournalEntries,
  addBookNote,
  deleteBookNote,
  addBookPhoto,
  removeBookPhoto,
} = journalSlice.actions;

export default journalSlice.reducer;
