import { useState, useEffect, useCallback, useRef } from 'react';
import { getProducts, getMeta, ApiError } from '../api/products';
import type { Product, MetaResponse, Filters } from '../types';

interface UseProductsState {
  products: Product[];
  total: number;
  loading: boolean;
  error: string | null;
  meta: MetaResponse | null;
  metaLoading: boolean;
}

interface UseProductsReturn extends UseProductsState {
  refetch: () => void;
  loadMore: () => void;
  hasMore: boolean;
}

const ITEMS_PER_PAGE = 20;

export function useProducts(filters: Filters): UseProductsReturn {
  const [state, setState] = useState<UseProductsState>({
    products: [],
    total: 0,
    loading: true,
    error: null,
    meta: null,
    metaLoading: true,
  });
  
  const [offset, setOffset] = useState(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Fetch products
  const fetchProducts = useCallback(async (currentOffset: number, append: boolean = false) => {
    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setState(prev => ({
      ...prev,
      loading: true,
      error: null,
    }));

    try {
      const response = await getProducts(
        filters,
        ITEMS_PER_PAGE,
        currentOffset,
        controller.signal
      );

      setState(prev => ({
        ...prev,
        products: append ? [...prev.products, ...response.items] : response.items,
        total: response.total,
        loading: false,
      }));
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return; // Request was cancelled, ignore
      }
      
      const message = err instanceof ApiError 
        ? err.message 
        : 'Failed to load products. Please try again.';
      
      setState(prev => ({
        ...prev,
        loading: false,
        error: message,
      }));
    }
  }, [filters]);

  // Fetch metadata (categories, brands, price range)
  const fetchMeta = useCallback(async () => {
    try {
      const meta = await getMeta();
      setState(prev => ({
        ...prev,
        meta,
        metaLoading: false,
      }));
    } catch (err) {
      console.error('Failed to load metadata:', err);
      setState(prev => ({
        ...prev,
        metaLoading: false,
      }));
    }
  }, []);

  // Initial fetch and filter change
  useEffect(() => {
    setOffset(0);
    fetchProducts(0, false);
  }, [fetchProducts]);

  // Fetch meta once on mount
  useEffect(() => {
    fetchMeta();
  }, [fetchMeta]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const refetch = useCallback(() => {
    setOffset(0);
    fetchProducts(0, false);
  }, [fetchProducts]);

  const loadMore = useCallback(() => {
    const newOffset = offset + ITEMS_PER_PAGE;
    setOffset(newOffset);
    fetchProducts(newOffset, true);
  }, [offset, fetchProducts]);

  const hasMore = state.products.length < state.total;

  return {
    ...state,
    refetch,
    loadMore,
    hasMore,
  };
}

