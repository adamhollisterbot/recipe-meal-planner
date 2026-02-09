import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, SafeAreaView } from 'react-native';
import { Button } from '../components/common/Button';
import { Loading } from '../components/common/Loading';
import { useRecipes } from '../contexts/RecipeContext';
import { usePlanner } from '../contexts/PlannerContext';
import { RecipeDetails } from '../types/recipe';
import { colors } from '../constants/colors';
import { layout } from '../constants/layout';
import { formatDate } from '../utils/dateUtils';

export function RecipeDetailScreen({ route, navigation }: any) {
  const { recipeId } = route.params;
  const [recipe, setRecipe] = useState<RecipeDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const { getRecipe, isFavorite, addFavorite, removeFavorite } = useRecipes();
  const { addMeal, currentWeekStart } = usePlanner();

  useEffect(() => {
    loadRecipe();
  }, [recipeId]);

  const loadRecipe = async () => {
    try {
      const data = await getRecipe(recipeId);
      setRecipe(data);
    } catch (error) {
      console.error('Failed to load recipe:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavorite = async () => {
    if (!recipe) return;
    
    if (isFavorite(recipe.id)) {
      await removeFavorite(recipe.id);
    } else {
      await addFavorite(recipe);
    }
  };

  const handleAddToPlanner = () => {
    if (!recipe) return;
    const today = formatDate(new Date());
    addMeal(today, 'dinner', recipe.id, recipe.servings);
    navigation.navigate('Planner');
  };

  if (loading) {
    return <Loading message="Loading recipe..." />;
  }

  if (!recipe) {
    return (
      <View style={styles.error}>
        <Text style={styles.errorText}>Recipe not found</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {recipe.image && (
          <Image source={{ uri: recipe.image }} style={styles.image} />
        )}
        
        <View style={styles.content}>
          <Text style={styles.title}>{recipe.title}</Text>
          
          <View style={styles.meta}>
            <Text style={styles.metaText}>⏱ {recipe.readyInMinutes} min</Text>
            <Text style={styles.metaText}>🍽 {recipe.servings} servings</Text>
          </View>

          <View style={styles.actions}>
            <Button
              title={isFavorite(recipe.id) ? '★ Saved' : '☆ Save'}
              onPress={handleToggleFavorite}
              variant={isFavorite(recipe.id) ? 'primary' : 'outline'}
              style={styles.button}
            />
            <Button
              title="Add to Meal Plan"
              onPress={handleAddToPlanner}
              variant="secondary"
              style={styles.button}
            />
          </View>

          {recipe.summary && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About</Text>
              <Text style={styles.text}>
                {recipe.summary.replace(/<[^>]*>/g, '')}
              </Text>
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ingredients</Text>
            {recipe.extendedIngredients.map((ing, index) => (
              <Text key={index} style={styles.ingredient}>
                • {ing.original}
              </Text>
            ))}
          </View>

          {recipe.instructions && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Instructions</Text>
              <Text style={styles.text}>
                {recipe.instructions.replace(/<[^>]*>/g, '')}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  image: {
    width: '100%',
    height: 250,
  },
  content: {
    padding: layout.spacing.md,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: layout.spacing.sm,
  },
  meta: {
    flexDirection: 'row',
    marginBottom: layout.spacing.md,
  },
  metaText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginRight: layout.spacing.md,
  },
  actions: {
    flexDirection: 'row',
    marginBottom: layout.spacing.lg,
  },
  button: {
    flex: 1,
    marginHorizontal: layout.spacing.xs,
  },
  section: {
    marginBottom: layout.spacing.lg,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: layout.spacing.sm,
  },
  text: {
    fontSize: 16,
    color: colors.text,
    lineHeight: 24,
  },
  ingredient: {
    fontSize: 16,
    color: colors.text,
    marginBottom: layout.spacing.xs,
  },
  error: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 18,
    color: colors.error,
  },
});
