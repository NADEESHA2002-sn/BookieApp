import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import {
  useGetAuthorDetailsQuery,
  useGetBookDetailsQuery,
  useGetBookEditionsQuery,
  useGetBookSearchMetaQuery,
} from '../../api/booksApi';
import { Book } from '../../features/books/booksTypes';
import {
  extractBookDescription,
  getBookCoverUrl,
  normalizeWorkKey,
  resolveReadingAvailability,
} from '../../features/books/readingAvailability';
import { toggleFavourite } from '../../features/favourites/favouritesSlice';
import {
  addBookNote,
  addBookPhoto,
  clearBookJournal,
  deleteBookNote,
  removeBookPhoto,
  replaceBookPhoto,
  updateBookNote,
} from '../../features/journal/journalSlice';
import { journalStorage } from '../../features/journal/journalStorage';
import { removeReadingBookmark } from '../../features/reading/readingProgressSlice';
import { useAppDispatch, useAppSelector } from '../../hooks/reduxHooks';
import { useAppTheme } from '../../hooks/useAppTheme';
import { RootStackParamList } from '../../navigation/navigationTypes';

type Props = NativeStackScreenProps<RootStackParamList, 'BookDetails'>;

export default function BookDetailsScreen({ route, navigation }: Props) {
  const { bookId, initialBook } = route.params;
  const workKey = normalizeWorkKey(bookId);
  const dispatch = useAppDispatch();
  const { colors, radius, shadows, spacing, typography } = useAppTheme();

  const [noteInput, setNoteInput] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteText, setEditingNoteText] = useState('');
  const [isSavingPhoto, setIsSavingPhoto] = useState(false);

  const isFavourite = useAppSelector((state) =>
    state.favourites.books.some((item) => item.key === workKey)
  );
  const journalEntry = useAppSelector(
    (state) => state.journal.entries[workKey]
  );
  const readingProgress = useAppSelector(
    (state) => state.readingProgress.byBookId[workKey]
  );

  const detailsQuery = useGetBookDetailsQuery(workKey);
  const editionsQuery = useGetBookEditionsQuery(workKey);

  const needsSearchMeta =
    !initialBook?.ebook_access &&
    !initialBook?.availability &&
    !initialBook?.id_project_gutenberg?.length;
  const searchMetaQuery = useGetBookSearchMetaQuery(workKey, {
    skip: !needsSearchMeta,
  });

  const firstAuthorKey = detailsQuery.data?.authors?.[0]?.author?.key ?? '';
  const hasInitialAuthor = Boolean(
    initialBook?.author_name && initialBook.author_name.length > 0
  );
  const authorQuery = useGetAuthorDetailsQuery(firstAuthorKey, {
    skip: hasInitialAuthor || !firstAuthorKey,
  });

  const mergedBook: Book = useMemo(() => {
    const meta = searchMetaQuery.data;
    const details = detailsQuery.data;
    const resolvedAuthors =
      initialBook?.author_name && initialBook.author_name.length > 0
        ? initialBook.author_name
        : meta?.author_name && meta.author_name.length > 0
        ? meta.author_name
        : authorQuery.data?.name
        ? [authorQuery.data.name]
        : undefined;

    return {
      key: workKey,
      title:
        details?.title ?? initialBook?.title ?? meta?.title ?? 'Untitled Book',
      author_name: resolvedAuthors,
      cover_i:
        initialBook?.cover_i ??
        meta?.cover_i ??
        details?.covers?.find((c) => c > 0),
      first_publish_year:
        initialBook?.first_publish_year ?? meta?.first_publish_year,
      subject: details?.subjects ?? initialBook?.subject ?? meta?.subject,
      ia: initialBook?.ia ?? meta?.ia,
      id_project_gutenberg:
        initialBook?.id_project_gutenberg ?? meta?.id_project_gutenberg,
      has_fulltext: initialBook?.has_fulltext ?? meta?.has_fulltext,
      public_scan_b: initialBook?.public_scan_b ?? meta?.public_scan_b,
      ebook_access: initialBook?.ebook_access ?? meta?.ebook_access,
      lending_edition_s:
        initialBook?.lending_edition_s ?? meta?.lending_edition_s,
      availability: initialBook?.availability ?? meta?.availability,
    };
  }, [
    authorQuery.data?.name,
    detailsQuery.data,
    initialBook,
    searchMetaQuery.data,
    workKey,
  ]);

  const readingAvailability = useMemo(
    () =>
      resolveReadingAvailability(
        mergedBook,
        editionsQuery.data?.entries ?? []
      ),
    [editionsQuery.data?.entries, mergedBook]
  );

  const coverUrl = getBookCoverUrl(mergedBook.cover_i, 'L');
  const descriptionText =
    extractBookDescription(detailsQuery.data?.description) ??
    'No description is available from Open Library for this edition yet.';
  const publishYearLabel =
    mergedBook.first_publish_year?.toString() ??
    detailsQuery.data?.first_publish_date ??
    null;
  const subjectsList = (mergedBook.subject ?? []).slice(0, 6);
  const authorLabel =
    mergedBook.author_name && mergedBook.author_name.length > 0
      ? mergedBook.author_name.join(', ')
      : authorQuery.isLoading
      ? 'Loading author...'
      : 'Unknown Author';

  const isCheckingReader =
    (needsSearchMeta && searchMetaQuery.isLoading) ||
    editionsQuery.isLoading;

  const notes = journalEntry?.notes ?? [];
  const photos = journalEntry?.photos ?? [];
  const hasSavedJournal = notes.length > 0 || photos.length > 0;

  const hasSavedProgress = Boolean(
    readingProgress &&
      (readingProgress.lastCharOffset > 0 ||
        readingProgress.lastProgressPercent > 0)
  );
  const savedBookmark = readingProgress?.bookmark ?? null;

  const handleToggleFavourite = () => {
    if (isFavourite && hasSavedJournal) {
      Alert.alert(
        'Remove from Favourites?',
        'This book has saved entries in My Reading Journal. What would you like to do with your notes and photos?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Keep Journal & Remove',
            onPress: () => dispatch(toggleFavourite(mergedBook)),
          },
          {
            text: 'Remove & Delete Journal',
            style: 'destructive',
            onPress: () => {
              photos.forEach((p) => journalStorage.deletePersistedPhoto(p.uri));
              dispatch(clearBookJournal({ bookId: workKey }));
              dispatch(toggleFavourite(mergedBook));
            },
          },
        ]
      );
      return;
    }

    dispatch(toggleFavourite(mergedBook));
  };

  const handleOpenReader = (initialCharOffset?: number) => {
    if (readingAvailability.mode !== 'full') {
      return;
    }

    navigation.navigate('BookReader', {
      bookId: workKey,
      title: mergedBook.title,
      author: authorLabel,
      gutenbergId: readingAvailability.gutenbergId,
      iaIdentifier: readingAvailability.iaIdentifier,
      initialCharOffset,
    });
  };

  const handleBrowseReadableBooks = () => {
    navigation.navigate('MainTabs', { screen: 'Books' });
  };

  const handleAddNote = () => {
    const trimmed = noteInput.trim();
    if (!trimmed) {
      return;
    }
    dispatch(addBookNote({ bookId: workKey, text: trimmed }));
    setNoteInput('');
  };

  const handleStartEditNote = (noteId: string, currentText: string) => {
    setEditingNoteId(noteId);
    setEditingNoteText(currentText);
  };

  const handleSaveEditedNote = () => {
    if (!editingNoteId || !editingNoteText.trim()) {
      return;
    }
    dispatch(
      updateBookNote({
        bookId: workKey,
        noteId: editingNoteId,
        text: editingNoteText,
      })
    );
    setEditingNoteId(null);
    setEditingNoteText('');
  };

  const showDeniedPermissionAlert = (
    kind: 'camera' | 'gallery',
    canAskAgain: boolean
  ) => {
    const label = kind === 'camera' ? 'Camera' : 'Photo Library';
    const message = canAskAgain
      ? `${label} access was denied. Please grant permission when prompted to attach reading photos.`
      : `${label} permission was permanently denied. Please enable it in your device Settings to attach reading photos.`;

    if (!canAskAgain) {
      Alert.alert(`${label} Permission Required`, message, [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Open Settings',
          onPress: () => {
            void Linking.openSettings();
          },
        },
      ]);
    } else {
      Alert.alert(`${label} Permission Denied`, message);
    }
  };

  const pickAndStorePhoto = async (
    source: 'library' | 'camera'
  ): Promise<string | null> => {
    if (source === 'camera') {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        showDeniedPermissionAlert('camera', perm.canAskAgain);
        return null;
      }
      const res = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.8,
      });
      if (res.canceled || !res.assets?.[0]?.uri) {
        return null;
      }
      return journalStorage.persistPickedPhoto(res.assets[0].uri);
    }

    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      showDeniedPermissionAlert('gallery', perm.canAskAgain);
      return null;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (res.canceled || !res.assets?.[0]?.uri) {
      return null;
    }
    return journalStorage.persistPickedPhoto(res.assets[0].uri);
  };

  const handleAddPhoto = async (source: 'library' | 'camera') => {
    setIsSavingPhoto(true);
    try {
      const savedUri = await pickAndStorePhoto(source);
      if (savedUri) {
        dispatch(addBookPhoto({ bookId: workKey, uri: savedUri }));
      }
    } catch {
      Alert.alert('Photo error', 'Could not attach photo. Please try again.');
    } finally {
      setIsSavingPhoto(false);
    }
  };

  const handleReplacePhoto = (photoId: string, oldUri: string) => {
    const runReplace = async (source: 'library' | 'camera') => {
      setIsSavingPhoto(true);
      try {
        const newUri = await pickAndStorePhoto(source);
        if (newUri) {
          journalStorage.deletePersistedPhoto(oldUri);
          dispatch(replaceBookPhoto({ bookId: workKey, photoId, uri: newUri }));
        }
      } catch {
        Alert.alert(
          'Photo error',
          'Could not replace photo. Please try again.'
        );
      } finally {
        setIsSavingPhoto(false);
      }
    };

    Alert.alert('Replace Photo', 'Choose a new source for this reading photo:', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Gallery', onPress: () => void runReplace('library') },
      { text: 'Camera', onPress: () => void runReplace('camera') },
    ]);
  };

  const handleDeletePhoto = (photoId: string, uri: string) => {
    journalStorage.deletePersistedPhoto(uri);
    dispatch(removeBookPhoto({ bookId: workKey, photoId }));
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Top Bar */}
      <View style={[styles.topBar, { paddingHorizontal: spacing.lg }]}>
        <TouchableOpacity
          style={[
            styles.circleBtn,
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

        <Text
          style={[typography.h3, styles.topBarTitle, { color: colors.heading }]}
          numberOfLines={1}
        >
          Book Details
        </Text>

        <TouchableOpacity
          style={[
            styles.circleBtn,
            {
              backgroundColor: isFavourite
                ? colors.forestGreen
                : colors.surface,
              borderColor: isFavourite ? colors.forestGreen : colors.border,
              borderRadius: radius.pill,
              ...shadows.sm,
            },
          ]}
          onPress={handleToggleFavourite}
          accessibilityLabel={
            isFavourite ? 'Remove from favourites' : 'Add to favourites'
          }
        >
          <Feather
            name="heart"
            size={19}
            color={isFavourite ? colors.onPrimary : colors.forestGreen}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: spacing.lg,
          paddingBottom: spacing.xxl,
          gap: spacing.md,
        }}
      >
        {/* Cover & Primary Metadata */}
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: colors.surface,
              borderRadius: radius.xl,
              padding: spacing.lg,
              borderColor: colors.border,
              ...shadows.md,
            },
          ]}
        >
          <View
            style={[
              styles.coverFrame,
              {
                borderRadius: radius.lg,
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
                ...shadows.md,
              },
            ]}
          >
            {coverUrl ? (
              <Image
                source={{ uri: coverUrl }}
                style={styles.coverImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.coverFallback}>
                <Feather name="book" size={44} color={colors.forestGreen} />
                <Text
                  style={[
                    typography.caption,
                    {
                      fontWeight: '700',
                      color: colors.heading,
                      textAlign: 'center',
                    },
                  ]}
                  numberOfLines={3}
                >
                  {mergedBook.title}
                </Text>
              </View>
            )}
          </View>

          <Text
            style={[
              typography.h1,
              { fontSize: 24, textAlign: 'center', color: colors.heading },
            ]}
          >
            {mergedBook.title}
          </Text>
          <Text
            style={[
              typography.body,
              {
                color: colors.secondaryText,
                marginTop: spacing.xxs,
                textAlign: 'center',
              },
            ]}
          >
            {authorLabel}
          </Text>

          <View style={styles.metaPillsRow}>
            {Boolean(publishYearLabel) && (
              <View
                style={[
                  styles.metaPill,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                    borderRadius: radius.pill,
                  },
                ]}
              >
                <Feather
                  name="calendar"
                  size={13}
                  color={colors.forestGreen}
                />
                <Text style={[styles.metaPillText, { color: colors.text }]}>
                  Published {publishYearLabel}
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={[
                styles.favChip,
                {
                  backgroundColor: isFavourite
                    ? colors.forestGreen
                    : colors.surfaceElevated,
                  borderColor: isFavourite ? colors.forestGreen : colors.border,
                  borderRadius: radius.pill,
                },
              ]}
              onPress={handleToggleFavourite}
            >
              <Feather
                name="heart"
                size={13}
                color={isFavourite ? colors.onPrimary : colors.forestGreen}
              />
              <Text
                style={[
                  styles.favChipText,
                  {
                    color: isFavourite ? colors.onPrimary : colors.forestGreen,
                  },
                ]}
              >
                {isFavourite ? 'Saved in Favourites' : 'Add to Favourites'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Online Reading, Progress & Bookmark */}
        <View
          style={[
            styles.sectionCard,
            {
              backgroundColor: colors.surface,
              borderRadius: radius.xl,
              padding: spacing.lg,
              borderColor: colors.border,
              ...shadows.sm,
            },
          ]}
        >
          <View style={styles.sectionTitleRow}>
            <Feather name="book-open" size={18} color={colors.forestGreen} />
            <Text
              style={[
                typography.h2,
                { fontSize: 18, color: colors.heading },
              ]}
            >
              Online Reading
            </Text>
            {readingAvailability.mode === 'full' && (
              <View
                style={[
                  styles.fullTag,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderRadius: radius.pill,
                  },
                ]}
              >
                <Text
                  style={[styles.fullTagText, { color: colors.forestGreen }]}
                >
                  FULL TEXT
                </Text>
              </View>
            )}
          </View>

          {isCheckingReader ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={colors.forestGreen} />
              <Text
                style={[typography.bodySmall, { color: colors.secondaryText }]}
              >
                Checking full-text reading availability...
              </Text>
            </View>
          ) : readingAvailability.mode !== 'full' ? (
            <View style={styles.unavailableWrap}>
              <View
                style={[
                  styles.unavailableBox,
                  {
                    backgroundColor: colors.background,
                    borderRadius: radius.md,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Feather name="lock" size={17} color={colors.secondaryText} />
                <View style={styles.unavailableCopy}>
                  <Text
                    style={[styles.unavailableTitle, { color: colors.heading }]}
                  >
                    Full text is not available for this book
                  </Text>
                  <Text
                    style={[
                      typography.bodySmall,
                      { color: colors.secondaryText },
                    ]}
                  >
                    {readingAvailability.helperText}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={[
                  styles.browseReadableBtn,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderRadius: radius.md,
                    borderColor: colors.border,
                  },
                ]}
                activeOpacity={0.85}
                onPress={handleBrowseReadableBooks}
              >
                <Feather
                  name="book-open"
                  size={16}
                  color={colors.forestGreen}
                />
                <Text
                  style={[
                    styles.browseReadableText,
                    { color: colors.forestGreen },
                  ]}
                >
                  Browse Readable Books
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text
                style={[
                  typography.bodySmall,
                  { color: colors.secondaryText, lineHeight: 20 },
                ]}
              >
                {readingAvailability.helperText}
              </Text>

              {(hasSavedProgress || savedBookmark) && (
                <View
                  style={[
                    styles.progressCard,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                      borderRadius: radius.md,
                    },
                  ]}
                >
                  {hasSavedProgress && readingProgress && (
                    <View style={styles.progressInfoLine}>
                      <Feather
                        name="clock"
                        size={14}
                        color={colors.forestGreen}
                      />
                      <Text
                        style={[
                          styles.progressInfoText,
                          { color: colors.text },
                        ]}
                      >
                        Last read: {readingProgress.lastChapterLabel} ·{' '}
                        {readingProgress.lastProgressPercent}% read
                      </Text>
                    </View>
                  )}

                  {savedBookmark && (
                    <View style={styles.bookmarkSummaryRow}>
                      <View style={styles.progressInfoLine}>
                        <Feather
                          name="bookmark"
                          size={14}
                          color={colors.accent}
                        />
                        <Text
                          style={[
                            styles.progressInfoText,
                            { color: colors.heading, fontWeight: '700' },
                          ]}
                        >
                          Bookmarked: {savedBookmark.chapterLabel} ·{' '}
                          {savedBookmark.progressPercent}%
                        </Text>
                      </View>

                      <View style={styles.bookmarkMiniActions}>
                        <TouchableOpacity
                          style={[
                            styles.miniActionBtn,
                            {
                              backgroundColor: colors.surfaceElevated,
                              borderRadius: radius.pill,
                            },
                          ]}
                          onPress={() =>
                            handleOpenReader(savedBookmark.charOffset)
                          }
                        >
                          <Text
                            style={[
                              styles.miniActionText,
                              { color: colors.forestGreen },
                            ]}
                          >
                            Open Bookmark
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[
                            styles.miniActionBtn,
                            {
                              backgroundColor: colors.dangerLight,
                              borderRadius: radius.pill,
                            },
                          ]}
                          onPress={() =>
                            dispatch(removeReadingBookmark({ bookId: workKey }))
                          }
                        >
                          <Text
                            style={[
                              styles.miniActionText,
                              { color: colors.danger },
                            ]}
                          >
                            Remove
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}
                </View>
              )}

              <TouchableOpacity
                style={[
                  styles.readButton,
                  {
                    backgroundColor: colors.forestGreen,
                    borderRadius: radius.md,
                    ...shadows.sm,
                  },
                ]}
                activeOpacity={0.85}
                onPress={() =>
                  handleOpenReader(
                    hasSavedProgress
                      ? readingProgress?.lastCharOffset
                      : savedBookmark?.charOffset
                  )
                }
              >
                <Feather
                  name="book-open"
                  size={18}
                  color={colors.onPrimary}
                />
                <Text
                  style={[typography.button, { color: colors.onPrimary }]}
                >
                  {hasSavedProgress || savedBookmark
                    ? 'Continue Reading'
                    : 'Read Book'}
                </Text>
              </TouchableOpacity>

              {(hasSavedProgress || savedBookmark) && (
                <TouchableOpacity
                  style={styles.restartLinkBtn}
                  onPress={() => handleOpenReader(0)}
                >
                  <Text
                    style={[
                      styles.restartLinkText,
                      { color: colors.forestGreen },
                    ]}
                  >
                    Start from Beginning
                  </Text>
                </TouchableOpacity>
              )}
            </>
          )}
        </View>

        {/* Description & Subjects */}
        <View
          style={[
            styles.sectionCard,
            {
              backgroundColor: colors.surface,
              borderRadius: radius.xl,
              padding: spacing.lg,
              borderColor: colors.border,
              ...shadows.sm,
            },
          ]}
        >
          <Text
            style={[typography.h2, { fontSize: 18, color: colors.heading }]}
          >
            About This Book
          </Text>
          {detailsQuery.isLoading ? (
            <ActivityIndicator
              color={colors.forestGreen}
              style={{ marginTop: spacing.sm }}
            />
          ) : detailsQuery.isError && !detailsQuery.data ? (
            <View style={styles.errorRow}>
              <Text
                style={[typography.bodySmall, { color: colors.secondaryText }]}
              >
                Could not load full description from Open Library.
              </Text>
              <TouchableOpacity
                onPress={() => void detailsQuery.refetch()}
                style={[
                  styles.inlineRetry,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderRadius: radius.pill,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.inlineRetryText,
                    { color: colors.forestGreen },
                  ]}
                >
                  Retry
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Text
              style={[
                typography.body,
                { color: colors.text, marginTop: spacing.xs, lineHeight: 22 },
              ]}
            >
              {descriptionText}
            </Text>
          )}

          {subjectsList.length > 0 && (
            <View style={styles.subjectsWrap}>
              {subjectsList.map((subject) => (
                <View
                  key={subject}
                  style={[
                    styles.subjectChip,
                    {
                      backgroundColor: colors.surfaceElevated,
                      borderColor: colors.border,
                      borderRadius: radius.pill,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.subjectChipText,
                      { color: colors.forestGreen },
                    ]}
                  >
                    {subject}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* My Reading Journal — Gated strictly behind Favourites */}
        {!isFavourite ? (
          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor: colors.surface,
                borderRadius: radius.xl,
                padding: spacing.lg,
                borderColor: colors.border,
                ...shadows.sm,
              },
            ]}
          >
            <View style={styles.sectionTitleRow}>
              <Feather name="lock" size={18} color={colors.forestGreen} />
              <Text
                style={[
                  typography.h2,
                  { fontSize: 18, color: colors.heading },
                ]}
              >
                My Reading Journal
              </Text>
            </View>

            <Text
              style={[
                typography.bodySmall,
                { color: colors.secondaryText, lineHeight: 20 },
              ]}
            >
              {hasSavedJournal
                ? `Your saved journal (${notes.length} note${
                    notes.length === 1 ? '' : 's'
                  }, ${photos.length} photo${
                    photos.length === 1 ? '' : 's'
                  }) is safely preserved. Re-add this book to Favourites to view or edit it.`
                : 'Add this book to Favourites first to unlock personal notes and photo attachments.'}
            </Text>

            <TouchableOpacity
              style={[
                styles.unlockFavButton,
                {
                  backgroundColor: colors.forestGreen,
                  borderRadius: radius.md,
                  marginTop: spacing.md,
                  ...shadows.sm,
                },
              ]}
              onPress={handleToggleFavourite}
              activeOpacity={0.85}
            >
              <Feather name="heart" size={16} color={colors.onPrimary} />
              <Text style={[typography.button, { color: colors.onPrimary }]}>
                Add to Favourites
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor: colors.surface,
                borderRadius: radius.xl,
                padding: spacing.lg,
                borderColor: colors.border,
                ...shadows.sm,
              },
            ]}
          >
            <View style={styles.sectionTitleRow}>
              <Feather name="edit-3" size={18} color={colors.forestGreen} />
              <Text
                style={[
                  typography.h2,
                  { fontSize: 18, color: colors.heading },
                ]}
              >
                My Reading Journal
              </Text>
            </View>

            {/* Personal Notes */}
            <TextInput
              style={[
                styles.noteInput,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                  color: colors.text,
                },
              ]}
              placeholder="Write a personal note, reflection, or favourite quote..."
              placeholderTextColor={colors.secondaryText}
              value={noteInput}
              onChangeText={setNoteInput}
              multiline
              textAlignVertical="top"
            />

            <TouchableOpacity
              style={[
                styles.saveNoteButton,
                {
                  backgroundColor: colors.forestGreen,
                  borderRadius: radius.md,
                },
                !noteInput.trim() && styles.buttonMuted,
              ]}
              disabled={!noteInput.trim()}
              onPress={handleAddNote}
              activeOpacity={0.85}
            >
              <Feather name="plus" size={16} color={colors.onPrimary} />
              <Text style={[styles.saveNoteText, { color: colors.onPrimary }]}>
                Save Note
              </Text>
            </TouchableOpacity>

            {notes.length === 0 ? (
              <Text
                style={[styles.emptyJournalText, { color: colors.secondaryText }]}
              >
                No notes saved for this book yet.
              </Text>
            ) : (
              <View style={styles.notesList}>
                {notes.map((note) => {
                  const isEditing = editingNoteId === note.id;
                  return (
                    <View
                      key={note.id}
                      style={[
                        styles.noteItem,
                        {
                          backgroundColor: colors.background,
                          borderColor: colors.border,
                          borderRadius: radius.md,
                        },
                      ]}
                    >
                      {isEditing ? (
                        <View style={styles.editNoteWrap}>
                          <TextInput
                            style={[
                              styles.editNoteInput,
                              {
                                backgroundColor: colors.surface,
                                borderColor: colors.forestGreen,
                                borderRadius: radius.sm,
                                color: colors.text,
                              },
                            ]}
                            value={editingNoteText}
                            onChangeText={setEditingNoteText}
                            multiline
                            autoFocus
                          />
                          <View style={styles.editActionsRow}>
                            <TouchableOpacity
                              style={[
                                styles.editSaveBtn,
                                {
                                  backgroundColor: colors.forestGreen,
                                  borderRadius: radius.pill,
                                },
                              ]}
                              onPress={handleSaveEditedNote}
                            >
                              <Text
                                style={[
                                  styles.editBtnText,
                                  { color: colors.onPrimary },
                                ]}
                              >
                                Save
                              </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={[
                                styles.editCancelBtn,
                                {
                                  backgroundColor: colors.surfaceElevated,
                                  borderRadius: radius.pill,
                                },
                              ]}
                              onPress={() => {
                                setEditingNoteId(null);
                                setEditingNoteText('');
                              }}
                            >
                              <Text
                                style={[
                                  styles.editBtnText,
                                  { color: colors.text },
                                ]}
                              >
                                Cancel
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      ) : (
                        <>
                          <View style={styles.noteBody}>
                            <Text style={[styles.noteText, { color: colors.text }]}>
                              {note.text}
                            </Text>
                            <Text
                              style={[
                                styles.noteDate,
                                { color: colors.secondaryText },
                              ]}
                            >
                              {new Date(
                                note.updatedAt ?? note.createdAt
                              ).toLocaleDateString()}
                              {note.updatedAt ? ' · Edited' : ''}
                            </Text>
                          </View>

                          <View style={styles.noteIconActions}>
                            <TouchableOpacity
                              onPress={() =>
                                handleStartEditNote(note.id, note.text)
                              }
                              hitSlop={8}
                              accessibilityLabel="Edit note"
                            >
                              <Feather
                                name="edit-2"
                                size={15}
                                color={colors.forestGreen}
                              />
                            </TouchableOpacity>
                            <TouchableOpacity
                              onPress={() =>
                                dispatch(
                                  deleteBookNote({
                                    bookId: workKey,
                                    noteId: note.id,
                                  })
                                )
                              }
                              hitSlop={8}
                              accessibilityLabel="Delete note"
                            >
                              <Feather
                                name="trash-2"
                                size={15}
                                color={colors.danger}
                              />
                            </TouchableOpacity>
                          </View>
                        </>
                      )}
                    </View>
                  );
                })}
              </View>
            )}

            {/* Personal Photo Attachments */}
            <View
              style={[
                styles.journalDivider,
                { backgroundColor: colors.border },
              ]}
            />

            <View style={styles.sectionTitleRow}>
              <Feather name="camera" size={17} color={colors.forestGreen} />
              <Text
                style={[
                  typography.h3,
                  { color: colors.heading },
                ]}
              >
                Reading Photos
              </Text>
            </View>
            <Text
              style={[typography.bodySmall, { color: colors.secondaryText }]}
            >
              Attach snapshots from your gallery or camera—saved locally on
              your device.
            </Text>

            <View style={styles.photoActionsRow}>
              <TouchableOpacity
                style={[
                  styles.photoActionBtn,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.border,
                    borderRadius: radius.md,
                  },
                ]}
                onPress={() => void handleAddPhoto('library')}
                disabled={isSavingPhoto}
              >
                <Feather name="image" size={16} color={colors.forestGreen} />
                <Text
                  style={[
                    styles.photoActionText,
                    { color: colors.forestGreen },
                  ]}
                >
                  Choose Photo
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.photoActionBtn,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.border,
                    borderRadius: radius.md,
                  },
                ]}
                onPress={() => void handleAddPhoto('camera')}
                disabled={isSavingPhoto}
              >
                <Feather name="camera" size={16} color={colors.forestGreen} />
                <Text
                  style={[
                    styles.photoActionText,
                    { color: colors.forestGreen },
                  ]}
                >
                  Take Photo
                </Text>
              </TouchableOpacity>
            </View>

            {isSavingPhoto && (
              <ActivityIndicator
                color={colors.forestGreen}
                style={{ marginTop: spacing.sm }}
              />
            )}

            {photos.length === 0 ? (
              <Text
                style={[styles.emptyJournalText, { color: colors.secondaryText }]}
              >
                No photos attached to this book yet.
              </Text>
            ) : (
              <View style={styles.photosGrid}>
                {photos.map((photo) => (
                  <View
                    key={photo.id}
                    style={[
                      styles.photoCardItem,
                      {
                        backgroundColor: colors.background,
                        borderColor: colors.border,
                        borderRadius: radius.md,
                      },
                    ]}
                  >
                    <Image
                      source={{ uri: photo.uri }}
                      style={styles.photoThumb}
                      resizeMode="cover"
                    />
                    <View style={styles.photoFooterActions}>
                      <TouchableOpacity
                        style={[
                          styles.photoChipBtn,
                          {
                            backgroundColor: colors.surfaceElevated,
                            borderRadius: radius.sm,
                          },
                        ]}
                        onPress={() => handleReplacePhoto(photo.id, photo.uri)}
                      >
                        <Text
                          style={[
                            styles.photoChipText,
                            { color: colors.forestGreen },
                          ]}
                        >
                          Replace
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.photoChipBtn,
                          {
                            backgroundColor: colors.dangerLight,
                            borderRadius: radius.sm,
                          },
                        ]}
                        onPress={() => handleDeletePhoto(photo.id, photo.uri)}
                        accessibilityLabel="Remove photo"
                      >
                        <Text
                          style={[
                            styles.photoChipText,
                            { color: colors.danger },
                          ]}
                        >
                          Remove
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarTitle: {
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 12,
  },
  heroCard: {
    alignItems: 'center',
    borderWidth: 1,
  },
  coverFrame: {
    width: 170,
    height: 248,
    overflow: 'hidden',
    borderWidth: 1,
    marginBottom: 16,
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  coverFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 12,
  },
  metaPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
  },
  metaPillText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  favChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
  },
  favChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  sectionCard: {
    borderWidth: 1,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  fullTag: {
    marginLeft: 'auto',
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  fullTagText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  unavailableWrap: {
    marginTop: 6,
    gap: 12,
  },
  unavailableBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
    borderWidth: 1,
  },
  unavailableCopy: {
    flex: 1,
    gap: 2,
  },
  unavailableTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  browseReadableBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    minHeight: 44,
  },
  browseReadableText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  progressCard: {
    padding: 12,
    borderWidth: 1,
    marginTop: 12,
    gap: 8,
  },
  progressInfoLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  progressInfoText: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  bookmarkSummaryRow: {
    gap: 8,
  },
  bookmarkMiniActions: {
    flexDirection: 'row',
    gap: 8,
  },
  miniActionBtn: {
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  miniActionText: {
    fontSize: 12,
    fontWeight: '700',
  },
  readButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 50,
    marginTop: 14,
  },
  restartLinkBtn: {
    alignSelf: 'center',
    marginTop: 10,
    paddingVertical: 4,
  },
  restartLinkText: {
    fontSize: 13,
    fontWeight: '700',
  },
  errorRow: {
    marginTop: 8,
    gap: 8,
  },
  inlineRetry: {
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  inlineRetryText: {
    fontWeight: '700',
    fontSize: 13,
  },
  subjectsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  subjectChip: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
  },
  subjectChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  unlockFavButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 46,
  },
  noteInput: {
    borderWidth: 1,
    padding: 14,
    minHeight: 88,
    fontSize: 14.5,
    marginTop: 8,
  },
  saveNoteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
    marginTop: 12,
  },
  buttonMuted: {
    opacity: 0.55,
  },
  saveNoteText: {
    fontWeight: '700',
    fontSize: 14,
  },
  emptyJournalText: {
    fontSize: 12.5,
    marginTop: 14,
    textAlign: 'center',
  },
  notesList: {
    marginTop: 14,
    gap: 10,
  },
  noteItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
    borderWidth: 1,
  },
  noteBody: {
    flex: 1,
  },
  noteText: {
    fontSize: 14,
    lineHeight: 20,
  },
  noteDate: {
    fontSize: 11,
    marginTop: 4,
  },
  noteIconActions: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 2,
  },
  editNoteWrap: {
    flex: 1,
    gap: 10,
  },
  editNoteInput: {
    borderWidth: 1.5,
    padding: 10,
    fontSize: 14,
    minHeight: 64,
  },
  editActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  editSaveBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  editCancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  editBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  journalDivider: {
    height: 1,
    marginVertical: 18,
  },
  photoActionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  photoActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    minHeight: 44,
  },
  photoActionText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 14,
  },
  photoCardItem: {
    width: '47%',
    borderWidth: 1,
    padding: 6,
    gap: 6,
  },
  photoThumb: {
    width: '100%',
    height: 116,
    borderRadius: 10,
  },
  photoFooterActions: {
    flexDirection: 'row',
    gap: 6,
  },
  photoChipBtn: {
    flex: 1,
    paddingVertical: 5,
    alignItems: 'center',
  },
  photoChipText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
});
