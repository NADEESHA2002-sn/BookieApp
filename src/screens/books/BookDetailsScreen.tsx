import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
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
  deleteBookNote,
  removeBookPhoto,
} from '../../features/journal/journalSlice';
import { journalStorage } from '../../features/journal/journalStorage';
import { useAppDispatch, useAppSelector } from '../../hooks/reduxHooks';
import { RootStackParamList } from '../../navigation/navigationTypes';
import {
  COLORS,
  RADIUS,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'BookDetails'>;

export default function BookDetailsScreen({ route, navigation }: Props) {
  const { bookId, initialBook } = route.params;
  const workKey = normalizeWorkKey(bookId);
  const dispatch = useAppDispatch();

  const [noteInput, setNoteInput] = useState('');
  const [isSavingPhoto, setIsSavingPhoto] = useState(false);

  const isFavourite = useAppSelector((state) =>
    state.favourites.books.some((item) => item.key === workKey)
  );
  const journalEntry = useAppSelector(
    (state) => state.journal.entries[workKey]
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
      title: details?.title ?? initialBook?.title ?? meta?.title ?? 'Untitled Book',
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

  const handleOpenReader = () => {
    if (readingAvailability.mode !== 'full') {
      return;
    }

    navigation.navigate('BookReader', {
      bookId: workKey,
      title: mergedBook.title,
      author: authorLabel,
      gutenbergId: readingAvailability.gutenbergId,
      iaIdentifier: readingAvailability.iaIdentifier,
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

  const handlePickPhoto = async (source: 'library' | 'camera') => {
    setIsSavingPhoto(true);
    try {
      if (source === 'camera') {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          Alert.alert(
            'Permission needed',
            'Camera permission is required to take a reading photo.'
          );
          return;
        }
        const res = await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          quality: 0.8,
        });
        if (!res.canceled && res.assets?.[0]?.uri) {
          const savedUri = await journalStorage.persistPickedPhoto(
            res.assets[0].uri
          );
          dispatch(addBookPhoto({ bookId: workKey, uri: savedUri }));
        }
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          Alert.alert(
            'Permission needed',
            'Photo library permission is required to attach a photo.'
          );
          return;
        }
        const res = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.8,
        });
        if (!res.canceled && res.assets?.[0]?.uri) {
          const savedUri = await journalStorage.persistPickedPhoto(
            res.assets[0].uri
          );
          dispatch(addBookPhoto({ bookId: workKey, uri: savedUri }));
        }
      }
    } catch {
      Alert.alert('Photo error', 'Could not attach photo. Please try again.');
    } finally {
      setIsSavingPhoto(false);
    }
  };

  const handleDeletePhoto = (photoId: string, uri: string) => {
    journalStorage.deletePersistedPhoto(uri);
    dispatch(removeBookPhoto({ bookId: workKey, photoId }));
  };

  const notes = journalEntry?.notes ?? [];
  const photos = journalEntry?.photos ?? [];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.circleBtn}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Go back"
        >
          <Feather name="arrow-left" size={20} color={COLORS.deepGreen} />
        </TouchableOpacity>

        <Text style={styles.topBarTitle} numberOfLines={1}>
          Book Details
        </Text>

        <TouchableOpacity
          style={[styles.circleBtn, isFavourite && styles.circleBtnActive]}
          onPress={() => dispatch(toggleFavourite(mergedBook))}
          accessibilityLabel={
            isFavourite ? 'Remove from favourites' : 'Add to favourites'
          }
        >
          <Feather
            name="heart"
            size={19}
            color={isFavourite ? COLORS.white : COLORS.forestGreen}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        {/* Cover & Primary Metadata */}
        <View style={styles.heroCard}>
          <View style={styles.coverFrame}>
            {coverUrl ? (
              <Image
                source={{ uri: coverUrl }}
                style={styles.coverImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.coverFallback}>
                <Feather name="book" size={44} color={COLORS.forestGreen} />
                <Text style={styles.coverFallbackText} numberOfLines={3}>
                  {mergedBook.title}
                </Text>
              </View>
            )}
          </View>

          <Text style={styles.bookTitle}>{mergedBook.title}</Text>
          <Text style={styles.bookAuthor}>{authorLabel}</Text>

          <View style={styles.metaPillsRow}>
            {Boolean(publishYearLabel) && (
              <View style={styles.metaPill}>
                <Feather
                  name="calendar"
                  size={13}
                  color={COLORS.forestGreen}
                />
                <Text style={styles.metaPillText}>
                  Published {publishYearLabel}
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={[
                styles.favChip,
                isFavourite && styles.favChipActive,
              ]}
              onPress={() => dispatch(toggleFavourite(mergedBook))}
            >
              <Feather
                name="heart"
                size={13}
                color={isFavourite ? COLORS.white : COLORS.forestGreen}
              />
              <Text
                style={[
                  styles.favChipText,
                  isFavourite && styles.favChipTextActive,
                ]}
              >
                {isFavourite ? 'Saved in Favourites' : 'Add to Favourites'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Online Reading Availability */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionTitleRow}>
            <Feather name="book-open" size={18} color={COLORS.forestGreen} />
            <Text style={styles.sectionTitle}>Online Reading</Text>
            {readingAvailability.mode === 'full' && (
              <View style={styles.fullTag}>
                <Text style={styles.fullTagText}>FULL TEXT</Text>
              </View>
            )}
          </View>

          {isCheckingReader ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={COLORS.forestGreen} />
              <Text style={styles.helperText}>
                Checking full-text reading availability...
              </Text>
            </View>
          ) : readingAvailability.mode !== 'full' ? (
            <View style={styles.unavailableWrap}>
              <View style={styles.unavailableBox}>
                <Feather name="lock" size={17} color={COLORS.secondaryText} />
                <View style={styles.unavailableCopy}>
                  <Text style={styles.unavailableTitle}>
                    Full text is not available for this book
                  </Text>
                  <Text style={styles.helperText}>
                    {readingAvailability.helperText}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.browseReadableBtn}
                activeOpacity={0.85}
                onPress={handleBrowseReadableBooks}
              >
                <Feather name="book-open" size={16} color={COLORS.forestGreen} />
                <Text style={styles.browseReadableText}>
                  Browse Readable Books
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text style={styles.helperText}>
                {readingAvailability.helperText}
              </Text>
              <TouchableOpacity
                style={styles.readButton}
                activeOpacity={0.85}
                onPress={handleOpenReader}
              >
                <Feather name="book-open" size={18} color={COLORS.white} />
                <Text style={styles.readButtonText}>Read Book</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Description & Subjects */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>About This Book</Text>
          {detailsQuery.isLoading ? (
            <ActivityIndicator
              color={COLORS.forestGreen}
              style={{ marginTop: SPACING.sm }}
            />
          ) : detailsQuery.isError && !detailsQuery.data ? (
            <View style={styles.errorRow}>
              <Text style={styles.helperText}>
                Could not load full description from Open Library.
              </Text>
              <TouchableOpacity
                onPress={() => void detailsQuery.refetch()}
                style={styles.inlineRetry}
              >
                <Text style={styles.inlineRetryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Text style={styles.descriptionText}>{descriptionText}</Text>
          )}

          {subjectsList.length > 0 && (
            <View style={styles.subjectsWrap}>
              {subjectsList.map((subject) => (
                <View key={subject} style={styles.subjectChip}>
                  <Text style={styles.subjectChipText}>{subject}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Personal Reading Notes */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionTitleRow}>
            <Feather name="edit-3" size={18} color={COLORS.forestGreen} />
            <Text style={styles.sectionTitle}>Personal Reading Notes</Text>
          </View>

          <TextInput
            style={styles.noteInput}
            placeholder="Write a reflection, favourite quote, or page bookmark..."
            placeholderTextColor={COLORS.secondaryText}
            value={noteInput}
            onChangeText={setNoteInput}
            multiline
            textAlignVertical="top"
          />

          <TouchableOpacity
            style={[
              styles.saveNoteButton,
              !noteInput.trim() && styles.buttonMuted,
            ]}
            disabled={!noteInput.trim()}
            onPress={handleAddNote}
            activeOpacity={0.85}
          >
            <Feather name="plus" size={16} color={COLORS.white} />
            <Text style={styles.saveNoteText}>Save Note</Text>
          </TouchableOpacity>

          {notes.length === 0 ? (
            <Text style={styles.emptyJournalText}>
              No notes saved for this book yet.
            </Text>
          ) : (
            <View style={styles.notesList}>
              {notes.map((note) => (
                <View key={note.id} style={styles.noteItem}>
                  <View style={styles.noteBody}>
                    <Text style={styles.noteText}>{note.text}</Text>
                    <Text style={styles.noteDate}>
                      {new Date(note.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() =>
                      dispatch(
                        deleteBookNote({ bookId: workKey, noteId: note.id })
                      )
                    }
                    hitSlop={8}
                    accessibilityLabel="Delete note"
                  >
                    <Feather
                      name="trash-2"
                      size={16}
                      color={COLORS.secondaryText}
                    />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Personal Photo Attachments */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionTitleRow}>
            <Feather name="camera" size={18} color={COLORS.forestGreen} />
            <Text style={styles.sectionTitle}>Personal Photos</Text>
          </View>
          <Text style={styles.helperText}>
            Attach snapshots of favourite pages, quotes, or reading spots.
          </Text>

          <View style={styles.photoActionsRow}>
            <TouchableOpacity
              style={styles.photoActionBtn}
              onPress={() => void handlePickPhoto('library')}
              disabled={isSavingPhoto}
            >
              <Feather name="image" size={16} color={COLORS.forestGreen} />
              <Text style={styles.photoActionText}>Choose Photo</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.photoActionBtn}
              onPress={() => void handlePickPhoto('camera')}
              disabled={isSavingPhoto}
            >
              <Feather name="camera" size={16} color={COLORS.forestGreen} />
              <Text style={styles.photoActionText}>Take Photo</Text>
            </TouchableOpacity>
          </View>

          {isSavingPhoto && (
            <ActivityIndicator
              color={COLORS.forestGreen}
              style={{ marginTop: SPACING.sm }}
            />
          )}

          {photos.length === 0 ? (
            <Text style={styles.emptyJournalText}>
              No photos attached to this book yet.
            </Text>
          ) : (
            <View style={styles.photosGrid}>
              {photos.map((photo) => (
                <View key={photo.id} style={styles.photoThumbWrap}>
                  <Image
                    source={{ uri: photo.uri }}
                    style={styles.photoThumb}
                    resizeMode="cover"
                  />
                  <TouchableOpacity
                    style={styles.removePhotoBtn}
                    onPress={() => handleDeletePhoto(photo.id, photo.uri)}
                    accessibilityLabel="Remove photo"
                  >
                    <Feather name="x" size={13} color={COLORS.white} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.creamBackground,
    paddingTop: 50,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  circleBtnActive: {
    backgroundColor: COLORS.forestGreen,
    borderColor: COLORS.forestGreen,
  },
  topBarTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.deepGreen,
    flex: 1,
    textAlign: 'center',
    marginHorizontal: SPACING.sm,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xxl,
    gap: SPACING.md,
  },
  heroCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.md,
  },
  coverFrame: {
    width: 170,
    height: 248,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    backgroundColor: COLORS.lightSage,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.md,
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  coverFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  coverFallbackText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    color: COLORS.deepGreen,
    textAlign: 'center',
  },
  bookTitle: {
    ...TYPOGRAPHY.h1,
    fontSize: 24,
    textAlign: 'center',
  },
  bookAuthor: {
    ...TYPOGRAPHY.body,
    color: COLORS.secondaryText,
    marginTop: SPACING.xxs,
    textAlign: 'center',
  },
  metaPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.md,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.creamBackground,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  metaPillText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.mainText,
  },
  favChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.lightSage,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  favChipActive: {
    backgroundColor: COLORS.forestGreen,
    borderColor: COLORS.forestGreen,
  },
  favChipText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.forestGreen,
  },
  favChipTextActive: {
    color: COLORS.white,
  },
  sectionCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.sm,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h2,
    fontSize: 18,
  },
  fullTag: {
    marginLeft: 'auto',
    backgroundColor: COLORS.lightSage,
    paddingHorizontal: SPACING.xs + 2,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  fullTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.forestGreen,
    letterSpacing: 0.6,
  },
  previewTag: {
    marginLeft: 'auto',
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: SPACING.xs + 2,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  previewTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.deepGreen,
    letterSpacing: 0.6,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  helperText: {
    ...TYPOGRAPHY.bodySmall,
    lineHeight: 20,
  },
  unavailableWrap: {
    marginTop: SPACING.xs,
    gap: SPACING.sm,
  },
  unavailableBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    backgroundColor: COLORS.creamBackground,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  browseReadableBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.lightSage,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 44,
  },
  browseReadableText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.forestGreen,
  },
  unavailableCopy: {
    flex: 1,
    gap: 2,
  },
  unavailableTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.mainText,
  },
  readButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.forestGreen,
    borderRadius: RADIUS.md,
    minHeight: 50,
    marginTop: SPACING.md,
    ...SHADOWS.sm,
  },
  previewButton: {
    backgroundColor: COLORS.softGold,
  },
  readButtonText: {
    ...TYPOGRAPHY.button,
  },
  previewButtonText: {
    color: COLORS.deepGreen,
  },
  descriptionText: {
    ...TYPOGRAPHY.body,
    color: COLORS.mainText,
    marginTop: SPACING.xs,
    lineHeight: 22,
  },
  errorRow: {
    marginTop: SPACING.xs,
    gap: SPACING.xs,
  },
  inlineRetry: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.lightSage,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  inlineRetryText: {
    color: COLORS.forestGreen,
    fontWeight: '700',
    fontSize: 13,
  },
  subjectsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginTop: SPACING.md,
  },
  subjectChip: {
    backgroundColor: COLORS.lightSage,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  subjectChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.forestGreen,
  },
  noteInput: {
    backgroundColor: COLORS.creamBackground,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.sm + 2,
    minHeight: 88,
    color: COLORS.mainText,
    fontSize: 14.5,
    marginTop: SPACING.xs,
  },
  saveNoteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.forestGreen,
    borderRadius: RADIUS.md,
    minHeight: 44,
    marginTop: SPACING.sm,
  },
  buttonMuted: {
    opacity: 0.55,
  },
  saveNoteText: {
    ...TYPOGRAPHY.button,
    fontSize: 14,
  },
  emptyJournalText: {
    ...TYPOGRAPHY.caption,
    marginTop: SPACING.md,
    textAlign: 'center',
  },
  notesList: {
    marginTop: SPACING.md,
    gap: SPACING.xs + 2,
  },
  noteItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    backgroundColor: COLORS.creamBackground,
    padding: SPACING.sm + 2,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  noteBody: {
    flex: 1,
  },
  noteText: {
    ...TYPOGRAPHY.body,
    fontSize: 14,
  },
  noteDate: {
    ...TYPOGRAPHY.caption,
    fontSize: 11,
    marginTop: 4,
  },
  photoActionsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  photoActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.lightSage,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    minHeight: 44,
  },
  photoActionText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.forestGreen,
  },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  photoThumbWrap: {
    width: 94,
    height: 94,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  photoThumb: {
    width: '100%',
    height: '100%',
  },
  removePhotoBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(24, 63, 50, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
