import React, { useState } from 'react';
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
import { BOOK_GENRES, GenreOption } from '../../features/books/bookGenres';
import { Book } from '../../features/books/booksTypes';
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
  return (
    <View style={styles.sectionBlock}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={styles.sectionSubtitle}>{subtitle}</Text>
      </View>

      {isLoading ? (
        <View style={styles.shelfStatusCard}>
          <ActivityIndicator color={COLORS.forestGreen} />
          <Text style={styles.statusText}>Loading {title.toLowerCase()}...</Text>
        </View>
      ) : isError ? (
        <View style={styles.shelfStatusCard}>
          <Text style={styles.statusText}>Could not load {title.toLowerCase()}.</Text>
          <TouchableOpacity style={styles.smallRetryBtn} onPress={onRetry}>
            <Text style={styles.smallRetryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalRow}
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

export default function BooksScreen({ navigation }: Props) {
  const [selectedGenre, setSelectedGenre] = useState<GenreOption>(
    BOOK_GENRES[0]
  );
  const [genreLimit, setGenreLimit] = useState(GENRE_PAGE_SIZE);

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
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Discover Books</Text>
          <Text style={styles.headerSubtitle}>
            Curated shelves &amp; genres from Open Library
          </Text>
        </View>
        <View style={styles.headerBadge}>
          <Feather name="book-open" size={18} color={COLORS.forestGreen} />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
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
        <View style={styles.genreSection}>
          <Text style={styles.sectionTitle}>Explore by Genre</Text>
          <Text style={styles.sectionSubtitle}>
            Select a category to browse real Open Library works
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.genrePillsRow}
          >
            {BOOK_GENRES.map((genre) => {
              const isSelected = genre.id === selectedGenre.id;
              return (
                <TouchableOpacity
                  key={genre.id}
                  style={[
                    styles.genrePill,
                    isSelected && styles.genrePillActive,
                  ]}
                  activeOpacity={0.85}
                  onPress={() => handleSelectGenre(genre)}
                >
                  <Feather
                    name={genre.icon}
                    size={14}
                    color={isSelected ? COLORS.white : COLORS.forestGreen}
                  />
                  <Text
                    style={[
                      styles.genrePillText,
                      isSelected && styles.genrePillTextActive,
                    ]}
                  >
                    {genre.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {genreQuery.isLoading ? (
            <View style={styles.genreStateCard}>
              <ActivityIndicator size="large" color={COLORS.forestGreen} />
              <Text style={styles.statusText}>
                Loading {selectedGenre.label} books...
              </Text>
            </View>
          ) : genreQuery.isError ? (
            <View style={styles.genreStateCard}>
              <Feather name="wifi-off" size={24} color={COLORS.danger} />
              <Text style={styles.statusText}>
                Failed to load {selectedGenre.label}.
              </Text>
              <TouchableOpacity
                style={styles.retryButton}
                onPress={() => void genreQuery.refetch()}
              >
                <Text style={styles.retryButtonText}>Try Again</Text>
              </TouchableOpacity>
            </View>
          ) : genreBooks.length === 0 ? (
            <View style={styles.genreStateCard}>
              <Text style={styles.statusText}>
                No books found in {selectedGenre.label}.
              </Text>
            </View>
          ) : (
            <View style={styles.genreList}>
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
                  style={styles.loadMoreButton}
                  onPress={() => setGenreLimit((prev) => prev + GENRE_PAGE_SIZE)}
                  disabled={genreQuery.isFetching}
                  activeOpacity={0.85}
                >
                  {genreQuery.isFetching ? (
                    <ActivityIndicator color={COLORS.white} />
                  ) : (
                    <Text style={styles.loadMoreText}>
                      Load More {selectedGenre.label}
                    </Text>
                  )}
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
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
  headerTitle: {
    ...TYPOGRAPHY.h1,
    fontSize: 26,
  },
  headerSubtitle: {
    ...TYPOGRAPHY.bodySmall,
    marginTop: 2,
  },
  headerBadge: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.lightSage,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingBottom: SPACING.xl,
  },
  sectionBlock: {
    marginBottom: SPACING.lg,
  },
  sectionHeader: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.sm + 2,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h2,
  },
  sectionSubtitle: {
    ...TYPOGRAPHY.caption,
    marginTop: 2,
  },
  horizontalRow: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
    paddingBottom: SPACING.xs,
  },
  shelfStatusCard: {
    marginHorizontal: SPACING.lg,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  statusText: {
    ...TYPOGRAPHY.bodySmall,
  },
  smallRetryBtn: {
    backgroundColor: COLORS.forestGreen,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.pill,
  },
  smallRetryText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 12.5,
  },
  genreSection: {
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.xs,
  },
  genrePillsRow: {
    paddingVertical: SPACING.md,
    gap: SPACING.xs + 2,
  },
  genrePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.sm,
  },
  genrePillActive: {
    backgroundColor: COLORS.forestGreen,
    borderColor: COLORS.forestGreen,
  },
  genrePillText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.mainText,
  },
  genrePillTextActive: {
    color: COLORS.white,
  },
  genreStateCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  retryButton: {
    backgroundColor: COLORS.forestGreen,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.pill,
  },
  retryButtonText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 13.5,
  },
  genreList: {
    gap: SPACING.sm + 2,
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
});
