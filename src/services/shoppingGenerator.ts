import { v4 as uuid } from 'uuid';
import { RecipeDetails } from '../types/recipe';
import { InventoryItem } from '../types/inventory';
import { ShoppingItem } from '../types/shopping';
import { normalizeIngredient, categorizeIngredient } from '../utils/ingredientMerger';
import { convertToBaseUnit, normalizeUnit, combineQuantities } from '../utils/unitConverter';
import { CATEGORY_ORDER } from '../constants/categories';

export function generateShoppingList(
  recipes: RecipeDetails[],
  inventory: InventoryItem[],
  servingsMultipliers: Map<number, number>
): ShoppingItem[] {
  const ingredientMap = new Map<string, ShoppingItem>();

  // 1. Collect all ingredients from recipes
  for (const recipe of recipes) {
    const multiplier = servingsMultipliers.get(recipe.id) || 1;
    
    for (const ingredient of recipe.extendedIngredients) {
      const normalized = normalizeIngredient(ingredient.name);
      const quantity = ingredient.amount * multiplier;
      const unit = normalizeUnit(ingredient.unit);

      if (ingredientMap.has(normalized)) {
        const existing = ingredientMap.get(normalized)!;
        existing.quantity = combineQuantities(
          existing.quantity, existing.unit,
          quantity, unit
        );
        existing.recipeIds.push(recipe.id);
      } else {
        ingredientMap.set(normalized, {
          id: uuid(),
          name: ingredient.nameClean || ingredient.name,
          quantity,
          unit,
          category: categorizeIngredient(ingredient.aisle),
          recipeIds: [recipe.id],
          inInventory: 0,
          needed: 0,
          isManual: false,
        });
      }
    }
  }

  // 2. Subtract inventory
  for (const inventoryItem of inventory) {
    const normalized = normalizeIngredient(inventoryItem.name);
    if (ingredientMap.has(normalized)) {
      const item = ingredientMap.get(normalized)!;
      item.inInventory = convertToBaseUnit(inventoryItem.quantity, inventoryItem.unit);
    }
  }

  // 3. Calculate needed amounts
  const result: ShoppingItem[] = [];
  for (const item of ingredientMap.values()) {
    const baseQuantity = convertToBaseUnit(item.quantity, item.unit);
    item.needed = Math.max(0, baseQuantity - item.inInventory);
    
    if (item.needed > 0) {
      result.push(item);
    }
  }

  // 4. Sort by category for shopping efficiency
  return result.sort((a, b) => {
    const categoryOrder = CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category);
    if (categoryOrder !== 0) return categoryOrder;
    return a.name.localeCompare(b.name);
  });
}
