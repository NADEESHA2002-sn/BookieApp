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
  fetchBookFullText,
  getCharsPerPageForFontSize,
  paginateEbookText,
} from '../../features/books/ebookTextLoader';
import { RootStackParamList } from '../../navigation/navigationTypes';
import {
  COLORS,
  RADIUS,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../../theme/theme';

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
  const { title, author, gutenbergId, iaIdentifier } = route.params;

  const scrollRef = useRef<ScrollView>(null);

  const [fullText, setFullText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorCode, setErrorCode] = useState<
    'unavailable' | 'network' | 'timeout' | null
  >(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const [fontSize, setFontSize] = useState<number>(DEFAULT_FONT_SIZE);
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(0);
  const [retryCount, setRetryCount] = useState<number>(0);

  const loadBook = useCallback(
    async (signal: AbortSignal) => {
      setIsLoading(true);
      setErrorCode(null);
      setErrorMessage('');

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
          setCurrentPageIndex(0);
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

  const charsPerPage = useMemo(
    () => getCharsPerPageForFontSize(fontSize),
    [fontSize]
  );

  const pages = useMemo(
    () => paginateEbookText(fullText, charsPerPage),
    [charsPerPage, fullText]
  );

  const totalPages = pages.length;
  const safePageIndex =
    totalPages > 0 ? Math.min(currentPageIndex, totalPages - 1) : 0;
  const currentPageText = pages[safePageIndex] ?? '';
  const progressPercent =
    totalPages > 0 ? Math.round(((safePageIndex + 1) / totalPages) * 100) : 0;

  const handleGoToPage = (nextIndex: number) => {
    if (nextIndex < 0 || nextIndex >= totalPages) {
      return;
    }
    setCurrentPageIndex(nextIndex);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const handleChangeFontSize = (delta: number) => {
    const nextSize = Math.min(
      MAX_FONT_SIZE,
      Math.max(MIN_FONT_SIZE, fontSize + delta)
    );
    if (nextSize === fontSize || totalPages === 0) {
      return;
    }

    // Preserve approximate reading progress when re-paginating for new font size
    const ratio = safePageIndex / Math.max(1, totalPages);
    const nextPages = paginateEbookText(
      fullText,
      getCharsPerPageForFontSize(nextSize)
    );
    const mappedIndex = Math.min(
      Math.max(0, Math.round(ratio * nextPages.length)),
      Math.max(0, nextPages.length - 1)
    );

    setFontSize(nextSize);
    setCurrentPageIndex(mappedIndex);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const handleChooseAnotherBook = () => {
    navigation.navigate('MainTabs', { screen: 'Books' });
  };

  return (
    <View style={styles.container}>
      {/* Reader Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerBtn}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Back"
        >
          <Feather name="arrow-left" size={20} color={COLORS.deepGreen} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.bookTitle} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.bookAuthor} numberOfLines={1}>
            {author}
          </Text>
        </View>

        {/* Font size controls */}
        <View style={styles.fontControls}>
          <TouchableOpacity
            style={[
              styles.fontBtn,
              fontSize <= MIN_FONT_SIZE && styles.btnDisabled,
            ]}
            onPress={() => handleChangeFontSize(-1)}
            disabled={fontSize <= MIN_FONT_SIZE}
            accessibilityLabel="Decrease font size"
          >
            <Text style={styles.fontBtnLabel}>A-</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.fontBtn,
              fontSize >= MAX_FONT_SIZE && styles.btnDisabled,
            ]}
            onPress={() => handleChangeFontSize(1)}
            disabled={fontSize >= MAX_FONT_SIZE}
            accessibilityLabel="Increase font size"
          >
            <Text style={styles.fontBtnLabel}>A+</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Progress Bar */}
      {!isLoading && !errorCode && totalPages > 0 && (
        <View style={styles.progressBarSection}>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${progressPercent}%` },
              ]}
            />
          </View>
          <View style={styles.progressMetaRow}>
            <Text style={styles.progressText}>
              Page {safePageIndex + 1} of {totalPages}
            </Text>
            <Text style={styles.progressPercent}>{progressPercent}% read</Text>
          </View>
        </View>
      )}

      {/* Main Content */}
      {isLoading ? (
        <View style={styles.stateContainer}>
          <View style={styles.stateCard}>
            <ActivityIndicator size="large" color={COLORS.forestGreen} />
            <Text style={styles.stateTitle}>Opening your book...</Text>
            <Text style={styles.stateText}>
              Preparing readable pages in Bookie&apos;s e-book reader.
            </Text>
          </View>
        </View>
      ) : errorCode === 'unavailable' ? (
        <View style={styles.stateContainer}>
          <View style={styles.stateCard}>
            <View style={styles.stateIconBadge}>
              <Feather name="book" size={26} color={COLORS.forestGreen} />
            </View>
            <Text style={styles.stateTitle}>
              Full text is not available for this book
            </Text>
            <Text style={styles.stateText}>
              This title does not have a legally accessible plain-text edition
              available to read inside Bookie.
            </Text>
            <TouchableOpacity
              style={styles.primaryActionBtn}
              onPress={handleChooseAnotherBook}
            >
              <Feather name="book-open" size={16} color={COLORS.white} />
              <Text style={styles.primaryActionText}>
                Browse Readable Books
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryActionBtn}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.secondaryActionText}>Go Back</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : errorCode ? (
        <View style={styles.stateContainer}>
          <View style={styles.stateCard}>
            <View style={styles.stateIconBadge}>
              <Feather name="wifi-off" size={26} color={COLORS.danger} />
            </View>
            <Text style={styles.stateTitle}>Could not load book text</Text>
            <Text style={styles.stateText}>{errorMessage}</Text>
            <TouchableOpacity
              style={styles.primaryActionBtn}
              onPress={() => setRetryCount((prev) => prev + 1)}
            >
              <Feather name="refresh-cw" size={15} color={COLORS.white} />
              <Text style={styles.primaryActionText}>Try Again</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryActionBtn}
              onPress={handleChooseAnotherBook}
            >
              <Text style={styles.secondaryActionText}>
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
            contentContainerStyle={styles.pageContent}
            showsVerticalScrollIndicator
          >
            <Text
              selectable
              style={[
                styles.readingText,
                {
                  fontSize,
                  lineHeight: Math.round(fontSize * 1.62),
                },
              ]}
            >
              {currentPageText}
            </Text>
          </ScrollView>

          {/* Bottom Page Navigation */}
          <View style={styles.footerControls}>
            <TouchableOpacity
              style={[
                styles.pageNavBtn,
                safePageIndex === 0 && styles.pageNavBtnDisabled,
              ]}
              onPress={() => handleGoToPage(safePageIndex - 1)}
              disabled={safePageIndex === 0}
              activeOpacity={0.85}
            >
              <Feather
                name="chevron-left"
                size={18}
                color={
                  safePageIndex === 0 ? COLORS.secondaryText : COLORS.white
                }
              />
              <Text
                style={[
                  styles.pageNavText,
                  safePageIndex === 0 && styles.pageNavTextDisabled,
                ]}
              >
                Previous
              </Text>
            </TouchableOpacity>

            <View style={styles.pageBadge}>
              <Text style={styles.pageBadgeText}>
                {safePageIndex + 1} / {totalPages}
              </Text>
            </View>

            <TouchableOpacity
              style={[
                styles.pageNavBtn,
                safePageIndex >= totalPages - 1 && styles.pageNavBtnDisabled,
              ]}
              onPress={() => handleGoToPage(safePageIndex + 1)}
              disabled={safePageIndex >= totalPages - 1}
              activeOpacity={0.85}
            >
              <Text
                style={[
                  styles.pageNavText,
                  safePageIndex >= totalPages - 1 && styles.pageNavTextDisabled,
                ]}
              >
                Next
              </Text>
              <Feather
                name="chevron-right"
                size={18}
                color={
                  safePageIndex >= totalPages - 1
                    ? COLORS.secondaryText
                    : COLORS.white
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
    backgroundColor: COLORS.creamBackground,
    paddingTop: 48,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: SPACING.sm,
  },
  headerBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
  },
  bookTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 15,
    color: COLORS.deepGreen,
  },
  bookAuthor: {
    ...TYPOGRAPHY.caption,
    marginTop: 1,
  },
  fontControls: {
    flexDirection: 'row',
    gap: 6,
  },
  fontBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.lightSage,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  btnDisabled: {
    opacity: 0.4,
  },
  fontBtnLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.deepGreen,
  },
  progressBarSection: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xs,
    backgroundColor: COLORS.creamBackground,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.lightSage,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.forestGreen,
    borderRadius: 2,
  },
  progressMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  progressText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.secondaryText,
  },
  progressPercent: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.forestGreen,
  },
  pageScroll: {
    flex: 1,
  },
  pageContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  readingText: {
    fontFamily: READER_SERIF_FONT,
    color: COLORS.mainText,
  },
  footerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm + 2,
    paddingBottom: Platform.OS === 'ios' ? 26 : SPACING.md,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    ...SHADOWS.sm,
  },
  pageNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.forestGreen,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 3,
    borderRadius: RADIUS.pill,
  },
  pageNavBtnDisabled: {
    backgroundColor: COLORS.lightSage,
  },
  pageNavText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 13.5,
  },
  pageNavTextDisabled: {
    color: COLORS.secondaryText,
  },
  pageBadge: {
    backgroundColor: COLORS.creamBackground,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pageBadgeText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.deepGreen,
  },
  stateContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
  },
  stateCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.sm,
    ...SHADOWS.md,
  },
  stateIconBadge: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: COLORS.lightSage,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xxs,
  },
  stateTitle: {
    ...TYPOGRAPHY.h2,
    fontSize: 19,
    textAlign: 'center',
  },
  stateText: {
    ...TYPOGRAPHY.bodySmall,
    textAlign: 'center',
    lineHeight: 20,
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.forestGreen,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.pill,
    marginTop: SPACING.xs,
  },
  primaryActionText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 14,
  },
  secondaryActionBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
  },
  secondaryActionText: {
    color: COLORS.forestGreen,
    fontWeight: '700',
    fontSize: 13.5,
  },
});
