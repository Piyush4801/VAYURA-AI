interface CacheEntry<T> {
  value: T;
  expiresAt: number;
  createdAt: number;
}

class TtlCache {
  private store = new Map<string, CacheEntry<unknown>>();

  get<T>(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value as T;
  }

  getStale<T>(key: string): { value: T; createdAt: number } | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    return { value: entry.value as T, createdAt: entry.createdAt };
  }

  set<T>(key: string, value: T, ttlMs: number): void {
    const now = Date.now();
    this.store.set(key, {
      value,
      createdAt: now,
      expiresAt: now + ttlMs,
    });
  }

  stats(): { entries: number } {
    return { entries: this.store.size };
  }
}

export const cacheService = new TtlCache();
