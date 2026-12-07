import assert from 'node:assert/strict';
import test from 'node:test';

import { BOOK_GENRES } from './bookGenres.ts';
import {
  extractBookDescription,
  getBookCoverUrl,
  normalizeWorkKey,
  resolveReadingAvailability,
} from './readingAvailability.ts';

test('normalizes Open Library work keys and cover URLs', () => {
  assert.equal(normalizeWorkKey('OL45804W'), '/works/OL45804W');
  assert.equal(normalizeWorkKey('/works/OL45804W'), '/works/OL45804W');
  assert.equal(normalizeWorkKey('works/OL45804W'), '/works/OL45804W');

  assert.equal(
    getBookCoverUrl(7222246, 'L'),
    'https://covers.openlibrary.org/b/id/7222246-L.jpg'
  );
  assert.equal(getBookCoverUrl(undefined, 'M'), null);
  assert.equal(getBookCoverUrl(-1, 'M'), null);
});

test('extracts Open Library string and object descriptions safely', () => {
  assert.equal(extractBookDescription('A classic tale.'), 'A classic tale.');
  assert.equal(
    extractBookDescription({ value: '  Rich fantasy world. ' }),
    'Rich fantasy world.'
  );
  assert.equal(extractBookDescription(undefined), null);
});

test('resolves public full-text reader with Gutenberg and IA IDs', () => {
  const result = resolveReadingAvailability({
    key: '/works/OL66554W',
    title: 'Pride and Prejudice',
    ebook_access: 'public',
    has_fulltext: true,
    id_project_gutenberg: ['1342'],
    ia: ['bwb_KS-179-237'],
    availability: {
      status: 'open',
      is_readable: true,
      identifier: 'bwb_KS-179-237',
    },
  });

  assert.equal(result.mode, 'full');
  assert.equal(result.label, 'Read Book');
  assert.equal(result.gutenbergId, '1342');
  assert.equal(result.iaIdentifier, 'bwb_KS-179-237');
});

test('never marks borrowable or preview-only editions as full-text readable', () => {
  const result = resolveReadingAvailability({
    key: '/works/OL262758W',
    title: 'The Hobbit',
    ebook_access: 'borrowable',
    ia: ['hobbit00tolk'],
    lending_edition_s: 'OL7353617M',
    availability: {
      status: 'borrow_available',
      is_previewable: true,
      is_readable: false,
      identifier: 'hobbit00tolk',
    },
  });

  assert.equal(result.mode, 'preview');
  assert.equal(result.label, 'Full text is not available for this book');
  assert.equal(result.gutenbergId, null);
});

test('returns unavailable when no online text is available', () => {
  const result = resolveReadingAvailability({
    key: '/works/OL99999W',
    title: 'Print Only Title',
    ebook_access: 'no_ebook',
    has_fulltext: false,
  });

  assert.equal(result.mode, 'unavailable');
  assert.equal(result.label, 'Full text is not available for this book');
  assert.equal(result.gutenbergId, null);
  assert.equal(result.iaIdentifier, null);
});

test('includes all 12 required genre categories', () => {
  assert.equal(BOOK_GENRES.length, 12);
  const labels = BOOK_GENRES.map((g) => g.label);
  assert.deepEqual(labels, [
    'Fiction',
    'Fantasy',
    'Romance',
    'Mystery',
    'Science Fiction',
    'Adventure',
    'Horror',
    'Biography',
    'History',
    'Science',
    'Self-Help',
    "Children's Books",
  ]);
});
