import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';

import { Book } from '../features/books/booksTypes';
import { getBookCoverUrl } from '../features/books/readingAvailability';
import { toggleFavourite } from '../features/favourites/favouritesSlice';
import { useAppDispatch, useAppSelector } from '../hooks/reduxHooks';
import { useAppTheme } from '../hooks/useAppTheme';

interface BookCardProps {
  book: Book;
  onPress: (book: Book) => void;
  variant?: 'compact' | 'row';
}

/**
 * Reusable Book card supporting horizontal shelves ('compact') and vertical
 * search/genre/favourites lists ('row'), with safe cover fallback and favourite toggle.
 */
export default function BookCard({
  book,
  onPress,
  variant = 'compact',
}: BookCardProps) {
  const dispatch = useAppDispatch();
  const { colors, radius, spacing, shadows, typography } = useAppTheme();

  const isFavourite = useAppSelector((state) =>
    state.favourites.books.some((item) => item.key === book.key)
  );

  const coverUrl = getBookCoverUrl(book.cover_i, 'M');
  const authorText =
    book.author_name && book.author_name.length > 0
      ? book.author_name.join(', ')
      : 'Unknown Author';

  const handleToggleFavourite = () => {
    dispatch(toggleFavourite(book));
  };

  if (variant === 'row') {
    return (
      <TouchableOpacity
        style={[
          styles.rowCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.lg,
            padding: spacing.sm,
            gap: spacing.sm + 2,
            ...shadows.sm,
          },
        ]}
        activeOpacity={0.85}
        onPress={() => onPress(book)}
      >
        <View
          style={[
            styles.rowCoverFrame,
            {
              borderRadius: radius.sm,
              backgroundColor: colors.surfaceElevated,
            },
          ]}
        >
          {coverUrl ? (
            <Image
              source={{ uri: coverUrl }}
              style={styles.rowCover}
              resizeMode="cover"
            />
          ) : (
            <View
              style={[
                styles.coverFallback,
                { backgroundColor: colors.surfaceElevated },
              ]}
            >
              <Feather name="book" size={24} color={colors.forestGreen} />
            </View>
          )}
        </View>

        <View style={styles.rowInfo}>
          <Text
            style={[typography.h3, styles.rowTitle, { color: colors.heading }]}
            numberOfLines={2}
          >
            {book.title}
          </Text>
          <Text
            style={[
              typography.bodySmall,
              styles.rowAuthor,
              { color: colors.secondaryText },
            ]}
            numberOfLines={1}
          >
            {authorText}
          </Text>

          <View style={styles.metaRow}>
            {Boolean(book.first_publish_year) && (
              <View
                style={[
                  styles.yearBadge,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                    borderRadius: radius.xs,
                  },
                ]}
              >
                <Text style={[styles.yearText, { color: colors.text }]}>
                  {book.first_publish_year}
                </Text>
              </View>
            )}
            {book.ebook_access === 'public' && (
              <View
                style={[
                  styles.readBadge,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderRadius: radius.xs,
                  },
                ]}
              >
                <Text
                  style={[styles.readBadgeText, { color: colors.forestGreen }]}
                >
                  Readable
                </Text>
              </View>
            )}
            {book.ebook_access === 'borrowable' && (
              <View
                style={[
                  styles.previewBadge,
                  {
                    backgroundColor: colors.accentSoft,
                    borderRadius: radius.xs,
                  },
                ]}
              >
                <Text
                  style={[styles.previewBadgeText, { color: colors.heading }]}
                >
                  Preview
                </Text>
              </View>
            )}
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.favButton,
            {
              backgroundColor: isFavourite
                ? colors.forestGreen
                : colors.surfaceElevated,
              borderColor: isFavourite ? colors.forestGreen : colors.border,
              borderRadius: radius.pill,
            },
          ]}
          onPress={handleToggleFavourite}
          hitSlop={8}
          accessibilityLabel={
            isFavourite ? 'Remove from favourites' : 'Add to favourites'
          }
        >
          <Feather
            name="heart"
            size={18}
            color={isFavourite ? colors.onPrimary : colors.forestGreen}
          />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[
        styles.compactCard,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.lg,
          padding: spacing.xs + 2,
          ...shadows.md,
        },
      ]}
      activeOpacity={0.85}
      onPress={() => onPress(book)}
    >
      <View
        style={[
          styles.compactCoverFrame,
          {
            borderRadius: radius.md,
            backgroundColor: colors.surfaceElevated,
          },
        ]}
      >
        {coverUrl ? (
          <Image
            source={{ uri: coverUrl }}
            style={styles.compactCover}
            resizeMode="cover"
          />
        ) : (
          <View
            style={[
              styles.coverFallback,
              { backgroundColor: colors.surfaceElevated },
            ]}
          >
            <Feather name="book" size={28} color={colors.forestGreen} />
            <Text
              style={[styles.fallbackLabel, { color: colors.heading }]}
              numberOfLines={2}
            >
              {book.title}
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.compactFavButton,
            {
              backgroundColor: isFavourite ? colors.forestGreen : colors.surface,
              borderColor: isFavourite ? colors.forestGreen : colors.border,
              borderRadius: radius.pill,
            },
          ]}
          onPress={handleToggleFavourite}
          hitSlop={8}
          accessibilityLabel={
            isFavourite ? 'Remove from favourites' : 'Add to favourites'
          }
        >
          <Feather
            name="heart"
            size={14}
            color={isFavourite ? colors.onPrimary : colors.forestGreen}
          />
        </TouchableOpacity>
      </View>

      <Text
        style={[
          typography.h3,
          styles.compactTitle,
          { color: colors.heading, marginTop: spacing.sm },
        ]}
        numberOfLines={2}
      >
        {book.title}
      </Text>
      <Text
        style={[
          typography.caption,
          { color: colors.secondaryText, marginTop: spacing.xxs },
        ]}
        numberOfLines={1}
      >
        {authorText}
      </Text>
      {Boolean(book.first_publish_year) && (
        <Text style={[styles.compactYear, { color: colors.forestGreen }]}>
          {book.first_publish_year}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  compactCard: {
    width: 152,
    borderWidth: 1,
  },
  compactCoverFrame: {
    overflow: 'hidden',
    height: 184,
  },
  compactCover: {
    width: '100%',
    height: '100%',
  },
  compactFavButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactTitle: {
    fontSize: 14,
    lineHeight: 19,
  },
  compactYear: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 3,
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  rowCoverFrame: {
    width: 68,
    height: 98,
    overflow: 'hidden',
  },
  rowCover: {
    width: '100%',
    height: '100%',
  },
  rowInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  rowTitle: {
    fontSize: 15,
    lineHeight: 20,
  },
  rowAuthor: {
    fontSize: 13,
    marginTop: 3,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  yearBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
  },
  yearText: {
    fontSize: 11,
    fontWeight: '600',
  },
  readBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  readBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  previewBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  previewBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  favButton: {
    width: 38,
    height: 38,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    gap: 8,
  },
  fallbackLabel: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
});
