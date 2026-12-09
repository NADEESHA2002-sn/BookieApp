import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen from '../screens/splash/SplashScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import BookDetailsScreen from '../screens/books/BookDetailsScreen';
import BookReaderScreen from '../screens/books/BookReaderScreen';
import SettingsScreen from '../screens/profile/SettingsScreen';
import MainTabs from './MainTabs';
import { RootStackParamList } from './navigationTypes';
import { setFavourites } from '../features/favourites/favouritesSlice';
import { favouritesStorage } from '../features/favourites/favouritesStorage';
import { setJournalEntries } from '../features/journal/journalSlice';
import { journalStorage } from '../features/journal/journalStorage';
import { setReadingProgressMap } from '../features/reading/readingProgressSlice';
import { readingProgressStorage } from '../features/reading/readingProgressStorage';
import { setThemeMode } from '../features/theme/themeSlice';
import { themeStorage } from '../features/theme/themeStorage';
import { useAppDispatch, useAppSelector } from '../hooks/reduxHooks';
import { useAppTheme } from '../hooks/useAppTheme';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const dispatch = useAppDispatch();
  const { colors, mode } = useAppTheme();

  const isAuthenticated = useAppSelector(
    (state) => state.auth.isAuthenticated
  );
  const favouriteBooks = useAppSelector((state) => state.favourites.books);
  const journalEntries = useAppSelector((state) => state.journal.entries);
  const readingProgressMap = useAppSelector(
    (state) => state.readingProgress.byBookId
  );

  const [hasCompletedSplash, setHasCompletedSplash] = useState(false);
  const isHydratedRef = useRef(false);

  const handleSplashComplete = useCallback(() => {
    setHasCompletedSplash(true);
  }, []);

  // Hydrate persisted theme, favourites, journal, and reading progress on startup
  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      const [savedTheme, savedFavourites, savedJournal, savedProgress] =
        await Promise.all([
          themeStorage.loadThemeMode(),
          favouritesStorage.loadFavourites(),
          journalStorage.loadJournal(),
          readingProgressStorage.loadProgress(),
        ]);

      if (!active) {
        return;
      }

      dispatch(setThemeMode(savedTheme));
      dispatch(setFavourites(savedFavourites));
      dispatch(setJournalEntries(savedJournal));
      dispatch(setReadingProgressMap(savedProgress));
      isHydratedRef.current = true;
    };

    void hydrate();
    return () => {
      active = false;
    };
  }, [dispatch]);

  useEffect(() => {
    if (isHydratedRef.current) {
      void themeStorage.saveThemeMode(mode);
    }
  }, [mode]);

  useEffect(() => {
    if (isHydratedRef.current) {
      void favouritesStorage.saveFavourites(favouriteBooks);
    }
  }, [favouriteBooks]);

  useEffect(() => {
    if (isHydratedRef.current) {
      void journalStorage.saveJournal(journalEntries);
    }
  }, [journalEntries]);

  useEffect(() => {
    if (isHydratedRef.current) {
      void readingProgressStorage.saveProgress(readingProgressMap);
    }
  }, [readingProgressMap]);

  return (
    <Stack.Navigator
      initialRouteName={hasCompletedSplash ? 'Login' : 'Splash'}
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'fade',
      }}
    >
      {!isAuthenticated ? (
        <>
          <Stack.Screen name="Splash" options={{ gestureEnabled: false }}>
            {(props) => (
              <SplashScreen
                {...props}
                onSplashComplete={handleSplashComplete}
              />
            )}
          </Stack.Screen>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen
            name="Register"
            component={RegisterScreen}
            options={{ animation: 'slide_from_right' }}
          />
        </>
      ) : (
        <>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen
            name="Settings"
            component={SettingsScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="BookDetails"
            component={BookDetailsScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="BookReader"
            component={BookReaderScreen}
            options={{ animation: 'slide_from_bottom' }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}
