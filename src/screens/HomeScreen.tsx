import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView } from 'react-native';
import { SearchBar } from '../components/common/SearchBar';
import { RecipeCard } from '../components/recipe/RecipeCard';
import { Loading } from '../components/common/Loading';
import { useRecipeSearch } from '../hooks/useRecipeSearch';
import { useRecipes } from '../contexts/RecipeContext';
import { colors } from '../constants/colors';
import { layout } from '../constants/layout';
import { RecipeDetails } from '../types/recipe';

export function HomeScreen({ navigation }: any) {
  const [query, setQuery] = useState('');
  const { results, loading, error, search } = useRecipeSearch();
  const { isFavorite, addRecentSearch } = useRecipes();

  const handleSearch = useCallback(() => {
    if (query.trim()) {
      search(query);
      addRecentSearch(query);
    }
  }, [query, search, addRecentSearch]);

  const handleRecipePress = (recipe: RecipeDetails) => {
    navigation.navigate('RecipeDetail', { recipeId: recipe.id });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Discover Recipes</Text>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search recipes..."
          onSubmit={handleSearch}
        />
      </View>

      {error && (
        <View style={styles.error}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {loading ? (
        <Loading message="Searching recipes..." />
      ) : results.length > 0 ? (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <RecipeCard
              recipe={item}
              onPress={() => handleRecipePress(item)}
              isFavorite={isFavorite(item.id)}
            />
          )}
          contentContainerStyle={styles.list}
        />
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            {query ? 'No recipes found. Try a different search.' : 'Search for recipes to get started!'}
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
    marginBottom: layout.spacing.md,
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
  error: {
    backgroundColor: colors.error,
    padding: layout.spacing.md,
    margin: layout.spacing.md,
    borderRadius: layout.borderRadius.md,
  },
  errorText: {
    color: colors.background,
    fontSize: 14,
  },
});
