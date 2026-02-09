import AsyncStorage from '@react-native-async-storage/async-storage';

interface CacheEntry<T> {
  data: T;
  expiry: number;
}

export class ResponseCache {
  private memoryCache: Map<string, CacheEntry<any>> = new Map();
  private readonly prefix = '@cache:';

  async get<T>(key: string): Promise<T | null> {
    // Check memory first
    const memEntry = this.memoryCache.get(key);
    if (memEntry && memEntry.expiry > Date.now()) {
      return memEntry.data;
    }

    // Check persistent storage
    try {
      const stored = await AsyncStorage.getItem(this.prefix + key);
      if (stored) {
        const entry: CacheEntry<T> = JSON.parse(stored);
        if (entry.expiry > Date.now()) {
          // Promote to memory cache
          this.memoryCache.set(key, entry);
          return entry.data;
        }
        // Expired - clean up
        await AsyncStorage.removeItem(this.prefix + key);
      }
    } catch (error) {
      console.warn('Cache read error:', error);
    }

    return null;
  }

  async set<T>(key: string, data: T, ttlMs: number): Promise<void> {
    const entry: CacheEntry<T> = {
      data,
      expiry: Date.now() + ttlMs,
    };

    // Always set in memory
    this.memoryCache.set(key, entry);

    // Persist for longer-lived entries (> 5 min)
    if (ttlMs > 5 * 60 * 1000) {
      try {
        await AsyncStorage.setItem(this.prefix + key, JSON.stringify(entry));
      } catch (error) {
        console.warn('Cache write error:', error);
      }
    }
  }

  async clear(): Promise<void> {
    this.memoryCache.clear();
    const keys = await AsyncStorage.getAllKeys();
    const cacheKeys = keys.filter(k => k.startsWith(this.prefix));
    await AsyncStorage.multiRemove(cacheKeys);
  }
}
