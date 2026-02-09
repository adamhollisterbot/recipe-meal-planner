import React, { createContext, ReactNode, useContext, useEffect, useState, useCallback } from 'react';
import { MealPlan, DayMeals, PlannedMeal, MealType, MealLocation } from '../types/mealPlan';
import { storage, STORAGE_KEYS } from '../services/storage';
import { startOfWeek, formatDate, getWeekKey } from '../utils/dateUtils';

interface PlannerContextValue {
  mealPlan: MealPlan;
  currentWeekStart: Date;
  addMeal: (date: string, mealType: MealType, recipeId: number, servings?: number) => void;
  removeMeal: (date: string, mealType: MealType) => void;
  moveMeal: (from: MealLocation, to: MealLocation) => void;
  updateServings: (date: string, mealType: MealType, servings: number) => void;
  setWeek: (weekStart: Date) => void;
  getWeekMeals: () => DayMeals[];
  getWeekRecipeIds: () => number[];
  clearWeek: () => void;
}

const PlannerContext = createContext<PlannerContextValue | null>(null);

const emptyDayMeals: DayMeals = {
  breakfast: null,
  lunch: null,
  dinner: null,
  snacks: [],
};

export function PlannerProvider({ children }: { children: ReactNode }) {
  const [mealPlan, setMealPlan] = useState<MealPlan>({});
  const [currentWeekStart, setCurrentWeekStart] = useState(() => startOfWeek(new Date()));

  // Hydrate from storage
  useEffect(() => {
    const hydrate = async () => {
      const stored = await storage.get<any>(STORAGE_KEYS.MEAL_PLAN);
      if (stored && stored.weeks) {
        // Flatten weeks into single meal plan
        const plan: MealPlan = {};
        for (const week of Object.values(stored.weeks) as any[]) {
          Object.assign(plan, week);
        }
        setMealPlan(plan);
      }
    };
    hydrate();
  }, []);

  // Persist meal plan
  useEffect(() => {
    const persist = async () => {
      const weekKey = getWeekKey(currentWeekStart);
      await storage.set(STORAGE_KEYS.MEAL_PLAN, {
        version: 1,
        lastModified: Date.now(),
        weeks: {
          [weekKey]: mealPlan,
        },
      });
    };
    if (Object.keys(mealPlan).length > 0) {
      persist();
    }
  }, [mealPlan, currentWeekStart]);

  const addMeal = useCallback((date: string, mealType: MealType, recipeId: number, servings: number = 1) => {
    setMealPlan(prev => {
      const dayMeals = prev[date] || { ...emptyDayMeals };
      const meal: PlannedMeal = { recipeId, servings };
      
      return {
        ...prev,
        [date]: {
          ...dayMeals,
          [mealType]: meal,
        },
      };
    });
  }, []);

  const removeMeal = useCallback((date: string, mealType: MealType) => {
    setMealPlan(prev => {
      const dayMeals = prev[date];
      if (!dayMeals) return prev;
      
      return {
        ...prev,
        [date]: {
          ...dayMeals,
          [mealType]: null,
        },
      };
    });
  }, []);

  const moveMeal = useCallback((from: MealLocation, to: MealLocation) => {
    setMealPlan(prev => {
      const fromDay = prev[from.date];
      if (!fromDay) return prev;
      
      const meal = fromDay[from.mealType];
      if (!meal) return prev;

      const next = { ...prev };
      
      // Remove from source
      next[from.date] = {
        ...fromDay,
        [from.mealType]: null,
      };

      // Add to destination
      const toDay = prev[to.date] || { ...emptyDayMeals };
      next[to.date] = {
        ...toDay,
        [to.mealType]: meal,
      };

      return next;
    });
  }, []);

  const updateServings = useCallback((date: string, mealType: MealType, servings: number) => {
    setMealPlan(prev => {
      const dayMeals = prev[date];
      if (!dayMeals) return prev;
      
      const meal = dayMeals[mealType];
      if (!meal) return prev;
      
      return {
        ...prev,
        [date]: {
          ...dayMeals,
          [mealType]: { ...meal, servings },
        },
      };
    });
  }, []);

  const setWeek = useCallback((weekStart: Date) => {
    setCurrentWeekStart(startOfWeek(weekStart));
  }, []);

  const getWeekMeals = useCallback((): DayMeals[] => {
    const meals: DayMeals[] = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(currentWeekStart);
      date.setDate(date.getDate() + i);
      const dateKey = formatDate(date);
      meals.push(mealPlan[dateKey] || { ...emptyDayMeals });
    }
    return meals;
  }, [mealPlan, currentWeekStart]);

  const getWeekRecipeIds = useCallback((): number[] => {
    const ids = new Set<number>();
    const meals = getWeekMeals();
    
    for (const day of meals) {
      if (day.breakfast) ids.add(day.breakfast.recipeId);
      if (day.lunch) ids.add(day.lunch.recipeId);
      if (day.dinner) ids.add(day.dinner.recipeId);
      for (const snack of day.snacks) {
        ids.add(snack.recipeId);
      }
    }
    
    return Array.from(ids);
  }, [getWeekMeals]);

  const clearWeek = useCallback(() => {
    setMealPlan(prev => {
      const next = { ...prev };
      for (let i = 0; i < 7; i++) {
        const date = new Date(currentWeekStart);
        date.setDate(date.getDate() + i);
        const dateKey = formatDate(date);
        delete next[dateKey];
      }
      return next;
    });
  }, [currentWeekStart]);

  return (
    <PlannerContext.Provider value={{
      mealPlan,
      currentWeekStart,
      addMeal,
      removeMeal,
      moveMeal,
      updateServings,
      setWeek,
      getWeekMeals,
      getWeekRecipeIds,
      clearWeek,
    }}>
      {children}
    </PlannerContext.Provider>
  );
}

export function usePlanner() {
  const context = useContext(PlannerContext);
  if (!context) {
    throw new Error('usePlanner must be used within PlannerProvider');
  }
  return context;
}
