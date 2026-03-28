/**
 * Professional Cache Manager with TTL and Smart Invalidation
 * Stores data in memory with automatic expiration
 */

class CacheManager {
  constructor() {
    this.cache = new Map();
    this.timestamps = new Map();
  }

  /**
   * Set cache with TTL (Time To Live)
   * @param {string} key - Cache key
   * @param {any} data - Data to cache
   * @param {number} ttl - Time to live in milliseconds
   */
  set(key, data, ttl = 300000) {
    // Default 5 minutes
    this.cache.set(key, data);
    this.timestamps.set(key, {
      stored: Date.now(),
      ttl: ttl,
    });
  }

  /**
   * Get cached data if not expired
   * @param {string} key - Cache key
   * @returns {any|null} - Cached data or null if expired/not found
   */
  get(key) {
    if (!this.cache.has(key)) {
      return null;
    }

    const timestamp = this.timestamps.get(key);
    const now = Date.now();
    const age = now - timestamp.stored;

    // Check if cache is expired
    if (age > timestamp.ttl) {
      this.invalidate(key);
      return null;
    }

    return this.cache.get(key);
  }

  /**
   * Invalidate specific cache key
   * @param {string} key - Cache key to invalidate
   */
  invalidate(key) {
    this.cache.delete(key);
    this.timestamps.delete(key);
  }

  /**
   * Invalidate multiple keys by pattern
   * @param {string} pattern - Pattern to match (e.g., 'quiz-', 'user-')
   */
  invalidatePattern(pattern) {
    try {
      const regex = pattern instanceof RegExp ? pattern : new RegExp(pattern);

      for (let key in this.cache) {
        if (regex.test(key)) {
          delete this.cache[key];
        }
      }
    } catch (error) {
      console.error("Invalid pattern for cache invalidation:", pattern, error);
    }
  }

  /**
   * Clear all cache
   */
  clear() {
    this.cache.clear();
    this.timestamps.clear();
  }

  /**
   * Get or fetch data with caching
   * @param {string} key - Cache key
   * @param {Function} fetcher - Async function to fetch data
   * @param {number} ttl - Time to live in milliseconds
   * @returns {Promise<any>}
   */
  async getOrFetch(key, fetcher, ttl = 300000) {
    // Check cache first
    const cached = this.get(key);
    if (cached !== null) {
      return cached;
    }

    // Fetch new data
    try {
      const data = await fetcher();
      this.set(key, data, ttl);
      return data;
    } catch (error) {
      console.error(`Cache fetch error for key "${key}":`, error);
      throw error;
    }
  }

  /**
   * Get cache statistics
   */
  getStats() {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    };
  }
}

// Create singleton instance
const cacheManager = new CacheManager();

// Cache TTL constants (in milliseconds)
export const CACHE_TTL = {
  SHORT: 60000, // 1 minute
  MEDIUM: 180000, // 3 minutes
  LONG: 300000, // 5 minutes
  EXTRA_LONG: 600000, // 10 minutes
  DASHBOARD: 2 * 60 * 1000, // 2 minutes - frequently changing data
  QUIZ_LIST: 3 * 60 * 1000, // 3 minutes
  QUIZ_DETAIL: 5 * 60 * 1000, // 5 minutes
  USER_PROFILE: 10 * 60 * 1000, // 10 minutes - rarely changes
  ANALYTICS: 5 * 60 * 1000, // 5 minutes
  LEADERBOARD: 1 * 60 * 1000, // 1 minute - competitive data
  RECENT_ATTEMPTS: 3 * 60 * 1000, // 3 minutes
  MY_QUIZZES: 3 * 60 * 1000, // 3 minutes
};

// Cache key generators
export const CACHE_KEYS = {
  DASHBOARD: "dashboard",
  RECENT_ATTEMPTS: "recent-attempts",
  MY_QUIZZES: "my-quizzes",
  QUIZ_LIST: (filters) => `quiz-list-${JSON.stringify(filters)}`,
  QUIZ_DETAIL: (quizId) => `quiz-${quizId}`,
  USER_PROFILE: (userId) => `user-${userId}`,
  MY_ATTEMPTS: (userId) => `my-attempts-${userId}`,
  QUIZ_ANALYTICS: (quizId) => `analytics-quiz-${quizId}`,
  LEADERBOARD: (period) => `leaderboard-${period}`,
};

export default cacheManager;
