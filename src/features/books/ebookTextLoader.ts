const FETCH_TIMEOUT_MS = 12_000;

export class EbookLoadError extends Error {
  readonly code: 'unavailable' | 'network' | 'timeout';

  constructor(
    message: string,
    code: 'unavailable' | 'network' | 'timeout' = 'network'
  ) {
    super(message);
    this.name = 'EbookLoadError';
    this.code = code;
  }
}

/**
 * Strips Project Gutenberg boilerplate header/footer markers and normalizes spacing
 * so reading begins cleanly at the book content.
 */
export function cleanEbookText(raw: string): string {
  if (!raw || !raw.trim()) {
    return '';
  }

  let text = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // Remove UTF-8 BOM if present
  if (text.charCodeAt(0) === 0xfeff) {
    text = text.slice(1);
  }

  const startMatch = text.match(/\*\*\*\s*START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*\*\*\*/i);
  if (startMatch && startMatch.index !== undefined) {
    text = text.slice(startMatch.index + startMatch[0].length);
  }

  const endMatch = text.match(/\*\*\*\s*END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*\*\*\*/i);
  if (endMatch && endMatch.index !== undefined) {
    text = text.slice(0, endMatch.index);
  }

  // Collapse excessive blank lines while preserving paragraph breaks
  text = text.replace(/\n{3,}/g, '\n\n').trim();

  return text;
}

/**
 * Calculates target characters per page from the current reading font size.
 */
export function getCharsPerPageForFontSize(fontSize: number): number {
  if (fontSize <= 15) return 1650;
  if (fontSize <= 17) return 1350;
  if (fontSize <= 19) return 1100;
  if (fontSize <= 21) return 880;
  return 720;
}

export interface EbookSection {
  text: string;
  startOffset: number;
  endOffset: number;
}

/**
 * Splits continuous book text into readable sections with character offsets,
 * preserving paragraph and word boundaries.
 */
export function splitEbookIntoSections(
  text: string,
  charsPerSection: number = 1350
): EbookSection[] {
  const cleaned = text.trim();
  if (!cleaned) {
    return [];
  }

  const targetSize = Math.max(300, charsPerSection);
  const sections: EbookSection[] = [];
  let cursor = 0;

  while (cursor < cleaned.length) {
    if (cursor + targetSize >= cleaned.length) {
      const tail = cleaned.slice(cursor).trim();
      if (tail) {
        sections.push({
          text: tail,
          startOffset: cursor,
          endOffset: cleaned.length,
        });
      }
      break;
    }

    const windowEnd = cursor + targetSize;
    const minBreak = cursor + Math.floor(targetSize * 0.55);

    // Prefer splitting at a paragraph boundary, then sentence, then whitespace
    let splitAt = cleaned.lastIndexOf('\n\n', windowEnd);
    if (splitAt < minBreak) {
      splitAt = cleaned.lastIndexOf('\n', windowEnd);
    }
    if (splitAt < minBreak) {
      splitAt = cleaned.lastIndexOf('. ', windowEnd);
      if (splitAt >= minBreak) {
        splitAt += 1;
      }
    }
    if (splitAt < minBreak) {
      splitAt = cleaned.lastIndexOf(' ', windowEnd);
    }
    if (splitAt <= cursor) {
      splitAt = windowEnd;
    }

    const chunk = cleaned.slice(cursor, splitAt).trim();
    if (chunk) {
      sections.push({
        text: chunk,
        startOffset: cursor,
        endOffset: splitAt,
      });
    }
    cursor = splitAt;
    while (cursor < cleaned.length && /\s/.test(cleaned[cursor])) {
      cursor++;
    }
  }

  return sections;
}

/**
 * Splits book text into pages along paragraph or word boundaries without breaking words.
 */
export function paginateEbookText(
  text: string,
  charsPerPage: number = 1350
): string[] {
  return splitEbookIntoSections(text, charsPerPage).map((s) => s.text);
}

/**
 * Maps a saved character offset back to the section containing that text position.
 */
export function getSectionIndexForCharOffset(
  sections: EbookSection[],
  charOffset: number
): number {
  if (sections.length === 0 || charOffset <= 0) {
    return 0;
  }

  const found = sections.findIndex(
    (s) => charOffset >= s.startOffset && charOffset < s.endOffset
  );
  if (found !== -1) {
    return found;
  }

  return charOffset >= sections[sections.length - 1].startOffset
    ? sections.length - 1
    : 0;
}

const CHAPTER_HEADING_REGEX =
  /^(?:CHAPTER|Chapter|BOOK|Book|PART|Part|ACT|Act|LETTER|Letter|PROLOGUE|Prologue|EPILOGUE|Epilogue|PREFACE|Preface|INTRODUCTION|Introduction)(?:\s+[IVXLCDM\d]+)?(?:[^\n]{0,40})$/gm;

/**
 * Detects the active chapter or section heading at or before a character offset.
 */
export function extractChapterLabelAtOffset(
  fullText: string,
  charOffset: number
): string {
  if (!fullText) {
    return 'Opening';
  }
  const sliceEnd = Math.min(fullText.length, Math.max(0, charOffset) + 180);
  const slice = fullText.slice(0, sliceEnd);

  let lastHeading = '';
  CHAPTER_HEADING_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = CHAPTER_HEADING_REGEX.exec(slice)) !== null) {
    const candidate = match[0].replace(/\s+/g, ' ').trim();
    if (candidate.length >= 3 && candidate.length <= 48) {
      lastHeading = candidate;
    }
  }

  if (!lastHeading) {
    return 'Opening';
  }
  return lastHeading.length > 36
    ? `${lastHeading.slice(0, 35).trimEnd()}…`
    : lastHeading;
}

async function fetchWithTimeout(
  url: string,
  timeoutMs: number = FETCH_TIMEOUT_MS,
  externalSignal?: AbortSignal
): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener('abort', onExternalAbort);

  try {
    return await fetch(url, { signal: controller.signal });
  } catch (err) {
    if (controller.signal.aborted && !externalSignal?.aborted) {
      throw new EbookLoadError(
        'Loading the book took too long. Please try again.',
        'timeout'
      );
    }
    throw err;
  } finally {
    clearTimeout(timeout);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

async function tryFetchGutenbergText(
  gutenbergId: string,
  signal?: AbortSignal
): Promise<string | null> {
  const candidates = [
    `https://www.gutenberg.org/cache/epub/${encodeURIComponent(gutenbergId)}/pg${encodeURIComponent(gutenbergId)}.txt`,
    `https://www.gutenberg.org/ebooks/${encodeURIComponent(gutenbergId)}.txt.utf-8`,
  ];

  for (const url of candidates) {
    try {
      const res = await fetchWithTimeout(url, FETCH_TIMEOUT_MS, signal);
      if (!res.ok) {
        continue;
      }
      const raw = await res.text();
      const cleaned = cleanEbookText(raw);
      if (cleaned.length > 200) {
        return cleaned;
      }
    } catch (err) {
      if (signal?.aborted) {
        throw err;
      }
    }
  }

  return null;
}

interface ArchiveFileEntry {
  name?: string;
  format?: string;
}

async function tryFetchArchiveText(
  iaIdentifier: string,
  signal?: AbortSignal
): Promise<string | null> {
  try {
    const metaUrl = `https://archive.org/metadata/${encodeURIComponent(iaIdentifier)}/files`;
    const metaRes = await fetchWithTimeout(metaUrl, 10_000, signal);
    if (!metaRes.ok) {
      return null;
    }

    const metaJson = (await metaRes.json()) as { result?: ArchiveFileEntry[] };
    const files = metaJson?.result ?? [];
    const txtEntry =
      files.find((f) => f.format === 'DjVuTXT' && f.name) ??
      files.find((f) => f.name?.toLowerCase().endsWith('_djvu.txt')) ??
      files.find((f) => f.name?.toLowerCase().endsWith('.txt'));

    if (!txtEntry?.name) {
      return null;
    }

    const encodedFile = txtEntry.name
      .split('/')
      .map((seg) => encodeURIComponent(seg))
      .join('/');
    const downloadUrl = `https://archive.org/download/${encodeURIComponent(iaIdentifier)}/${encodedFile}`;

    const textRes = await fetchWithTimeout(downloadUrl, FETCH_TIMEOUT_MS, signal);
    if (!textRes.ok) {
      return null;
    }

    const raw = await textRes.text();
    const cleaned = cleanEbookText(raw);
    return cleaned.length > 200 ? cleaned : null;
  } catch (err) {
    if (signal?.aborted) {
      throw err;
    }
    return null;
  }
}

/**
 * Fetches full public-domain text for a book from Project Gutenberg or
 * Internet Archive plain-text editions with strict timeout guards.
 */
export async function fetchBookFullText(params: {
  gutenbergId?: string | null;
  iaIdentifier?: string | null;
  signal?: AbortSignal;
}): Promise<string> {
  const { gutenbergId, iaIdentifier, signal } = params;

  if (!gutenbergId && !iaIdentifier) {
    throw new EbookLoadError(
      'Full text is not available for this book.',
      'unavailable'
    );
  }

  if (gutenbergId) {
    const pgText = await tryFetchGutenbergText(gutenbergId, signal);
    if (pgText) {
      return pgText;
    }
  }

  if (iaIdentifier) {
    const iaText = await tryFetchArchiveText(iaIdentifier, signal);
    if (iaText) {
      return iaText;
    }
  }

  throw new EbookLoadError(
    'Full text is not available for this book.',
    'unavailable'
  );
}
