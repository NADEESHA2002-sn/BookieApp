import { configureStore } from '@reduxjs/toolkit';

import { booksApi } from '../api/booksApi';
import { baseApi } from '../api/baseApi';

import authReducer from '../features/auth/authSlice';
import favouritesReducer from '../features/favourites/favouritesSlice';
import journalReducer from '../features/journal/journalSlice';
import readingProgressReducer from '../features/reading/readingProgressSlice';
import themeReducer from '../features/theme/themeSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
    journal: journalReducer,
    readingProgress: readingProgressReducer,
    theme: themeReducer,
    [booksApi.reducerPath]: booksApi.reducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(booksApi.middleware, baseApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;

export type AppDispatch = typeof store.dispatch;
