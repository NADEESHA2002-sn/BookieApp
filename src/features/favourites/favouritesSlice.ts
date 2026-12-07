import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Book } from '../books/booksTypes';

interface FavouritesState {
  books: Book[];
}

const initialState: FavouritesState = {
  books: [],
};

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    setFavourites: (state, action: PayloadAction<Book[]>) => {
      state.books = action.payload;
    },

    addFavourite: (state, action: PayloadAction<Book>) => {
      const exists = state.books.some(
        (book) => book.key === action.payload.key
      );

      if (!exists) {
        state.books.unshift(action.payload);
      }
    },

    removeFavourite: (state, action: PayloadAction<string>) => {
      state.books = state.books.filter(
        (book) => book.key !== action.payload
      );
    },

    toggleFavourite: (state, action: PayloadAction<Book>) => {
      const exists = state.books.some(
        (book) => book.key === action.payload.key
      );

      if (exists) {
        state.books = state.books.filter(
          (book) => book.key !== action.payload.key
        );
      } else {
        state.books.unshift(action.payload);
      }
    },
  },
});

export const {
  setFavourites,
  addFavourite,
  removeFavourite,
  toggleFavourite,
} = favouritesSlice.actions;

export default favouritesSlice.reducer;
