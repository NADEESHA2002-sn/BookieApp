import { NavigatorScreenParams } from '@react-navigation/native';
import { Book } from '../features/books/booksTypes';

export type MainTabParamList = {
  Home: undefined;
  Books:
    | {
        initialQuery?: string;
      }
    | undefined;
  Favourites: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  Settings: undefined;
  BookDetails: {
    bookId: string;
    initialBook?: Book;
  };
  BookReader: {
    bookId: string;
    title: string;
    author: string;
    gutenbergId?: string | null;
    iaIdentifier?: string | null;
    initialCharOffset?: number;
  };
};
