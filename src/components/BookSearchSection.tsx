import React from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';

import { BOOK_GENRES } from '../features/books/bookGenres';
import { Book } from '../features/books/booksTypes';
import { useAppTheme } from '../hooks/useAppTheme';
import BookCard from './BookCard';

interface BookSearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onClear: () => void;
  onSubmit?: () => void;
  placeholder?: string;
}

export function BookSearchBar({
  value,
  onChangeText,
  onClear,
  onSubmit,
  placeholder = 'Search title, author, or keywords...',
}: BookSearchBarProps) {
  const { colors, radius, spacing, shadows } = useAppTheme();

  return (
    <View
      style={[
        styles.searchContainer,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.lg,
          paddingHorizontal: spacing.md,
          ...shadows.sm,
        },
      ]}
    >
      <Feather name="search" size={18} color={colors.forestGreen} />
      <TextInput
        style={[styles.searchInput, { color: colors.text }]}
        placeholder={placeholder}
        placeholderTextColor={colors.secondaryText}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        returnKeyType="search"
        autoCorrect={false}
      />
      {value.length > 0 && (
        <TouchableOpacity
          style={[
            styles.clearButton,
            { backgroundColor: colors.surfaceElevated },
          ]}
          onPress={onClear}
          hitSlop={8}
          accessibilityLabel="Clear search"
        >
          <Feather name="x" size={16} color={colors.forestGreen} />
        </TouchableOpacity>
      )}
    </View>
  );
}

interface BookSearchResultsProps {
  searchQuery: string;
  debouncedQuery: string;
  results: Book[];
  totalResults: number;
  isInitialLoading: boolean;
  isLoadingMore: boolean;
  isError: boolean;
  hasMore: boolean;
  selectedGenreSlug?: string | null;
  onSelectGenreFilter?: (slug: string | null) => void;
  showGenreFilter?: boolean;
  onRetry: () => void;
  onLoadMore: () => void;
  onSelectBook: (book: Book) => void;
}

export function BookSearchResults({
  searchQuery,
  debouncedQuery,
  results,
  totalResults,
  isInitialLoading,
  isLoadingMore,
  isError,
  hasMore,
  selectedGenreSlug = null,
  onSelectGenreFilter,
  showGenreFilter = false,
  onRetry,
  onLoadMore,
  onSelectBook,
}: BookSearchResultsProps) {
  const { colors, typography, radius, spacing, shadows } = useAppTheme();

  return (
    <View style={styles.resultsSection}>
      <View style={styles.headerRow}>
        <Text style={[typography.h2, { color: colors.heading }]}>
          Search Results
        </Text>
        {totalResults > 0 && !isInitialLoading && (
          <Text style={[styles.countText, { color: colors.forestGreen }]}>
            {results.length} of {totalResults.toLocaleString()}
          </Text>
        )}
      </View>

      {showGenreFilter && onSelectGenreFilter && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[
            styles.filterChipsRow,
            { paddingBottom: spacing.md, gap: spacing.xs + 2 },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.filterChip,
              {
                backgroundColor:
                  selectedGenreSlug === null
                    ? colors.forestGreen
                    : colors.surface,
                borderColor:
                  selectedGenreSlug === null
                    ? colors.forestGreen
                    : colors.border,
                borderRadius: radius.pill,
              },
            ]}
            onPress={() => onSelectGenreFilter(null)}
          >
            <Text
              style={[
                styles.filterChipText,
                {
                  color:
                    selectedGenreSlug === null ? colors.onPrimary : colors.text,
                },
              ]}
            >
              All Genres
            </Text>
          </TouchableOpacity>

          {BOOK_GENRES.map((genre) => {
            const active = selectedGenreSlug === genre.subjectSlug;
            return (
              <TouchableOpacity
                key={genre.id}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active
                      ? colors.forestGreen
                      : colors.surface,
                    borderColor: active ? colors.forestGreen : colors.border,
                    borderRadius: radius.pill,
                  },
                ]}
                onPress={() =>
                  onSelectGenreFilter(active ? null : genre.subjectSlug)
                }
              >
                <Text
                  style={[
                    styles.filterChipText,
                    { color: active ? colors.onPrimary : colors.text },
                  ]}
                >
                  {genre.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {isInitialLoading ? (
        <View
          style={[
            styles.stateCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.xl,
              padding: spacing.xl,
              ...shadows.sm,
            },
          ]}
        >
          <ActivityIndicator size="large" color={colors.forestGreen} />
          <Text style={[styles.stateTitle, { color: colors.heading }]}>
            Searching the library...
          </Text>
          <Text style={[styles.stateSubtitle, { color: colors.secondaryText }]}>
            Finding books matching &ldquo;{searchQuery.trim()}&rdquo;
          </Text>
        </View>
      ) : isError && results.length === 0 ? (
        <View
          style={[
            styles.stateCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.xl,
              padding: spacing.xl,
              ...shadows.sm,
            },
          ]}
        >
          <Feather name="wifi-off" size={28} color={colors.danger} />
          <Text style={[styles.stateTitle, { color: colors.heading }]}>
            Could not load results
          </Text>
          <Text style={[styles.stateSubtitle, { color: colors.secondaryText }]}>
            Please check your internet connection and try again.
          </Text>
          <TouchableOpacity
            style={[
              styles.retryButton,
              {
                backgroundColor: colors.forestGreen,
                borderRadius: radius.pill,
              },
            ]}
            onPress={onRetry}
          >
            <Text style={[styles.retryButtonText, { color: colors.onPrimary }]}>
              Retry Search
            </Text>
          </TouchableOpacity>
        </View>
      ) : results.length === 0 && debouncedQuery.length > 0 ? (
        <View
          style={[
            styles.stateCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.xl,
              padding: spacing.xl,
              ...shadows.sm,
            },
          ]}
        >
          <Feather name="book-open" size={28} color={colors.forestGreen} />
          <Text style={[styles.stateTitle, { color: colors.heading }]}>
            No matching books found
          </Text>
          <Text style={[styles.stateSubtitle, { color: colors.secondaryText }]}>
            Try another title, author name, or clear the genre filter.
          </Text>
        </View>
      ) : (
        <View style={styles.resultsList}>
          {results.map((book) => (
            <BookCard
              key={book.key}
              book={book}
              variant="row"
              onPress={onSelectBook}
            />
          ))}

          {hasMore && (
            <TouchableOpacity
              style={[
                styles.loadMoreButton,
                {
                  backgroundColor: colors.forestGreen,
                  borderRadius: radius.md,
                  ...shadows.sm,
                },
              ]}
              onPress={onLoadMore}
              disabled={isLoadingMore}
              activeOpacity={0.85}
            >
              {isLoadingMore ? (
                <ActivityIndicator color={colors.onPrimary} />
              ) : (
                <Text
                  style={[styles.loadMoreText, { color: colors.onPrimary }]}
                >
                  Load More Books
                </Text>
              )}
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    borderWidth: 1,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
  },
  clearButton: {
    width: 28,
    height: 28,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultsSection: {
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  countText: {
    fontSize: 12,
    fontWeight: '600',
  },
  filterChipsRow: {
    alignItems: 'center',
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  stateCard: {
    alignItems: 'center',
    borderWidth: 1,
    gap: 8,
  },
  stateTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginTop: 6,
    textAlign: 'center',
  },
  stateSubtitle: {
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 20,
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginTop: 8,
  },
  retryButtonText: {
    fontWeight: '700',
    fontSize: 13.5,
  },
  resultsList: {
    gap: 10,
  },
  loadMoreButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  loadMoreText: {
    fontWeight: '700',
    fontSize: 14.5,
  },
});
