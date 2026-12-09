import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import {
  useGetBooksBySubjectQuery,
  useSearchBooksQuery,
} from '../../api/booksApi';
import BookCard from '../../components/BookCard';
import {
  BookSearchBar,
  BookSearchResults,
} from '../../components/BookSearchSection';
import { BOOK_GENRES, GenreOption } from '../../features/books/bookGenres';
import { Book } from '../../features/books/booksTypes';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useOpenLibrarySearch } from '../../hooks/useOpenLibrarySearch';
import {
  MainTabParamList,
  RootStackParamList,
} from '../../navigation/navigationTypes';

const GENRE_PAGE_SIZE = 10;

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Books'>,
  NativeStackScreenProps<RootStackParamList>
>;

interface ShelfSectionProps {
  title: string;
  subtitle: string;
  books: Book[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onSelectBook: (book: Book) => void;
}

function ShelfSection({
  title,
  subtitle,
  books,
  isLoading,
  isError,
  onRetry,
  onSelectBook,
}: ShelfSectionProps) {
  const { colors, radius, spacing, typography } = useAppTheme();

  return (
    <View style={[styles.sectionBlock, { marginBottom: spacing.lg }]}>
      <View
        style={[
          styles.sectionHeader,
          { paddingHorizontal: spacing.lg, marginBottom: spacing.sm + 2 },
        ]}
      >
        <Text style={[typography.h2, { color: colors.heading }]}>{title}</Text>
        <Text
          style={[
            typography.caption,
            { color: colors.secondaryText, marginTop: 2 },
          ]}
        >
          {subtitle}
        </Text>
      </View>

      {isLoading ? (
        <View
          style={[
            styles.shelfStatusCard,
            {
              marginHorizontal: spacing.lg,
              padding: spacing.md,
              borderRadius: radius.lg,
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <ActivityIndicator color={colors.forestGreen} />
          <Text
            style={[typography.bodySmall, { color: colors.secondaryText }]}
          >
            Loading {title.toLowerCase()}...
          </Text>
        </View>
      ) : isError ? (
        <View
          style={[
            styles.shelfStatusCard,
            {
              marginHorizontal: spacing.lg,
              padding: spacing.md,
              borderRadius: radius.lg,
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <Text
            style={[typography.bodySmall, { color: colors.secondaryText }]}
          >
            Could not load {title.toLowerCase()}.
          </Text>
          <TouchableOpacity
            style={[
              styles.smallRetryBtn,
              {
                backgroundColor: colors.forestGreen,
                borderRadius: radius.pill,
              },
            ]}
            onPress={onRetry}
          >
            <Text style={[styles.smallRetryText, { color: colors.onPrimary }]}>
              Retry
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: spacing.lg,
            gap: spacing.md,
            paddingBottom: spacing.xs,
          }}
        >
          {books.map((book) => (
            <BookCard
              key={book.key}
              book={book}
              variant="compact"
              onPress={onSelectBook}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

export default function BooksScreen({ route, navigation }: Props) {
  const { colors, radius, shadows, spacing, typography } = useAppTheme();

  const initialQuery = route.params?.initialQuery ?? '';
  const search = useOpenLibrarySearch(initialQuery);

  const [selectedGenre, setSelectedGenre] = useState<GenreOption>(
    BOOK_GENRES[0]
  );
  const [genreLimit, setGenreLimit] = useState(GENRE_PAGE_SIZE);

  useEffect(() => {
    if (route.params?.initialQuery !== undefined) {
      search.setSearchInput(route.params.initialQuery);
    }
    // Only sync when incoming route param changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.params?.initialQuery]);

  // Real Open Library collection queries
  const readableQuery = useSearchBooksQuery({
    query: 'id_project_gutenberg:* ebook_access:public',
    sort: 'editions',
    limit: 12,
  });

  const popularQuery = useGetBooksBySubjectQuery({
    subject: 'literature',
    limit: 10,
  });

  const trendingQuery = useSearchBooksQuery({
    query: 'subject:fiction',
    sort: 'editions',
    limit: 10,
  });

  const recentQuery = useSearchBooksQuery({
    query: 'fiction',
    sort: 'new',
    limit: 10,
  });

  const editorsPicksQuery = useGetBooksBySubjectQuery({
    subject: 'classic_literature',
    limit: 10,
  });

  const genreQuery = useGetBooksBySubjectQuery({
    subject: selectedGenre.subjectSlug,
    limit: genreLimit,
    offset: 0,
  });

  const handleOpenBook = (book: Book) => {
    navigation.navigate('BookDetails', {
      bookId: book.key,
      initialBook: book,
    });
  };

  const handleSelectGenre = (genre: GenreOption) => {
    setSelectedGenre(genre);
    setGenreLimit(GENRE_PAGE_SIZE);
  };

  const genreBooks = genreQuery.data?.books ?? [];
  const totalGenreWorks = genreQuery.data?.workCount ?? 0;
  const canLoadMoreGenre =
    genreBooks.length > 0 && genreBooks.length < totalGenreWorks;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingHorizontal: spacing.lg }]}>
        <View style={styles.headerTextCol}>
          <Text
            style={[typography.h1, { fontSize: 26, color: colors.heading }]}
          >
            Discover Books
          </Text>
          <Text
            style={[
              typography.bodySmall,
              { color: colors.secondaryText, marginTop: 2 },
            ]}
          >
            Search &amp; explore Open Library collections
          </Text>
        </View>
        <TouchableOpacity
          style={[
            styles.headerBadge,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
              borderRadius: radius.pill,
            },
          ]}
          onPress={() => navigation.navigate('Settings')}
          accessibilityLabel="Open Profile and Settings"
        >
          <Feather name="settings" size={18} color={colors.forestGreen} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: spacing.xl }}
      >
        {/* Working Search Bar */}
        <View style={{ paddingHorizontal: spacing.lg }}>
          <BookSearchBar
            value={search.searchInput}
            onChangeText={search.setSearchInput}
            onClear={search.clearSearch}
            placeholder="Search by title, author, or keywords..."
          />
        </View>

        {search.isSearching ? (
          <View style={{ paddingHorizontal: spacing.lg }}>
            <BookSearchResults
              searchQuery={search.searchInput}
              debouncedQuery={search.debouncedQuery}
              results={search.results}
              totalResults={search.totalResults}
              isInitialLoading={search.isInitialLoading}
              isLoadingMore={search.isLoadingMore}
              isError={search.isError}
              hasMore={search.hasMore}
              selectedGenreSlug={search.selectedGenreSlug}
              onSelectGenreFilter={search.setSelectedGenreSlug}
              showGenreFilter
              onRetry={search.retrySearch}
              onLoadMore={() => void search.loadMore()}
              onSelectBook={handleOpenBook}
            />
          </View>
        ) : (
          <>
            <ShelfSection
              title="Readable Books"
              subtitle="Full public-domain books ready to read inside Bookie"
              books={readableQuery.data?.docs ?? []}
              isLoading={readableQuery.isLoading}
              isError={readableQuery.isError}
              onRetry={() => void readableQuery.refetch()}
              onSelectBook={handleOpenBook}
            />

            <ShelfSection
              title="Popular Books"
              subtitle="Readers' perennial favourites"
              books={popularQuery.data?.books ?? []}
              isLoading={popularQuery.isLoading}
              isError={popularQuery.isError}
              onRetry={() => void popularQuery.refetch()}
              onSelectBook={handleOpenBook}
            />

            <ShelfSection
              title="Trending Books"
              subtitle="Most widely published & discussed"
              books={trendingQuery.data?.docs ?? []}
              isLoading={trendingQuery.isLoading}
              isError={trendingQuery.isError}
              onRetry={() => void trendingQuery.refetch()}
              onSelectBook={handleOpenBook}
            />

            <ShelfSection
              title="Recently Published"
              subtitle="Fresh additions to the library"
              books={recentQuery.data?.docs ?? []}
              isLoading={recentQuery.isLoading}
              isError={recentQuery.isError}
              onRetry={() => void recentQuery.refetch()}
              onSelectBook={handleOpenBook}
            />

            <ShelfSection
              title="Editor's Picks"
              subtitle="Timeless literary treasures"
              books={editorsPicksQuery.data?.books ?? []}
              isLoading={editorsPicksQuery.isLoading}
              isError={editorsPicksQuery.isError}
              onRetry={() => void editorsPicksQuery.refetch()}
              onSelectBook={handleOpenBook}
            />

            {/* Explore by Genre */}
            <View
              style={[
                styles.genreSection,
                { paddingHorizontal: spacing.lg, marginTop: spacing.xs },
              ]}
            >
              <Text style={[typography.h2, { color: colors.heading }]}>
                Explore by Genre
              </Text>
              <Text
                style={[
                  typography.caption,
                  { color: colors.secondaryText, marginTop: 2 },
                ]}
              >
                Select a category to browse real Open Library works
              </Text>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                  paddingVertical: spacing.md,
                  gap: spacing.xs + 2,
                }}
              >
                {BOOK_GENRES.map((genre) => {
                  const isSelected = genre.id === selectedGenre.id;
                  return (
                    <TouchableOpacity
                      key={genre.id}
                      style={[
                        styles.genrePill,
                        {
                          backgroundColor: isSelected
                            ? colors.forestGreen
                            : colors.surface,
                          borderColor: isSelected
                            ? colors.forestGreen
                            : colors.border,
                          borderRadius: radius.pill,
                          paddingHorizontal: spacing.md,
                          paddingVertical: spacing.xs + 2,
                          ...shadows.sm,
                        },
                      ]}
                      activeOpacity={0.85}
                      onPress={() => handleSelectGenre(genre)}
                    >
                      <Feather
                        name={genre.icon}
                        size={14}
                        color={
                          isSelected ? colors.onPrimary : colors.forestGreen
                        }
                      />
                      <Text
                        style={[
                          styles.genrePillText,
                          {
                            color: isSelected ? colors.onPrimary : colors.text,
                          },
                        ]}
                      >
                        {genre.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {genreQuery.isLoading ? (
                <View
                  style={[
                    styles.genreStateCard,
                    {
                      backgroundColor: colors.surface,
                      borderRadius: radius.xl,
                      padding: spacing.xl,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <ActivityIndicator size="large" color={colors.forestGreen} />
                  <Text
                    style={[
                      typography.bodySmall,
                      { color: colors.secondaryText },
                    ]}
                  >
                    Loading {selectedGenre.label} books...
                  </Text>
                </View>
              ) : genreQuery.isError ? (
                <View
                  style={[
                    styles.genreStateCard,
                    {
                      backgroundColor: colors.surface,
                      borderRadius: radius.xl,
                      padding: spacing.xl,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Feather name="wifi-off" size={24} color={colors.danger} />
                  <Text
                    style={[
                      typography.bodySmall,
                      { color: colors.secondaryText },
                    ]}
                  >
                    Failed to load {selectedGenre.label}.
                  </Text>
                  <TouchableOpacity
                    style={[
                      styles.retryButton,
                      {
                        backgroundColor: colors.forestGreen,
                        borderRadius: radius.pill,
                      },
                    ]}
                    onPress={() => void genreQuery.refetch()}
                  >
                    <Text
                      style={[
                        styles.retryButtonText,
                        { color: colors.onPrimary },
                      ]}
                    >
                      Try Again
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : genreBooks.length === 0 ? (
                <View
                  style={[
                    styles.genreStateCard,
                    {
                      backgroundColor: colors.surface,
                      borderRadius: radius.xl,
                      padding: spacing.xl,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      typography.bodySmall,
                      { color: colors.secondaryText },
                    ]}
                  >
                    No books found in {selectedGenre.label}.
                  </Text>
                </View>
              ) : (
                <View style={{ gap: spacing.sm + 2 }}>
                  {genreBooks.map((book) => (
                    <BookCard
                      key={book.key}
                      book={book}
                      variant="row"
                      onPress={handleOpenBook}
                    />
                  ))}

                  {canLoadMoreGenre && (
                    <TouchableOpacity
                      style={[
                        styles.loadMoreButton,
                        {
                          backgroundColor: colors.forestGreen,
                          borderRadius: radius.md,
                          marginTop: spacing.xs,
                          ...shadows.sm,
                        },
                      ]}
                      onPress={() =>
                        setGenreLimit((prev) => prev + GENRE_PAGE_SIZE)
                      }
                      disabled={genreQuery.isFetching}
                      activeOpacity={0.85}
                    >
                      {genreQuery.isFetching ? (
                        <ActivityIndicator color={colors.onPrimary} />
                      ) : (
                        <Text
                          style={[
                            typography.button,
                            { fontSize: 14.5, color: colors.onPrimary },
                          ]}
                        >
                          Load More {selectedGenre.label}
                        </Text>
                      )}
                    </TouchableOpacity>
                  )}
                </View>
              )}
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
    paddingTop: 52,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 16,
  },
  headerTextCol: {
    flex: 1,
    paddingRight: 12,
  },
  headerBadge: {
    width: 42,
    height: 42,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionBlock: {
    width: '100%',
  },
  sectionHeader: {
    width: '100%',
  },
  shelfStatusCard: {
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  smallRetryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  smallRetryText: {
    fontWeight: '600',
    fontSize: 12.5,
  },
  genreSection: {
    width: '100%',
  },
  genrePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
  },
  genrePillText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  genreStateCard: {
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
  },
  retryButton: {
    paddingHorizontal: 22,
    paddingVertical: 10,
  },
  retryButtonText: {
    fontWeight: '700',
    fontSize: 13.5,
  },
  loadMoreButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
