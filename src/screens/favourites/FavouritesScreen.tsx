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
import { useAppTheme } from '../../hooks/useAppTheme';
import {
  MainTabParamList,
  RootStackParamList,
} from '../../navigation/navigationTypes';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Favourites'>,
  NativeStackScreenProps<RootStackParamList>
>;

export default function FavouritesScreen({ navigation }: Props) {
  const { colors, radius, shadows, spacing, typography } = useAppTheme();
  const favourites = useAppSelector((state) => state.favourites.books);

  const handleOpenBook = (book: Book) => {
    navigation.navigate('BookDetails', {
      bookId: book.key,
      initialBook: book,
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingHorizontal: spacing.lg }]}>
        <View>
          <Text
            style={[typography.h1, { fontSize: 26, color: colors.heading }]}
          >
            My Favourites
          </Text>
          <Text
            style={[
              typography.bodySmall,
              { color: colors.secondaryText, marginTop: 2 },
            ]}
          >
            {favourites.length === 1
              ? '1 treasured book saved'
              : `${favourites.length} treasured books saved`}
          </Text>
        </View>
        <View style={styles.headerRight}>
          <View
            style={[
              styles.countBadge,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
                borderRadius: radius.pill,
              },
            ]}
          >
            <Feather name="heart" size={16} color={colors.forestGreen} />
            <Text style={[styles.countText, { color: colors.forestGreen }]}>
              {favourites.length}
            </Text>
          </View>
          <TouchableOpacity
            style={[
              styles.settingsBtn,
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
      </View>

      {favourites.length === 0 ? (
        <View
          style={[
            styles.emptyWrapper,
            { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxxl },
          ]}
        >
          <View
            style={[
              styles.emptyCard,
              {
                backgroundColor: colors.surface,
                borderRadius: radius.xl,
                padding: spacing.xl,
                borderColor: colors.border,
                ...shadows.md,
              },
            ]}
          >
            <View
              style={[
                styles.iconBadge,
                {
                  backgroundColor: colors.surfaceElevated,
                  borderColor: colors.sageGreen,
                  borderRadius: radius.pill,
                },
              ]}
            >
              <Feather name="heart" size={28} color={colors.forestGreen} />
            </View>
            <Text
              style={[
                typography.h2,
                { color: colors.heading, textAlign: 'center' },
              ]}
            >
              Your shelf is waiting
            </Text>
            <View
              style={[styles.goldAccent, { backgroundColor: colors.accent }]}
            />
            <Text
              style={[
                typography.bodySmall,
                {
                  color: colors.secondaryText,
                  textAlign: 'center',
                  lineHeight: 21,
                },
              ]}
            >
              Tap the heart icon on any book to save it to your personal Bookie
              collection and unlock My Reading Journal.
            </Text>
            <TouchableOpacity
              style={[
                styles.exploreButton,
                {
                  backgroundColor: colors.forestGreen,
                  borderRadius: radius.pill,
                  ...shadows.sm,
                },
              ]}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('Books')}
            >
              <Feather name="book-open" size={16} color={colors.onPrimary} />
              <Text
                style={[styles.exploreButtonText, { color: colors.onPrimary }]}
              >
                Discover Books
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: spacing.lg,
            paddingBottom: spacing.xl,
            gap: spacing.sm + 2,
          }}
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
    paddingTop: 54,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 16,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  countBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
  },
  countText: {
    fontWeight: '700',
    fontSize: 14,
  },
  settingsBtn: {
    width: 38,
    height: 38,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  emptyCard: {
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
  },
  iconBadge: {
    width: 64,
    height: 64,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  goldAccent: {
    width: 36,
    height: 2,
    borderRadius: 1,
    marginVertical: 12,
  },
  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 22,
    paddingVertical: 12,
    marginTop: 22,
  },
  exploreButtonText: {
    fontWeight: '700',
    fontSize: 14,
  },
});
