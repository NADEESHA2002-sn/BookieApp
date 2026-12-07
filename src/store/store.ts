import { configureStore } from '@reduxjs/toolkit';

import { booksApi } from '../api/booksApi';
import { baseApi } from '../api/baseApi';

import favouritesReducer from '../features/favourites/favouritesSlice';
import authReducer from '../features/auth/authSlice';
import journalReducer from '../features/journal/journalSlice';

export const store = configureStore({
  reducer: {
    favourites: favouritesReducer,
    auth: authReducer,
    journal: journalReducer,
    [booksApi.reducerPath]: booksApi.reducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(booksApi.middleware, baseApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;

export type AppDispatch = typeof store.dispatch;
