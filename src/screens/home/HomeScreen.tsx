import React, { useCallback, useEffect, useState } from 'react';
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
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import {
  useGetBooksBySubjectQuery,
  useLazySearchBooksQuery,
} from '../../api/booksApi';
import BookCard from '../../components/BookCard';
import DailyWelcomeCard from '../../components/DailyWelcomeCard';
import { Book } from '../../features/books/booksTypes';
import { useAppSelector } from '../../hooks/reduxHooks';
import {
  MainTabParamList,
  RootStackParamList,
} from '../../navigation/navigationTypes';
import {
  COLORS,
  RADIUS,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../../theme/theme';

const SEARCH_PAGE_SIZE = 15;
const SEARCH_DEBOUNCE_MS = 450;

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

export default function HomeScreen({ navigation }: Props) {
  const user = useAppSelector((state) => state.auth.user);
  const firstName = user?.firstName || user?.username;

  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Book[]>([]);
  const [searchPage, setSearchPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [triggerSearch, searchState] = useLazySearchBooksQuery();

  const {
    data: popularData,
    isLoading: isLoadingPopular,
    isError: isPopularError,
    refetch: refetchPopular,
  } = useGetBooksBySubjectQuery({ subject: 'fiction', limit: 8 });

  // Debounce search input to prevent unnecessary Open Library requests
  useEffect(() => {
    const trimmed = searchInput.trim();
    const timer = setTimeout(() => {
      setDebouncedQuery(trimmed);
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const runInitialSearch = useCallback(
    async (query: string) => {
      if (!query) {
        setSearchResults([]);
        setSearchPage(1);
        setTotalResults(0);
        return;
      }

      setSearchPage(1);
      try {
        const res = await triggerSearch(
          { query, page: 1, limit: SEARCH_PAGE_SIZE },
          true
        ).unwrap();
        setSearchResults(res.docs);
        setTotalResults(res.numFound);
      } catch {
        // Error UI is handled via searchState.isError
      }
    },
    [triggerSearch]
  );

  useEffect(() => {
    void runInitialSearch(debouncedQuery);
  }, [debouncedQuery, runInitialSearch]);

  const handleLoadMore = async () => {
    if (
      !debouncedQuery ||
      isLoadingMore ||
      searchResults.length >= totalResults
    ) {
      return;
    }

    const nextPage = searchPage + 1;
    setIsLoadingMore(true);
    try {
      const res = await triggerSearch(
        { query: debouncedQuery, page: nextPage, limit: SEARCH_PAGE_SIZE },
        false
      ).unwrap();

      setSearchResults((prev) => {
        const existingKeys = new Set(prev.map((item) => item.key));
        const uniqueNew = res.docs.filter(
          (item) => !existingKeys.has(item.key)
        );
        return [...prev, ...uniqueNew];
      });
      setSearchPage(nextPage);
      setTotalResults(res.numFound);
    } catch {
      // Keep current results visible
    } finally {
      setIsLoadingMore(false);
    }
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setDebouncedQuery('');
    setSearchResults([]);
    setSearchPage(1);
    setTotalResults(0);
  };

  const handleOpenBook = (book: Book) => {
    navigation.navigate('BookDetails', {
      bookId: book.key,
      initialBook: book,
    });
  };

  const isSearching = searchInput.trim().length > 0;
  const isInitialSearchLoading =
    isSearching &&
    (searchInput.trim() !== debouncedQuery ||
      (searchState.isFetching && searchPage === 1 && !isLoadingMore));
  const hasMoreResults = searchResults.length < totalResults;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerBrand}>
          <Text style={styles.logo}>BOOKIE</Text>
          <View style={styles.goldDot} />
        </View>

        <TouchableOpacity
          style={styles.headerAction}
          onPress={() => navigation.navigate('Favourites')}
          activeOpacity={0.8}
          accessibilityLabel="Open Favourites"
        >
          <Feather name="heart" size={20} color={COLORS.forestGreen} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        {/* Daily Welcome Character */}
        {!isSearching && <DailyWelcomeCard firstName={firstName} />}

        <Text style={styles.welcome}>Discover your next</Text>
        <Text style={styles.heading}>enchanting read</Text>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Feather name="search" size={18} color={COLORS.forestGreen} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search title, author, or keywords..."
            placeholderTextColor={COLORS.secondaryText}
            value={searchInput}
            onChangeText={setSearchInput}
            returnKeyType="search"
            autoCorrect={false}
          />
          {searchInput.length > 0 && (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={handleClearSearch}
              hitSlop={8}
              accessibilityLabel="Clear search"
            >
              <Feather name="x" size={16} color={COLORS.forestGreen} />
            </TouchableOpacity>
          )}
        </View>

        {/* Active Search Results Mode */}
        {isSearching ? (
          <View style={styles.searchSection}>
            <View style={styles.sectionHeaderNoMargin}>
              <Text style={styles.sectionTitle}>Search Results</Text>
              {totalResults > 0 && !isInitialSearchLoading && (
                <Text style={styles.resultCount}>
                  {searchResults.length} of {totalResults.toLocaleString()}
                </Text>
              )}
            </View>

            {isInitialSearchLoading ? (
              <View style={styles.stateCard}>
                <ActivityIndicator size="large" color={COLORS.forestGreen} />
                <Text style={styles.stateTitle}>Searching the library...</Text>
                <Text style={styles.stateSubtitle}>
                  Finding books matching &ldquo;{searchInput.trim()}&rdquo;
                </Text>
              </View>
            ) : searchState.isError && searchResults.length === 0 ? (
              <View style={styles.stateCard}>
                <Feather name="wifi-off" size={28} color={COLORS.danger} />
                <Text style={styles.stateTitle}>Could not load results</Text>
                <Text style={styles.stateSubtitle}>
                  Please check your internet connection and try again.
                </Text>
                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={() => void runInitialSearch(debouncedQuery)}
                >
                  <Text style={styles.retryButtonText}>Retry Search</Text>
                </TouchableOpacity>
              </View>
            ) : searchResults.length === 0 && debouncedQuery.length > 0 ? (
              <View style={styles.stateCard}>
                <Feather
                  name="book-open"
                  size={28}
                  color={COLORS.forestGreen}
                />
                <Text style={styles.stateTitle}>No matching books found</Text>
                <Text style={styles.stateSubtitle}>
                  Try another title, author name, or broader keyword.
                </Text>
              </View>
            ) : (
              <View style={styles.resultsList}>
                {searchResults.map((book) => (
                  <BookCard
                    key={book.key}
                    book={book}
                    variant="row"
                    onPress={handleOpenBook}
                  />
                ))}

                {hasMoreResults && (
                  <TouchableOpacity
                    style={styles.loadMoreButton}
                    onPress={() => void handleLoadMore()}
                    disabled={isLoadingMore}
                    activeOpacity={0.85}
                  >
                    {isLoadingMore ? (
                      <ActivityIndicator color={COLORS.white} />
                    ) : (
                      <Text style={styles.loadMoreText}>Load More Books</Text>
                    )}
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>
        ) : (
          <>
            {/* Popular books from Open Library */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Popular Books</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Books')}>
                <Text style={styles.seeAll}>Explore all</Text>
              </TouchableOpacity>
            </View>

            {isLoadingPopular ? (
              <View style={styles.inlineLoading}>
                <ActivityIndicator color={COLORS.forestGreen} />
                <Text style={styles.inlineLoadingText}>
                  Opening the bookshelves...
                </Text>
              </View>
            ) : isPopularError ? (
              <View style={styles.inlineErrorCard}>
                <Text style={styles.stateSubtitle}>
                  Unable to reach Open Library right now.
                </Text>
                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={() => void refetchPopular()}
                >
                  <Text style={styles.retryButtonText}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.booksRow}
              >
                {(popularData?.books ?? []).map((book) => (
                  <BookCard
                    key={book.key}
                    book={book}
                    variant="compact"
                    onPress={handleOpenBook}
                  />
                ))}
              </ScrollView>
            )}

            {/* Reading banner */}
            <View style={styles.banner}>
              <View style={styles.bannerPill}>
                <Text style={styles.bannerPillText}>READING SANCTUARY</Text>
              </View>

              <Text style={styles.bannerTitle}>Your personal reading space</Text>

              <Text style={styles.bannerText}>
                Save your favourite books, read available editions in-app, and
                collect notes &amp; photos from every world you explore.
              </Text>
            </View>

            {/* Reading journey */}
            <View style={styles.journeyCard}>
              <Text style={styles.journeyTitle}>Your Reading Journey</Text>
              <Text style={styles.description}>
                Discover timeless stories, curate your bookshelf and keep
                personal memories with every book you read.
              </Text>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.creamBackground,
    paddingTop: 52,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  headerBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  logo: {
    ...TYPOGRAPHY.brandHeader,
  },
  goldDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.softGold,
    marginBottom: 8,
  },
  headerAction: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.lightSage,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  scrollContent: {
    paddingBottom: SPACING.xl,
  },
  welcome: {
    ...TYPOGRAPHY.h2,
    fontWeight: '400',
    color: COLORS.mainText,
    marginHorizontal: SPACING.lg,
  },
  heading: {
    ...TYPOGRAPHY.h1,
    color: COLORS.deepGreen,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.lg,
    paddingHorizontal: SPACING.md,
    minHeight: 52,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.lg,
    ...SHADOWS.sm,
  },
  searchInput: {
    flex: 1,
    marginLeft: SPACING.sm,
    fontSize: 15,
    color: COLORS.mainText,
  },
  clearButton: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.lightSage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchSection: {
    paddingHorizontal: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  sectionHeaderNoMargin: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h2,
  },
  resultCount: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
    color: COLORS.forestGreen,
  },
  seeAll: {
    color: COLORS.forestGreen,
    fontWeight: '600',
    fontSize: 14,
  },
  booksRow: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  resultsList: {
    gap: SPACING.sm + 2,
  },
  stateCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.xs,
    ...SHADOWS.sm,
  },
  stateTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.deepGreen,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  stateSubtitle: {
    ...TYPOGRAPHY.bodySmall,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: COLORS.forestGreen,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.pill,
    marginTop: SPACING.sm,
  },
  retryButtonText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 13.5,
  },
  loadMoreButton: {
    backgroundColor: COLORS.forestGreen,
    borderRadius: RADIUS.md,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.xs,
    ...SHADOWS.sm,
  },
  loadMoreText: {
    ...TYPOGRAPHY.button,
    fontSize: 14.5,
  },
  inlineLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  inlineLoadingText: {
    ...TYPOGRAPHY.bodySmall,
  },
  inlineErrorCard: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  banner: {
    backgroundColor: COLORS.forestGreen,
    marginHorizontal: SPACING.lg,
    padding: SPACING.lg,
    borderRadius: RADIUS.xl,
    marginBottom: SPACING.lg,
    ...SHADOWS.md,
  },
  bannerPill: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.accentSoft,
    borderWidth: 1,
    borderColor: COLORS.softGold,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    marginBottom: SPACING.sm,
  },
  bannerPillText: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1,
    color: COLORS.softGold,
  },
  bannerTitle: {
    ...TYPOGRAPHY.h2,
    fontSize: 19,
    color: COLORS.white,
  },
  bannerText: {
    fontSize: 14,
    color: COLORS.lightSage,
    marginTop: SPACING.xs,
    lineHeight: 21,
  },
  journeyCard: {
    backgroundColor: COLORS.lightSage,
    marginHorizontal: SPACING.lg,
    padding: SPACING.lg,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  journeyTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.deepGreen,
    marginBottom: SPACING.xs,
  },
  description: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.mainText,
    lineHeight: 21,
  },
});
