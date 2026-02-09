export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface PlannedMeal {
  recipeId: number;
  servings: number;
  notes?: string;
}

export interface DayMeals {
  breakfast: PlannedMeal | null;
  lunch: PlannedMeal | null;
  dinner: PlannedMeal | null;
  snacks: PlannedMeal[];
}

export interface MealPlan {
  [dateKey: string]: DayMeals;
}

export interface MealLocation {
  date: string;
  mealType: MealType;
  index?: number; // For snacks
}

export interface MealPlanStorage {
  version: number;
  lastModified: number;
  weeks: {
    [weekKey: string]: {
      [dateKey: string]: DayMeals;
    };
  };
}
