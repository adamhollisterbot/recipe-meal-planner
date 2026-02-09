import { useState, useCallback } from 'react';
import { Recipe, RecipeDetails, RecipeFilters, SearchResponse } from '../types/recipe';
import { spoonacular } from '../api/spoonacular';
import { ApiError } from '../api/types';
import { useNetwork } from '../contexts/NetworkContext';

export function useRecipeSearch() {
  const [results, setResults] = useState<RecipeDetails[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { isOnline } = useNetwork();

  const search = useCallback(async (query: string, filters?: RecipeFilters) => {
    if (!isOnline) {
      setError('No internet connection. Please check your connection and try again.');
      return;
    }

    if (!query.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response: SearchResponse = await spoonacular.searchRecipes(query, filters);
      setResults(response.results);
    } catch (err) {
      if (err instanceof ApiError) {
        switch (err.statusCode) {
          case 401:
            setError('Invalid API key. Please check configuration.');
            break;
          case 402:
            setError('API quota exceeded. Try again tomorrow.');
            break;
          case 429:
            setError('Too many requests. Please wait a moment.');
            break;
          default:
            setError(err.retryable 
              ? 'Server error. Please try again.' 
              : 'Failed to search recipes.');
        }
      } else {
        setError('An unexpected error occurred.');
      }
    } finally {
      setLoading(false);
    }
  }, [isOnline]);

  const searchByIngredients = useCallback(async (ingredients: string[]) => {
    if (!isOnline) {
      setError('No internet connection.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await spoonacular.searchByIngredients(ingredients);
      setResults(response);
    } catch (err) {
      setError('Failed to search by ingredients.');
    } finally {
      setLoading(false);
    }
  }, [isOnline]);

  return { results, loading, error, search, searchByIngredients };
}
