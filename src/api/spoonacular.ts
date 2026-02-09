import { SPOONACULAR_API_KEY, SPOONACULAR_BASE_URL, API_LIMITS, CACHE_DURATION } from '../constants/api';
import { ResponseCache } from './cache';
import { ApiError } from './types';
import { RecipeDetails, SearchResponse, RecipeFilters, SearchOptions } from '../types/recipe';

const cache = new ResponseCache();

interface RateLimiter {
  requests: number;
  resetTime: number;
  dailyLimit: number;
  dailyUsed: number;
}

class SpoonacularClient {
  private rateLimiter: RateLimiter = {
    requests: 0,
    resetTime: Date.now() + 60000,
    dailyLimit: API_LIMITS.DAILY,
    dailyUsed: 0,
  };

  private async request<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
    // Check rate limits
    if (this.rateLimiter.dailyUsed >= this.rateLimiter.dailyLimit) {
      throw new ApiError('Daily API limit reached', 429);
    }

    // Check cache first
    const cacheKey = `${endpoint}?${new URLSearchParams(params).toString()}`;
    const cached = await cache.get<T>(cacheKey);
    if (cached) return cached;

    // Wait if too many requests per minute
    await this.throttle();

    const url = new URL(endpoint, SPOONACULAR_BASE_URL);
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value);
    });
    url.searchParams.append('apiKey', SPOONACULAR_API_KEY);

    try {
      const response = await fetch(url.toString());
      
      if (!response.ok) {
        throw new ApiError(
          `API Error: ${response.statusText}`,
          response.status
        );
      }

      const data = await response.json();
      
      // Cache successful responses
      await cache.set(cacheKey, data, this.getCacheDuration(endpoint));
      
      this.rateLimiter.dailyUsed++;
      return data;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError('Network error', 0);
    }
  }

  private async throttle(): Promise<void> {
    const now = Date.now();
    if (now > this.rateLimiter.resetTime) {
      this.rateLimiter.requests = 0;
      this.rateLimiter.resetTime = now + 60000;
    }
    
    if (this.rateLimiter.requests >= API_LIMITS.PER_MINUTE) {
      const waitTime = this.rateLimiter.resetTime - now;
      await new Promise(resolve => setTimeout(resolve, waitTime));
      this.rateLimiter.requests = 0;
    }
    
    this.rateLimiter.requests++;
  }

  private getCacheDuration(endpoint: string): number {
    if (endpoint.includes('/recipes/') && endpoint.includes('/information')) {
      return CACHE_DURATION.RECIPE_DETAILS;
    }
    if (endpoint.includes('informationBulk')) {
      return CACHE_DURATION.BULK_RECIPES;
    }
    return CACHE_DURATION.SEARCH_RESULTS;
  }

  // Public API methods
  async searchByIngredients(ingredients: string[], options: SearchOptions = {}): Promise<RecipeDetails[]> {
    return this.request('/recipes/findByIngredients', {
      ingredients: ingredients.join(','),
      number: String(options.limit || 20),
      ranking: String(options.ranking || 1),
      ignorePantry: String(options.ignorePantry ?? true),
    });
  }

  async searchRecipes(query: string, filters: RecipeFilters = {}): Promise<SearchResponse> {
    const params: Record<string, string> = {
      query,
      number: String(filters.limit || 20),
      offset: String(filters.offset || 0),
      addRecipeInformation: 'true',
      fillIngredients: 'true',
    };

    if (filters.cuisine) params.cuisine = filters.cuisine;
    if (filters.diet) params.diet = filters.diet;
    if (filters.intolerances) params.intolerances = filters.intolerances.join(',');
    if (filters.maxReadyTime) params.maxReadyTime = String(filters.maxReadyTime);

    return this.request('/recipes/complexSearch', params);
  }

  async getRecipeDetails(id: number): Promise<RecipeDetails> {
    return this.request(`/recipes/${id}/information`, {
      includeNutrition: 'true',
    });
  }

  async getRecipesBulk(ids: number[]): Promise<RecipeDetails[]> {
    return this.request('/recipes/informationBulk', {
      ids: ids.join(','),
      includeNutrition: 'true',
    });
  }

  getRemainingQuota(): { daily: number; perMinute: number } {
    return {
      daily: this.rateLimiter.dailyLimit - this.rateLimiter.dailyUsed,
      perMinute: API_LIMITS.PER_MINUTE - this.rateLimiter.requests,
    };
  }
}

export const spoonacular = new SpoonacularClient();
