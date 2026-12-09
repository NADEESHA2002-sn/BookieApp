import React from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { logout } from '../../features/auth/authSlice';
import { authStorage } from '../../features/auth/authStorage';
import { toggleThemeMode } from '../../features/theme/themeSlice';
import { useAppDispatch, useAppSelector } from '../../hooks/reduxHooks';
import { useAppTheme } from '../../hooks/useAppTheme';
import { RootStackParamList } from '../../navigation/navigationTypes';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export default function SettingsScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { colors, typography, radius, spacing, shadows, isDark } =
    useAppTheme();

  const user = useAppSelector((state) => state.auth.user);
  const favouritesCount = useAppSelector(
    (state) => state.favourites.books.length
  );
  const journalEntries = useAppSelector((state) => state.journal.entries);
  const progressMap = useAppSelector((state) => state.readingProgress.byBookId);

  const notesCount = Object.values(journalEntries).reduce(
    (acc, entry) => acc + entry.notes.length,
    0
  );
  const bookmarksCount = Object.values(progressMap).filter(
    (item) => item.bookmark !== null
  ).length;

  const fullName = user
    ? `${user.firstName} ${user.lastName}`.trim() || user.username
    : 'Bookie Reader';

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out of Bookie?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await authStorage.clearTokens();
          dispatch(logout());
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.topBar, { paddingHorizontal: spacing.lg }]}>
        <TouchableOpacity
          style={[
            styles.backButton,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.pill,
              ...shadows.sm,
            },
          ]}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Go back"
        >
          <Feather name="arrow-left" size={20} color={colors.heading} />
        </TouchableOpacity>
        <Text style={[typography.h2, { color: colors.heading }]}>
          Profile &amp; Settings
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: spacing.lg, gap: spacing.md },
        ]}
      >
        {/* Profile Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.xl,
              padding: spacing.lg,
              ...shadows.md,
            },
          ]}
        >
          <View style={styles.profileRow}>
            {user?.image ? (
              <Image
                source={{ uri: user.image }}
                style={[
                  styles.avatar,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.accent,
                  },
                ]}
              />
            ) : (
              <View
                style={[
                  styles.avatarFallback,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.accent,
                  },
                ]}
              >
                <Feather name="user" size={26} color={colors.forestGreen} />
              </View>
            )}
            <View style={styles.profileText}>
              <Text style={[typography.h2, { color: colors.heading }]}>
                {fullName}
              </Text>
              {user?.username && (
                <Text
                  style={[
                    typography.caption,
                    { color: colors.forestGreen, fontWeight: '600' },
                  ]}
                >
                  @{user.username}
                </Text>
              )}
              {user?.email && (
                <Text
                  style={[
                    typography.bodySmall,
                    { color: colors.secondaryText, marginTop: 2 },
                  ]}
                >
                  {user.email}
                </Text>
              )}
            </View>
          </View>

          <View
            style={[
              styles.statsRow,
              { borderTopColor: colors.border, marginTop: spacing.md },
            ]}
          >
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.heading }]}>
                {favouritesCount}
              </Text>
              <Text style={[styles.statLabel, { color: colors.secondaryText }]}>
                Favourites
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.heading }]}>
                {notesCount}
              </Text>
              <Text style={[styles.statLabel, { color: colors.secondaryText }]}>
                Notes
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.heading }]}>
                {bookmarksCount}
              </Text>
              <Text style={[styles.statLabel, { color: colors.secondaryText }]}>
                Bookmarks
              </Text>
            </View>
          </View>
        </View>

        {/* Appearance / Dark Mode Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.xl,
              padding: spacing.lg,
              ...shadows.sm,
            },
          ]}
        >
          <Text
            style={[
              typography.h3,
              { color: colors.heading, marginBottom: spacing.sm },
            ]}
          >
            Appearance
          </Text>

          <View style={styles.toggleRow}>
            <View style={styles.toggleLeft}>
              <View
                style={[
                  styles.iconCircle,
                  { backgroundColor: colors.surfaceElevated },
                ]}
              >
                <Feather
                  name={isDark ? 'moon' : 'sun'}
                  size={18}
                  color={colors.forestGreen}
                />
              </View>
              <View style={styles.toggleCopy}>
                <Text style={[styles.toggleTitle, { color: colors.heading }]}>
                  Dark Mode
                </Text>
                <Text
                  style={[
                    typography.bodySmall,
                    { color: colors.secondaryText },
                  ]}
                >
                  {isDark
                    ? 'Midnight library theme enabled'
                    : 'Warm cream & forest theme enabled'}
                </Text>
              </View>
            </View>

            <Switch
              value={isDark}
              onValueChange={() => {
                dispatch(toggleThemeMode());
              }}
              trackColor={{
                false: colors.border,
                true: colors.forestGreen,
              }}
              thumbColor={colors.onPrimary}
              accessibilityLabel="Toggle dark mode"
            />
          </View>
        </View>

        {/* Sign Out */}
        <TouchableOpacity
          style={[
            styles.logoutBtn,
            {
              backgroundColor: colors.dangerLight,
              borderColor: colors.danger,
              borderRadius: radius.lg,
            },
          ]}
          onPress={handleLogout}
          activeOpacity={0.85}
        >
          <Feather name="log-out" size={18} color={colors.danger} />
          <Text style={[styles.logoutText, { color: colors.danger }]}>
            Sign Out
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 52,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholder: {
    width: 40,
  },
  scrollContent: {
    paddingBottom: 36,
  },
  card: {
    borderWidth: 1,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 2,
  },
  avatarFallback: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: {
    flex: 1,
  },
  statsRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 14,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  toggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleCopy: {
    flex: 1,
  },
  toggleTitle: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 52,
    borderWidth: 1,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
