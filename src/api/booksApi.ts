import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import {
  AuthorDetails,
  Book,
  BookDetails,
  BookEdition,
  SearchBooksParams,
  SearchBooksResponse,
  SubjectBooksParams,
  SubjectBooksResponse,
} from '../features/books/booksTypes';
import { normalizeWorkKey } from '../features/books/readingAvailability';

const SEARCH_FIELDS = [
  'key',
  'title',
  'author_name',
  'cover_i',
  'first_publish_year',
  'subject',
  'ia',
  'id_project_gutenberg',
  'has_fulltext',
  'public_scan_b',
  'ebook_access',
  'lending_edition_s',
  'availability',
].join(',');

interface RawSubjectWork {
  key: string;
  title: string;
  authors?: { key: string; name: string }[];
  cover_id?: number;
  first_publish_year?: number;
  subject?: string[];
  ia?: string;
  has_fulltext?: boolean;
  lending_edition?: string;
  availability?: Book['availability'];
}

interface RawSubjectResponse {
  name?: string;
  work_count?: number;
  works?: RawSubjectWork[];
}

export const booksApi = createApi({
  reducerPath: 'booksApi',

  baseQuery: fetchBaseQuery({
    baseUrl: 'https://openlibrary.org/',
    prepareHeaders: (headers) => {
      headers.set('Accept', 'application/json');
      return headers;
    },
  }),

  endpoints: (builder) => ({
    searchBooks: builder.query<SearchBooksResponse, string | SearchBooksParams>({
      query: (arg) => {
        const params: SearchBooksParams =
          typeof arg === 'string' ? { query: arg } : arg;
        const page = params.page ?? 1;
        const limit = params.limit ?? 20;
        const sortParam =
          params.sort && params.sort !== 'relevance'
            ? `&sort=${encodeURIComponent(params.sort)}`
            : '';

        return `search.json?q=${encodeURIComponent(params.query)}&page=${page}&limit=${limit}&fields=${SEARCH_FIELDS}${sortParam}`;
      },
      transformResponse: (raw: SearchBooksResponse): SearchBooksResponse => ({
        numFound: raw?.numFound ?? 0,
        start: raw?.start ?? 0,
        docs: (raw?.docs ?? []).filter((doc) => Boolean(doc?.key && doc?.title)),
      }),
    }),

    getBooksBySubject: builder.query<SubjectBooksResponse, SubjectBooksParams>({
      query: ({ subject, limit = 16, offset = 0 }) =>
        `subjects/${encodeURIComponent(subject)}.json?limit=${limit}&offset=${offset}`,
      transformResponse: (raw: RawSubjectResponse): SubjectBooksResponse => ({
        name: raw?.name ?? 'Books',
        workCount: raw?.work_count ?? 0,
        books: (raw?.works ?? []).map((work) => ({
          key: work.key,
          title: work.title,
          author_name: work.authors?.map((a) => a.name).filter(Boolean),
          cover_i: work.cover_id,
          first_publish_year: work.first_publish_year,
          subject: work.subject,
          ia: work.ia ? [work.ia] : undefined,
          has_fulltext: work.has_fulltext,
          lending_edition_s: work.lending_edition,
          availability: work.availability,
        })),
      }),
    }),

    getBookDetails: builder.query<BookDetails, string>({
      query: (bookId) => {
        const normalized = normalizeWorkKey(bookId).replace(/^\/+/, '');
        return `${normalized}.json`;
      },
    }),

    getBookEditions: builder.query<{ entries: BookEdition[] }, string>({
      query: (bookId) => {
        const normalized = normalizeWorkKey(bookId).replace(/^\/+/, '');
        return `${normalized}/editions.json?limit=15`;
      },
    }),

    getBookSearchMeta: builder.query<Book | null, string>({
      query: (bookId) => {
        const normalized = normalizeWorkKey(bookId);
        return `search.json?q=${encodeURIComponent(`key:"${normalized}"`)}&limit=1&fields=${SEARCH_FIELDS}`;
      },
      transformResponse: (raw: SearchBooksResponse): Book | null =>
        raw?.docs?.[0] ?? null,
    }),

    getAuthorDetails: builder.query<AuthorDetails, string>({
      query: (authorKey) => `${authorKey.replace(/^\/+/, '')}.json`,
    }),
  }),
});

export const {
  useSearchBooksQuery,
  useLazySearchBooksQuery,
  useGetBooksBySubjectQuery,
  useGetBookDetailsQuery,
  useGetBookEditionsQuery,
  useGetBookSearchMetaQuery,
  useGetAuthorDetailsQuery,
} = booksApi;
