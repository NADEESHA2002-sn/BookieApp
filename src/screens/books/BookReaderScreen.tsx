import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import {
  EbookLoadError,
  extractChapterLabelAtOffset,
  fetchBookFullText,
  getCharsPerPageForFontSize,
  getSectionIndexForCharOffset,
  splitEbookIntoSections,
} from '../../features/books/ebookTextLoader';
import { normalizeWorkKey } from '../../features/books/readingAvailability';
import {
  removeReadingBookmark,
  saveLastReadingPosition,
  saveReadingBookmark,
} from '../../features/reading/readingProgressSlice';
import { useAppDispatch, useAppSelector } from '../../hooks/reduxHooks';
import { useAppTheme } from '../../hooks/useAppTheme';
import { RootStackParamList } from '../../navigation/navigationTypes';

const MIN_FONT_SIZE = 14;
const MAX_FONT_SIZE = 24;
const DEFAULT_FONT_SIZE = 17;

const READER_SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, serif',
});

type Props = NativeStackScreenProps<RootStackParamList, 'BookReader'>;

export default function BookReaderScreen({ route, navigation }: Props) {
  const { bookId, title, author, gutenbergId, iaIdentifier, initialCharOffset } =
    route.params;
  const workKey = normalizeWorkKey(bookId);

  const dispatch = useAppDispatch();
  const { colors, radius, shadows, spacing, typography } = useAppTheme();

  const savedProgress = useAppSelector(
    (state) => state.readingProgress.byBookId[workKey]
  );

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const initialRestoreAppliedRef = useRef(false);

  const [fullText, setFullText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorCode, setErrorCode] = useState<
    'unavailable' | 'network' | 'timeout' | null
  >(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const [fontSize, setFontSize] = useState<number>(DEFAULT_FONT_SIZE);
  const [currentSectionIndex, setCurrentSectionIndex] = useState<number>(0);
  const [retryCount, setRetryCount] = useState<number>(0);

  const loadBook = useCallback(
    async (signal: AbortSignal) => {
      setIsLoading(true);
      setErrorCode(null);
      setErrorMessage('');
      initialRestoreAppliedRef.current = false;

      try {
        const text = await fetchBookFullText({
          gutenbergId,
          iaIdentifier,
          signal,
        });

        if (signal.aborted) {
          return;
        }

        if (!text.trim()) {
          setErrorCode('unavailable');
          setErrorMessage('Full text is not available for this book.');
          setFullText('');
        } else {
          setFullText(text);
        }
      } catch (err) {
        if (signal.aborted) {
          return;
        }

        if (err instanceof EbookLoadError) {
          setErrorCode(err.code);
          setErrorMessage(err.message);
        } else {
          setErrorCode('network');
          setErrorMessage(
            'Unable to load the book right now. Please check your connection and try again.'
          );
        }
      } finally {
        if (!signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [gutenbergId, iaIdentifier]
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadBook(controller.signal);

    return () => {
      controller.abort();
    };
  }, [loadBook, retryCount]);

  const charsPerSection = useMemo(
    () => getCharsPerPageForFontSize(fontSize),
    [fontSize]
  );

  const sections = useMemo(
    () => splitEbookIntoSections(fullText, charsPerSection),
    [charsPerSection, fullText]
  );

  // Restore saved character offset (or explicit initialCharOffset) once text loads
  useEffect(() => {
    if (sections.length === 0 || initialRestoreAppliedRef.current) {
      return;
    }
    const targetOffset =
      initialCharOffset !== undefined
        ? initialCharOffset
        : savedProgress?.lastCharOffset ?? 0;
    const restoredIndex = getSectionIndexForCharOffset(sections, targetOffset);
    setCurrentSectionIndex(restoredIndex);
    initialRestoreAppliedRef.current = true;
  }, [initialCharOffset, savedProgress?.lastCharOffset, sections]);

  const totalSections = sections.length;
  const safeSectionIndex =
    totalSections > 0 ? Math.min(currentSectionIndex, totalSections - 1) : 0;
  const currentSection = sections[safeSectionIndex];
  const currentText = currentSection?.text ?? '';
  const currentCharOffset = currentSection?.startOffset ?? 0;

  const progressPercent =
    totalSections > 0
      ? Math.round(((safeSectionIndex + 1) / totalSections) * 100)
      : 0;

  const activeChapterLabel = useMemo(
    () => extractChapterLabelAtOffset(fullText, currentCharOffset),
    [currentCharOffset, fullText]
  );

  // Persist last-read chapter and text position automatically
  useEffect(() => {
    if (!fullText || totalSections === 0 || !initialRestoreAppliedRef.current) {
      return;
    }

    dispatch(
      saveLastReadingPosition({
        bookId: workKey,
        title,
        charOffset: currentCharOffset,
        progressPercent,
        chapterLabel: activeChapterLabel,
      })
    );
  }, [
    activeChapterLabel,
    currentCharOffset,
    dispatch,
    fullText,
    progressPercent,
    title,
    totalSections,
    workKey,
  ]);

  const bookmark = savedProgress?.bookmark ?? null;
  const bookmarkSectionIndex = useMemo(
    () =>
      bookmark
        ? getSectionIndexForCharOffset(sections, bookmark.charOffset)
        : -1,
    [bookmark, sections]
  );
  const isBookmarkAtCurrentPosition =
    bookmark !== null && bookmarkSectionIndex === safeSectionIndex;

  const handleGoToSection = (nextIndex: number) => {
    if (nextIndex < 0 || nextIndex >= totalSections) {
      return;
    }
    setCurrentSectionIndex(nextIndex);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const handleChangeFontSize = (delta: number) => {
    const nextSize = Math.min(
      MAX_FONT_SIZE,
      Math.max(MIN_FONT_SIZE, fontSize + delta)
    );
    if (nextSize === fontSize || totalSections === 0) {
      return;
    }

    const nextSections = splitEbookIntoSections(
      fullText,
      getCharsPerPageForFontSize(nextSize)
    );
    const mappedIndex = getSectionIndexForCharOffset(
      nextSections,
      currentCharOffset
    );

    setFontSize(nextSize);
    setCurrentSectionIndex(mappedIndex);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const handleSaveOrUpdateBookmark = () => {
    if (!fullText || totalSections === 0) {
      return;
    }
    dispatch(
      saveReadingBookmark({
        bookId: workKey,
        title,
        charOffset: currentCharOffset,
        progressPercent,
        chapterLabel: activeChapterLabel,
      })
    );
  };

  const handleRemoveBookmark = () => {
    dispatch(removeReadingBookmark({ bookId: workKey }));
  };

  const handleJumpToBookmark = () => {
    if (bookmarkSectionIndex >= 0) {
      handleGoToSection(bookmarkSectionIndex);
    }
  };

  const handleChooseAnotherBook = () => {
    navigation.navigate('MainTabs', { screen: 'Books' });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Reader Header */}
      <View
        style={[
          styles.header,
          {
            borderBottomColor: colors.border,
            paddingHorizontal: spacing.md,
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.headerBtn,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.pill,
            },
          ]}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Back"
        >
          <Feather name="arrow-left" size={20} color={colors.heading} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text
            style={[typography.h3, { fontSize: 15, color: colors.heading }]}
            numberOfLines={1}
          >
            {title}
          </Text>
          <Text
            style={[
              typography.caption,
              { color: colors.secondaryText, marginTop: 1 },
            ]}
            numberOfLines={1}
          >
            {author}
          </Text>
        </View>

        {/* Font size controls */}
        <View style={styles.fontControls}>
          <TouchableOpacity
            style={[
              styles.fontBtn,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
                borderRadius: radius.sm,
              },
              fontSize <= MIN_FONT_SIZE && styles.btnDisabled,
            ]}
            onPress={() => handleChangeFontSize(-1)}
            disabled={fontSize <= MIN_FONT_SIZE}
            accessibilityLabel="Decrease font size"
          >
            <Text style={[styles.fontBtnLabel, { color: colors.heading }]}>
              A-
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.fontBtn,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
                borderRadius: radius.sm,
              },
              fontSize >= MAX_FONT_SIZE && styles.btnDisabled,
            ]}
            onPress={() => handleChangeFontSize(1)}
            disabled={fontSize >= MAX_FONT_SIZE}
            accessibilityLabel="Increase font size"
          >
            <Text style={[styles.fontBtnLabel, { color: colors.heading }]}>
              A+
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Progress & Bookmark Bar */}
      {!isLoading && !errorCode && totalSections > 0 && (
        <View
          style={[
            styles.progressBarSection,
            {
              paddingHorizontal: spacing.lg,
              backgroundColor: colors.background,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.progressTrack,
              { backgroundColor: colors.surfaceElevated },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  width: `${progressPercent}%`,
                  backgroundColor: colors.forestGreen,
                },
              ]}
            />
          </View>

          <View style={styles.progressMetaRow}>
            <Text
              style={[styles.progressText, { color: colors.secondaryText }]}
              numberOfLines={1}
            >
              {activeChapterLabel} · Section {safeSectionIndex + 1} of{' '}
              {totalSections}
            </Text>
            <Text
              style={[styles.progressPercent, { color: colors.forestGreen }]}
            >
              {progressPercent}% read
            </Text>
          </View>

          {/* Bookmark controls */}
          <View style={styles.bookmarkRow}>
            <TouchableOpacity
              style={[
                styles.bookmarkActionBtn,
                {
                  backgroundColor: isBookmarkAtCurrentPosition
                    ? colors.forestGreen
                    : colors.surfaceElevated,
                  borderColor: isBookmarkAtCurrentPosition
                    ? colors.forestGreen
                    : colors.border,
                  borderRadius: radius.pill,
                },
              ]}
              onPress={handleSaveOrUpdateBookmark}
              activeOpacity={0.85}
            >
              <Feather
                name="bookmark"
                size={13}
                color={
                  isBookmarkAtCurrentPosition
                    ? colors.onPrimary
                    : colors.forestGreen
                }
              />
              <Text
                style={[
                  styles.bookmarkActionText,
                  {
                    color: isBookmarkAtCurrentPosition
                      ? colors.onPrimary
                      : colors.forestGreen,
                  },
                ]}
              >
                {bookmark === null
                  ? 'Save Bookmark'
                  : isBookmarkAtCurrentPosition
                  ? 'Bookmarked Here'
                  : 'Update Bookmark'}
              </Text>
            </TouchableOpacity>

            {bookmark !== null && !isBookmarkAtCurrentPosition && (
              <TouchableOpacity
                style={[
                  styles.bookmarkSecondaryBtn,
                  {
                    backgroundColor: colors.accentSoft,
                    borderColor: colors.accent,
                    borderRadius: radius.pill,
                  },
                ]}
                onPress={handleJumpToBookmark}
              >
                <Text
                  style={[styles.bookmarkActionText, { color: colors.heading }]}
                >
                  Jump ({bookmark.progressPercent}%)
                </Text>
              </TouchableOpacity>
            )}

            {bookmark !== null && (
              <TouchableOpacity
                style={[
                  styles.removeBookmarkBtn,
                  {
                    backgroundColor: colors.dangerLight,
                    borderRadius: radius.pill,
                  },
                ]}
                onPress={handleRemoveBookmark}
                accessibilityLabel="Remove bookmark"
              >
                <Feather name="trash-2" size={13} color={colors.danger} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {/* Main Content */}
      {isLoading ? (
        <View
          style={[styles.stateContainer, { paddingHorizontal: spacing.lg }]}
        >
          <View
            style={[
              styles.stateCard,
              {
                backgroundColor: colors.surface,
                borderRadius: radius.xl,
                padding: spacing.xl,
                borderColor: colors.border,
                ...shadows.md,
              },
            ]}
          >
            <ActivityIndicator size="large" color={colors.forestGreen} />
            <Text style={[styles.stateTitle, { color: colors.heading }]}>
              Opening your book...
            </Text>
            <Text style={[styles.stateText, { color: colors.secondaryText }]}>
              Preparing readable text in Bookie&apos;s e-book reader.
            </Text>
          </View>
        </View>
      ) : errorCode === 'unavailable' ? (
        <View
          style={[styles.stateContainer, { paddingHorizontal: spacing.lg }]}
        >
          <View
            style={[
              styles.stateCard,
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
                styles.stateIconBadge,
                { backgroundColor: colors.surfaceElevated },
              ]}
            >
              <Feather name="book" size={26} color={colors.forestGreen} />
            </View>
            <Text style={[styles.stateTitle, { color: colors.heading }]}>
              Full text is not available for this book
            </Text>
            <Text style={[styles.stateText, { color: colors.secondaryText }]}>
              This title does not have a legally accessible plain-text edition
              available to read inside Bookie.
            </Text>
            <TouchableOpacity
              style={[
                styles.primaryActionBtn,
                {
                  backgroundColor: colors.forestGreen,
                  borderRadius: radius.pill,
                },
              ]}
              onPress={handleChooseAnotherBook}
            >
              <Feather name="book-open" size={16} color={colors.onPrimary} />
              <Text
                style={[styles.primaryActionText, { color: colors.onPrimary }]}
              >
                Browse Readable Books
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryActionBtn}
              onPress={() => navigation.goBack()}
            >
              <Text
                style={[
                  styles.secondaryActionText,
                  { color: colors.forestGreen },
                ]}
              >
                Go Back
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : errorCode ? (
        <View
          style={[styles.stateContainer, { paddingHorizontal: spacing.lg }]}
        >
          <View
            style={[
              styles.stateCard,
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
                styles.stateIconBadge,
                { backgroundColor: colors.dangerLight },
              ]}
            >
              <Feather name="wifi-off" size={26} color={colors.danger} />
            </View>
            <Text style={[styles.stateTitle, { color: colors.heading }]}>
              Could not load book text
            </Text>
            <Text style={[styles.stateText, { color: colors.secondaryText }]}>
              {errorMessage}
            </Text>
            <TouchableOpacity
              style={[
                styles.primaryActionBtn,
                {
                  backgroundColor: colors.forestGreen,
                  borderRadius: radius.pill,
                },
              ]}
              onPress={() => setRetryCount((prev) => prev + 1)}
            >
              <Feather name="refresh-cw" size={15} color={colors.onPrimary} />
              <Text
                style={[styles.primaryActionText, { color: colors.onPrimary }]}
              >
                Try Again
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryActionBtn}
              onPress={handleChooseAnotherBook}
            >
              <Text
                style={[
                  styles.secondaryActionText,
                  { color: colors.forestGreen },
                ]}
              >
                Browse Readable Books
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <>
          <ScrollView
            ref={scrollRef}
            style={styles.pageScroll}
            contentContainerStyle={{
              paddingHorizontal: spacing.lg,
              paddingTop: spacing.md,
              paddingBottom: spacing.xl,
            }}
            showsVerticalScrollIndicator
          >
            <Text
              selectable
              style={[
                styles.readingText,
                {
                  color: colors.text,
                  fontSize,
                  lineHeight: Math.round(fontSize * 1.62),
                },
              ]}
            >
              {currentText}
            </Text>
          </ScrollView>

          {/* Bottom Section Controls */}
          <View
            style={[
              styles.footerControls,
              {
                paddingHorizontal: spacing.lg,
                backgroundColor: colors.surface,
                borderTopColor: colors.border,
                ...shadows.sm,
              },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.pageNavBtn,
                {
                  backgroundColor:
                    safeSectionIndex === 0
                      ? colors.surfaceElevated
                      : colors.forestGreen,
                  borderRadius: radius.pill,
                },
              ]}
              onPress={() => handleGoToSection(safeSectionIndex - 1)}
              disabled={safeSectionIndex === 0}
              activeOpacity={0.85}
            >
              <Feather
                name="chevron-left"
                size={18}
                color={
                  safeSectionIndex === 0
                    ? colors.secondaryText
                    : colors.onPrimary
                }
              />
              <Text
                style={[
                  styles.pageNavText,
                  {
                    color:
                      safeSectionIndex === 0
                        ? colors.secondaryText
                        : colors.onPrimary,
                  },
                ]}
              >
                Previous
              </Text>
            </TouchableOpacity>

            <View
              style={[
                styles.pageBadge,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  borderRadius: radius.pill,
                },
              ]}
            >
              <Text style={[styles.pageBadgeText, { color: colors.heading }]}>
                {progressPercent}%
              </Text>
            </View>

            <TouchableOpacity
              style={[
                styles.pageNavBtn,
                {
                  backgroundColor:
                    safeSectionIndex >= totalSections - 1
                      ? colors.surfaceElevated
                      : colors.forestGreen,
                  borderRadius: radius.pill,
                },
              ]}
              onPress={() => handleGoToSection(safeSectionIndex + 1)}
              disabled={safeSectionIndex >= totalSections - 1}
              activeOpacity={0.85}
            >
              <Text
                style={[
                  styles.pageNavText,
                  {
                    color:
                      safeSectionIndex >= totalSections - 1
                        ? colors.secondaryText
                        : colors.onPrimary,
                  },
                ]}
              >
                Next
              </Text>
              <Feather
                name="chevron-right"
                size={18}
                color={
                  safeSectionIndex >= totalSections - 1
                    ? colors.secondaryText
                    : colors.onPrimary
                }
              />
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 48,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  headerBtn: {
    width: 38,
    height: 38,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
  },
  fontControls: {
    flexDirection: 'row',
    gap: 6,
  },
  fontBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderWidth: 1,
  },
  btnDisabled: {
    opacity: 0.4,
  },
  fontBtnLabel: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  progressBarSection: {
    paddingTop: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
    gap: 8,
  },
  progressText: {
    flex: 1,
    fontSize: 11.5,
    fontWeight: '600',
  },
  progressPercent: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  bookmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  bookmarkActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
  },
  bookmarkSecondaryBtn: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderWidth: 1,
  },
  bookmarkActionText: {
    fontSize: 12,
    fontWeight: '700',
  },
  removeBookmarkBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageScroll: {
    flex: 1,
  },
  readingText: {
    fontFamily: READER_SERIF_FONT,
  },
  footerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingBottom: Platform.OS === 'ios' ? 26 : 16,
    borderTopWidth: 1,
  },
  pageNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  pageNavText: {
    fontWeight: '700',
    fontSize: 13.5,
  },
  pageBadge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderWidth: 1,
  },
  pageBadgeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  stateContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  stateCard: {
    alignItems: 'center',
    borderWidth: 1,
    gap: 12,
  },
  stateIconBadge: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  stateTitle: {
    fontSize: 19,
    fontWeight: '700',
    textAlign: 'center',
  },
  stateText: {
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 20,
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 22,
    paddingVertical: 12,
    marginTop: 6,
  },
  primaryActionText: {
    fontWeight: '700',
    fontSize: 14,
  },
  secondaryActionBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  secondaryActionText: {
    fontWeight: '700',
    fontSize: 13.5,
  },
});
