import React from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView } from 'react-native';
import { RecipeCard } from '../components/recipe/RecipeCard';
import { useRecipes } from '../contexts/RecipeContext';
import { colors } from '../constants/colors';
import { layout } from '../constants/layout';

export function FavoritesScreen({ navigation }: any) {
  const { favorites } = useRecipes();
  const favoriteList = Array.from(favorites.values());

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Favorite Recipes</Text>
        <Text style={styles.count}>{favoriteList.length} saved</Text>
      </View>

      {favoriteList.length > 0 ? (
        <FlatList
          data={favoriteList}
          keyExtractor={(item) => item.recipe.id.toString()}
          renderItem={({ item }) => (
            <RecipeCard
              recipe={item.recipe}
              onPress={() => navigation.navigate('RecipeDetail', { recipeId: item.recipe.id })}
              isFavorite={true}
            />
          )}
          contentContainerStyle={styles.list}
        />
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            No favorites yet. Save recipes from search to see them here!
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: layout.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
  count: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: layout.spacing.xs,
  },
  list: {
    padding: layout.spacing.md,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: layout.spacing.xl,
  },
  emptyText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
