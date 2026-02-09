import React, { createContext, ReactNode, useContext, useEffect, useReducer, useCallback } from 'react';
import { RecipeDetails, SavedRecipe } from '../types/recipe';
import { storage, STORAGE_KEYS } from '../services/storage';
import { spoonacular } from '../api/spoonacular';

interface RecipeState {
  favorites: Map<number, SavedRecipe>;
  recipeCache: Map<number, RecipeDetails>;
  recentSearches: string[];
}

type RecipeAction =
  | { type: 'HYDRATE'; payload: Partial<RecipeState> }
  | { type: 'ADD_FAVORITE'; payload: SavedRecipe }
  | { type: 'REMOVE_FAVORITE'; payload: number }
  | { type: 'UPDATE_FAVORITE'; payload: { id: number; updates: Partial<SavedRecipe> } }
  | { type: 'CACHE_RECIPE'; payload: RecipeDetails }
  | { type: 'ADD_SEARCH'; payload: string };

interface RecipeContextValue extends RecipeState {
  addFavorite: (recipe: RecipeDetails) => Promise<void>;
  removeFavorite: (recipeId: number) => Promise<void>;
  updateFavorite: (recipeId: number, updates: Partial<Omit<SavedRecipe, 'recipe'>>) => Promise<void>;
  getRecipe: (recipeId: number) => Promise<RecipeDetails>;
  isFavorite: (recipeId: number) => boolean;
  addRecentSearch: (query: string) => void;
}

const RecipeContext = createContext<RecipeContextValue | null>(null);

const initialState: RecipeState = {
  favorites: new Map(),
  recipeCache: new Map(),
  recentSearches: [],
};

function recipeReducer(state: RecipeState, action: RecipeAction): RecipeState {
  switch (action.type) {
    case 'HYDRATE':
      return {
        ...state,
        ...action.payload,
      };
    case 'ADD_FAVORITE':
      const newFavorites = new Map(state.favorites);
      newFavorites.set(action.payload.recipe.id, action.payload);
      return { ...state, favorites: newFavorites };
    case 'REMOVE_FAVORITE':
      const favorites = new Map(state.favorites);
      favorites.delete(action.payload);
      return { ...state, favorites };
    case 'UPDATE_FAVORITE':
      if (!state.favorites.has(action.payload.id)) return state;
      const updatedFavorites = new Map(state.favorites);
      const existing = updatedFavorites.get(action.payload.id)!;
      updatedFavorites.set(action.payload.id, {
        ...existing,
        ...action.payload.updates,
      });
      return { ...state, favorites: updatedFavorites };
    case 'CACHE_RECIPE':
      const cache = new Map(state.recipeCache);
      cache.set(action.payload.id, action.payload);
      return { ...state, recipeCache: cache };
    case 'ADD_SEARCH':
      const searches = [action.payload, ...state.recentSearches.filter(s => s !== action.payload)].slice(0, 10);
      return { ...state, recentSearches: searches };
    default:
      return state;
  }
}

export function RecipeProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(recipeReducer, initialState);

  // Hydrate from storage on mount
  useEffect(() => {
    const hydrate = async () => {
      const stored = await storage.get<any>(STORAGE_KEYS.FAVORITES);
      if (stored && stored.items) {
        const favoritesMap = new Map<number, SavedRecipe>();
        for (const item of stored.items) {
          favoritesMap.set(item.recipe.id, item);
        }
        dispatch({ type: 'HYDRATE', payload: { favorites: favoritesMap } });
      }

      const searches = await storage.get<string[]>(STORAGE_KEYS.SEARCH_HISTORY);
      if (searches) {
        dispatch({ type: 'HYDRATE', payload: { recentSearches: searches } });
      }
    };
    hydrate();
  }, []);

  // Persist favorites changes
  useEffect(() => {
    const persist = async () => {
      const items = Array.from(state.favorites.values());
      await storage.set(STORAGE_KEYS.FAVORITES, {
        version: 1,
        lastSync: Date.now(),
        items,
      });
    };
    if (state.favorites.size > 0) {
      persist();
    }
  }, [state.favorites]);

  // Persist search history
  useEffect(() => {
    if (state.recentSearches.length > 0) {
      storage.set(STORAGE_KEYS.SEARCH_HISTORY, state.recentSearches);
    }
  }, [state.recentSearches]);

  const addFavorite = useCallback(async (recipe: RecipeDetails) => {
    dispatch({
      type: 'ADD_FAVORITE',
      payload: {
        recipe,
        savedAt: Date.now(),
        rating: null,
        notes: '',
        tags: [],
      },
    });
  }, []);

  const removeFavorite = useCallback(async (recipeId: number) => {
    dispatch({ type: 'REMOVE_FAVORITE', payload: recipeId });
  }, []);

  const updateFavorite = useCallback(async (recipeId: number, updates: Partial<Omit<SavedRecipe, 'recipe'>>) => {
    dispatch({ type: 'UPDATE_FAVORITE', payload: { id: recipeId, updates } });
  }, []);

  const getRecipe = useCallback(async (recipeId: number): Promise<RecipeDetails> => {
    // Check cache first
    if (state.recipeCache.has(recipeId)) {
      return state.recipeCache.get(recipeId)!;
    }
    // Check favorites
    if (state.favorites.has(recipeId)) {
      return state.favorites.get(recipeId)!.recipe;
    }
    // Fetch from API
    const recipe = await spoonacular.getRecipeDetails(recipeId);
    dispatch({ type: 'CACHE_RECIPE', payload: recipe });
    return recipe;
  }, [state.recipeCache, state.favorites]);

  const isFavorite = useCallback((recipeId: number) => {
    return state.favorites.has(recipeId);
  }, [state.favorites]);

  const addRecentSearch = useCallback((query: string) => {
    if (query.trim()) {
      dispatch({ type: 'ADD_SEARCH', payload: query.trim() });
    }
  }, []);

  return (
    <RecipeContext.Provider value={{
      ...state,
      addFavorite,
      removeFavorite,
      updateFavorite,
      getRecipe,
      isFavorite,
      addRecentSearch,
    }}>
      {children}
    </RecipeContext.Provider>
  );
}

export function useRecipes() {
  const context = useContext(RecipeContext);
  if (!context) {
    throw new Error('useRecipes must be used within RecipeProvider');
  }
  return context;
}
