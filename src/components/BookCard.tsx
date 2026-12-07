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
import {
  COLORS,
  RADIUS,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../theme/theme';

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
  const isFavourite = useAppSelector((state) =>
    state.favourites.books.some((item) => item.key === book.key)
  );

  const coverUrl = getBookCoverUrl(book.cover_i, variant === 'compact' ? 'M' : 'M');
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
        style={styles.rowCard}
        activeOpacity={0.85}
        onPress={() => onPress(book)}
      >
        <View style={styles.rowCoverFrame}>
          {coverUrl ? (
            <Image
              source={{ uri: coverUrl }}
              style={styles.rowCover}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.coverFallback}>
              <Feather name="book" size={24} color={COLORS.forestGreen} />
            </View>
          )}
        </View>

        <View style={styles.rowInfo}>
          <Text style={styles.rowTitle} numberOfLines={2}>
            {book.title}
          </Text>
          <Text style={styles.rowAuthor} numberOfLines={1}>
            {authorText}
          </Text>

          <View style={styles.metaRow}>
            {Boolean(book.first_publish_year) && (
              <View style={styles.yearBadge}>
                <Text style={styles.yearText}>{book.first_publish_year}</Text>
              </View>
            )}
            {book.ebook_access === 'public' && (
              <View style={styles.readBadge}>
                <Text style={styles.readBadgeText}>Readable</Text>
              </View>
            )}
            {book.ebook_access === 'borrowable' && (
              <View style={styles.previewBadge}>
                <Text style={styles.previewBadgeText}>Preview</Text>
              </View>
            )}
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.favButton,
            isFavourite && styles.favButtonActive,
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
            color={isFavourite ? COLORS.white : COLORS.forestGreen}
          />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={styles.compactCard}
      activeOpacity={0.85}
      onPress={() => onPress(book)}
    >
      <View style={styles.compactCoverFrame}>
        {coverUrl ? (
          <Image
            source={{ uri: coverUrl }}
            style={styles.compactCover}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.coverFallback}>
            <Feather name="book" size={28} color={COLORS.forestGreen} />
            <Text style={styles.fallbackLabel} numberOfLines={2}>
              {book.title}
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.compactFavButton,
            isFavourite && styles.favButtonActive,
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
            color={isFavourite ? COLORS.white : COLORS.forestGreen}
          />
        </TouchableOpacity>
      </View>

      <Text style={styles.compactTitle} numberOfLines={2}>
        {book.title}
      </Text>
      <Text style={styles.compactAuthor} numberOfLines={1}>
        {authorText}
      </Text>
      {Boolean(book.first_publish_year) && (
        <Text style={styles.compactYear}>{book.first_publish_year}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  compactCard: {
    width: 152,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.xs + 2,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.md,
  },
  compactCoverFrame: {
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    backgroundColor: COLORS.lightSage,
    height: 184,
  },
  compactCover: {
    width: '100%',
    height: '100%',
  },
  compactFavButton: {
    position: 'absolute',
    top: SPACING.xs,
    right: SPACING.xs,
    width: 30,
    height: 30,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 14,
    color: COLORS.deepGreen,
    marginTop: SPACING.sm,
    lineHeight: 19,
  },
  compactAuthor: {
    ...TYPOGRAPHY.caption,
    marginTop: SPACING.xxs,
  },
  compactYear: {
    fontSize: 11,
    color: COLORS.forestGreen,
    fontWeight: '600',
    marginTop: 3,
  },

  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.sm + 2,
    ...SHADOWS.sm,
  },
  rowCoverFrame: {
    width: 68,
    height: 98,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
    backgroundColor: COLORS.lightSage,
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
    ...TYPOGRAPHY.h3,
    fontSize: 15,
    color: COLORS.deepGreen,
    lineHeight: 20,
  },
  rowAuthor: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 13,
    marginTop: 3,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginTop: SPACING.xs,
  },
  yearBadge: {
    backgroundColor: COLORS.creamBackground,
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: RADIUS.xs,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  yearText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.mainText,
  },
  readBadge: {
    backgroundColor: COLORS.lightSage,
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: RADIUS.xs,
  },
  readBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.forestGreen,
  },
  previewBadge: {
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: RADIUS.xs,
  },
  previewBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.deepGreen,
  },
  favButton: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.lightSage,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favButtonActive: {
    backgroundColor: COLORS.forestGreen,
    borderColor: COLORS.forestGreen,
  },
  coverFallback: {
    flex: 1,
    backgroundColor: COLORS.lightSage,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xs,
    gap: SPACING.xs,
  },
  fallbackLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.deepGreen,
    textAlign: 'center',
  },
});
