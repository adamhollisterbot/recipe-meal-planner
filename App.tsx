import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet } from 'react-native';
import { NetworkProvider } from './src/contexts/NetworkContext';
import { RecipeProvider } from './src/contexts/RecipeContext';
import { PlannerProvider } from './src/contexts/PlannerContext';
import { ShoppingProvider } from './src/contexts/ShoppingContext';
import { InventoryProvider } from './src/contexts/InventoryContext';
import { AppNavigator } from './src/navigation/AppNavigator';

export default function App() {
  return (
    <GestureHandlerRootView style={styles.container}>
      <NetworkProvider>
        <RecipeProvider>
          <PlannerProvider>
            <ShoppingProvider>
              <InventoryProvider>
                <AppNavigator />
                <StatusBar style="auto" />
              </InventoryProvider>
            </ShoppingProvider>
          </PlannerProvider>
        </RecipeProvider>
      </NetworkProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
