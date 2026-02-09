// Convert various units to a base unit for comparison
export function convertToBaseUnit(quantity: number, unit: string): number {
  const normalized = unit.toLowerCase().trim();
  
  // Volume conversions (to ml)
  const volumeConversions: Record<string, number> = {
    'ml': 1,
    'milliliter': 1,
    'milliliters': 1,
    'l': 1000,
    'liter': 1000,
    'liters': 1000,
    'cup': 236.588,
    'cups': 236.588,
    'tbsp': 14.787,
    'tablespoon': 14.787,
    'tablespoons': 14.787,
    'tsp': 4.929,
    'teaspoon': 4.929,
    'teaspoons': 4.929,
    'fl oz': 29.574,
    'fluid ounce': 29.574,
    'fluid ounces': 29.574,
    'pint': 473.176,
    'pints': 473.176,
    'quart': 946.353,
    'quarts': 946.353,
    'gallon': 3785.41,
    'gallons': 3785.41,
  };
  
  // Weight conversions (to grams)
  const weightConversions: Record<string, number> = {
    'g': 1,
    'gram': 1,
    'grams': 1,
    'kg': 1000,
    'kilogram': 1000,
    'kilograms': 1000,
    'oz': 28.3495,
    'ounce': 28.3495,
    'ounces': 28.3495,
    'lb': 453.592,
    'pound': 453.592,
    'pounds': 453.592,
  };
  
  if (normalized in volumeConversions) {
    return quantity * volumeConversions[normalized];
  }
  
  if (normalized in weightConversions) {
    return quantity * weightConversions[normalized];
  }
  
  // Count units (pieces, items, etc.) - return as-is
  return quantity;
}

export function normalizeUnit(unit: string): string {
  const normalized = unit.toLowerCase().trim();
  
  // Standardize common units
  const unitMap: Record<string, string> = {
    'tablespoon': 'tbsp',
    'tablespoons': 'tbsp',
    'teaspoon': 'tsp',
    'teaspoons': 'tsp',
    'fluid ounce': 'fl oz',
    'fluid ounces': 'fl oz',
    'ounce': 'oz',
    'ounces': 'oz',
    'pound': 'lb',
    'pounds': 'lb',
    'gram': 'g',
    'grams': 'g',
    'kilogram': 'kg',
    'kilograms': 'kg',
    'milliliter': 'ml',
    'milliliters': 'ml',
    'liter': 'l',
    'liters': 'l',
    'pint': 'pint',
    'pints': 'pint',
    'quart': 'quart',
    'quarts': 'quart',
    'gallon': 'gallon',
    'gallons': 'gallon',
  };
  
  return unitMap[normalized] || unit;
}

export function combineQuantities(
  qty1: number,
  unit1: string,
  qty2: number,
  unit2: string
): number {
  const base1 = convertToBaseUnit(qty1, unit1);
  const base2 = convertToBaseUnit(qty2, unit2);
  
  // Convert back to first unit
  const conversionFactor = base1 / qty1;
  return (base1 + base2) / conversionFactor;
}
