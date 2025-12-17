import { useState, useCallback, useMemo } from 'react';
import { useDebounce } from './hooks/useDebounce';
import { useProducts } from './hooks/useProducts';
import { useTheme } from './hooks/useTheme';
import { useUrlState, parseUrlFilters } from './hooks/useUrlState';
import { useRouter } from './hooks/useRouter';
import { StoreProvider } from './store/StoreContext';
import { Header } from './components/Header';
import { FilterPanel } from './components/FilterPanel';
import { SortDropdown } from './components/SortDropdown';
import { ProductGrid } from './components/ProductGrid';
import { ProductGridSkeleton } from './components/Skeleton';
import { EmptyState } from './components/EmptyState';
import { ErrorBanner } from './components/ErrorBanner';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { CategoryShowcase } from './components/CategoryShowcase';
import { CheckoutPage } from './pages/CheckoutPage';
import { CheckoutSuccessPage } from './pages/CheckoutSuccessPage';
import { SavedPage } from './pages/SavedPage';
import { CategoryPage } from './pages/CategoryPage';
import type { Filters, SortOption, Product } from './types';
import './App.css';

// Initial filters from URL
const initialFilters = parseUrlFilters();

function AppContent() {
  const { isDark, toggleTheme } = useTheme();
  const { route, navigate } = useRouter();
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [searchInput, setSearchInput] = useState(initialFilters.q);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Debounce search input
  const debouncedSearch = useDebounce(searchInput, 300);

  // Filters with debounced search
  const activeFilters = useMemo(() => ({
    ...filters,
    q: debouncedSearch,
  }), [filters, debouncedSearch]);

  // Sync filters to URL
  useUrlState(activeFilters, (newFilters) => {
    setFilters(newFilters);
    setSearchInput(newFilters.q);
  });

  // Fetch products
  const { 
    products, 
    total, 
    loading, 
    error, 
    meta, 
    refetch,
    loadMore,
    hasMore 
  } = useProducts(activeFilters);

  // Handlers
  const handleSearchChange = useCallback((value: string) => {
    setSearchInput(value);
    setFilters(prev => ({ ...prev, q: value }));
  }, []);

  const handleFilterChange = useCallback((key: keyof Filters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleSortChange = useCallback((value: SortOption) => {
    setFilters(prev => ({ ...prev, sort: value }));
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilters({
      q: '',
      category: '',
      brand: '',
      minPrice: '',
      maxPrice: '',
      sort: '',
    });
    setSearchInput('');
  }, []);

  const handleProductClick = useCallback((product: Product) => {
    setSelectedProduct(product);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedProduct(null);
  }, []);

  const handleCheckout = useCallback(() => {
    navigate('/checkout');
  }, [navigate]);

  const handleCategoryClick = useCallback((slug: string) => {
    navigate(`/category/${slug}`);
  }, [navigate]);

  const hasActiveFilters = !!(
    filters.q ||
    filters.category ||
    filters.brand ||
    filters.minPrice ||
    filters.maxPrice
  );

  // Determine what to show
  const showSkeleton = loading && products.length === 0;
  const showEmpty = !loading && products.length === 0 && !error;
  const showError = error && products.length === 0;
  const showProducts = products.length > 0;

  // Calculate category counts from meta
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    if (meta?.categories) {
      // We'll estimate counts - in a real app this would come from the API
      meta.categories.forEach(cat => {
        counts[cat] = Math.floor(Math.random() * 50) + 20; // Placeholder
      });
    }
    return counts;
  }, [meta?.categories]);

  // Parse route for category pages
  const categoryMatch = route.match(/^\/category\/(.+)$/);
  const categorySlug = categoryMatch?.[1];

  // Render page based on route
  const renderPage = () => {
    // Category pages
    if (categorySlug) {
      return <CategoryPage slug={categorySlug} />;
    }

    switch (route) {
      case '/checkout':
        return <CheckoutPage onNavigate={navigate} />;
      case '/checkout/success':
        return <CheckoutSuccessPage onNavigate={navigate} />;
      case '/saved':
        return <SavedPage onNavigate={navigate} onProductClick={handleProductClick} />;
      default:
        return (
          <main className="app-main">
            {/* Category showcase */}
            <CategoryShowcase 
              onCategoryClick={handleCategoryClick}
              categoryCounts={categoryCounts}
            />

            <div className="main-content">
              <h2 className="all-products-title">All Products</h2>
              
              {/* Filters */}
              <section className="filters-section" aria-label="Product filters">
                <FilterPanel
                  filters={filters}
                  meta={meta}
                  onFilterChange={handleFilterChange}
                  onClearAll={handleClearFilters}
                />
              </section>

              {/* Sort and results count */}
              <section className="sort-section">
                <SortDropdown
                  value={filters.sort}
                  onChange={handleSortChange}
                  totalResults={total}
                />
              </section>

              {/* Error banner */}
              {showError && (
                <ErrorBanner message={error} onRetry={refetch} />
              )}

              {/* Products */}
              <section className="products-section" aria-label="Product list">
                {showSkeleton && <ProductGridSkeleton count={8} />}
                
                {showEmpty && (
                  <EmptyState 
                    onClearFilters={handleClearFilters}
                    hasFilters={hasActiveFilters}
                  />
                )}
                
                {showProducts && (
                  <ProductGrid
                    products={products}
                    hasMore={hasMore}
                    onLoadMore={loadMore}
                    loading={loading}
                    onProductClick={handleProductClick}
                  />
                )}
              </section>
            </div>
          </main>
        );
    }
  };

  return (
    <div className="app">
      {/* Header */}
      <Header
        isDark={isDark}
        onToggleTheme={toggleTheme}
        searchValue={searchInput}
        onSearchChange={handleSearchChange}
        route={route}
        onNavigate={navigate}
      />

      {/* Page content */}
      {renderPage()}

      {/* Footer - only on home */}
      {route === '/' && (
        <footer className="app-footer">
          <p>
            Built with React &amp; Flask • {meta?.totalProducts.toLocaleString() || '...'} products
          </p>
        </footer>
      )}

      {/* Product Modal */}
      <ProductModal 
        product={selectedProduct} 
        onClose={handleCloseModal}
      />

      {/* Cart Drawer */}
      <CartDrawer onCheckout={handleCheckout} />
    </div>
  );
}

function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}

export default App;
