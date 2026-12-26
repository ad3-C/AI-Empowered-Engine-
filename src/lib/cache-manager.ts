// Simple in-memory cache (replace with Upstash Redis for production scale)
const cache = new Map<string, { data: any; expiry: number }>();

export const cacheManager = {
  async get<T>(key: string): Promise<T | null> {
    const item = cache.get(key);
    if (!item) return null;
    if (Date.now() > item.expiry) {
      cache.delete(key);
      return null;
    }
    return item.data as T;
  },

  async set<T>(key: string, data: T, ttlSeconds: number = 3600): Promise<void> {
    cache.set(key, {
      data,
      expiry: Date.now() + ttlSeconds * 1000,
    });
  },

  async delete(key: string): Promise<void> {
    cache.delete(key);
  },

  async clear(): Promise<void> {
    cache.clear();
  },
};
