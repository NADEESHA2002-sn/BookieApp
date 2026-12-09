import { useCallback, useEffect, useState } from 'react';
import { useLazySearchBooksQuery } from '../api/booksApi';
import { Book } from '../features/books/booksTypes';

const SEARCH_PAGE_SIZE = 15;
const SEARCH_DEBOUNCE_MS = 450;

export function useOpenLibrarySearch(initialQuery: string = '') {
  const [searchInput, setSearchInput] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery.trim());
  const [selectedGenreSlug, setSelectedGenreSlug] = useState<string | null>(
    null
  );
  const [results, setResults] = useState<Book[]>([]);
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [triggerSearch, searchState] = useLazySearchBooksQuery();

  useEffect(() => {
    const trimmed = searchInput.trim();
    const timer = setTimeout(() => {
      setDebouncedQuery(trimmed);
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const buildQueryString = useCallback(
    (queryText: string, genreSlug: string | null) => {
      const base = queryText.trim();
      if (!base) {
        return '';
      }
      return genreSlug ? `${base} subject:${genreSlug}` : base;
    },
    []
  );

  const executeInitialSearch = useCallback(
    async (queryText: string, genreSlug: string | null) => {
      const combinedQuery = buildQueryString(queryText, genreSlug);
      if (!combinedQuery) {
        setResults([]);
        setPage(1);
        setTotalResults(0);
        return;
      }

      setPage(1);
      try {
        const res = await triggerSearch(
          { query: combinedQuery, page: 1, limit: SEARCH_PAGE_SIZE },
          true
        ).unwrap();

        const seen = new Set<string>();
        const unique = res.docs.filter((doc) => {
          if (seen.has(doc.key)) {
            return false;
          }
          seen.add(doc.key);
          return true;
        });

        setResults(unique);
        setTotalResults(res.numFound);
      } catch {
        // Error state exposed via searchState.isError
      }
    },
    [buildQueryString, triggerSearch]
  );

  useEffect(() => {
    void executeInitialSearch(debouncedQuery, selectedGenreSlug);
  }, [debouncedQuery, executeInitialSearch, selectedGenreSlug]);

  const loadMore = useCallback(async () => {
    const combinedQuery = buildQueryString(debouncedQuery, selectedGenreSlug);
    if (!combinedQuery || isLoadingMore || results.length >= totalResults) {
      return;
    }

    const nextPage = page + 1;
    setIsLoadingMore(true);
    try {
      const res = await triggerSearch(
        { query: combinedQuery, page: nextPage, limit: SEARCH_PAGE_SIZE },
        false
      ).unwrap();

      setResults((prev) => {
        const existingKeys = new Set(prev.map((item) => item.key));
        const uniqueNew = res.docs.filter((item) => {
          if (existingKeys.has(item.key)) {
            return false;
          }
          existingKeys.add(item.key);
          return true;
        });
        return [...prev, ...uniqueNew];
      });
      setPage(nextPage);
      setTotalResults(res.numFound);
    } catch {
      // Keep existing results visible
    } finally {
      setIsLoadingMore(false);
    }
  }, [
    buildQueryString,
    debouncedQuery,
    isLoadingMore,
    page,
    results.length,
    selectedGenreSlug,
    totalResults,
    triggerSearch,
  ]);

  const clearSearch = useCallback(() => {
    setSearchInput('');
    setDebouncedQuery('');
    setResults([]);
    setPage(1);
    setTotalResults(0);
  }, []);

  const retrySearch = useCallback(() => {
    void executeInitialSearch(debouncedQuery, selectedGenreSlug);
  }, [debouncedQuery, executeInitialSearch, selectedGenreSlug]);

  const isSearching = searchInput.trim().length > 0;
  const isInitialLoading =
    isSearching &&
    (searchInput.trim() !== debouncedQuery ||
      (searchState.isFetching && page === 1 && !isLoadingMore));

  return {
    searchInput,
    setSearchInput,
    debouncedQuery,
    selectedGenreSlug,
    setSelectedGenreSlug,
    results,
    totalResults,
    isSearching,
    isInitialLoading,
    isLoadingMore,
    isError: searchState.isError,
    hasMore: results.length < totalResults,
    loadMore,
    clearSearch,
    retrySearch,
  };
}
