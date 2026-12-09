import React from 'react';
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

import { useGetBooksBySubjectQuery } from '../../api/booksApi';
import BookCard from '../../components/BookCard';
import {
  BookSearchBar,
  BookSearchResults,
} from '../../components/BookSearchSection';
import DailyWelcomeCard from '../../components/DailyWelcomeCard';
import { Book } from '../../features/books/booksTypes';
import { useAppSelector } from '../../hooks/reduxHooks';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useOpenLibrarySearch } from '../../hooks/useOpenLibrarySearch';
import {
  MainTabParamList,
  RootStackParamList,
} from '../../navigation/navigationTypes';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

export default function HomeScreen({ navigation }: Props) {
  const { colors, radius, shadows, spacing, typography } = useAppTheme();
  const user = useAppSelector((state) => state.auth.user);
  const firstName = user?.firstName || user?.username;

  const search = useOpenLibrarySearch();

  const {
    data: popularData,
    isLoading: isLoadingPopular,
    isError: isPopularError,
    refetch: refetchPopular,
  } = useGetBooksBySubjectQuery({ subject: 'fiction', limit: 8 });

  const handleOpenBook = (book: Book) => {
    navigation.navigate('BookDetails', {
      bookId: book.key,
      initialBook: book,
    });
  };

  const handleOpenBooksWithSearch = () => {
    const query = search.searchInput.trim();
    navigation.navigate('Books', query ? { initialQuery: query } : undefined);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingHorizontal: spacing.lg }]}>
        <View style={styles.headerBrand}>
          <Text style={[typography.brandHeader, { color: colors.forestGreen }]}>
            BOOKIE
          </Text>
          <View style={[styles.goldDot, { backgroundColor: colors.accent }]} />
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[
              styles.headerAction,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
                borderRadius: radius.pill,
              },
            ]}
            onPress={() => navigation.navigate('Favourites')}
            activeOpacity={0.8}
            accessibilityLabel="Open Favourites"
          >
            <Feather name="heart" size={19} color={colors.forestGreen} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.headerAction,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
                borderRadius: radius.pill,
              },
            ]}
            onPress={() => navigation.navigate('Settings')}
            activeOpacity={0.8}
            accessibilityLabel="Open Profile and Settings"
          >
            <Feather name="settings" size={19} color={colors.forestGreen} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: spacing.xl },
        ]}
      >
        {/* Daily Welcome Character */}
        {!search.isSearching && <DailyWelcomeCard firstName={firstName} />}

        <Text
          style={[
            typography.h2,
            styles.welcome,
            { color: colors.text, marginHorizontal: spacing.lg },
          ]}
        >
          Discover your next
        </Text>
        <Text
          style={[
            typography.h1,
            {
              color: colors.heading,
              marginHorizontal: spacing.lg,
              marginBottom: spacing.md,
            },
          ]}
        >
          enchanting read
        </Text>

        {/* Shared Open Library Search */}
        <View style={{ paddingHorizontal: spacing.lg }}>
          <BookSearchBar
            value={search.searchInput}
            onChangeText={search.setSearchInput}
            onClear={search.clearSearch}
            onSubmit={handleOpenBooksWithSearch}
          />
        </View>

        {search.isSearching ? (
          <View style={{ paddingHorizontal: spacing.lg }}>
            <TouchableOpacity
              style={[
                styles.booksShortcutChip,
                {
                  backgroundColor: colors.surfaceElevated,
                  borderColor: colors.border,
                  borderRadius: radius.pill,
                  marginBottom: spacing.md,
                },
              ]}
              onPress={handleOpenBooksWithSearch}
              activeOpacity={0.85}
            >
              <Feather name="sliders" size={14} color={colors.forestGreen} />
              <Text
                style={[
                  styles.booksShortcutText,
                  { color: colors.forestGreen },
                ]}
              >
                Open full Books search &amp; genre filters
              </Text>
              <Feather
                name="arrow-right"
                size={14}
                color={colors.forestGreen}
              />
            </TouchableOpacity>

            <BookSearchResults
              searchQuery={search.searchInput}
              debouncedQuery={search.debouncedQuery}
              results={search.results}
              totalResults={search.totalResults}
              isInitialLoading={search.isInitialLoading}
              isLoadingMore={search.isLoadingMore}
              isError={search.isError}
              hasMore={search.hasMore}
              onRetry={search.retrySearch}
              onLoadMore={() => void search.loadMore()}
              onSelectBook={handleOpenBook}
            />
          </View>
        ) : (
          <>
            {/* Popular books from Open Library */}
            <View
              style={[
                styles.sectionHeader,
                { marginHorizontal: spacing.lg, marginBottom: spacing.md },
              ]}
            >
              <Text style={[typography.h2, { color: colors.heading }]}>
                Popular Books
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Books')}>
                <Text style={[styles.seeAll, { color: colors.forestGreen }]}>
                  Explore all
                </Text>
              </TouchableOpacity>
            </View>

            {isLoadingPopular ? (
              <View
                style={[
                  styles.inlineLoading,
                  {
                    marginHorizontal: spacing.lg,
                    marginBottom: spacing.lg,
                    padding: spacing.md,
                    backgroundColor: colors.surface,
                    borderRadius: radius.lg,
                    borderColor: colors.border,
                  },
                ]}
              >
                <ActivityIndicator color={colors.forestGreen} />
                <Text
                  style={[
                    typography.bodySmall,
                    { color: colors.secondaryText },
                  ]}
                >
                  Opening the bookshelves...
                </Text>
              </View>
            ) : isPopularError ? (
              <View
                style={[
                  styles.inlineErrorCard,
                  {
                    marginHorizontal: spacing.lg,
                    marginBottom: spacing.lg,
                    padding: spacing.md,
                    backgroundColor: colors.surface,
                    borderRadius: radius.lg,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    typography.bodySmall,
                    { color: colors.secondaryText, textAlign: 'center' },
                  ]}
                >
                  Unable to reach Open Library right now.
                </Text>
                <TouchableOpacity
                  style={[
                    styles.retryButton,
                    {
                      backgroundColor: colors.forestGreen,
                      borderRadius: radius.pill,
                    },
                  ]}
                  onPress={() => void refetchPopular()}
                >
                  <Text
                    style={[
                      styles.retryButtonText,
                      { color: colors.onPrimary },
                    ]}
                  >
                    Retry
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={[
                  styles.booksRow,
                  {
                    paddingHorizontal: spacing.lg,
                    gap: spacing.md,
                    paddingBottom: spacing.lg,
                  },
                ]}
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
            <View
              style={[
                styles.banner,
                {
                  backgroundColor: colors.primaryDeep,
                  marginHorizontal: spacing.lg,
                  padding: spacing.lg,
                  borderRadius: radius.xl,
                  marginBottom: spacing.lg,
                  ...shadows.md,
                },
              ]}
            >
              <View
                style={[
                  styles.bannerPill,
                  {
                    backgroundColor: colors.accentSoft,
                    borderColor: colors.accent,
                    borderRadius: radius.pill,
                  },
                ]}
              >
                <Text style={[styles.bannerPillText, { color: colors.accent }]}>
                  READING SANCTUARY
                </Text>
              </View>

              <Text
                style={[
                  typography.h2,
                  { fontSize: 19, color: colors.onPrimary },
                ]}
              >
                Your personal reading space
              </Text>

              <Text style={styles.bannerText}>
                Save your favourite books, read full-text editions with
                bookmarks, and collect notes &amp; photos in My Reading Journal.
              </Text>
            </View>

            {/* Reading journey */}
            <View
              style={[
                styles.journeyCard,
                {
                  backgroundColor: colors.surfaceElevated,
                  marginHorizontal: spacing.lg,
                  padding: spacing.lg,
                  borderRadius: radius.xl,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text
                style={[
                  typography.h3,
                  { color: colors.heading, marginBottom: spacing.xs },
                ]}
              >
                Your Reading Journey
              </Text>
              <Text
                style={[
                  typography.bodySmall,
                  { color: colors.text, lineHeight: 21 },
                ]}
              >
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
    paddingTop: 52,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 16,
  },
  headerBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  goldDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginBottom: 8,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerAction: {
    width: 40,
    height: 40,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    flexGrow: 1,
  },
  welcome: {
    fontWeight: '400',
  },
  booksShortcutChip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
  },
  booksShortcutText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  seeAll: {
    fontWeight: '600',
    fontSize: 14,
  },
  booksRow: {
    alignItems: 'flex-start',
  },
  inlineLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
  },
  inlineErrorCard: {
    borderWidth: 1,
    alignItems: 'center',
    gap: 10,
  },
  retryButton: {
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  retryButtonText: {
    fontWeight: '700',
    fontSize: 13.5,
  },
  banner: {
    borderWidth: 0,
  },
  bannerPill: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 3,
    marginBottom: 10,
  },
  bannerPillText: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1,
  },
  bannerText: {
    fontSize: 14,
    color: '#D9E8DC',
    marginTop: 8,
    lineHeight: 21,
  },
  journeyCard: {
    borderWidth: 1,
  },
});
