import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { Button } from '../components/common/Button';
import { useShopping } from '../contexts/ShoppingContext';
import { usePlanner } from '../contexts/PlannerContext';
import { useInventory } from '../contexts/InventoryContext';
import { useRecipes } from '../contexts/RecipeContext';
import { generateShoppingList } from '../services/shoppingGenerator';
import { colors } from '../constants/colors';
import { layout } from '../constants/layout';
import { CATEGORY_LABELS, ShoppingCategory, CATEGORY_ORDER } from '../constants/categories';

export function ShoppingListScreen() {
  const { items, checkedItems, setItems, toggleChecked, clearChecked } = useShopping();
  const { getWeekRecipeIds } = usePlanner();
  const { items: inventoryItems } = useInventory();
  const { getRecipe } = useRecipes();

  const handleGenerate = async () => {
    const recipeIds = getWeekRecipeIds();
    if (recipeIds.length === 0) {
      alert('Add recipes to your meal plan first!');
      return;
    }

    try {
      const recipes = await Promise.all(recipeIds.map(id => getRecipe(id)));
      const servingsMap = new Map(recipeIds.map(id => [id, 1]));
      const shoppingList = generateShoppingList(recipes, inventoryItems, servingsMap);
      setItems(shoppingList);
    } catch (error) {
      console.error('Failed to generate shopping list:', error);
      alert('Failed to generate shopping list');
    }
  };

  const groupByCategory = () => {
    const grouped = new Map<ShoppingCategory, typeof items>();
    
    for (const category of CATEGORY_ORDER) {
      grouped.set(category, []);
    }
    
    for (const item of items) {
      const categoryItems = grouped.get(item.category) || [];
      categoryItems.push(item);
      grouped.set(item.category, categoryItems);
    }
    
    return grouped;
  };

  const groupedItems = groupByCategory();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Shopping List</Text>
        <View style={styles.actions}>
          <Button
            title="Generate List"
            onPress={handleGenerate}
            variant="primary"
            style={styles.actionButton}
          />
          {items.length > 0 && (
            <Button
              title="Clear Checked"
              onPress={clearChecked}
              variant="outline"
              style={styles.actionButton}
            />
          )}
        </View>
      </View>

      {items.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            No shopping list yet. Add recipes to your meal plan and generate a list!
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {Array.from(groupedItems.entries()).map(([category, categoryItems]) => {
            if (categoryItems.length === 0) return null;
            
            return (
              <View key={category} style={styles.category}>
                <Text style={styles.categoryTitle}>{CATEGORY_LABELS[category]}</Text>
                {categoryItems.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.item}
                    onPress={() => toggleChecked(item.id)}
                  >
                    <View style={styles.checkbox}>
                      {checkedItems.has(item.id) && <Text style={styles.checkmark}>✓</Text>}
                    </View>
                    <Text style={[
                      styles.itemText,
                      checkedItems.has(item.id) && styles.checkedText,
                    ]}>
                      {item.name} - {item.quantity.toFixed(1)} {item.unit}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            );
          })}
        </ScrollView>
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
  actions: {
    flexDirection: 'row',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: layout.spacing.xs,
  },
  list: {
    padding: layout.spacing.md,
  },
  category: {
    marginBottom: layout.spacing.lg,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: layout.spacing.sm,
    paddingBottom: layout.spacing.xs,
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: layout.spacing.sm,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: colors.primary,
    marginRight: layout.spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    fontSize: 18,
    color: colors.primary,
  },
  itemText: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
  },
  checkedText: {
    textDecorationLine: 'line-through',
    color: colors.textSecondary,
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
