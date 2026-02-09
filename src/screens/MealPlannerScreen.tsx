import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { Button } from '../components/common/Button';
import { usePlanner } from '../contexts/PlannerContext';
import { useRecipes } from '../contexts/RecipeContext';
import { colors } from '../constants/colors';
import { layout } from '../constants/layout';
import { getWeekDates, formatDisplayDate, formatShortDay, formatDate } from '../utils/dateUtils';
import { MealType } from '../types/mealPlan';
import { RecipeDetails } from '../types/recipe';

export function MealPlannerScreen({ navigation }: any) {
  const { mealPlan, currentWeekStart, setWeek, removeMeal, getWeekRecipeIds } = usePlanner();
  const { getRecipe } = useRecipes();
  const [recipes, setRecipes] = useState<Map<number, RecipeDetails>>(new Map());

  const weekDates = getWeekDates(currentWeekStart);

  useEffect(() => {
    loadWeekRecipes();
  }, [mealPlan, currentWeekStart]);

  const loadWeekRecipes = async () => {
    const recipeIds = getWeekRecipeIds();
    const recipeMap = new Map<number, RecipeDetails>();
    
    for (const id of recipeIds) {
      try {
        const recipe = await getRecipe(id);
        recipeMap.set(id, recipe);
      } catch (error) {
        console.error('Failed to load recipe:', id);
      }
    }
    
    setRecipes(recipeMap);
  };

  const handlePrevWeek = () => {
    const prev = new Date(currentWeekStart);
    prev.setDate(prev.getDate() - 7);
    setWeek(prev);
  };

  const handleNextWeek = () => {
    const next = new Date(currentWeekStart);
    next.setDate(next.getDate() + 7);
    setWeek(next);
  };

  const handleGenerateShoppingList = () => {
    navigation.navigate('Shopping');
  };

  const renderMeal = (dateKey: string, mealType: MealType) => {
    const dayMeals = mealPlan[dateKey];
    const meal = dayMeals?.[mealType];

    if (!meal) {
      return (
        <View style={[styles.mealSlot, styles.emptyMeal]}>
          <Text style={styles.emptyText}>No {mealType}</Text>
        </View>
      );
    }

    const recipe = recipes.get(meal.recipeId);

    return (
      <TouchableOpacity
        style={[styles.mealSlot, styles.filledMeal]}
        onPress={() => navigation.navigate('RecipeDetail', { recipeId: meal.recipeId })}
        onLongPress={() => removeMeal(dateKey, mealType)}
      >
        <Text style={styles.mealTitle} numberOfLines={2}>
          {recipe?.title || `Recipe #${meal.recipeId}`}
        </Text>
        <Text style={styles.servings}>{meal.servings} servings</Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Meal Planner</Text>
        <View style={styles.weekNav}>
          <Button title="←" onPress={handlePrevWeek} variant="outline" style={styles.navButton} />
          <Text style={styles.weekLabel}>
            {formatDisplayDate(weekDates[0])} - {formatDisplayDate(weekDates[6])}
          </Text>
          <Button title="→" onPress={handleNextWeek} variant="outline" style={styles.navButton} />
        </View>
        <Button
          title="Generate Shopping List"
          onPress={handleGenerateShoppingList}
          variant="secondary"
          style={styles.generateButton}
        />
      </View>

      <ScrollView>
        {weekDates.map((date) => {
          const dateKey = formatDate(date);
          return (
            <View key={dateKey} style={styles.dayContainer}>
              <Text style={styles.dayHeader}>
                {formatShortDay(date)} {formatDisplayDate(date)}
              </Text>
              {renderMeal(dateKey, 'breakfast')}
              {renderMeal(dateKey, 'lunch')}
              {renderMeal(dateKey, 'dinner')}
            </View>
          );
        })}
      </ScrollView>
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
  weekNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: layout.spacing.md,
  },
  navButton: {
    width: 50,
    paddingVertical: layout.spacing.sm,
  },
  weekLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  generateButton: {
    marginTop: layout.spacing.sm,
  },
  dayContainer: {
    padding: layout.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dayHeader: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: layout.spacing.sm,
  },
  mealSlot: {
    padding: layout.spacing.sm,
    marginVertical: layout.spacing.xs,
    borderRadius: layout.borderRadius.md,
  },
  emptyMeal: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  filledMeal: {
    backgroundColor: colors.secondary,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  mealTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.background,
  },
  servings: {
    fontSize: 12,
    color: colors.background,
    marginTop: layout.spacing.xs,
  },
});
