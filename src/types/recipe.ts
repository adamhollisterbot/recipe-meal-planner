export interface Recipe {
  id: number;
  title: string;
  image: string;
  imageType?: string;
  usedIngredientCount?: number;
  missedIngredientCount?: number;
  likes?: number;
}

export interface RecipeDetails extends Recipe {
  readyInMinutes: number;
  servings: number;
  sourceUrl: string;
  summary: string;
  cuisines: string[];
  dishTypes: string[];
  diets: string[];
  occasions: string[];
  instructions: string;
  analyzedInstructions: AnalyzedInstruction[];
  extendedIngredients: ExtendedIngredient[];
  nutrition?: Nutrition;
  vegetarian: boolean;
  vegan: boolean;
  glutenFree: boolean;
  dairyFree: boolean;
  veryHealthy: boolean;
  cheap: boolean;
  veryPopular: boolean;
  sustainable: boolean;
  preparationMinutes?: number;
  cookingMinutes?: number;
  aggregateLikes: number;
  healthScore: number;
  creditsText?: string;
  sourceName?: string;
  pricePerServing?: number;
}

export interface ExtendedIngredient {
  id: number;
  aisle: string;
  image: string;
  consistency: string;
  name: string;
  nameClean: string;
  original: string;
  originalName: string;
  amount: number;
  unit: string;
  meta: string[];
  measures: {
    us: Measure;
    metric: Measure;
  };
}

export interface Measure {
  amount: number;
  unitShort: string;
  unitLong: string;
}

export interface AnalyzedInstruction {
  name: string;
  steps: InstructionStep[];
}

export interface InstructionStep {
  number: number;
  step: string;
  ingredients: { id: number; name: string; image: string }[];
  equipment: { id: number; name: string; image: string }[];
  length?: { number: number; unit: string };
}

export interface Nutrition {
  nutrients: Nutrient[];
  properties: Nutrient[];
  flavonoids: Nutrient[];
  ingredients: any[];
  caloricBreakdown: {
    percentProtein: number;
    percentFat: number;
    percentCarbs: number;
  };
  weightPerServing: {
    amount: number;
    unit: string;
  };
}

export interface Nutrient {
  name: string;
  amount: number;
  unit: string;
  percentOfDailyNeeds?: number;
}

export interface SavedRecipe {
  recipe: RecipeDetails;
  savedAt: number;
  rating: number | null;
  notes: string;
  tags: string[];
}

export interface SearchResponse {
  results: RecipeDetails[];
  offset: number;
  number: number;
  totalResults: number;
}

export interface RecipeFilters {
  cuisine?: string;
  diet?: string;
  intolerances?: string[];
  maxReadyTime?: number;
  limit?: number;
  offset?: number;
}

export interface SearchOptions {
  limit?: number;
  ranking?: number;
  ignorePantry?: boolean;
}
