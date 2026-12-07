import React from 'react';
import {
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

import BookCard from '../../components/BookCard';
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

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Favourites'>,
  NativeStackScreenProps<RootStackParamList>
>;

export default function FavouritesScreen({ navigation }: Props) {
  const favourites = useAppSelector((state) => state.favourites.books);

  const handleOpenBook = (book: Book) => {
    navigation.navigate('BookDetails', {
      bookId: book.key,
      initialBook: book,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.heading}>My Favourites</Text>
          <Text style={styles.subheading}>
            {favourites.length === 1
              ? '1 treasured book saved'
              : `${favourites.length} treasured books saved`}
          </Text>
        </View>
        <View style={styles.countBadge}>
          <Feather name="heart" size={16} color={COLORS.forestGreen} />
          <Text style={styles.countText}>{favourites.length}</Text>
        </View>
      </View>

      {favourites.length === 0 ? (
        <View style={styles.emptyWrapper}>
          <View style={styles.emptyCard}>
            <View style={styles.iconBadge}>
              <Feather name="heart" size={28} color={COLORS.forestGreen} />
            </View>
            <Text style={styles.emptyTitle}>Your shelf is waiting</Text>
            <View style={styles.goldAccent} />
            <Text style={styles.description}>
              Tap the heart icon on any book to save it to your personal Bookie
              collection.
            </Text>
            <TouchableOpacity
              style={styles.exploreButton}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('Books')}
            >
              <Feather name="book-open" size={16} color={COLORS.white} />
              <Text style={styles.exploreButtonText}>Discover Books</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        >
          {favourites.map((book) => (
            <BookCard
              key={book.key}
              book={book}
              variant="row"
              onPress={handleOpenBook}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.creamBackground,
    paddingTop: 54,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  heading: {
    ...TYPOGRAPHY.h1,
    fontSize: 26,
  },
  subheading: {
    ...TYPOGRAPHY.bodySmall,
    marginTop: 2,
  },
  countBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.lightSage,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  countText: {
    fontWeight: '700',
    fontSize: 14,
    color: COLORS.forestGreen,
  },
  emptyWrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
  emptyCard: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.md,
  },
  iconBadge: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.lightSage,
    borderWidth: 1,
    borderColor: COLORS.sageGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    ...TYPOGRAPHY.h2,
    textAlign: 'center',
  },
  goldAccent: {
    width: 36,
    height: 2,
    borderRadius: 1,
    backgroundColor: COLORS.softGold,
    marginVertical: SPACING.sm,
  },
  description: {
    ...TYPOGRAPHY.bodySmall,
    textAlign: 'center',
    lineHeight: 21,
  },
  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.forestGreen,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.pill,
    marginTop: SPACING.lg,
    ...SHADOWS.sm,
  },
  exploreButtonText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 14,
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
    gap: SPACING.sm + 2,
  },
});
