export interface BookNote {
  id: string;
  text: string;
  createdAt: string;
  updatedAt?: string;
}

export interface BookPhoto {
  id: string;
  uri: string;
  createdAt: string;
}

export interface BookJournalEntry {
  notes: BookNote[];
  photos: BookPhoto[];
}

export type BookJournalMap = Record<string, BookJournalEntry>;
