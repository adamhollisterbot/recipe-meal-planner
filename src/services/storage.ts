import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEYS = {
  FAVORITES: '@recipes:favorites',
  MEAL_PLAN: '@planner:meals',
  SHOPPING_LIST: '@shopping:list',
  SHOPPING_CHECKED: '@shopping:checked',
  INVENTORY: '@inventory:items',
  SEARCH_HISTORY: '@search:history',
  USER_PREFERENCES: '@user:prefs',
  CACHE_PREFIX: '@cache:',
  API_QUOTA: '@api:quota',
} as const;

class StorageService {
  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = await AsyncStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      console.error(`Storage read error for ${key}:`, error);
      return null;
    }
  }

  async set<T>(key: string, value: T): Promise<boolean> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Storage write error for ${key}:`, error);
      return false;
    }
  }

  async merge<T extends object>(key: string, partial: Partial<T>): Promise<boolean> {
    try {
      await AsyncStorage.mergeItem(key, JSON.stringify(partial));
      return true;
    } catch (error) {
      console.error(`Storage merge error for ${key}:`, error);
      return false;
    }
  }

  async remove(key: string): Promise<void> {
    await AsyncStorage.removeItem(key);
  }

  async getStorageInfo(): Promise<{ used: number; keys: string[] }> {
    const keyArray = await AsyncStorage.getAllKeys();
    const keys = Array.from(keyArray);
    let used = 0;
    
    for (const key of keys) {
      const value = await AsyncStorage.getItem(key);
      if (value) used += value.length;
    }
    
    return { used, keys };
  }

  async clearAll(): Promise<void> {
    await AsyncStorage.clear();
  }
}

export const storage = new StorageService();
