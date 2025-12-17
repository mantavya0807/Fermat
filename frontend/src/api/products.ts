import type { ProductsResponse, MetaResponse, Product, Filters } from '../types';

const API_BASE = '/api';

// Custom error class for API errors
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

// Generic fetch wrapper with abort support
async function fetchApi<T>(
  endpoint: string,
  signal?: AbortSignal
): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    signal,
    headers: {
      'Accept': 'application/json',
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new ApiError(response.status, errorData.error || `HTTP ${response.status}`);
  }

  return response.json();
}

// Build query string from filters
function buildQueryString(filters: Partial<Filters>, limit: number, offset: number): string {
  const params = new URLSearchParams();

  if (filters.q) params.set('q', filters.q);
  if (filters.category) params.set('category', filters.category);
  if (filters.brand) params.set('brand', filters.brand);
  if (filters.minPrice) params.set('minPrice', filters.minPrice);
  if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
  if (filters.sort) params.set('sort', filters.sort);
  params.set('limit', limit.toString());
  params.set('offset', offset.toString());

  return params.toString();
}

// API functions
export async function getProducts(
  filters: Partial<Filters>,
  limit: number = 20,
  offset: number = 0,
  signal?: AbortSignal
): Promise<ProductsResponse> {
  const query = buildQueryString(filters, limit, offset);
  return fetchApi<ProductsResponse>(`/products?${query}`, signal);
}

export async function getProduct(
  id: string,
  signal?: AbortSignal
): Promise<Product> {
  return fetchApi<Product>(`/products/${encodeURIComponent(id)}`, signal);
}

export async function getMeta(
  signal?: AbortSignal
): Promise<MetaResponse> {
  return fetchApi<MetaResponse>('/meta', signal);
}

