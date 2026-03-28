import { useState, useEffect, useCallback } from "react";
import cacheManager from "../utils/cacheManager";

/**
 * Professional hook for cached data fetching with auto-refresh
 */
export const useCache = (cacheKey, fetcher, options = {}) => {
  const {
    ttl = 300000, // 5 minutes default
    autoRefresh = false,
    refreshInterval = 30000, // 30 seconds
    enabled = true,
  } = options;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(
    async (forceRefresh = false) => {
      if (!enabled) return;

      try {
        if (!forceRefresh) {
          const cached = cacheManager.get(cacheKey);
          if (cached) {
            setData(cached);
            setLoading(false);
            return cached;
          }
        }

        setLoading(true);
        const result = await fetcher();
        cacheManager.set(cacheKey, result, ttl);
        setData(result);
        setError(null);
        return result;
      } catch (err) {
        console.error(`Cache fetch error [${cacheKey}]:`, err);
        setError(err.message || "Failed to fetch data");
        return null;
      } finally {
        setLoading(false);
      }
    },
    [cacheKey, fetcher, ttl, enabled],
  );

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!autoRefresh || !enabled) return;

    const interval = setInterval(() => {
      if (!document.hidden) {
        fetchData();
      }
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, fetchData, enabled]);

  const refetch = useCallback(() => {
    return fetchData(true);
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    refetch,
  };
};

export default useCache;
