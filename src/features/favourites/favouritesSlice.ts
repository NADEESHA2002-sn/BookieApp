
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
    addFavourite: (state, action: PayloadAction<Book>) => {
      const exists = state.books.some(
        (book) => book.key === action.payload.key
      );

      if (!exists) {
        state.books.push(action.payload);
      }
    },

    removeFavourite: (state, action: PayloadAction<string>) => {
      state.books = state.books.filter(
        (book) => book.key !== action.payload
      );
    },
  },
});

export const { addFavourite, removeFavourite } =
  favouritesSlice.actions;

export default favouritesSlice.reducer;
