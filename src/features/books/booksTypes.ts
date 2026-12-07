export type EbookAccess =
  | 'public'
  | 'borrowable'
  | 'printdisabled'
  | 'no_ebook';

export interface BookAvailability {
  status?: string;
  available_to_browse?: boolean;
  available_to_borrow?: boolean;
  available_to_waitlist?: boolean;
  is_readable?: boolean;
  is_lendable?: boolean;
  is_previewable?: boolean;
  identifier?: string;
  openlibrary_work?: string;
  openlibrary_edition?: string;
}

export interface Book {
  key: string;
  title: string;
  author_name?: string[];
  cover_i?: number;
  first_publish_year?: number;
  subject?: string[];
  ia?: string[];
  id_project_gutenberg?: string[];
  has_fulltext?: boolean;
  public_scan_b?: boolean;
  ebook_access?: EbookAccess;
  lending_edition_s?: string;
  availability?: BookAvailability;
}

export interface BookDetails {
  key: string;
  title: string;
  description?:
    | string
    | {
        value: string;
      };
  covers?: number[];
  subjects?: string[];
  first_publish_date?: string;
  authors?: {
    author: {
      key: string;
    };
  }[];
}

export interface BookEdition {
  key: string;
  title?: string;
  ocaid?: string;
  publish_date?: string;
  publishers?: string[];
  number_of_pages?: number;
  covers?: number[];
}

export interface AuthorDetails {
  key: string;
  name?: string;
}

export interface SearchBooksParams {
  query: string;
  page?: number;
  limit?: number;
  sort?: 'relevance' | 'new' | 'editions' | 'rating' | 'random';
}

export interface SearchBooksResponse {
  numFound: number;
  start: number;
  docs: Book[];
}

export interface SubjectBooksParams {
  subject: string;
  limit?: number;
  offset?: number;
}

export interface SubjectBooksResponse {
  name: string;
  workCount: number;
  books: Book[];
}
