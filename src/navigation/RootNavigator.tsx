import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen from '../screens/splash/SplashScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import BookDetailsScreen from '../screens/books/BookDetailsScreen';
import BookReaderScreen from '../screens/books/BookReaderScreen';
import MainTabs from './MainTabs';
import { RootStackParamList } from './navigationTypes';
import { setFavourites } from '../features/favourites/favouritesSlice';
import { favouritesStorage } from '../features/favourites/favouritesStorage';
import { setJournalEntries } from '../features/journal/journalSlice';
import { journalStorage } from '../features/journal/journalStorage';
import { useAppDispatch, useAppSelector } from '../hooks/reduxHooks';
import { COLORS } from '../theme/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(
    (state) => state.auth.isAuthenticated
  );
  const favouriteBooks = useAppSelector((state) => state.favourites.books);
  const journalEntries = useAppSelector((state) => state.journal.entries);

  const [hasCompletedSplash, setHasCompletedSplash] = useState(false);
  const isHydratedRef = useRef(false);

  const handleSplashComplete = useCallback(() => {
    setHasCompletedSplash(true);
  }, []);

  // Hydrate persisted favourites and reading journal entries on startup
  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      const [savedFavourites, savedJournal] = await Promise.all([
        favouritesStorage.loadFavourites(),
        journalStorage.loadJournal(),
      ]);
      if (!active) {
        return;
      }
      dispatch(setFavourites(savedFavourites));
      dispatch(setJournalEntries(savedJournal));
      isHydratedRef.current = true;
    };

    void hydrate();
    return () => {
      active = false;
    };
  }, [dispatch]);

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

  return (
    <Stack.Navigator
      initialRouteName={hasCompletedSplash ? 'Login' : 'Splash'}
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.creamBackground },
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
