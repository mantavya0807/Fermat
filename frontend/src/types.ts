// Product type matching the API response
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  brand: string;
  rating: number;
  inStock: boolean;
  imageUrl: string;
  tags: string[];
  purchase_count: number;
}

// API response types
export interface ProductsResponse {
  items: Product[];
  total: number;
  limit: number;
  offset: number;
}

export interface MetaResponse {
  categories: string[];
  brands: string[];
  minPrice: number;
  maxPrice: number;
  totalProducts: number;
}

// Filter state
export interface Filters {
  q: string;
  category: string;
  brand: string;
  minPrice: string;
  maxPrice: string;
  sort: SortOption;
}

// Sort options
export type SortOption = '' | 'priceAsc' | 'priceDesc' | 'ratingDesc' | 'popularDesc';

// API error type
export interface ApiError {
  error: string;
}

