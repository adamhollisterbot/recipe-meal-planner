export type ShoppingCategory = 
  | 'produce'
  | 'dairy'
  | 'meat'
  | 'seafood'
  | 'bakery'
  | 'frozen'
  | 'pantry'
  | 'spices'
  | 'beverages'
  | 'other';

export const CATEGORY_ORDER: ShoppingCategory[] = [
  'produce',
  'dairy',
  'meat',
  'seafood',
  'bakery',
  'frozen',
  'pantry',
  'spices',
  'beverages',
  'other',
];

export const CATEGORY_LABELS: Record<ShoppingCategory, string> = {
  produce: 'Produce',
  dairy: 'Dairy',
  meat: 'Meat',
  seafood: 'Seafood',
  bakery: 'Bakery',
  frozen: 'Frozen',
  pantry: 'Pantry',
  spices: 'Spices & Condiments',
  beverages: 'Beverages',
  other: 'Other',
};

// Mapping from Spoonacular aisle names to our categories
export const AISLE_TO_CATEGORY: Record<string, ShoppingCategory> = {
  'Produce': 'produce',
  'Fresh Produce': 'produce',
  'Fruit': 'produce',
  'Vegetables': 'produce',
  
  'Milk, Eggs, Other Dairy': 'dairy',
  'Dairy': 'dairy',
  'Cheese': 'dairy',
  'Yogurt': 'dairy',
  
  'Meat': 'meat',
  'Beef': 'meat',
  'Chicken': 'meat',
  'Pork': 'meat',
  
  'Seafood': 'seafood',
  'Fish': 'seafood',
  
  'Bread': 'bakery',
  'Bakery/Bread': 'bakery',
  
  'Frozen': 'frozen',
  
  'Canned and Jarred': 'pantry',
  'Pasta and Rice': 'pantry',
  'Cereal': 'pantry',
  'Baking': 'pantry',
  'Nut butters, Jams, and Honey': 'pantry',
  
  'Spices and Seasonings': 'spices',
  'Oil, Vinegar, Salad Dressing': 'spices',
  'Condiments': 'spices',
  
  'Beverages': 'beverages',
  'Tea and Coffee': 'beverages',
};
