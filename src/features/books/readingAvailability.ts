import type { Book, BookEdition } from './booksTypes';

export type ReadingMode = 'full' | 'preview' | 'unavailable';

export interface ReadingAvailabilityResult {
  mode: ReadingMode;
  gutenbergId: string | null;
  iaIdentifier: string | null;
  editionKey: string | null;
  label: string;
  helperText: string;
}

/**
 * Ensures any Open Library work key has a normalized "/works/OL..." format.
 */
export function normalizeWorkKey(bookId: string): string {
  const trimmed = bookId.trim();
  if (trimmed.startsWith('/works/')) {
    return trimmed;
  }
  if (trimmed.startsWith('works/')) {
    return `/${trimmed}`;
  }
  return `/works/${trimmed.replace(/^\/+/, '')}`;
}

/**
 * Builds an Open Library cover URL or returns null when no cover ID exists.
 */
export function getBookCoverUrl(
  coverId?: number,
  size: 'S' | 'M' | 'L' = 'M'
): string | null {
  if (!coverId || coverId <= 0) {
    return null;
  }
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
}

/**
 * Extracts plain text from an Open Library description field.
 */
export function extractBookDescription(
  description?: string | { value: string }
): string | null {
  if (!description) {
    return null;
  }
  const raw = typeof description === 'string' ? description : description.value;
  const cleaned = raw?.trim();
  return cleaned && cleaned.length > 0 ? cleaned : null;
}

/**
 * Strictly determines whether an Open Library book has legally accessible
 * public full-text reading, is preview/borrow-only, or has no online text.
 * Never bypasses lending or copyright restrictions.
 */
export function resolveReadingAvailability(
  book?: Book | null,
  editions: BookEdition[] = []
): ReadingAvailabilityResult {
  const gutenbergId =
    book?.id_project_gutenberg?.find((id) => Boolean(id && id.trim()))?.trim() ??
    null;

  const iaFromAvailability = book?.availability?.identifier?.trim();
  const iaFromBook = book?.ia?.find((id) => Boolean(id && id.trim()))?.trim();
  const iaFromEditions = editions
    .find((ed) => Boolean(ed.ocaid?.trim()))
    ?.ocaid?.trim();
  const iaIdentifier =
    iaFromAvailability || iaFromBook || iaFromEditions || null;

  const editionKey =
    book?.availability?.openlibrary_edition ||
    book?.lending_edition_s ||
    editions.find((ed) => Boolean(ed.ocaid))?.key ||
    null;

  const availability = book?.availability;
  const ebookAccess = book?.ebook_access;

  const isBorrowRestricted =
    ebookAccess === 'borrowable' ||
    ebookAccess === 'printdisabled' ||
    availability?.status === 'borrow_available' ||
    availability?.status === 'borrow_unavailable';

  // Confirmed public/open full-text edition
  const isConfirmedPublicFullText =
    !isBorrowRestricted &&
    (availability?.status === 'open' ||
      (availability?.is_readable === true && ebookAccess === 'public') ||
      (ebookAccess === 'public' &&
        Boolean(book?.has_fulltext || book?.public_scan_b) &&
        Boolean(gutenbergId || iaIdentifier)) ||
      (Boolean(gutenbergId) && ebookAccess !== 'no_ebook'));

  if (isConfirmedPublicFullText && (gutenbergId || iaIdentifier)) {
    return {
      mode: 'full',
      gutenbergId,
      iaIdentifier,
      editionKey,
      label: 'Read Book',
      helperText: gutenbergId
        ? 'Public-domain full text available via Project Gutenberg & Open Library.'
        : 'Public full-text edition available via Open Library & Internet Archive.',
    };
  }

  // Preview or controlled lending (full text cannot be read freely in-app)
  if (isBorrowRestricted || availability?.is_previewable === true) {
    return {
      mode: 'preview',
      gutenbergId: null,
      iaIdentifier,
      editionKey,
      label: 'Full text is not available for this book',
      helperText:
        'Only a limited preview or Open Library borrowing is available under copyright/lending rules.',
    };
  }

  // No online full text available
  return {
    mode: 'unavailable',
    gutenbergId: null,
    iaIdentifier: null,
    editionKey,
    label: 'Full text is not available for this book',
    helperText:
      'Open Library does not provide a legally accessible full-text edition for this title.',
  };
}
