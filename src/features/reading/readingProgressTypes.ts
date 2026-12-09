export interface ReadingBookmark {
  charOffset: number;
  progressPercent: number;
  chapterLabel: string;
  updatedAt: string;
}

export interface BookReadingProgress {
  bookId: string;
  title?: string;
  lastCharOffset: number;
  lastProgressPercent: number;
  lastChapterLabel: string;
  lastReadAt: string;
  bookmark: ReadingBookmark | null;
}

export type ReadingProgressMap = Record<string, BookReadingProgress>;
