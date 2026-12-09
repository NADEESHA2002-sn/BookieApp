import assert from 'node:assert/strict';
import test from 'node:test';

import {
  cleanEbookText,
  extractChapterLabelAtOffset,
  getCharsPerPageForFontSize,
  getSectionIndexForCharOffset,
  paginateEbookText,
  splitEbookIntoSections,
} from './ebookTextLoader.ts';

test('strips Project Gutenberg boilerplate header and footer cleanly', () => {
  const raw =
    '\uFEFFHeader license blurb\r\n*** START OF THE PROJECT GUTENBERG EBOOK PRIDE ***\r\n\r\nChapter 1\r\n\r\n\r\nIt is a truth universally acknowledged.\r\n*** END OF THE PROJECT GUTENBERG EBOOK PRIDE ***\r\nFooter license blurb';

  const cleaned = cleanEbookText(raw);
  assert.equal(
    cleaned,
    'Chapter 1\n\nIt is a truth universally acknowledged.'
  );
});

test('paginates text cleanly without cutting words and preserves all content', () => {
  const paragraph =
    'It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife. ';
  const sample = `${paragraph.repeat(12)}\n\n${paragraph.repeat(12)}`;

  const pages = paginateEbookText(sample, 450);
  assert.ok(pages.length >= 4);
  for (const page of pages) {
    assert.ok(page.length > 0);
    // Ensure no page starts or ends with whitespace
    assert.equal(page, page.trim());
  }
  const reconstructed = pages.join(' ').replace(/\s+/g, ' ');
  const expected = sample.replace(/\s+/g, ' ').trim();
  assert.equal(reconstructed, expected);
});

test('adjusts characters per page monotonically for font sizes', () => {
  assert.ok(
    getCharsPerPageForFontSize(14) > getCharsPerPageForFontSize(18)
  );
  assert.ok(
    getCharsPerPageForFontSize(18) > getCharsPerPageForFontSize(22)
  );
});

test('extracts active chapter label and restores section index across font sizes', () => {
  const chapter1 =
    'CHAPTER I\n\n' +
    'It is a truth universally acknowledged that a single man in possession of a good fortune must be in want of a wife. '.repeat(
      14
    );
  const chapter2 =
    '\n\nCHAPTER II\n\n' +
    'Mr. Bennet was among the earliest of those who waited on Mr. Bingley. '.repeat(
      14
    );
  const book = chapter1 + chapter2;

  const sectionsSmallFont = splitEbookIntoSections(book, 1350);
  const sectionsLargeFont = splitEbookIntoSections(book, 720);

  const ch2Offset = book.indexOf('CHAPTER II') + 40;
  assert.equal(extractChapterLabelAtOffset(book, 10), 'CHAPTER I');
  assert.equal(extractChapterLabelAtOffset(book, ch2Offset), 'CHAPTER II');

  const idxSmall = getSectionIndexForCharOffset(sectionsSmallFont, ch2Offset);
  const idxLarge = getSectionIndexForCharOffset(sectionsLargeFont, ch2Offset);
  assert.ok(
    sectionsSmallFont[idxSmall].startOffset <= ch2Offset &&
      ch2Offset < sectionsSmallFont[idxSmall].endOffset
  );
  assert.ok(
    sectionsLargeFont[idxLarge].startOffset <= ch2Offset &&
      ch2Offset < sectionsLargeFont[idxLarge].endOffset
  );
});
