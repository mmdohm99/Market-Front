import { useCallback, useEffect, useRef, useState } from "react";
import { api, getErrorMessage } from "@/api/client";

/**
 * Tiny data-fetching hook with a shared cache (stale-while-revalidate).
 *
 * - Same URL+params requested by several components = ONE network request.
 * - Navigating back to a page shows cached data instantly, then refreshes it.
 * - `keepPreviousData` keeps the old result on screen while new params load
 *   (no layout jump when paging / filtering).
 *
 *   const { data, isLoading, error, refetch } = useQuery("/shop/products/get", { params });
 */
const cache = new Map(); // key -> { data, at }
const inflight = new Map(); // key -> Promise

const keyFor = (url, params) => `${url}?${JSON.stringify(params || {})}`;

export function invalidateQueries(prefix = "") {
  for (const key of cache.keys()) if (key.startsWith(prefix)) cache.delete(key);
}

function fetchShared(url, params) {
  const key = keyFor(url, params);
  if (!inflight.has(key)) {
    const request = api
      .get(url, { params })
      .then((response) => {
        cache.set(key, { data: response.data, at: Date.now() });
        return response.data;
      })
      .finally(() => inflight.delete(key));
    inflight.set(key, request);
  }
  return inflight.get(key);
}

export function useQuery(url, { params, enabled = true, staleTime = 30_000, keepPreviousData = true } = {}) {
  const key = keyFor(url, params);
  const cached = cache.get(key);
  const [state, setState] = useState(() => ({
    data: cached?.data,
    error: null,
    isLoading: enabled && !cached,
    isFetching: false,
  }));
  const keyRef = useRef(key);
  keyRef.current = key;

  const run = useCallback(
    async (force = false) => {
      if (!enabled || !url) return;
      const hit = cache.get(key);
      if (hit) setState((s) => ({ ...s, data: hit.data, isLoading: false, error: null }));
      if (!force && hit && Date.now() - hit.at < staleTime) return;

      if (force) cache.delete(key);
      setState((s) => ({
        ...s,
        isLoading: !hit && !(keepPreviousData && s.data),
        isFetching: true,
        error: null,
      }));
      try {
        const data = await fetchShared(url, params);
        if (keyRef.current === key) setState({ data, error: null, isLoading: false, isFetching: false });
      } catch (error) {
        if (keyRef.current === key) {
          setState((s) => ({ ...s, error: getErrorMessage(error), isLoading: false, isFetching: false }));
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key, enabled, staleTime, keepPreviousData],
  );

  useEffect(() => {
    run();
  }, [run]);

  return { ...state, refetch: () => run(true) };
}
