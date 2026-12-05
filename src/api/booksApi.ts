
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { Book, BookDetails } from '../features/books/booksTypes';

export const booksApi = createApi({
  reducerPath: 'booksApi',

  baseQuery: fetchBaseQuery({
    baseUrl: 'https://openlibrary.org/',
  }),

  endpoints: (builder) => ({
    searchBooks: builder.query<
      { docs: Book[] },
      string
    >({
      query: (search) =>
        `search.json?q=${encodeURIComponent(search)}&limit=20`,
    }),

    getBookDetails: builder.query<BookDetails, string>({
      query: (bookId) => `${bookId}.json`,
    }),
  }),
});

export const {
  useSearchBooksQuery,
  useGetBookDetailsQuery,
} = booksApi;
