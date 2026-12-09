import React from 'react';
import { Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';

import HomeScreen from '../screens/home/HomeScreen';
import BooksScreen from '../screens/books/BooksScreen';
import FavouritesScreen from '../screens/favourites/FavouritesScreen';
import { useAppTheme } from '../hooks/useAppTheme';
import { MainTabParamList } from './navigationTypes';

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabs() {
  const { colors, shadows } = useAppTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.forestGreen,
        tabBarInactiveTintColor: colors.secondaryText,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginTop: 2,
        },
        tabBarStyle: {
          backgroundColor: colors.surface,
          height: Platform.OS === 'ios' ? 84 : 68,
          paddingBottom: Platform.OS === 'ios' ? 24 : 10,
          paddingTop: 10,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          ...shadows.sm,
        },
        tabBarIcon: ({ color, size, focused }) => {
          const iconMap: Record<
            keyof MainTabParamList,
            keyof typeof Feather.glyphMap
          > = {
            Home: 'home',
            Books: 'book-open',
            Favourites: 'heart',
          };

          return (
            <Feather
              name={iconMap[route.name]}
              size={focused ? size + 1 : size}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarLabel: 'Home' }}
      />
      <Tab.Screen
        name="Books"
        component={BooksScreen}
        options={{ tabBarLabel: 'Books' }}
      />
      <Tab.Screen
        name="Favourites"
        component={FavouritesScreen}
        options={{ tabBarLabel: 'Favourites' }}
      />
    </Tab.Navigator>
  );
}
