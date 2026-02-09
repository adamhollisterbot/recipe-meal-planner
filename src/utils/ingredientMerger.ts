export function normalizeIngredient(name: string): string {
  return name
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/s$/, '') // Remove plural
    .replace(/^(fresh|dried|ground|minced|chopped|diced|sliced|whole|raw|cooked)\s+/, '')
    .trim();
}

export function categorizeIngredient(aisle: string): import('../constants/categories').ShoppingCategory {
  const { AISLE_TO_CATEGORY } = require('../constants/categories');
  return AISLE_TO_CATEGORY[aisle] || 'other';
}
