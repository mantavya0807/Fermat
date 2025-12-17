import { useEffect, useCallback } from 'react';
import type { Filters, SortOption } from '../types';

const FILTER_KEYS: (keyof Filters)[] = ['q', 'category', 'brand', 'minPrice', 'maxPrice', 'sort'];

/**
 * Parse URL search params into filter state
 */
export function parseUrlFilters(): Filters {
  const params = new URLSearchParams(window.location.search);
  
  return {
    q: params.get('q') || '',
    category: params.get('category') || '',
    brand: params.get('brand') || '',
    minPrice: params.get('minPrice') || '',
    maxPrice: params.get('maxPrice') || '',
    sort: (params.get('sort') as SortOption) || '',
  };
}

/**
 * Sync filter state to URL
 */
export function syncFiltersToUrl(filters: Filters): void {
  const params = new URLSearchParams();
  
  FILTER_KEYS.forEach(key => {
    const value = filters[key];
    if (value) {
      params.set(key, value);
    }
  });

  const newUrl = params.toString() 
    ? `${window.location.pathname}?${params.toString()}`
    : window.location.pathname;
  
  window.history.replaceState(null, '', newUrl);
}

/**
 * Hook to manage URL state synchronization
 */
export function useUrlState(
  filters: Filters,
  setFilters: (filters: Filters) => void
): void {
  // Sync filters to URL when they change
  useEffect(() => {
    syncFiltersToUrl(filters);
  }, [filters]);

  // Listen for browser back/forward navigation
  const handlePopState = useCallback(() => {
    const urlFilters = parseUrlFilters();
    setFilters(urlFilters);
  }, [setFilters]);

  useEffect(() => {
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [handlePopState]);
}

