import 'server-only';

export type ServerCacheEntry<T> = {
  /**
   * The promise representing the cached operation.
   */
  promise: Promise<T>;

  /**
   * The timestamp indicating when the cached entry expires.
   */
  expiresAt: number;
};

/**
 * A cache for storing server-side promises with expiration times.
 */
export class ServerCache {
  /**
   * The internal cache storage.
   */
  private cache: Map<string, ServerCacheEntry<any>> = new Map();
  private static instance: ServerCache;

  /**
   * Retrieves a singleton instance of the ServerCache class.
   * @returns A ServerCache instance
   */
  public static getInstance(): ServerCache {
    if (!ServerCache.instance) {
      ServerCache.instance = new ServerCache();
    }
    return ServerCache.instance;
  }

  /**
   * Retrieves a value from the cache or fetches it using the provided promise function.
   *
   * @template T The type of the value to be retrieved or fetched.
   * @param key - The unique key identifying the cache entry.
   * @param promiseFn - The function that returns a promise of the value to be cached.
   * @param ttl - The duration (in seconds) for which the cache entry is valid.
   * @returns A promise that resolves to the value associated with the key.
   */
  async get<T>(
    key: string,
    promiseFn: () => Promise<T>,
    ttl: number
  ): Promise<T> {
    const now = Date.now();
    const cached = this.cache.get(key);

    if (cached && cached.expiresAt > now) {
      console.log(`[ServerCache] Cache hit for key: ${key}`);
      return cached.promise;
    }

    console.log(
      `[ServerCache] Cache miss for key: ${key}. Fetching new value...`
    );

    const promise = promiseFn().then(
      (value) => {
        // On success, update the expiration time
        this.cache.set(key, {
          promise: Promise.resolve(value),
          expiresAt: now + ttl * 1000
        });
        console.log(`[ServerCache] Value fetched and cached for key: ${key}`);
        return value;
      },
      (error) => {
        // On error, remove the cache entry
        this.invalidate(key);
        console.log(
          `[ServerCache] Error fetching value for key: ${key}. Cache entry invalidated.`
        );
        throw error;
      }
    );

    // Cache the promise immediately
    this.cache.set(key, { promise, expiresAt: now + ttl * 1000 });
    console.log(`[ServerCache] Promise cached for key: ${key}`);

    return promise;
  }

  /**
   * Invalidates a cache entry, removing it from the cache.
   *
   * @param key - The unique key identifying the cache entry to be removed.
   */
  invalidate(key: string): void {
    this.cache.delete(key);
    console.log(`[ServerCache] Cache entry invalidated for key: ${key}`);
  }
}
