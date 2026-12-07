export interface GenreOption {
  id: string;
  label: string;
  subjectSlug: string;
  icon:
    | 'book'
    | 'compass'
    | 'heart'
    | 'search'
    | 'cpu'
    | 'map'
    | 'moon'
    | 'user'
    | 'clock'
    | 'aperture'
    | 'sun'
    | 'smile';
}

export const BOOK_GENRES: readonly GenreOption[] = [
  { id: 'fiction', label: 'Fiction', subjectSlug: 'fiction', icon: 'book' },
  { id: 'fantasy', label: 'Fantasy', subjectSlug: 'fantasy', icon: 'compass' },
  { id: 'romance', label: 'Romance', subjectSlug: 'romance', icon: 'heart' },
  { id: 'mystery', label: 'Mystery', subjectSlug: 'mystery', icon: 'search' },
  {
    id: 'science-fiction',
    label: 'Science Fiction',
    subjectSlug: 'science_fiction',
    icon: 'cpu',
  },
  { id: 'adventure', label: 'Adventure', subjectSlug: 'adventure', icon: 'map' },
  { id: 'horror', label: 'Horror', subjectSlug: 'horror', icon: 'moon' },
  {
    id: 'biography',
    label: 'Biography',
    subjectSlug: 'biography',
    icon: 'user',
  },
  { id: 'history', label: 'History', subjectSlug: 'history', icon: 'clock' },
  { id: 'science', label: 'Science', subjectSlug: 'science', icon: 'aperture' },
  {
    id: 'self-help',
    label: 'Self-Help',
    subjectSlug: 'self-help',
    icon: 'sun',
  },
  {
    id: 'childrens-books',
    label: "Children's Books",
    subjectSlug: 'children',
    icon: 'smile',
  },
] as const;
