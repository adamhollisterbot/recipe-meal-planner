// Note: In production, use environment variables or secure storage
export const SPOONACULAR_BASE_URL = 'https://api.spoonacular.com';
export const SPOONACULAR_API_KEY = 'YOUR_API_KEY_HERE'; // Replace with actual key

export const API_LIMITS = {
  DAILY: 150, // Free tier
  PER_MINUTE: 10,
};

export const CACHE_DURATION = {
  RECIPE_DETAILS: 24 * 60 * 60 * 1000, // 24 hours
  SEARCH_RESULTS: 60 * 60 * 1000, // 1 hour
  BULK_RECIPES: 24 * 60 * 60 * 1000, // 24 hours
};
