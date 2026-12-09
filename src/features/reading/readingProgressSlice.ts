import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  BookReadingProgress,
  ReadingProgressMap,
} from './readingProgressTypes';

interface ReadingProgressState {
  byBookId: ReadingProgressMap;
}

const initialState: ReadingProgressState = {
  byBookId: {},
};

interface PositionPayload {
  bookId: string;
  title?: string;
  charOffset: number;
  progressPercent: number;
  chapterLabel: string;
}

function ensureRecord(
  map: ReadingProgressMap,
  bookId: string,
  title?: string
): BookReadingProgress {
  if (!map[bookId]) {
    map[bookId] = {
      bookId,
      title,
      lastCharOffset: 0,
      lastProgressPercent: 0,
      lastChapterLabel: 'Opening',
      lastReadAt: new Date().toISOString(),
      bookmark: null,
    };
  }
  return map[bookId];
}

const readingProgressSlice = createSlice({
  name: 'readingProgress',
  initialState,
  reducers: {
    setReadingProgressMap: (
      state,
      action: PayloadAction<ReadingProgressMap>
    ) => {
      state.byBookId = action.payload;
    },

    saveLastReadingPosition: (
      state,
      action: PayloadAction<PositionPayload>
    ) => {
      const { bookId, title, charOffset, progressPercent, chapterLabel } =
        action.payload;
      const record = ensureRecord(state.byBookId, bookId, title);
      if (title) {
        record.title = title;
      }
      record.lastCharOffset = Math.max(0, charOffset);
      record.lastProgressPercent = Math.min(100, Math.max(0, progressPercent));
      record.lastChapterLabel = chapterLabel || 'Opening';
      record.lastReadAt = new Date().toISOString();
    },

    saveReadingBookmark: (state, action: PayloadAction<PositionPayload>) => {
      const { bookId, title, charOffset, progressPercent, chapterLabel } =
        action.payload;
      const record = ensureRecord(state.byBookId, bookId, title);
      if (title) {
        record.title = title;
      }
      const nowIso = new Date().toISOString();
      record.bookmark = {
        charOffset: Math.max(0, charOffset),
        progressPercent: Math.min(100, Math.max(0, progressPercent)),
        chapterLabel: chapterLabel || 'Opening',
        updatedAt: nowIso,
      };
    },

    removeReadingBookmark: (
      state,
      action: PayloadAction<{ bookId: string }>
    ) => {
      const record = state.byBookId[action.payload.bookId];
      if (record) {
        record.bookmark = null;
      }
    },
  },
});

export const {
  setReadingProgressMap,
  saveLastReadingPosition,
  saveReadingBookmark,
  removeReadingBookmark,
} = readingProgressSlice.actions;

export default readingProgressSlice.reducer;
