
export interface Book {
  key: string;
  title: string;
  author_name?: string[];
  cover_i?: number;
  first_publish_year?: number;
}

export interface BookDetails {
  key: string;
  title: string;
  description?: string | {
    value: string;
  };
  covers?: number[];
  authors?: {
    author: {
      key: string;
    };
  }[];
}
