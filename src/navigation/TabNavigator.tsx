import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HomeScreen } from '../screens/HomeScreen';
import { FavoritesScreen } from '../screens/FavoritesScreen';
import { MealPlannerScreen } from '../screens/MealPlannerScreen';
import { ShoppingListScreen } from '../screens/ShoppingListScreen';
import { InventoryScreen } from '../screens/InventoryScreen';
import { colors } from '../constants/colors';

const Tab = createBottomTabNavigator();

export function TabNavigator() {
  return (
    <Tab.Navigator
      id="MainTabs"
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        headerStyle: {
          backgroundColor: colors.primary,
        },
        headerTintColor: colors.background,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Discover',
          tabBarLabel: 'Search',
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{
          title: 'Favorites',
          tabBarLabel: 'Saved',
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="Planner"
        component={MealPlannerScreen}
        options={{
          title: 'Meal Plan',
          tabBarLabel: 'Plan',
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="Shopping"
        component={ShoppingListScreen}
        options={{
          title: 'Shopping List',
          tabBarLabel: 'Shopping',
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="Inventory"
        component={InventoryScreen}
        options={{
          title: 'Inventory',
          tabBarLabel: 'Pantry',
          headerShown: false,
        }}
      />
    </Tab.Navigator>
  );
}
